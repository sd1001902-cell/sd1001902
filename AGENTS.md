# 《开荒 · 山海行》开发交接

本规则仅用于 `sd1001902-cell/sd1001902` 仓库里的《开荒》。不要改动同仓库的其他游戏、网站或业务项目。

## 开工前

1. 先取 GitHub 主分支最新版本，阅读 `docs/kaihuang/PROGRESS.md`、`TODO.md` 和 `PROJECT.md`。需要历史时按日期查 `CHANGELOG.md`。新对话直接从档案接手，核对代码后再改。
2. 从 `kaihuang-demo/party05/README.md` 和设计档代码索引定位功能。在 05 目录执行 `node build.cjs --check`，再用 `node build.cjs --find 函数名` 查片段。修改 `src/` 后按 README 构建并回归，源码和生成的 `index.html` 一并提交。旧入口在 `kaihuang/`。不把整份 HTML、图片数据或历史日志放进对话。区分本地候选、已提交代码与实际部署。
3. 保护用户存档和手写记录。公开档案禁止写入真实存档、换机码、密钥、服务凭据、私有路径和个人信息。用独立临时角色验证。

## 每个开发阶段结束时主动执行

- 无需用户再次提醒。逐份检查四份档案，更新受影响的设计、阶段状态、已完成与未完成项、测试证据、下一步。较长任务按可验证的阶段保存进度，不等对话将满。保持进度页简短。
- 在 `PROJECT.md` 维护长期设计、程序路径及约束。在 `PROGRESS.md` 置顶实际状态、测试范围和下一步。在 `TODO.md` 勾选有证据的完成项，新增未解决问题。在 `CHANGELOG.md` 保留历史，避免重复登记同一提交。
- 每次游戏提交用一行摘要，空一行后分别写 `KH-Design: ...`、`KH-Test: ...`、`KH-Next: ...`。每项一行，说明设计或兼容性变化、实测环境与结果、下一步。未测试时写明待验内容，无设计变化时如实写明。压缩合并时保留这三行。
- 每次开发结束，把聊天里已定但无法从代码推断的规则、取消的目标、仍待验收的事项写进对应档案。单独定下方案而未改游戏文件时，直接提交更新的档案。无需翻查旧聊天即可继续工作。
- 手写内容放在自动区块外。保留 `kh:auto` 和 `kh-head` 标记。游戏代码若迁移，连同档案入口与同步脚本的监控路径一起更新。
- 推送后读回主分支核对四份档案。遇到并发更新，先取最新内容再合并，禁止强制推送。若自动同步未成功，主动补齐四份档案并复核。无权推送或验证失败时明确说明。

## 自动记录

[`kaihuang-docs.yml`](.github/workflows/kaihuang-docs.yml) 在 main 的 05 或旧版目录发生改动时运行。它调用 [同步脚本](.github/scripts/kaihuang-sync.cjs)，更新源码目录索引、入口哈希、设计、进度、测试信息和待办，并按主线提交逐条保存交接记录。只改档案不触发循环。自动任务不会推断聊天决策、运行游戏验收或代勾待办。

从仓库根目录执行 `node .github/scripts/kaihuang-sync.cjs --check` 只读检查是否落后。用 `node .github/scripts/kaihuang-sync.test.cjs` 在临时仓库回归同步逻辑。如需补跑，在完整历史的最新主分支工作副本中执行 `node .github/scripts/kaihuang-sync.cjs`，复查并仅提交这四份档案。推送后再次检查 [Actions](https://github.com/sd1001902-cell/sd1001902/actions/workflows/kaihuang-docs.yml) 和 [四份档案](docs/kaihuang/) 中对应的游戏提交。
