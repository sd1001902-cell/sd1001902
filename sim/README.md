# 平衡模拟（只在 kh-sim 分支）

推送到 `kh-sim` 就会借 GitHub 的 20 台机器一起跑模拟，结果写到 `kh-sim-out` 分支。不改游戏，不合并到主分支。

- `plan.json`：测哪几个版本（按提交号取 `index.html`）、打哪些首领、每格打多少场。
- `shard.cjs`：一台机器领自己那一份。`collect.cjs`：合并结果。`run.cjs`：无画面跑游戏，只用内存存档，不联网。
- `js/`：打团本（raid + rv）、打秘境（ks3）、打木桩（lib + dm）、站死和提升箭头的检查。
