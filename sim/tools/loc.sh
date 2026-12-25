#!/bin/bash
# 本地小跑：loc.sh 工作树 参数 脚本…（脚本名在 farm/sim/js 下）。和多机一样，把自动补人的代码放回这份网页
w=$1;arg=$2;shift 2;t=/tmp/loc_$(basename $w)_$$;mkdir -p $t;cp $w/kaihuang-demo/party05/tests/heroic-gear-sim.cjs $t/
F=/home/claude/bal/farm/sim;js=();for x in "$@";do js+=($F/js/$x);done
python3 - $w/kaihuang-demo/party05/index.html $t/index.html $F/js/fill.txt <<'PY'
import sys
s=open(sys.argv[1],encoding='utf8').read();a='return {open,apply,replace,chatSlots};'
if 'function fill(q)' in s:b='return {open,apply,replace,chatSlots,roster,fill};'
else:b=open(sys.argv[3],encoding='utf8').read()+'\n  return {open,apply,replace,chatSlots,roster,fill};'
assert s.count(a)==1;open(sys.argv[2],'w',encoding='utf8').write(s.replace(a,b))
PY
cd $t && timeout ${T:-110} node $F/run.cjs "${js[@]}" --html=$t/index.html --arg="$arg"; r=$?; rm -rf $t; exit $r
