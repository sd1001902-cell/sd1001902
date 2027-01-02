import os,sys,subprocess,time
d=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,d)
from px import patch
R=os.environ['KH_ROOT'];w=sys.argv[1]
if w!='-':patch(R+'/index.html',R+'/index.html',w)
for t in 'posts-rules-test posts-walk-test posts-city-test posts-gate-test posts01-14-test posts01-23-test posts-south posts-qing posts-ridge posts-ridge-trips posts-beast posts-budget eco-loot-test eco-bag-test eco-loot50-test eco31-loot-test world-automation-test auto-roll-test arrival-test ai-gear-test independent-gear-test gear-upgrade-test orange2-gear-test meeting-gear-test bot-level-fit-test posts-ridge-corner posts-ridge-ui'.split():
    a=time.time()
    try:p=subprocess.run(['node','tests/'+t+'.cjs','index.html'],cwd=R,capture_output=True,text=True,timeout=400);print(t,'通过' if p.returncode==0 else '没过 '+(p.stderr or p.stdout)[-700:].replace('\n',' / '),round(time.time()-a),flush=True)
    except subprocess.TimeoutExpired:print(t,'超时',flush=True)
