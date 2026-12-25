#!/bin/bash
# 全部主修手感对照：lzall.sh 工作树 输出名 [core com]
S='"warrior0","warrior1","warrior2","paladin0","paladin1","paladin2","hunter0","hunter1","hunter2","rogue0","rogue1","rogue2","priest0","priest1","priest2","mage0","mage1","mage2"'
T=900 /home/claude/bal/fm/loc.sh $1 "{\"gear\":[\"T3\"],\"specs\":[$S],\"seeds\":3,\"secs\":150}" lib.js h.js lz5.js > /tmp/lzall_$2.txt 2>&1
T=900 /home/claude/bal/fm/loc.sh $1 "{\"gear\":[\"T1\"],\"core\":0,\"com\":0,\"specs\":[$S],\"seeds\":3,\"secs\":150}" lib.js h.js lz5.js >> /tmp/lzall_$2.txt 2>&1
echo 完 > /tmp/lzall_$2.done
