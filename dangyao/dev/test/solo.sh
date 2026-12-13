#!/bin/bash
# 二十八只契兽逐只单练：只买同名的往上合，看各自能撑到第几波。bash test/solo.sh [人物] [山] [每只几局]
H=${1:-nvwa}; S=${2:-1}; N=${3:-6}
ids=$(node -e "const fs=require('fs');eval(fs.readFileSync('src/00_util.js','utf8')+fs.readFileSync('src/10_data.js','utf8')+';console.log(W_KEYS.join(\" \"))')")
one() { START=$1 node test/sim.js $N $S 0 $H same | head -1 | sed "s/^.*通关 \([0-9]*\)\/[0-9]*  平均打到第 \([0-9.]*\) 波.*本命 \([0-9]*\)%.*/$1 \1 \2 \3/"; }
i=0; for id in $ids; do one $id >> /tmp/solo_$((i % 2)).txt & i=$((i + 1)); if [ $((i % 2)) = 0 ]; then wait; fi; done; wait
