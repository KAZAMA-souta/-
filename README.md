# 零界协议　ZERO PROTOCOL

Windows x64 / PC 浏览器版 v0.2.0 · 单人离线 · 5 位英雄 · 2 种模式

霓虹港湾的相位环把城市撕成了两个同时运行的时间层。蓝队与赤队各自收到一份启动指令，争夺西港和东仓的同步节点。你是呼号 ZERO 的接入者。第一位夺回两个回合的接入者决定哪条时间线留下。

## 立即试玩

Windows 玩家直接运行 **ZeroProtocol.exe** 或解压 ZeroProtocol-Win64.zip 后启动。应用内有本地资源，F11 全屏，英雄页可拖动旋转、滚轮缩放、双击恢复视角。需要 .NET Framework 4.8、WebView2 Runtime x64 与 WebGL 2。当前版本未签名。设置及加载器写入 LocalAppData/ZeroProtocol。

橙色交叉框箱与青色玻璃可以打碎，破坏后同步移除碰撞并更新 AI 路径。训练场约 10 秒后复原，站在原地时延迟到让出空间。静态墙体与大货柜不可破坏。碎片使用 cannon-es 进行刚体模拟，碎片本身不阻挡角色。

网页独立版 **ZERO-PROTOCOL.html** 可直接用桌面 Chrome 打开。第一次点击启用音频。选择英雄，点击模式，选「校准训练场」或「霓虹港湾」，再按「开始游戏」。默认进入 5V5。若没有自动捕获鼠标，点击战斗画面。Esc 暂停，可返回大厅。浏览器需支持 WebGL 2，推荐横屏、键鼠和 1280×720 或更高分辨率。

## 从源码运行

建议 Node.js 22.12+ 或 24，配套 npm。进入含 package.json 的目录执行以下命令。

```sh
npm ci
npm run dev
```

打开终端显示的本机地址。开发模式使用 Vite。正式发布按以下顺序构建。

```sh
npm run build
npm run offline
npm run preview
```

- `dist/` 是静态站点，使用 HTTP 服务预览。双击版由 offline 命令单独生成。
- `npm run models` 用脚本重建 public/kit.glb，仓库已有模型，运行游戏无需重建。
- 已安装桌面 Chrome 时，`npm test` 自动启动本机开发服务并运行 Playwright；`node tests/layout.mjs` 另存布局截图。两个构建完成后可执行 `npm run release-test` 复测发布版本。
- 调试入口仅在开发模式暴露。音量、灵敏度和渲染倍率保存在本地浏览器。发行版不要求登录，也不调用外部素材服务。

## Windows 桌面构建与 SteamPipe

本仓库保存源码及资源。先运行 npm ci、npm run build，在 Windows x64 的 PowerShell 7 环境执行下列命令。构建脚本通过 NuGet 下载固定版本的 WebView2 SDK 并校验 SHA-256，调用系统 .NET Framework 编译器。打包目的地使用新的相对目录。

```powershell
.\desktop\build.ps1
node tests/desktop.mjs
.\desktop\package.ps1 -Destination ../Release-0.2.0
```

桌面测试使用 Playwright 连接测试进程的 WebView2，调试端口仅在测试启动时指定。更多检查可运行 node tests/gallery.mjs 和 node tests/physics.mjs。打包目录包含单独 EXE、普通 ZIP 与独立 SteamPipe 准备包。请阅读 [Steam 上传与审核准备](steam/README.md)。没有在此工程保存 Steam 凭据或真实应用 ID。

## 网站部署

把 **dist 内的全部文件** 原样放到 HTTPS 静态站点目录，入口为 index.html。Vite 使用相对路径，支持子目录。保留 assets、图片、NOTICE.txt 和 kit.glb 的大小写。服务器需正确返回 JavaScript 模块、CSS 及模型文件，建议对哈希脚本使用长期缓存，对 index.html、图片和 GLB 启用重新验证。部署后打开首页、进入训练场，检查资源请求和指针锁定。无需数据库或 WebSocket 进程。

## Git 版本

GitHub 的发布快照和本地分阶段历史分别维护。独立分支为 `zero-protocol`。可在当前项目运行 `git log --oneline`，或通过以下命令从交付的 bundle 在新目录恢复所有阶段。

```sh
git clone -b zero-protocol ZeroProtocol-0.2.0.bundle restored
```

从 GitHub 继续开发时请克隆 zero-protocol 分支。不要用本地独立历史强制覆盖远程分支。

## 范围与说明

采用 Three.js、TypeScript、Vite 和 Web Audio API。碰撞由项目内的运动学模块实现。角色为分段式低多边形模型，动作程序驱动。AI 使用地面网格，缺少协作战术和复杂垂直寻路。首版不含团队竞技独立规则、完整爆破和联网。

- [上手与模式规则](docs/CONTROLS.md)
- [英雄技能](docs/HEROES.md)
- [地图与动线](docs/MAP.md)
- [资源来源](docs/ASSETS.md)
- [测试与人工复核](docs/TESTS.md)
- [开发记录](DEVELOPMENT.md) · [工程维护](AGENTS.md)
