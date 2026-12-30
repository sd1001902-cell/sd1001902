# 同一台手机、同样的镜头，各处地面到底清不清楚：每处拍一张，裁正中一块原始像素拼成一张，并算清晰度。参数：第几组
from kh import *
import traceback,numpy as np
SC=[('钟塔城','south','bell'),('扶桑营','south','sun'),('松风村','south','pine'),('桃溪村','south','peach'),('陨星荒原','south','waste'),('倒悬星河','south','hollow'),
 ('青岚泽芦荡','marsh','reed'),('青岚泽听雨村','marsh','village'),('青岚泽水下','marsh','sub'),('幽都山松雪驿','ridge','youshan:s01'),('幽都山风炉镇','ridge','youshan:s08'),('幽都山冰镜湖','ridge','youshan:s10'),('涿鹿长角原','ridge','zhuolu:g04'),('涿鹿伏雷原','ridge','zhuolu:g17')],[
 ('五人本 凶水泽','five','xiong'),('秘境 凶水泽','ks','xiong'),('五人本 黑水玄宫','five','xuangong'),('秘境 黑水玄宫','ks','xuangong'),('五人本 流波海墟','five','liubo'),('秘境 流波海墟','ks','liubo'),('五人本 北极天柜','five','tiangui'),('秘境 北极天柜','ks','tiangui'),('秘境 星陨遗迹','ks','ruins')],[
 ('幽都狱','raid','youdu'),('天倾墟','raid','tianqing'),('永夜王庭','raid','night'),('竞技场','pvp','arena'),('战场','pvp','bg')]
def acu(im):
    """清晰度：把图缩到一半再放回来，丢掉的细节占全部细节的比例（越糊越接近 0）"""
    a=im.convert('L');w,h=a.size;x=np.asarray(a,float);y=np.asarray(a.resize((w//2,h//2),Image.LANCZOS).resize((w,h),Image.BICUBIC),float);z=np.asarray(a.resize((w//8,h//8),Image.LANCZOS).resize((w,h),Image.BICUBIC),float)
    return round(float(((x-y)**2).mean()/(((x-z)**2).mean()+1e-6)),4)
async def main():
    k=int(sys.argv[1]);dev=sys.argv[2] if len(sys.argv)>2 else 'ph';g=await boot('mage',0,'T3',quiet=False,**(dict(w=844,h=390,dpr=3) if dev=='ph' else dict(w=1180,h=820,dpr=2)));parts=[]
    await g.ev(E("for(const [k,v] of [['raid','3'],['night',NT_HERO_GUIDE],['dg','1'],['field','1']])localStorage.setItem('kh_party05_tut_'+k,v);SAVE.set.snd=0;SND_ON=false;CH.qd.q11=1;return 1"));print('画质',await g.ev("[SAVE.set.quality,SAVE.set.low]"))
    for n,kd,a in SC[k]:
        try:
            await hud(g,True)
            if kd=='south':await south(g,a)
            elif kd=='marsh':await marsh(g,a,0)
            elif kd=='ridge':z,p=a.split(':');await ridge(g,z,p)
            elif kd=='five':await five(g,a)
            elif kd=='ks':await keystone(g,a,8,['taotie']);await wait(g,"khAtlas(G)&&!khAtlas(G).loading?1:0",45)
            elif kd=='raid':await raid(g,a,True)
            elif a=='arena':await arena(g)
            else:await bg(g)
            await asyncio.sleep(3);await hud(g,False)
            # 队友和怪都挪走，只留自己，镜头正对
            await g.ev(E("for(const u of G.units)if(u!==G.player){u.x+=5000;u.px=u.x}CAM.x=G.player.x;CAM.y=G.player.y-20;return 1"));await asyncio.sleep(.35)
            p=await g.shot('z_'+n.replace(' ','_'),q=95);im=Image.open(p).convert('RGB');W,H=im.size;print('清 '+J([n,await g.ev("[CV.width,CV.height,+PXS.toFixed(2),khSamplePerf.mode,khSamplePerf.step,SCREEN]"),im.size,'左',acu(im.crop((W//2-760,H//2-60,W//2-160,H//2+340))),'右',acu(im.crop((W//2+160,H//2-60,W//2+760,H//2+340)))]),flush=True);parts.append((n,p))
        except Exception:traceback.print_exc()
    print('报错',J(g.errors[:4]),J(await g.ev("khFaults().map(r=>[r.where,r.n,r.text.slice(0,200)])")));await bye(g)
    cw,ch=640,420;cols=3;s=Image.new('RGB',(cols*(cw+4),-(-len(parts)//cols)*(ch+4)),'#222');F=font(24)
    for i,(n,p) in enumerate(parts):
        im=Image.open(p).convert('RGB');W,H=im.size;c=im.crop((W//2-cw//2+90,H//2-ch//2+30,W//2+cw//2+90,H//2+ch//2+30));d=ImageDraw.Draw(c);d.rectangle((0,ch-34,d.textlength(n,font=F)+12,ch),fill='#000');d.text((6,ch-34),n,font=F,fill='#ffe08a');s.paste(c,(i%cols*(cw+4),i//cols*(ch+4)))
    s.save(OUT+'/crop%d_%s.jpg'%(k,dev),quality=90)
    for n,p in parts:
        im=Image.open(p);im.save(p,quality=80)
asyncio.run(main())
