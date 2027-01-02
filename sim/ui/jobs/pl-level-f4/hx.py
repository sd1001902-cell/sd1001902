import os,sys,subprocess,json,tempfile
d=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,d)
from px import patch
R=os.environ['KH_ROOT'];c=json.loads(sys.argv[2]);w=sys.argv[1]
if w!='-':
    f=tempfile.mktemp('.html');patch(R+'/index.html',f,w);c['html']=f
p=subprocess.run(['node','--max-old-space-size=900',d+'/hang2.cjs',json.dumps(c)],capture_output=True,text=True,cwd=d);print(p.stdout[-60000:]);print(p.stderr[-2500:]);sys.exit(p.returncode)
