#!/bin/bash
# 每只契兽单练（只买同名的），看能打到第几波： test/solo.sh [局数] [山] [难度] [人物]
N=${1:-4}; S=${2:-0}; D=${3:-0}; H=${4:-huangdi}
for w in fenghuang jinwu huodou zhulong leishen yingzhao yinglong jimeng qinyuan bashe zhen qizhong feilian luan dafeng yuqiang bingyi xuanniao tianwu xuanming zheng luwu kaiming xuanwu dangkang chenghuang zouwu baize; do
  printf "%-11s " $w; START=$w node test/sim.js $N $S $D $H same | head -1 | sed -E 's/^[^:]*: //; s/用时.*击杀/击杀/; s/魂玉.*倒在/倒在/'
done
