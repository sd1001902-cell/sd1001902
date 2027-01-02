import os,sys,subprocess,json
R=os.environ['KH_ROOT'];O=os.environ['KH_OUT'];os.makedirs(O,exist_ok=True)
cls,fac,seed,var=sys.argv[1:5]
s=open(R+'/tests/level-posts.cjs',encoding='utf8').read()
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a);s=s.replace(a,b)
if 'E' in var:rep("    n+=equipBest(CH);\n","")            # 从不点「换上更好的」
if 'T' in var:rep("for(let i=0;i<t.max;i++)if(talAdd(CH,t.id))n++;else break;",";") # 从不点天赋
if 'J' in var:rep("    if(CH.bag.length>khBagCap(CH)-6)sellJunk(CH);\n","") # 从不卖杂物
n='level-posts-%s-%s.cjs'%(var.lower(),cls);open(R+'/tests/'+n,'w',encoding='utf8').write(s)
inp=None
for m,g in (('south',10),('qing',20),('ridge',40)):
    t=open(f'{R}/tests/level-{m}.cjs',encoding='utf8').read().replace('./level-posts.cjs','./'+n);f=f'{R}/tests/lv-{m}-{var.lower()}-{cls}.cjs';open(f,'w',encoding='utf8').write(t)
    out=f'{O}/{cls}_{var}_{g}.json'
    a=[inp,out] if inp else [cls,out,seed,fac]
    p=subprocess.run(['node',f,f'{R}/index.html',*a],capture_output=True,text=True)
    print(p.stdout[-9000:]);print(p.stderr[-3000:],flush=True)
    if os.path.exists(out):
        c=json.load(open(out))['ch'];print('CHAR',g,json.dumps({'gold':c['gold'],'bag':len(c['bag']),'eq':c['eq'],'pot':c['pot'],'loot':len(c.get('khLoot')or[])},ensure_ascii=False))
    if p.returncode:sys.exit(1)
    inp=out
