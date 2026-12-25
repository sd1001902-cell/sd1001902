#!/bin/bash
# 推一次计划，等结果，取回来：bash sim/tools/go.sh 结果目录 "这次测什么"
cd "$(git rev-parse --show-toplevel)" || exit 1
old=$(git ls-remote origin refs/heads/kh-sim-out | cut -c1-40)
git add -A sim .github/workflows/kh-sim.yml && git commit -q -m "开荒模拟 · $2" && git push -q origin kh-sim || exit 1
for i in $(seq 1 110); do sleep 5; h=$(git ls-remote origin refs/heads/kh-sim-out | cut -c1-40); [ -n "$h" ] && [ "$h" != "$old" ] && break; done
[ "$h" = "$old" ] && { echo 还没好; exit 2; }
git fetch -q origin +refs/heads/kh-sim-out:refs/remotes/origin/kh-sim-out; mkdir -p "$1"; git archive origin/kh-sim-out | tar -x -C "$1"; echo "结果在 $1"
