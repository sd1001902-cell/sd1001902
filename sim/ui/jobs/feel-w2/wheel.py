# 技能盘每种状态各截一张（只截右下角），再拼成一张。参数：组名
import sys
from fk import *
SET=sys.argv[1]
S={ # 名字: (职业,主修,满级装备,要做的事)
'mage':('mage',0,[('平时',''),('按下炎弹',"__pt('down',5,HUD.btn[0].x,HUD.btn[0].y);__fr(1)"),('打不出去抖一下',"P.gcd=.9;__tapk(1,1);__fr(3)"),('冷却',"for(const k in P.cds)P.cds[k]=0;P.cds.m_blink=8.4;P.cds.m_phoenix=33;P.cds.m_ring=1.6"),('公共冷却',"P.gcd=1.1"),('没蓝',"P.res=0"),('该放炎爆（连珠）',"P.hot=1"),('读条',"__tapk(0,2);__fr(30)"),('怪在读能断的条',"const u=G.byId[P.target];u.bc={n:'啄火',id:'x',t:.6,dur:2.4,intr:1,sk:{}}"),('倒下',"P.alive=false;P.hp=0"),('晕住',"P.stun=3"),('基础自动角标',"G.khBasic=true"),('爆发生效',"__tapk(-3,2);__fr(12)"),('爆发冷却',"P.cds[P.sk[SK_SLOTS]]=64"),('药水：残血有药',"P.pot=5;P.hp=P.hpMax*.3"),('药水：冷却',"P.pot=5;P.potCd=30;P.hp=P.hpMax*.3")]),
'war':('warrior',1,[('平时',''),('怪残血，斩杀',"const u=G.byId[P.target];u.hp=u.hpMax*.15"),('怒气不够',"P.res=0"),('猝死免费',"P.khSuddenUntil=G.t+7"),('嘲讽提示',"G.r3={tauntMe:1};G.raid=true"),('橙装触发',"")]),
'rog':('rogue',2,[('连击点 0',"P.cp=0"),('连击点 3',"P.cp=3"),('连击点 5',"P.cp=5"),('能量不够',"P.res=0")]),
'low':('mage',0,[('5 级',"")]),
'low2':('warrior',0,[('9 级',"")])}
async def main():
    cls,tr,L=S[SET];lv={'low':5,'low2':9}.get(SET,40);g=await boot(cls,tr,'T3',lv=lv)
    try:
        await kit(g);await g.ev(DUMMY);await go(g,'waste');await fr(g,40);im=[];k=await g.ev('CSSH/LH')
        if lv<40:await g.ev(E("CH.sk=undefined;return 1") if False else '1');P('技能栏',await g.ev("G.bar.map((id,i)=>[id,G.player.sk[i]?1:0,SK[id]&&SK[id].lv])"))
        for n,js in L:
            r=await g.ev(E("khReleaseControls();setAuto(false);G.khBasic=false;const P=G.player;P.alive=true;__dummy([[%d,0]]);%sP.hot=0;P.stun=0;P.potCd=0;P.khSuddenUntil=0;P.autoT=20;__fr(4);%s;__fr(1);return 1"%(60 if cls in('warrior','rogue') else 200,FULL,js)))
            if r!=1:P(n,'摆不出来',str(r)[:200]);continue
            im.append(await g.shot('w_%s_%d'%(SET,len(im)),92,dict(x=555,y=130,width=289,height=260)));P(n,'提示',await g.ev("[FX.toast&&FX.toast.s,FX.banner&&FX.banner.s]"));await g.ev(E("khReleaseControls();G.raid=undefined;G.player.alive=true;__fr(2);return 1"))
        sheet(im,'wheel_'+SET,4,440,[n for n,_ in L][:len(im)])
        for f in im:os.remove(f)
        await g.shot('wfull_'+SET)
        P('  报错',await g.ev(FAULT),g.errors[:3])
    finally:await bye(g)
asyncio.run(main())
