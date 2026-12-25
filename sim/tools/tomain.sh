#!/bin/bash
# 把 rel 工作树快进推到主分支。主分支有新提交就先停下
cd /home/claude/w/rel; git fetch -q origin main
if [ "$(git merge-base HEAD origin/main)" != "$(git rev-parse origin/main)" ]; then echo "主分支有新提交："; git log --oneline HEAD..origin/main; git diff --stat HEAD...origin/main | tail -12; exit 3; fi
timeout 100 git push -q origin HEAD:main 2>&1 | grep -v '^remote' | sed 's#//[^@ ]*@#//***@#'; git fetch -q origin main; git log --oneline -1 origin/main; cat kaihuang-demo/party05/ver.txt; date +%H:%M:%S
