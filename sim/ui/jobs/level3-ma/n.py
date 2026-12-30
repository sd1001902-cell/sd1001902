# 云端：无画面跑一个号。参数一：剧本 JSON；参数二（可省）：接着玩的角色文件名
import subprocess,sys,os,json
d=os.path.dirname(os.path.abspath(__file__));o=os.environ['KH_OUT'];a=['node','--max-old-space-size=3000',d+'/l3.cjs',sys.argv[1]]+([d+'/'+sys.argv[2]] if len(sys.argv)>2 else [])
p=subprocess.run(a,env={**os.environ,'OUTF':o+'/r.json'},stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True)
print(p.stdout[-60000:]);sys.exit(p.returncode)
