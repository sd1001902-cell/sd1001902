import os,sys,subprocess
d=os.path.dirname(os.path.abspath(__file__))
p=subprocess.run(['node',d+'/hang.cjs',sys.argv[1]],capture_output=True,text=True);print(p.stdout[-60000:]);print(p.stderr[-2500:]);sys.exit(p.returncode)
