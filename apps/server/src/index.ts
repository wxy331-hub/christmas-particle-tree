import { createAppServer, parseTrustProxy } from "./app.js";

const portText = process.env.PORT ?? "3001";
const port = Number(portText);
if (!/^\d+$/.test(portText) || !Number.isInteger(port) || port > 65535) {
  throw new Error("PORT 必须是 0 到 65535 之间的整数");
}

const app = createAppServer({
  dbPath: process.env.DB_PATH,
  trustProxy: parseTrustProxy(process.env.TRUST_PROXY),
  staticWebDir: process.env.STATIC_WEB_DIR,
  corsOrigin: process.env.CORS_ORIGIN,
  publicShareOrigin: process.env.PUBLIC_SHARE_ORIGIN,
});

function stop() {
  void app.close().catch(error => {
    console.error("关闭服务失败", error);
    process.exitCode = 1;
  });
}

app.server.once("error", error => {
  console.error("HTTP 服务出错", error);
  process.exitCode = 1;
  stop();
});
process.once("SIGINT", stop);
process.once("SIGTERM", stop);
app.server.listen(port, () => {
  const address = app.server.address();
  console.log("圣诞树贺卡服务已监听端口", typeof address === "object" && address ? address.port : port);
});
