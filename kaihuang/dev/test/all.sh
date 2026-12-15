#!/bin/bash
# 一键全套检查：合并帮手的分支以后跑这个。任何一步出错就停。
# 用法：在 kaihuang/dev 目录下  bash test/all.sh
set -e
cd "$(dirname "$0")/.."

echo "== 打包 =="
python3 build.py

echo "== 指纹（同一局跑两遍要一样）=="
node test/sim.js hash

echo "== 人物、妖物画法 =="
node test/figcheck.js | tail -n 4
node test/dycheck.js | tail -n 2

echo "== 六个职业打副本 =="
node test/sim.js dg all 1

echo "== 六个职业打第四个小副本（流波海墟，34 级） =="
DG=liubo node test/sim.js dg all 1

echo "== 六个职业打第五个小副本（北极天柜，40 级） =="
DG=tiangui node test/sim.js dg all 1

echo "== 六个职业打十人团本（幽都狱，40 级） =="
DG=youdu node test/sim.js dg all 1

echo "== 六个职业打第二个团本（天倾墟，40 级，一身幽都狱紫装；队友的装备跟着玩家） =="
DG=tianqing node test/sim.js dg all 1

echo "== 十八套天赋打副本 =="
node test/builds.js 1

echo "== 坦克位置留着挑衅（点天赋、自己换技能、老存档） =="
node test/tank.js

echo "== 六个职业练级 =="
node test/sim.js level all 1

echo "== 竞技场：指纹、低等级随机对局不报错 =="
node test/arena.js hash
node test/arena.js low 40

echo "== 精英新招：飞钩真拉一次、荒原三只精英单挑 =="
node test/pull.js | tail -n 1
node test/elite.js 2 | grep -E "——|打赢 [01]/" || true

echo "== 电脑队友的水平：经常犯错的队伍同种子两遍一致；各种水平打星陨遗迹 =="
HASH=1 node test/skill.js ruins,xiong
node test/skill.js ruins 1 none,ok,sloppy | tail -n 7

echo "== 战场：指纹、全电脑打几局不报错 =="
node test/bg.js hash
node test/bg.js sim 4

echo "== 伤害统计按来源记账：十八套天赋 + 不点天赋进北极天柜，每个人的账跟 dmg / heal 对得上（对不上就报错停下） =="
SEC=120 node test/led.js | tail -n 1; [ "${PIPESTATUS[0]}" -eq 0 ]

echo "== 全部跑完，没有报错 =="
