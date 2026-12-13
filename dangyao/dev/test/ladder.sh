#!/bin/bash
# 各座山跑一轮，只打印通关数：bash test/ladder.sh [每个人物几局] [难度] [策略] [从第几座山] [到第几座山]
N=${1:-2}; D=${2:-0}; P=${3:-syn}; A=${4:-0}; B=${5:-9}
run() { node test/sim.js $N $1 $D all $P | tail -1 | sed "s/^/山$1 /" | cut -c1-36 > /tmp/lad$1; }
i=$A; while [ $i -le $B ]; do run $i & j=$((i + 1)); if [ $j -le $B ]; then run $j & fi; wait; i=$((i + 2)); done
i=$A; while [ $i -le $B ]; do cat /tmp/lad$i; i=$((i + 1)); done
