# 前后端接口契约与验收标准（Phase 3 Frozen Contract）

## 1. 架构与服务约定

- **后端目录**：`apps/server`（包名 `@christmas/server`）
- **运行时与存储**：Node.js `>=24.0.0`，使用内置 `node:http` 与内置 `node:sqlite`（`DatabaseSync`），默认监听端口 `PORT=3001`（可通过环境变量 `PORT` 覆盖），默认数据库文件路径 `DB_PATH=./data/christmas.sqlite`（支持测试传入 `:memory:` 或临时文件路径，启动时自动创建父目录与表结构）。
- **跨域与 JSON 规范**：
  - 所有 `/api/*` 响应头统一返回 `Content-Type: application/json; charset=utf-8`；
  - 支持开发环境跨域（`Access-Control-Allow-Origin` 默认允许本地开发源或配置源，正确响应 `OPTIONS` 预检请求，允许 `Content-Type, X-Spark-Token` 请求头，暴露 `Retry-After` 响应头）；
  - 请求体大小上限：`16 KiB`（超出返回 `413 Payload Too Large`）；非法 JSON 返回 `400 Bad Request`。
- **可选静态托管支持**：当存在环境变量 `STATIC_WEB_DIR`（或默认检测到 `../web/dist`）时，非 `/api/*` 的 `GET/HEAD` 请求可静态分发前端产物并对 `/c/:slug` 回退 `index.html`（未构建前端时不影响纯 API 服务运行）。
- **子路径预览**支持 `PUBLIC_SHARE_ORIGIN` 中的部署路径。以 `/christmas-particle-tree/` 为例，带或省略末尾斜杠都返回首页，路径下的 `assets/…` 读取静态根目录中的对应文件，`c/:slug` 回退到同一份 `index.html`。缺失的资源返回 `404`。

---

## 2. 统一错误响应结构

所有 `4xx / 5xx` 错误统一返回：

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "收件人称呼最多 24 个字符",
    "field": "recipient",
    "retryAfterSeconds": 30
  }
}
```

- `code` 枚举：
  - `INVALID_JSON`（`400`）
  - `PAYLOAD_TOO_LARGE`（`413`）
  - `VALIDATION_ERROR`（`400`，附带 `field`：`"presetId" | "revealMode" | "headline" | "recipient" | "message" | "sender" | "clientToken"`）
  - `INVALID_SLUG`（`400`，当 `:slug` 不匹配 `^[A-Za-z0-9]{6,12}$` 时返回）
  - `CARD_NOT_FOUND`（`404`，当 `:slug` 格式合法但记录不存在时返回）
  - `RATE_LIMITED`（`429`，同时设置 HTTP 响应头 `Retry-After: <seconds>` 并在 JSON `error.retryAfterSeconds` 返回正整数秒数）
  - `METHOD_NOT_ALLOWED`（`405`）
  - `NOT_FOUND`（`404`，未知 `/api/*` 路径）
  - `INTERNAL_ERROR`（`500`）

---

## 3. 字符计数与字段校验规则（前后端严格同构）

所有字符串字段先执行 `.trim()`（去除首尾空白；`message` 内部换行统一归一化 `\r\n -> \n`，禁止包含 `\u0000-\u0008\u000B\u000C\u000E-\u001F` 控制字符）。

使用 `new Intl.Segmenter("zh", { granularity: "grapheme" })` 统计 `.trim()` 后的**用户感知字符数（Grapheme Clusters）**（例如汉字、ASCII 字母、组合 Emoji `🎄` 或 `👨‍👩‍👧` 均计为 `1` 个字符）：

| 字段 | 必填 | 默认值（空字符串或缺省时） | 清洗后字符数上限 | 校验失败错误文案（`error.message`） |
| :--- | :--- | :--- | :--- | :--- |
| `presetId` | 选填 | `"douyin-rose-gold"` | 枚举：`"douyin-rose-gold" \| "midnight-amber" \| "aurora-snow"` | `"不支持的主题配色"` |
| `revealMode` | 选填 | `"instant"`（兼容 V1 缺省请求；前端新建表单默认传 `"summon"`） | 枚举：`"instant" \| "summon"` | `"不支持的呈现方式"` |
| `headline` | 选填 | `"Merry Christmas"` | `0..36`（清洗后为空串则回落 `"Merry Christmas"`；禁止换行） | 超长：`"画面主标题最多 36 个字符"` |
| `recipient` | **必填** | — | `1..24`（禁止换行） | 为空：`"请填写收件人称呼"`；超长：`"收件人称呼最多 24 个字符"` |
| `message` | **必填** | — | `1..160`（允许 `\n`，最多 6 行） | 为空：`"请填写祝福内容"`；超长：`"祝福内容最多 160 个字符"` |
| `sender` | 选填 | `""`（空串表示不署名） | `0..24`（禁止换行） | 超长：`"署名最多 24 个字符"` |

`message` 在 160 个扩展字素簇以内（含 160）且最多 6 行时通过长度与行数校验。公网链接另按编码后的完整 URL 计算长度。

---

## 4. 接口明细

### 4.1 `GET /api/health`
检查服务与 SQLite 连接健康状态。
- **Response `200 OK`**：
  ```json
  {
    "status": "ok",
    "sqlite": "ready",
    "timestamp": "2026-12-01T10:45:00.000Z"
  }
  ```

### 4.2 `GET /api/presets`
返回官方三套 3D 圣诞树主题元数据。
- **Response `200 OK`**：
  ```json
  {
    "presets": [
      {
        "id": "douyin-rose-gold",
        "name": "原片樱粉流金",
        "description": "复刻原视频的浅玫瑰粉与银白树身、粉白螺旋丝带与暖金漩涡星盘",
        "isDefault": true
      },
      {
        "id": "midnight-amber",
        "name": "黑金琥珀星盘",
        "description": "暖香槟金树身配流金丝带与深琥珀色同心星环",
        "isDefault": false
      },
      {
        "id": "aurora-snow",
        "name": "初雪极光银蓝",
        "description": "冰晶银蓝树身配月白流光丝带与冷银极光星盘",
        "isDefault": false
      }
    ]
  }
  ```

### 4.3 `POST /api/cards`
创建一张不可变定制圣诞树贺卡并生成唯一短码 `slug`（8 位随机 Base62 字符串 `[A-Za-z0-9]{8}`，碰撞自动重试）。
- **限流规则**：按客户端 IP 滑动窗口限流（默认每 `60` 秒最多 `12` 次创建请求，可通过构造参数配置以便单测验证 `429` 与 `Retry-After`）。
- **Request Body**：
  ```json
  {
    "presetId": "douyin-rose-gold",
    "revealMode": "summon",
    "headline": "Merry Christmas",
    "recipient": "阿宁",
    "message": "愿今年冬天的每一片星光都落在你肩上，圣诞快乐🎄",
    "sender": "小周"
  }
  ```
- **Response `201 Created`**：
  ```json
  {
    "card": {
      "slug": "k9Xm2pQ7",
      "presetId": "douyin-rose-gold",
      "revealMode": "summon",
      "headline": "Merry Christmas",
      "recipient": "阿宁",
      "message": "愿今年冬天的每一片星光都落在你肩上，圣诞快乐🎄",
      "sender": "小周",
      "sparkCount": 0,
      "viewCount": 0,
      "createdAt": "2026-12-01T10:45:12.000Z"
    },
    "sharePath": "/c/k9Xm2pQ7",
    "shareHash": "#card=v1.eyJ2IjoxLCJpZCI6Ims5WG0ycFE3IiwicHJlc2V0SWQiOiJkb3V5aW4tcm9zZS1nb2xkIiwicmV2ZWFsTW9kZSI6InN1bW1vbiIsImhlYWRsaW5lIjoiTWVycnkgQ2hyaXN0bWFzIiwicmVjaXBpZW50Ijoi6Zi_5a6BIiwibWVzc2FnZSI6IuaEv-S7iuW5tOWGrOWkqeeahOavj-S4gOeJh-aYn-WFiemDveiQveWcqOS9oOiCqeS4iu-8jOWco-ivnuW_q-S5kPCfjoQiLCJzZW5kZXIiOiLlsI_lkagifQ",
    "publicShareUrl": null
  }
  ```
  *(注：`GET /api/cards/:slug` 返回的 `card` 对象同样包含 `revealMode: "instant" | "summon"`；对已有旧 SQLite 库若缺 `reveal_mode` 列须自动平滑迁移补列 `DEFAULT 'instant'`。)*

- `sharePath` 指向数据库中的贺卡。`shareHash` 包含完整的 V1 贺卡内容，其中 `id` 等于本次创建的 `card.slug`。
- 示例使用默认配置，`publicShareUrl` 为 `null`。配置公网基址后，该字段为 `publicShareOrigin + shareHash`。总长恰好 1800 个字符时允许创建，超长时在 SQLite 写入前返回 `400 VALIDATION_ERROR`，`error.field` 为 `"message"`，`error.message` 为 `"链接超出 N 个字符，请精简文字或表情"`。其中 `N = 完整 URL 长度 - 1800`。

### 4.4 `GET /api/cards/:slug`
按短码读取定制贺卡详情并原子递增 `viewCount`（`+1`）。若附带可选查询参数或请求头 `X-Spark-Token: <clientToken>`（合法格式 `^[A-Za-z0-9_-]{8,64}$`），同时返回 `viewerHasSparked: boolean` 以便同一浏览器刷新后恢复“星光已送达”状态！
- **校验**：
  - `:slug` 不匹配 `^[A-Za-z0-9]{6,12}$` -> 返回 `400 INVALID_SLUG`（`error.message: "贺卡链接格式有误，请向发送者确认"`）。
  - 记录不存在 -> 返回 `404 CARD_NOT_FOUND`（`error.message: "未找到这张定制贺卡"`）。
- **Response `200 OK`**：
  ```json
  {
    "card": {
      "slug": "k9Xm2pQ7",
      "presetId": "douyin-rose-gold",
      "headline": "Merry Christmas",
      "recipient": "阿宁",
      "message": "愿今年冬天的每一片星光都落在你肩上，圣诞快乐🎄",
      "sender": "小周",
      "sparkCount": 3,
      "viewCount": 15,
      "createdAt": "2026-12-01T10:45:12.000Z"
    },
    "viewerHasSparked": false
  }
  ```

### 4.5 `POST /api/cards/:slug/spark`
收件人为这张圣诞树贺卡点亮一颗星（幂等计数）。
- **幂等与限流规则**：
  - 请求体（或 `X-Spark-Token` 头）传入 `clientToken`（必填，匹配 `^[A-Za-z0-9_-]{8,64}$`；缺失或格式不合法返回 `400 VALIDATION_ERROR`，`field: "clientToken"`）。
  - SQLite 维护 `card_sparks(slug, client_token, created_at)` 唯一复合主键 `(slug, client_token)`：
    - 若同一 `(slug, client_token)` **已经点亮过**，**不报错、不消耗限流配额、不重复累加 `sparkCount`**，直接幂等返回 `200 OK`（`"alreadySparked": true`，返回当前最新 `sparkCount`），彻底解决超时重试重复计数问题！
    - 若为首次点亮，先检查 IP 限流（默认每 `60` 秒最多 `30` 次新点亮请求，超限返回 `429 RATE_LIMITED` 与 `Retry-After`），通过后在单个 SQLite 事务内插入 `card_sparks` 并更新 `cards.spark_count = spark_count + 1`，返回 `200 OK`（`"alreadySparked": false`）。
- **Request Body**：
  ```json
  {
    "clientToken": "tok_9f8e7d6c5b4a3210"
  }
  ```
- **Response `200 OK`**：
  ```json
  {
    "slug": "k9Xm2pQ7",
    "sparkCount": 4,
    "viewerHasSparked": true,
    "alreadySparked": false
  }
  ```

---

### 4.6 `GET /api/share-config`

服务启动时读取 `PUBLIC_SHARE_ORIGIN`。缺省、空串或纯空白时，响应中的 `publicShareOrigin` 为 `null`，`shareProtocol` 和 `maxShareUrlLength` 分别为 `"card-v1"` 和 `1800`。非空值须为完整的 HTTPS URL，可包含端口和部署子路径。解析时去除首尾空白，保留路径，将末尾统一为一个 `/`。

带用户名、密码、查询串或片段的配置会导致启动报错。主机名为 `localhost`、以 `.local` 结尾，或 IP 为 `127.0.0.1`、`0.0.0.0`、`::1`、`::`、`10.0.0.0/8`、`172.16.0.0/12`、`192.168.0.0/16` 时也会报错。

配置为 `https://wxy331-hub.github.io/christmas-particle-tree` 时，`GET` 返回 `200 OK` 和以下 JSON。`OPTIONS` 按统一 CORS 规则返回 `204 No Content`。

```json
{
  "publicShareOrigin": "https://wxy331-hub.github.io/christmas-particle-tree/",
  "shareProtocol": "card-v1",
  "maxShareUrlLength": 1800
}
```

### 4.7 无状态分享片段 `#card=v1.<base64url>`

1. 将以下八个字段组成紧凑 JSON 对象，按 UTF-8 转为字节，再用 URL 安全的 Base64 字母表（`A–Z a–z 0–9 _ -`）编码，省略末尾的 `=` 填充，并在开头加上 `#card=v1.`。

   | 字段 | V1 要求 |
   | --- | --- |
   | `v` | 数字 `1` |
   | `id` | 6 至 24 个 ASCII 字符，匹配 `^[A-Za-z0-9_-]{6,24}$` |
   | `presetId`、`revealMode` | 字符串，使用第 3 节的主题和呈现方式枚举 |
   | `headline`、`recipient`、`message`、`sender` | 字符串，使用第 3 节的文本规则。空署名编码为 `""` |

2. 解码接受原始片段或含片段的完整 URL。先检查从 `#` 起的原始片段，含前缀最多 2400 个字符。超限返回 `{ ok: false, reason: "INVALID_PAYLOAD" }`。长度合规的其他数字版本（如 `#card=v2.…`）返回 `{ ok: false, reason: "UNSUPPORTED_VERSION" }`。
3. V1 解码检查 base64url、UTF-8、JSON、版本、ID 和全部必需字段，再用建卡规则校验并规范化字段。成功返回 `{ ok: true, card }`，其中 `card` 包含上表八个字段。编码损坏或字段非法均返回 `{ ok: false, reason: "INVALID_PAYLOAD" }`。

收件人可以直接从片段还原祝词。浏览器请求页面时只向服务器发送 `#` 之前的地址，持有完整链接的人可以解码其中的贺卡文字。

未配置公网基址时，建卡仍返回 `shareHash`，仅完整公网 URL 受 1800 字符限制。含大量组合 Emoji 的祝词即使符合 160 字素上限，也可能生成超过 2400 字符解码上限的片段。

---

## 5. 验收标准清单

1. **后端验收（`apps/server`）**：
   - `pnpm --filter @christmas/server typecheck` 零错误；
   - `pnpm --filter @christmas/server test` 自动化测试全部通过，覆盖：健康检查、预设列表、创建成功与默认值回填、Emoji/中文 `Intl.Segmenter` 边界长度校验（如 24 个 `🎄` 通过、25 个拒绝；纯空白拒绝）、非法 `slug` `400` 与不存在 `404`、幂等重复 `spark` 只计 1 次、`X-Spark-Token` 状态恢复、超大数据包 `413`、创建与点亮 `429` + `Retry-After` 响应头。
   - V3 分享用例覆盖祝词 160/161 字素边界、基址解析与预检、配置查询、建卡分享字段、1800 字符链接边界及拒绝前后数据库记录数、V1 往返与错误分类、子路径静态资源与分享页回退。
2. **共享 3D 引擎与双前端验收（`packages/tree-engine`、`apps/static-card`、`apps/web`）**：
   - 几何与时间轴单测验证：圆锥半径随高度单调收窄、螺旋丝带累计转角为 `2π × 4.75` 且顶端收束入星心、树底 `1.00R–1.15R` 暗带密度显著低于主亮环、`renderAt(0)` 与 `renderAt(10)` 状态一致；
   - 版本 A（`apps/static-card`）零后端请求、零按钮遮挡、花体字本地打包加载、桌面与手机竖屏取景完整；
   - 版本 B（`apps/web`）完整跑通定制抽屉、实时预览、草稿隔离、短链生成、收件人打开 `/c/:slug` 零错色闪烁、幂等点亮星光、八音盒开关、手势旋转自动回正及 `404`/`429` 边界态。
