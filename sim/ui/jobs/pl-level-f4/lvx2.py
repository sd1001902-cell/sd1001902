import os,sys,subprocess,json,tempfile
d=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,d)
from px import patch
R=os.environ['KH_ROOT'];O=os.environ['KH_OUT'];os.makedirs(O,exist_ok=True)
cls,fac,seed,var,w=sys.argv[1:6]
H=R+'/index.html'
if w!='-':H=tempfile.mktemp('.html');patch(R+'/index.html',H,w)
s=open(R+'/tests/level-posts.cjs',encoding='utf8').read()
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a);s=s.replace(a,b)
if 'E' in var:rep("    n+=equipBest(CH);\n","")
if 'J' in var:rep("    if(CH.bag.length>khBagCap(CH)-6)sellJunk(CH);\n","")
tag='%s-%s-%s'%(var.lower(),cls,w.lower().replace('-','o'));n='level-posts-%s.cjs'%tag;open(R+'/tests/'+n,'w',encoding='utf8').write(s)
inp=None
for m,g in (('south',10),('qing',20),('ridge',40)):
    t=open(f'{R}/tests/level-{m}.cjs',encoding='utf8').read().replace('./level-posts.cjs','./'+n);f=f'{R}/tests/lv-{m}-{tag}.cjs';open(f,'w',encoding='utf8').write(t)
    out=f'{O}/{cls}_{var}_{g}.json'
    a=[inp,out] if inp else [cls,out,seed,fac]
    p=subprocess.run(['node',f,H,*a],capture_output=True,text=True)
    print(p.stdout[-5000:]);print(p.stderr[-3000:],flush=True)
    if os.path.exists(out):
        c=json.load(open(out))['ch'];print('CHAR',g,json.dumps({'gold':c['gold'],'bag':len(c['bag']),'eq':c['eq'],'pot':c['pot'],'stash':len(c.get('khStash')or[])},ensure_ascii=False))
    if p.returncode:sys.exit(1)
    inp=out
