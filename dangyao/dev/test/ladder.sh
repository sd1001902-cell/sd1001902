#!/bin/bash
# 五座山各跑一轮，只打印每座山的通关数：bash test/ladder.sh [每个人物几局] [难度] [策略]
N=${1:-2}; D=${2:-0}; P=${3:-syn}
run() { node test/sim.js $N $1 $D all $P | tail -1 | sed "s/^/山$1 /"; }
run 0 > /tmp/lad0 & run 1 > /tmp/lad1 & wait
run 2 > /tmp/lad2 & run 3 > /tmp/lad3 & wait
run 4 > /tmp/lad4
cat /tmp/lad0 /tmp/lad1 /tmp/lad2 /tmp/lad3 /tmp/lad4
