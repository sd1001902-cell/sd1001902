# 第二章：从北桥走过去，主线二十步走完（天然升级或直接 20 级看全部步骤）。参数：阵营 职业 天赋系 策略 起始等级 拍照 [做支线0/1] [真存档文件]
import sys
from l1 import *
async def main():
    fac,cls,ti,pol,lv,shots=sys.argv[1:7];more=sys.argv[7] if len(sys.argv)>7 else '0';sv=sys.argv[8] if len(sys.argv)>8 else ''
    g=await boot(char=False)
    try:
        s=Play(g,pol,2,int(ti),shots=='1','qing_%s_%s'%(fac,pol));await s.start(4242)
        if sv:
            txt=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),sv),encoding='utf8').read();print('读真存档',await g.ev("(()=>{const x=JSON.parse(%s);x.chars.forEach(c=>SAVE.chars.push(c));SAVE.cur=0;CH=SAVE.chars[0];return [CH.name,CH.lv,CH.cls,CH.southV1.story.i]})()"%J(txt)))
        else:print(await g.ev("L.mk({fac:'%s',cls:'%s',ti:%s,lv:%s,i:21})"%(fac,cls,ti,lv)))
        await g.ev("(South.enter('waste'),1)");await wait(g,"!!G&&!!G.pine&&!!G.pine.nativeGame",40);await asyncio.sleep(1.5)
        await s.pic('过桥前');r=await s.run("!!G&&!!G.ql",maxsec=99999,wall=200);print('过北桥',r,J(await g.ev("L.st()")));await s.settle(60);await s.pic('到青岚泽',20)
        s.t0=time.time();r=await s.run("!!G&&!!G.ql&&QL.state.main>=20&&(CH.lv>=20||%s)"%('true' if int(lv)>=20 else 'false'),maxsec=99999,wall=1000,step=90)
        st=await s.ev("L.st()");print('结束',r,J(st),'卡住',s.stuck,'用时',round(time.time()-s.t0));await s.pic('主线结束',10)
        print('##SUM',J(await g.ev("({lv:CH.lv,kills:CH.kills,flags:QL.state.flags,xpSlots:QL.state.xpSlots,extras:QL.state.extras,visits:QL.state.visits,depths:QL.state.depths,clock:QL.state.clock,t:L.T()})")))
        await s.out('p3');print('##SAVE',await g.pg.evaluate("window.__ev('JSON.stringify(SAVE)')"))
    finally:await bye(g)
asyncio.run(main())
