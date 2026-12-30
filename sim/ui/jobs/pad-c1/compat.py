# 拿旧版苹果内核（微软公开的 playwright 镜像）跑一遍：compat.py 镜像标签 宽 高
import os,sys,subprocess,time,glob
from PIL import Image,ImageDraw,ImageFont
tag,W,H=sys.argv[1:4];me=os.path.dirname(os.path.abspath(__file__));OUT=os.environ['KH_OUT'];ROOT=os.environ['KH_ROOT'];t=time.time();img='mcr.microsoft.com/playwright/python:'+tag
r=subprocess.run('docker pull -q '+img,shell=True,capture_output=True,text=True,timeout=600);print('拉镜像',r.returncode,(r.stdout+r.stderr)[-200:].strip(),round(time.time()-t),'秒',flush=True)
if r.returncode:sys.exit(0)
o=OUT+'/raw';os.makedirs(o,exist_ok=True);os.chmod(o,0o777)
r=subprocess.run(['docker','run','--rm','--ipc=host','-v',ROOT+':/game:ro','-v',me+':/s:ro','-v',o+':/out',img,'bash','-c','(fc-list | grep -qi cjk || (apt-get update -qq; apt-get install -y -qq --no-install-recommends fonts-noto-cjk) >/dev/null 2>&1 || true); python3 -u /s/inner.py %s %s'%(W,H)],capture_output=True,text=True,timeout=1000);print(r.stdout[-30000:]);print(r.stderr[-1500:])
F=glob.glob('/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc');F=ImageFont.truetype(F[0],16) if F else ImageFont.load_default();L=sorted(glob.glob(o+'/*.jpg'));w=560
for i in range(0,len(L),12):
    ims=[Image.open(p).convert('RGB') for p in L[i:i+12]];h=int(ims[0].height*w/ims[0].width);S=Image.new('RGB',(3*(w+4),-(-len(ims)//3)*(h+22)),'#222');D=ImageDraw.Draw(S)
    for k,im in enumerate(ims):x,y=(k%3)*(w+4),(k//3)*(h+22);S.paste(im.resize((w,h)),(x,y+20));D.text((x+3,y),os.path.basename(L[i+k])[:-4],font=F,fill='#ffe08a')
    S.save(OUT+'/%s_%d.jpg'%(tag,i//12),quality=74)
subprocess.run('sudo rm -rf '+o+' || rm -rf '+o,shell=True);print('总用时',round(time.time()-t))
