# 资源清单与使用说明

|文件或模块|来源与范围|
|---|---|
|public/port.png|本项目用 OpenAI 图像生成工具生成的港湾概念画，复用于大厅、天空与地图预览|
|public/heroes.png、blade.png|同一工具为本项目生成的五人头像图集与苍刃透明立绘。其余四人使用图集放大展示|
|public/range.jpg|本项目在 Chrome 内渲染的训练场截图|
|public/mark.svg、src/abilities.ts、src/ui.ts|原创几何标志、20 项技能路径、按钮图标，代码绘制|
|public/kit.glb|scripts/models.mjs、scripts/agents.mjs 通过 Three.js 基础几何体与 GLTFExporter 构建，含五套角色与六种装备|
|src/port.ts、src/actors.ts|程序生成地图、地面、发光字、指示标记与效果|
|src/sound.ts|Web Audio 振荡器、噪声与滤波实时合成，无采样文件|
|字体|调用设备系统字体，未打包字库|

发行代码使用 Three.js 及其附带模块。保留 MIT 许可原文于 public/NOTICE.txt，构建时复制至 dist，离线版也内嵌该声明。Vite、TypeScript、Playwright、Prettier 和类型包用于构建、检查与测试，依赖版本记录在 package-lock.json。没有从参考游戏提取模型、音频、地图、角色或图标。

v0.2.0 引入 cannon-es 用于碎片刚体，许可随 public/CANNON.txt 分发。Windows 桌面宿主使用 Microsoft.Web.WebView2 1.0.4370.26 的 WinForms、Core 和 x64 Loader，许可保存在 desktop/WebView2-LICENSE.txt。打包脚本将三项声明汇入 ThirdParty.txt。desktop/Game.ico 由本项目标志生成。Steamworks SDK 未捆绑。

生成图按所用服务适用条款使用。此清单记录来源，不保证素材排他性，不代表完成商标核查或授予第三方额外的开源许可。
