# 零界协议工程维护

- 使用 TypeScript 严格模式。游戏状态放在 sim、match、abilities 模块，避免让规则依赖 DOM 或渲染帧率。
- 英雄 ID 按苍刃、雾鸦、星瞳、铁壁、灵汐排列，技能索引为英雄 ID × 4 加上 C、Q、E、X 的位置。同步更新文档与 tests/checks.mjs。
- 地图实体以 Match.blocks 为准，视觉层复用这些尺寸。更改楼梯高度时复测自动跨阶、重力和平台落点。
- 模型修改后运行 npm run models。新增 public 文件时同步更新 scripts/offline.mjs 的嵌入清单，并登记来源。
- 验证顺序为 npm ci、npm run build、npm run offline、npm test、npm run release-test。需要本机 Chrome。改动 UI 时补跑 node tests/layout.mjs。
- 不提交 node_modules、构建目录、临时截图、凭据和个人路径。每阶段在 DEVELOPMENT.md 记录实际变更，保留可恢复的提交。

桌面构建前先更新 dist，运行 desktop/build.ps1。对角色及物理改动补跑 tests/gallery.mjs 与 tests/physics.mjs。桌面回归运行 tests/desktop.mjs。Steam 配置只保留模板，禁止提交实际账号凭据、缓存、签名私钥及调试用户数据。
