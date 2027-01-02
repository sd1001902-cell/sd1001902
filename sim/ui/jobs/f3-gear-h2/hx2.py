import os,sys,subprocess
d=os.path.dirname(os.path.abspath(__file__))
p=subprocess.run(['node','--max-old-space-size=900',d+'/hang2.cjs',sys.argv[1]],capture_output=True,text=True,cwd=d);print(p.stdout[-60000:]);print(p.stderr[-2500:]);sys.exit(p.returncode)
