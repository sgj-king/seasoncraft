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

## 2. 微信云托管 3 个月免费试用部署（推荐，免买服务器与 HTTPS 域名）

代码已原生适配微信云托管（自动识别 `WX_CLOUDRUN=1`、`MYSQL_ADDRESS`、`x-wx-openid`、免 `access_token` 开放接口服务与对象存储 `cloud://`）：

1. **开通与建库**：登录微信云托管控制台（`cloud.weixin.qq.com`）开通免费试用，记录环境 ID（如 `prod-xxx`）；确认环境已开启 **Serverless MySQL**（开启自动暂停），并开启**开放接口服务**（无需再配 `WX_SECRET`）。
2. **上传 20 款封面图至对象存储**：在云托管「对象存储」根目录直接拖入 `backend/public/covers` 整个文件夹（保持目录为 `/covers/...`），设置读权限为「所有用户可读」，记下任意一张图的 `cloud://环境ID.存储桶ID` 前缀（或 COS HTTPS 域名）。
3. **部署后端服务**：新建服务名 `seasoncraft`，关联 GitHub 仓库，**目标目录填 `backend`**、端口填 `80`，**实例最小副本数设为 `0`**（空闲自动缩容省配额），环境变量仅需填写：
   - `JWT_SECRET`：随机 32 位以上强密钥
   - `MYSQL_ADDRESS` / `MYSQL_USERNAME` / `MYSQL_PASSWORD` / `MYSQL_DATABASE`（可直接绑定云托管内网数据库或按提示填入；容器启动后会自动创建 `sc_kv` 表）
   - 建议**关闭服务公网访问**（仅走微信私有链路 `callContainer`，省公网流量费且防刷）。
4. **绑定消息推送**：在云托管「微信令牌 / 消息推送」将 `wxa_media_check` 异步回调指向服务 `seasoncraft` 的 `/api/wx/msg-callback`（内网带 `x-wx-source` 头直通）。
5. **切换前端开关**：打开 [miniprogram/utils/config.js](miniprogram/utils/config.js)，修改 `CLOUDRUN`：
   ```js
   const CLOUDRUN = {
     enabled: true,
     env: '你的云托管环境ID',
     service: 'seasoncraft',
     coverBase: 'cloud://你的环境ID.你的存储桶ID', // 末尾不加 /
     forceInDev: false
   };
   ```
   本地开发（`develop`）依然自动连 `http://127.0.0.1:3000`；上传体验版/正式版自动切微信云托管。

## 3. 传统自有服务器部署与环境变量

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
