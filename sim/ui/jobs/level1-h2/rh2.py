# 云端：一台机器并行跑几趟无画面。参数：任务清单文件名 序号...
import sys,json,os,subprocess,time
D=os.path.dirname(os.path.abspath(__file__));L=json.load(open(os.path.join(D,sys.argv[1])));ps=[];env=dict(os.environ);r=env['KH_ROOT']
nm=[p for p in (os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(r))),'nm','node_modules'),) if os.path.isdir(p)]
if nm:env['NODE_PATH']=nm[0]
for k in sys.argv[2:]:
    a=dict(L[int(k)]);a['out']='/tmp/o_%s.json'%a['name'];ps.append((a,subprocess.Popen(['node','--max-old-space-size=2500',os.path.join(D,os.environ.get('H','h2.cjs')),json.dumps(a,ensure_ascii=False)],env=env,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True)))
for a,p in ps:
    o,_=p.communicate();print('##RUN',a['name'],o.strip()[-1800:])
    try:x=json.load(open(a['out']));print('##OUT',a['name'],json.dumps(x,ensure_ascii=False))
    except Exception as e:print('没存下',a['name'],e)
