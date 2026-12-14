# ZERO PROTOCOL · Windows x64 上传准备包

**试玩**　完整解压后双击 content/ZeroProtocol.exe。安装目录可只读，设置、运行时配置及加载器位于用户的 LocalAppData/ZeroProtocol。游戏不需要 Node.js、浏览器标签、Steam 客户端或网络连接。本包是独立 Win64 应用，未签名。系统需具备 .NET Framework 4.8、Microsoft Edge WebView2 Runtime x64、支持 WebGL 2 的图形驱动。发行前在干净 Windows 设备上验证，若目标设备缺少运行时，应在发行方案中安排安装并测试。[微软运行时下载](https://developer.microsoft.com/microsoft-edge/webview2/)

## SteamPipe

1. 通过 [Steamworks 合作伙伴流程](https://partner.steamgames.com/doc/gettingstarted/onboarding) 完成注册，创建应用，准备有效的 AppID 和 Windows DepotID。GitHub 仓库与这两个 ID 无关。
2. 解压 SteamPipe 包，在其根目录打开 PowerShell。运行下列命令，按提示分别填入这两个十进制数字。脚本只生成配置，不登录、上传或发布。

```powershell
.\scripts\Configure.ps1
```

也可以手动复制 scripts/app_build.template.vdf，替换两个 ID 占位符，将 __PREVIEW__ 替换为 1 进行预览，上传用 0。只映射 content 内的 EXE 与使用说明及许可。output 用于缓存和日志，不能放入 content。

3. 按 [SteamPipe 官方上传说明](https://partner.steamgames.com/doc/sdk/uploading) 使用 Steamworks SDK 的 ContentBuilder 与有权限的账号。在 SteamCMD 登录后执行下列命令，路径换成解压后的实际绝对路径。

```text
run_app_build "D:\ZeroProtocol\scripts\app_build_preview.vdf"
```

检查 output 清单。需要上传测试构建时，对 app_build_upload.vdf 使用同一命令。未配置 SetLive，不会自动选择上线分支。账号凭据、SDK、SteamCMD 和真实 ID 均不随包分发。

4. 在 Steamworks 中设置 Windows 启动项为 ZeroProtocol.exe，平台 Windows 64 位。确认 Depot 与测试包关联。在测试分支从 Steam 客户端全新下载验证启动、全屏、鼠标捕获、音频、暂停、退出与离线模式。此构建不含 Steam 成就、云存档、联机或 Steam 认证集成。
5. 完成商店资料、内容问卷及审核。按 [内容调查说明](https://partner.steamgames.com/doc/gettingstarted/contentsurvey) 如实说明开发期间使用生成式工具制作的英雄插画、场景概念画以及相关玩家可见素材。运行中的对战 AI 是本地规则程序，无实时生成服务。发行前复核素材权利、产品名称与各地区要求。

当前交付验证覆盖桌面 EXE、本地 ZIP 解压和 VDF 模板变量替换，尚未通过实际 SteamCMD 后端预览、上传、Steam 客户端安装或 Valve 审核。
