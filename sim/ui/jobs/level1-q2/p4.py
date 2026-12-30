# 第二章支线、事件、精英、秘藏、巡猎逐个做，两种选法。参数：阵营 职业 天赋系 策略 等级 组(wild/elite/find/hunt) 拍照 同伴0/1
import sys
from l1 import *
async def main():
    fac,cls,ti,pol,lv,grp,shots,mate=sys.argv[1:9];g=await boot(char=False)
    try:
        s=Play(g,pol,2,int(ti),shots=='1','q%s_%s_%s'%(grp,fac,pol));await s.start(99)
        print(await g.ev("L.mk({fac:'%s',cls:'%s',ti:%s,lv:%s,i:21})"%(fac,cls,ti,lv)))
        await g.ev("CH.qlV1={fac:CH.fac,cls:CH.cls,id:'bridge',done:{bridge:true},visits:{bridge:true,fog:true,gate:true,bamboo:true,altar:true},flags:{},wild:{},extras:{},depths:{},xpSlots:[],main:%d,part:0,clock:0,mode:2,mates:%s,mateClass:'priest',track:''},1"%(20 if grp!='hunt' else 1,'true' if mate=='1' else 'false'))
        await g.ev("(window.__r=0,QL.enter('bridge').then(x=>window.__r=1),1)");await wait(g,"window.__r&&!!G.ql",60);await asyncio.sleep(1);await s.pic('入图',10)
        keys=await g.ev("QStory.more().map(a=>[a.key,a.n,a.kind,a.done])");print('清单',J(keys))
        sel=[k for k in keys if {'wild':k[2] in('支线','事件') and k[0].startswith('w_'),'elite':k[2]=='精英','find':k[2]=='秘藏','hunt':'hunt' in k[0]}[grp]]
        for key,n,kind,dn in sel:
            a=await g.ev("[CH.lv,CH.xp,CH.gold,CH.pot,L.T()]");await g.ev("QStory.track(%s),1"%J(key));await asyncio.sleep(.1);st=await g.ev("L.st()")
            for k in range(3):
                if st['scr']=='ql' and st.get('qd') and st['qd']['btns']:await s.popup(st);st=await g.ev("L.st()")
                else:break
            s.t0=time.time();r=await s.run("!!QL.state.extras[%s]"%J(key),maxsec=99999,wall=170 if grp!='hunt' else 200,step=60)
            b=await g.ev("[CH.lv,CH.xp,CH.gold,CH.pot,L.T()]");print('## 见闻',key,n,kind,r,'前',a,'后',b,J(await g.ev("QL.state.wild[%s]||0"%J(key))),'地点',(await g.ev("L.st()")).get('z'));await s.pic('完_'+n[:8],8)
        if grp=='find':
            r=await s.ev("(QStory.track('lamp'),1)");s.t0=time.time();print('## 随身船灯',await s.run("!!QL.state.extras.lamp",maxsec=99999,wall=120),await g.ev("CH.gold"));await s.pic('船灯',20)
        print('## 卡住',s.stuck,'报错',len(g.errors),'章奖励',J(await g.ev("QL.state.xpSlots")));await s.out('p4')
    finally:await bye(g)
asyncio.run(main())
