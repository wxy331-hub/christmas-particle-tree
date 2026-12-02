import { describe, expect, it } from "vitest";
import { FiveSceneExperienceMachine } from "../src/experienceMachine";
import { resolveMediaPipeAssetUrls } from "../src/handCamera";
import {
  buildValidatedShareCardUrl,
  decodeShareCardHash,
  encodeShareCardHash,
  markSceneCollected,
  normalizePublicShareOrigin,
} from "../src/shareCardCodec";

describe("shareCardCodec (#card=v1.<base64url>), subpath assets & 7-state machine", () => {
  it("round-trips CJK, emojis, and multiline blessings via #card=v1.<base64url>", () => {
    const hash = encodeShareCardHash({
      id: "AbCdEf1234",
      presetId: "aurora-snow",
      revealMode: "summon",
      headline: "Merry Christmas",
      recipient: "阿宁🎄",
      message: "愿极光与六角雪花落在你肩头\n圣诞快乐✨👨‍👩‍👧",
      sender: "小周",
    });

    expect(hash.startsWith("#card=v1.")).toBe(true);
    const decoded = decodeShareCardHash(
      `https://wxy331-hub.github.io/christmas-particle-tree/${hash}`
    );
    expect(decoded.kind).toBe("ok");
    if (decoded.kind === "ok") {
      expect(decoded.card.slug).toBe("AbCdEf1234");
      expect(decoded.card.presetId).toBe("aurora-snow");
      expect(decoded.card.recipient).toBe("阿宁🎄");
      expect(decoded.card.message).toBe(
        "愿极光与六角雪花落在你肩头\n圣诞快乐✨👨‍👩‍👧"
      );
      expect(decoded.card.sender).toBe("小周");
    }
  });

  it("distinguishes corrupted payload vs unsupported v2 version and guards localhost origins", () => {
    expect(decodeShareCardHash("#card=v2.eyJ2IjoyfQ")).toEqual({
      kind: "unsupported-version",
      message: "暂不支持此版本，已打开默认贺卡",
    });
    expect(decodeShareCardHash("#card=v1.not-valid-json!!!")).toEqual({
      kind: "invalid",
      message: "链接不完整，已打开默认贺卡",
    });

    expect(normalizePublicShareOrigin("http://localhost:5173")).toBeNull();
    expect(normalizePublicShareOrigin("https://localhost./")).toBeNull();
    expect(normalizePublicShareOrigin("https://[::]/")).toBeNull();
    expect(normalizePublicShareOrigin("https://192.168.1.5/card")).toBeNull();
    expect(
      normalizePublicShareOrigin(
        "https://wxy331-hub.github.io/christmas-particle-tree"
      )
    ).toBe("https://wxy331-hub.github.io/christmas-particle-tree/");

    const builtPublic = buildValidatedShareCardUrl(
      {
        presetId: "douyin-rose-gold",
        revealMode: "instant",
        headline: "",
        recipient: "好友",
        message: "平安喜乐",
        sender: "我",
      },
      "CardId2026",
      "https://wxy331-hub.github.io/christmas-particle-tree/",
      {
        protocol: "http:",
        hostname: "localhost",
        origin: "http://localhost:5173",
        pathname: "/",
      }
    );
    expect(builtPublic.ok).toBe(true);
    if (builtPublic.ok) {
      expect(builtPublic.isPublicHttps).toBe(true);
      expect(
        builtPublic.shareUrl.startsWith(
          "https://wxy331-hub.github.io/christmas-particle-tree/#card=v1."
        )
      ).toBe(true);
    }
  });

  it("resolves MediaPipe WASM and model URLs relative to GitHub Pages repo subpath", () => {
    const urls = resolveMediaPipeAssetUrls(
      "/christmas-particle-tree/",
      "https://wxy331-hub.github.io/christmas-particle-tree/"
    );
    expect(urls.wasmBaseUrl).toBe(
      "https://wxy331-hub.github.io/christmas-particle-tree/mediapipe/wasm"
    );
    expect(urls.modelUrl).toBe(
      "https://wxy331-hub.github.io/christmas-particle-tree/mediapipe/hand_landmarker.task"
    );
  });

  it("reforms the tree without awarding a badge when playback ends early", () => {
    const completed: string[] = [];
    const machine = new FiveSceneExperienceMachine({
      onSceneComplete: (id) => completed.push(id),
    });

    expect(machine.getPhase()).toBe("TREE");
    expect(machine.triggerScatter()).toBe(true);
    expect(machine.getPhase()).toBe("SCATTER");

    // Advance to SELECT
    for (let i = 0; i < 12; i++) machine.tick(0.1);
    expect(machine.getPhase()).toBe("SELECT");
    expect(machine.getSelectedSceneId()).toBe("orbit");

    machine.selectByIndex(1);
    expect(machine.getSelectedSceneId()).toBe("rose");
    machine.triggerPlaySelected();
    for (let i = 0; i < 6; i++) machine.tick(0.1);
    expect(machine.getPhase()).toBe("PLAY");
    machine.tick(0.1);
    machine.triggerReformToTree();
    expect(completed).toHaveLength(0);

    // Finish reforming to TREE
    for (let i = 0; i < 12; i++) machine.tick(0.1);
    expect(machine.getPhase()).toBe("TREE");
    expect(completed).toEqual([]);
  });

  it.each([
    [0, "orbit"],
    [1, "rose"],
    [2, "castle"],
    [3, "umbrella"],
    [4, "heart"],
  ] as const)("collects slot %i (%s) at five active seconds and awards it once", (index, sceneId) => {
    const cardKey = `timing-${sceneId}`;
    const completions: boolean[] = [];
    const machine = new FiveSceneExperienceMachine({
      onSceneComplete: (id, _sequence, key) => {
        expect([id, key]).toEqual([sceneId, cardKey]);
        const { newlyLit, collected } = markSceneCollected(key, id);
        expect([...collected]).toEqual([sceneId]);
        completions.push(newlyLit);
      },
    });
    machine.triggerScatter();
    for (let frame = 0; frame < 8; frame++) machine.tick(0.125);
    expect(machine.selectByIndex(index)).toBe(true);

    function startPlayback() {
      expect(machine.triggerPlaySelected(cardKey)).toBe(true);
      for (let frame = 0; frame < 4; frame++) machine.tick(0.125);
      expect(machine.getSnapshot()).toMatchObject({
        phase: "PLAY", selectedSceneId: sceneId, playLocalSeconds: 0, playDurationSeconds: 5,
      });
    }

    startPlayback();
    expect(machine.tick(4.99)).toMatchObject({ phase: "PLAY", playLocalSeconds: 4.99 });
    machine.setFrozen(true);
    expect(machine.tick(10)).toMatchObject({ phase: "PLAY", playLocalSeconds: 4.99 });
    expect(completions).toEqual([]);
    machine.setFrozen(false);
    expect(machine.tick(0.01)).toMatchObject({ phase: "COLLECT", playLocalSeconds: 5 });
    expect(completions).toEqual([true]);
    for (let frame = 0; frame < 8; frame++) machine.tick(0.125);
    expect(machine.getPhase()).toBe("SELECT");
    expect(completions).toEqual([true]);

    startPlayback();
    expect(machine.tick(5.25)).toMatchObject({ phase: "COLLECT", playLocalSeconds: 5 });
    machine.triggerReformToTree();
    for (let frame = 0; frame < 8; frame++) machine.tick(0.125);
    expect(machine.getPhase()).toBe("TREE");
    expect(completions).toEqual([true, false]);
  });

  it("supports card IDs matching Object.prototype properties", () => {
    const protoRes = markSceneCollected("toString", "orbit");
    expect(protoRes.newlyLit).toBe(true);
    expect([...protoRes.collected]).toEqual(["orbit"]);
  });

  it("strips the legacy card slug when sharing from a legacy card page", () => {
    const fromLegacyRoute = buildValidatedShareCardUrl(
      {
        presetId: "douyin-rose-gold",
        revealMode: "instant",
        headline: "",
        recipient: "朋友",
        message: "圣诞快乐",
        sender: "我",
      },
      "NewId123",
      undefined,
      {
        protocol: "https:",
        hostname: "example.com",
        origin: "https://example.com",
        pathname: "/app/c/OldSlug9",
      }
    );
    expect(fromLegacyRoute.ok).toBe(true);
    if (fromLegacyRoute.ok) {
      expect(
        fromLegacyRoute.shareUrl.startsWith(
          "https://example.com/app/#card=v1."
        )
      ).toBe(true);
    }
  });
});
