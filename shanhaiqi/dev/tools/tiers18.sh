#!/bin/bash
# 四档一起量：刚抽到（核心零阶）、核心二阶、全养满、全养满带三只通用。用法：TUNE='{...}' bash tools/tiers18.sh 场数 [只量哪几只，逗号隔开]
N=${1:-12}; ONLY=${2:-}
cd "$(dirname "$0")/.."
( CORE=0 node tools/core18.js $N max $ONLY > /tmp/t_f0.txt; CORE=2 node tools/core18.js $N max $ONLY > /tmp/t_f2.txt ) &
( node tools/core18.js $N max $ONLY > /tmp/t_mx.txt; WILD=1 node tools/core18.js $N max $ONLY > /tmp/t_w.txt ) &
wait
for f in f0 f2 mx w; do echo "== $f"; cut -c1-60 /tmp/t_$f.txt; done
