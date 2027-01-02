import os,sys,subprocess,json
R=os.environ['KH_ROOT'];O=os.environ['KH_OUT'];os.makedirs(O,exist_ok=True)
cls,fac,seed=sys.argv[1:4];inp=None
for m,g in (('south',10),('qing',20),('ridge',40)):
    out=f'{O}/{cls}_{fac}_{g}.json'
    a=[inp,out] if inp else [cls,out,seed,fac]
    p=subprocess.run(['node',f'{R}/tests/level-{m}.cjs',f'{R}/index.html',*a],capture_output=True,text=True)
    print(p.stdout[-9000:]);print(p.stderr[-3000:],flush=True)
    if p.returncode:sys.exit(1)
    inp=out
