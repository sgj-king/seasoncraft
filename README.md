# 岁时集 · 微信小程序（P0 合规与安全止血版）

## 1. 本地开发启动

```bash
# 启动后端（Node.js 18+，零第三方依赖）
cd backend
node server.mjs

# 运行后端 P0 安全与审核自动化测试
npm test
```

打开微信开发者工具导入 `miniprogram/` 目录。开发环境（`envVersion === 'develop'`）默认请求 `http://127.0.0.1:3000`。

## 2. 生产部署与环境变量

上线前必须完成以下配置：

1. 修改 `miniprogram/utils/config.js` 中 `trial` 与 `release` 的 `API_ENDPOINTS` 为**已 ICP 备案的 HTTPS 域名**，并在微信公众平台「开发管理 → 开发设置 → 服务器域名」中配置 `request`、`uploadFile`、`downloadFile` 合法域名。
2. 服务端启动时必须配置以下环境变量（`NODE_ENV=production` 下缺少自定义 `JWT_SECRET` 将拒绝启动）：

| 变量名 | 说明 |
| :--- | :--- |
| `NODE_ENV` | 生产环境设为 `production` |
| `PORT` | 监听端口（默认 `3000`） |
| `JWT_SECRET` | 随机强密钥（禁止使用默认开发密钥） |
| `WX_APPID` | 小程序 AppID |
| `WX_SECRET` | 小程序 AppSecret（用于 `jscode2session`、`msgSecCheck`、`mediaCheckAsync`） |
| `WX_CALLBACK_TOKEN` | 微信消息推送 Token（用于校验 `GET/POST /api/wx/msg-callback` 签名） |
| `PUBLIC_BASE_URL` | 对外可访问的 HTTPS 基址（用于 `mediaCheckAsync` 让微信拉取已上传图片/语音） |
| `ALLOWED_ORIGIN` | 可选 CORS 允许来源（默认生产关闭 `*`） |

3. 微信公众平台配置检查：
   - 填写《用户隐私保护指引》（声明相册、相册写入、麦克风、摄像头、头像昵称）。
   - 配置消息推送地址 `https://<你的域名>/api/wx/msg-callback`（JSON 格式）接收 `wxa_media_check` 异步结果。
   - **个人主体注意**：`miniprogram/utils/config.js` 默认关闭 `ENABLE_WALL: false`；若为个人主体，提审前建议同时从 `miniprogram/app.json` 的 `packages/together` 分包中移除 `"wall/index"`。
   - 完整环境变量模板见 [backend/.env.example](backend/.env.example)；部署后可调用 `GET /api/health` 核查 `readiness`（`wxAuthReady`、`wxSecReady`、`callbackReady`、`publicBaseReady`）是否全部为 `true`。
   - **提审微信前注意**：`packages/cover/editor/index.js` 中 `showSafeZone` 默认为 `true`（仅预览期叠加红包底盖与「開」钮，保存导出时自动剔除）；如人工审稿提示仿原生微信红包界面，将 `showSafeZone` 默认改为 `false` 即可一键切换为纯净底图预览。
