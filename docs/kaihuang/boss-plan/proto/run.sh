#!/bin/bash
# 跑小样：无画面，只用内存存档，不联网。在仓库根目录里：
#   git worktree add ../khsim origin/kh-sim      # 模拟工具在 kh-sim 分支，取一次就行
#   bash docs/kaihuang/boss-plan/proto/run.sh ../khsim '<参数>' 脚本...
# 例子：
#   鸓乘风    run.sh ../khsim '{"n":10}' yd_lei.js
#   蜚枯地    run.sh ../khsim '{"n":10,"vs":[{"m":6,"gap":8,"warn":3.5,"pct":0.025}]}' yd_fei.js
#   饕餮入腹  run.sh ../khsim '{"n":8,"vs":[{"hp":0.011,"pct":0.02}]}' yd_tao.js
#   共工斜天  run.sh ../khsim '{"n":6,"gear":"T2","pick":1,"up":0.25,"pol":["old","block","pair","hold"]}' tqlib.js gg.js
#   犀渠斗牛  run.sh ../khsim '{"n":3}' tqlib.js xq.js
#   女妖三声  run.sh ../khsim '{"n":2,"cls":[["mage",1],["hunter",0]]}' nt3.js
#   伪王偷招  run.sh ../khsim '{"n":3,"on":1,"cls":[["mage",1]]}' nt4.js
# 每个脚本认哪些参数，看脚本开头几行。
set -e
here=$(cd "$(dirname "$0")" && pwd); root=$(git -C "$here" rev-parse --show-toplevel)
sim=$(cd "$1" && pwd)/sim; arg=$2; shift 2
t=$(mktemp -d); trap 'rm -rf "$t"' EXIT
cp "$root/kaihuang-demo/party05/tests/heroic-gear-sim.cjs" "$t/"
python3 - "$root/kaihuang-demo/party05/index.html" "$t/index.html" "$sim/js/fill.txt" <<'PY'
import sys
s=open(sys.argv[1],encoding='utf8').read();a='return {open,apply,replace,chatSlots};'
b='return {open,apply,replace,chatSlots,roster,fill};' if 'function fill(q)' in s else open(sys.argv[3],encoding='utf8').read()+'\n  return {open,apply,replace,chatSlots,roster,fill};'
assert s.count(a)==1;open(sys.argv[2],'w',encoding='utf8').write(s.replace(a,b))
PY
js=("$sim/js/raid.js"); for x in "$@"; do js+=("$here/$x"); done
cd "$t" && node "$sim/run.cjs" "${js[@]}" --html="$t/index.html" --arg="$arg"
