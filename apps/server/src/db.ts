import { randomInt } from "node:crypto";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { cardNotFound } from "./errors.js";
import type { CardInput } from "./validation.js";

const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";

function randomSlug(): string {
  return Array.from({ length: 8 }, () => alphabet.charAt(randomInt(alphabet.length))).join("");
}

export function openCardDatabase(path: string) {
  if (path !== ":memory:") mkdirSync(dirname(resolve(path)), { recursive: true });
  const db = new DatabaseSync(path);
  try {
    db.exec("PRAGMA busy_timeout = 5000; PRAGMA foreign_keys = ON;");
    if (path !== ":memory:") db.exec("PRAGMA journal_mode = WAL");
    // 查列和补列共用写事务，防止两个服务同时启动时重复执行迁移。
    db.exec(`
      BEGIN IMMEDIATE;
      CREATE TABLE IF NOT EXISTS cards (
        slug TEXT PRIMARY KEY,
        preset_id TEXT NOT NULL,
        reveal_mode TEXT NOT NULL DEFAULT 'instant' CHECK (reveal_mode IN ('instant', 'summon')),
        headline TEXT NOT NULL,
        recipient TEXT NOT NULL,
        message TEXT NOT NULL,
        sender TEXT NOT NULL,
        spark_count INTEGER NOT NULL DEFAULT 0 CHECK (spark_count >= 0),
        view_count INTEGER NOT NULL DEFAULT 0 CHECK (view_count >= 0),
        created_at TEXT NOT NULL
      ) STRICT, WITHOUT ROWID;
      CREATE TABLE IF NOT EXISTS card_sparks (
        slug TEXT NOT NULL REFERENCES cards(slug) ON DELETE CASCADE,
        client_token TEXT NOT NULL,
        created_at TEXT NOT NULL,
        PRIMARY KEY (slug, client_token)
      ) STRICT, WITHOUT ROWID;
    `);
    const columns = db.prepare("PRAGMA table_info(cards)").all();
    if (!columns.some(column => column.name === "reveal_mode")) {
      db.exec(`
        ALTER TABLE cards ADD COLUMN reveal_mode TEXT NOT NULL DEFAULT 'instant'
          CHECK (reveal_mode IN ('instant', 'summon'))
      `);
    }
    db.exec("COMMIT");
    const health = db.prepare("SELECT 1 AS ready");
    const insertCard = db.prepare(`
      INSERT INTO cards (slug, preset_id, reveal_mode, headline, recipient, message, sender, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(slug) DO NOTHING
    `);
    const exists = db.prepare("SELECT 1 FROM cards WHERE slug = ?");
    const tokenExists = "EXISTS (SELECT 1 FROM card_sparks WHERE slug = ? AND client_token = ?)";
    const viewCard = db.prepare(`
      UPDATE cards SET view_count = view_count + 1 WHERE slug = ?
      RETURNING slug, preset_id AS presetId, reveal_mode AS revealMode, headline, recipient, message, sender,
                spark_count AS sparkCount, view_count AS viewCount, created_at AS createdAt,
                ${tokenExists} AS viewerHasSparked
    `);
    const sparkStatus = db.prepare(`
      SELECT spark_count AS sparkCount, ${tokenExists} AS alreadySparked FROM cards WHERE slug = ?
    `);
    const insertSpark = db.prepare("INSERT INTO card_sparks (slug, client_token, created_at) VALUES (?, ?, ?)");
    const incrementSparks = db.prepare("UPDATE cards SET spark_count = spark_count + 1 WHERE slug = ?");

    return {
      checkHealth() {
        if (health.get()?.ready !== 1) throw new Error("SQLite 健康检查失败");
      },
      createCard(input: CardInput, createdAt: string) {
        for (;;) {
          const slug = randomSlug();
          const row = insertCard.run(
            slug, input.presetId, input.revealMode, input.headline, input.recipient, input.message, input.sender, createdAt,
          );
          if (row.changes === 1) return { slug, ...input, sparkCount: 0, viewCount: 0, createdAt };
        }
      },
      hasCard(slug: string) {
        return exists.get(slug) !== undefined;
      },
      recordView(slug: string, token?: string) {
        const row = viewCard.get(slug, slug, token ?? null);
        if (!row) throw cardNotFound();
        const { viewerHasSparked, ...card } = row;
        return { card, viewerHasSparked: Boolean(viewerHasSparked) };
      },
      spark(slug: string, token: string, createdAt: string, admitNewSpark: () => void) {
        // 取得写锁后再查复合主键。另一连接刚提交的同 token 重试也会跳过限流。
        db.exec("BEGIN IMMEDIATE");
        try {
          const state = sparkStatus.get(slug, token, slug);
          if (!state) throw cardNotFound();
          const alreadySparked = Boolean(state.alreadySparked);
          let sparkCount = Number(state.sparkCount);
          if (!alreadySparked) {
            admitNewSpark();
            insertSpark.run(slug, token, createdAt);
            incrementSparks.run(slug);
            sparkCount += 1;
          }
          db.exec("COMMIT");
          return { slug, sparkCount, viewerHasSparked: true, alreadySparked };
        } catch (error) {
          db.exec("ROLLBACK");
          throw error;
        }
      },
      close() { db.close(); },
    };
  } catch (error) {
    db.close();
    throw error;
  }
}
