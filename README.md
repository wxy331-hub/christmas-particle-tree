# 3D 粒子圣诞树 · 纯静态纯享版 & 全栈手势互动版（V2）

复刻抖音热门 3D 粒子圣诞树效果（4.75 圈粉白流光丝带、圆锥星尘树体、树顶五角星、带树底暗带留白的金色漩涡星盘与 10 秒无缝飘雪循环），并融合 **本机摄像头隔空手势操控、四阶渐进生长着色器与星种封印贺卡** 创新体验。

## 工程目录结构

- `packages/tree-engine`：共享 Three.js / WebGL 2 粒子渲染引擎（面积/体积无偏圆锥采样、等弧长丝带收束、背侧朝向亮度衰减、四阶渐进显现遮罩与生长光锋 `setRevealProgress(p)`、手势缩放与微转偏移接口、三点投影自适应取景、10 秒确定性时钟 `renderAt(seconds)`、帧率监测自动降档与分主题 SVG 静态回退海报）。
- `apps/static-card`：**版本 A · 纯静态纯享版**（零后端请求、零按钮面板、固定 27° 俯角 10 秒无缝循环；访问 `/?intro=1` 可观看 6 秒零按钮渐进生长开场）。
- `apps/web`：**版本 B · 全栈手势互动版**（同源本地打包 MediaPipe `HandLandmarker` WASM 与模型，支持五指张开放大/握拳聚拢缩小、掌心微转视角、拇指食指轻捏摘星爆流光、右上角粉金手部星座灵镜、星轨进度滑杆、Web Audio 合成八音盒、以及 `summon` 星种封印贺卡 `/c/:slug` 解封互动）。
- `apps/server`：Node.js 24 内置 `node:http` + `node:sqlite` 后端服务（零外部数据库进程依赖，同构 `Intl.Segmenter` 字符校验、`revealMode: "instant" | "summon"` 及旧库平滑迁移、滑动窗口限流 `Retry-After`、`(slug, client_token)` 幂等点亮与静态前端一体托管）。

## 本地启动与对比体验

环境要求：`Node.js >= 24.0.0`、`pnpm >= 11`

```bash
# 1. 全量类型检查、71 项单测与生产构建
pnpm typecheck
pnpm test
pnpm build

# 2. 启动【版本 A：纯静态纯享版】（http://localhost:4173 ，开场生长演示：http://localhost:4173/?intro=1）
pnpm preview:static

# 3. 启动【版本 B：全栈手势互动版】（一体托管前端与 SQLite API：http://localhost:3001）
node apps/server/dist/index.js
```
