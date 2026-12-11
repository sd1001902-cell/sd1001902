#!/bin/bash
# 上线：bash tools/deploy.sh "提交说明第一行" ["更多说明"]。重新子集化字体、打包、同步源码到仓库、提交、推送、等线上生效。
set -e
cd "$(dirname "$0")/.."
python3 tools/font.py fonts/mashan.woff2 >/dev/null && python3 tools/build3.py dist/index.html
R=/home/claude/sd1001902/shanhaiqi
cp dist/index.html dist/mashan.woff2 lib/sb.js $R/   # sb.js：好友对战用的 supabase-js（进好友对战才加载）
mkdir -p $R/music $R/dev/music && cp music/*.mp3 $R/music/ && cp musicsrc/*.py $R/dev/music/   # 配乐：曲子和谱曲源码
rm -rf $R/dev/src $R/dev/tools && mkdir -p $R/dev/src $R/dev/tools
ORDER=$(python3 -c "
import re;s=open('tools/build3.py',encoding='utf8').read();print(' '.join(re.findall(r\"'([a-z0-9_]+\.js)'\", re.search(r\"\[[^\]]*'core\.js'[^\]]*\]\", s).group(0))))")
for f in $ORDER head3.html; do cp src/$f $R/dev/src/; done
for f in tools/*.js tools/*.sh tools/*.html; do cp $f $R/dev/tools/; done
for f in tools/*.py; do sed "s#os.path.join(HERE, '..', 'dist', 'index.html')#os.path.join(HERE, '..', '..', 'index.html')#" $f > $R/dev/tools/$(basename $f); done
[ -f README_dev.md ] && cp README_dev.md $R/dev/README.md
cd /home/claude/sd1001902 && git add -A shanhaiqi
printf '%s\n\n%s\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\nClaude-Session: https://claude.ai/code/session_01HFCwjiVRQF4puqHUrFidEf\n' "$1" "${2:-}" | git commit -q -F -
git fetch -q origin && git rebase -q origin/main   # 别的会话（一刀斩等）也往这个仓库推，先接上再推
git -c push.negotiate=true push origin HEAD:main 2>&1 | tail -1
SZ=$(wc -c < $R/index.html); B=https://sd1001902-cell.github.io/sd1001902/shanhaiqi
for i in $(seq 1 12); do sleep 25; curl -s "$B/?v=$RANDOM" -o /tmp/live.html; if [ "$(wc -c < /tmp/live.html)" = "$SZ" ]; then echo "live $SZ"; exit 0; fi; done; echo "not live yet ($SZ)"
