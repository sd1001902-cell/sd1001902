#!/bin/bash
# 把候选版推到 kh-rc，用 4 台机器跑全量自带测试，等结果
cd ${1:-/home/claude/w/rel}; sha=$(git rev-parse HEAD); git push -q --force origin HEAD:refs/heads/kh-rc 2>&1 | grep -v '^remote' | sed 's#//[^@ ]*@#//***@#'
cd /home/claude/bal/farmb; old=$(git ls-remote origin refs/heads/kh-sim-b-out | cut -c1-40)
echo "{\"title\":\"候选版自带测试\",\"shards\":4,\"versions\":{\"m\":{\"ref\":\"$sha\"}},\"tasks\":[{\"name\":\"test\",\"ver\":\"m\",\"kind\":\"test\",\"sec\":12}]}" > sim/plan.json
echo > /dev/null; git add -A sim .github; git commit -q --allow-empty -m "开荒模拟 · 候选版自带测试 ${sha:0:7}"; t0=$(date +%s); git push -q origin kh-sim-b 2>&1 | grep -v '^remote' | sed 's#//[^@ ]*@#//***@#'
ok=; for i in $(seq 1 ${2:-100}); do sleep 5; h=$(git ls-remote origin refs/heads/kh-sim-b-out | cut -c1-40); [ "$h" = "$old" ] && continue; git fetch -q origin +refs/heads/kh-sim-b-out:refs/remotes/origin/kh-sim-b-out; git show origin/kh-sim-b-out:plan.json | grep -q "$sha" && { ok=1; break; }; old=$h; done
[ -z "$ok" ] && { echo 还没好; exit 2; }
 git show origin/kh-sim-b-out:test.txt | python3 -c "
import sys,json
T=[json.loads(l) for l in sys.stdin if l.startswith('{')]
print('测试',len(T),'过',sum(t['ok'] for t in T))
for t in T:
    if not t['ok']:print('没过',t['test'],t.get('tail','')[-700:])
sys.exit(0 if T and all(t['ok'] for t in T) else 1)"; r=$?; echo "用了 $(( $(date +%s)-t0 )) 秒"
exit $r
