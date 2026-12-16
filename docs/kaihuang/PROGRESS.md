# 开荒 · 山海行｜开发进度

[设计](PROJECT.md) · [进度](PROGRESS.md) · [待办](TODO.md) · [变更](CHANGELOG.md)

## 最近一次游戏提交

<!-- kh:auto -->
2026-12-16 · [`afdddcf4`](https://github.com/sd1001902-cell/sd1001902/commit/afdddcf4ec1ff42ce54d064f3514e7cab2aa070f)　开荒 05 · 接入原 Supabase，支持手机电脑持续同步、断网补传和冲突保护

验证记录 · 独立测试角色在原 Supabase 双向读写和补传通过。手机及电脑模拟界面与离线冲突测试通过，54 组装备、10 组轨迹、73 幅画面对比一致。
<!-- /kh:auto -->

## 从这里接手

- 以 [GitHub 主分支](https://github.com/sd1001902-cell/sd1001902/tree/main/kaihuang-demo/party05) 的 05 为准。先查[待办](TODO.md)和[设计与代码索引](PROJECT.md#代码索引)，需要追溯时再按提交查[变更](CHANGELOG.md)。不依赖旧聊天和拆分前的行号。
- 2026-12-16 确认维持幽都狱、天倾墟、永夜王庭三个十人本，暂不扩到第四本。保留 Supabase 持续同步、临时换机和本地备份。没有待执行的删档或删入口操作。
- **下一项待验证**为实体 iPhone 和电脑上的切后台、强制关闭及断网恢复。此前已核对 Pages 发布。新玩法优化尚未定案。

## 如何继续开发

在 `kaihuang-demo/party05/` 执行 `node build.cjs --check`，用 `node build.cjs --find 函数名` 查目标模块。只读相关片段，修改 `src/` 后重建并按 [README](../../kaihuang-demo/party05/README.md#构建和校验) 运行回归。保留网址、资源路径、存储键和旧档兼容性。

每个阶段按[仓库交接规则](../../AGENTS.md)更新四份档案。区分提交、部署、实测三种状态。顶部以最近游戏提交为准，以下验收只适用于标明的版本。

## 2026-12-16 · 05 云存档发布验收

[原试玩入口](https://sd1001902-cell.github.io/sd1001902/kaihuang-demo/party05/) 的网页已回读，Git 文件哈希为 `f3a17a31725516bc64b7c5168e600e5fcd88a7cb`，与本次构建一致。原版入口及原存储键未更换。

- 在原设备进入「存档与换机 → 云存档」，等「已同步」后查看 KH05 云存档码。另一端输入并预览、确认绑定一次。换设备前先看同步状态。
- 在独立存储区用线上代码连接原 Supabase，验证两名测试角色、装备、天赋、公会、坐骑和周进度完整取回，反向同步和断网重试通过。未读取玩家数据。
- Chromium 手机触控与桌面模拟环境已直连真实 Supabase，通过配对、双向同步、离线保存和重新联网补传。模拟并行写、过期预览、丢失回执、损坏密文、旧标签和导入回滚均通过。
- 下一步在实体 iPhone 和电脑验证后台强制关闭后续传，核对不同浏览器的存储空间。完整记录见[验收清单](TODO.md)。

[该版验收记录](https://github.com/sd1001902-cell/sd1001902/commit/2e80eb923229af70aba9194d06cca3d5dd3e8a61) · [该版 Pages 发布](https://github.com/sd1001902-cell/sd1001902/actions/runs/49822920986)
