# 集合石自己挑人开秘境：手动打一半、全自动打一半。参数：职业 系 装备 层数 本 策略(frost/melee) 手动到几成
from vt import *
import random
C,TI,GR,LV,DG,POL,HALF=sys.argv[1],int(sys.argv[2]),sys.argv[3],int(sys.argv[4]),sys.argv[5],sys.argv[6],float(sys.argv[7])
ORE="const o1=khOrangeId(ch.cls,%d),o2=khOrangeComId(ch.cls);for(const id of [o1,o2]){const s=ITEM[id].slot;ch.eq[s]=id;ch.khFinds=ch.khFinds||{};ch.khFinds[id]={at:Date.now(),source:'老号'}};%s"
async def main():
    ex=ORE%(TI,"ch.khOrT={[o1]:3,[o2]:3};" if GR=='H3' else '')+"ch.keystone={dg:'%s',lv:%d,wk};"%(DG,LV)
    if GR=='H3':ex+="ch.ksBest={ruins:{lv:17,time:640,inTime:true},xiong:{lv:17,time:688,inTime:true},tiangui:{lv:16,time:701,inTime:true},xuangong:{lv:16,time:690,inTime:true},liubo:{lv:17,time:699,inTime:true}};"
    g,a=await vet(C,TI,GR,extra=ex)
    try:
        await login(a);await a.shot('city')
        await a.tt('集合石',root='#ui');await asyncio.sleep(.4);await a.fr(.4);await a.tt('秘境',root='#s-meet',exact=True);await a.fr(.4)
        a.log('挑人',*await pick5(a));await a.shot('team');a.log(await a.txt('#s-meet',500))
        await a.tt('开始',root='#s-meet',after=.2);a.log('载入真秒',await loaded(a),await a.st());await a.fr(.6);await a.shot('in')
        await auto_to(a,'hand');await a.fr(.5);await a.shot('hand');await a.texts()
        gone=0;last='';lastshot=0;pulls=[];t0=time.time();tp=0;idle=0
        while time.time()-t0<float(os.environ.get('LIM','1000')):
            s=await a.st()
            if s.get('SCREEN')!='play':
                a.log('离开战斗',s);await a.shot('page');b=await a.btns('#ui');a.log([x[0] for x in b])
                if any('本区重来' in x[0] for x in b):
                    a.log('团灭',await a.txt('#pbody',900));await a.fr(3);await a.tt('本区重来',root='#ui',after=.8);continue
                break
            if not s.get('ks'):break
            sup=s['ks'][3]
            if sup>=HALF*10000 and s['auto'][0] is False:
                a.log('换全自动，镇压',sup,s);await a.shot('before_auto');await auto_to(a,'full');await a.fr(.4);await a.shot('auto')
            hand=not s['auto'][0]
            foes=await a.ev("H.foes().length")
            if hand and not foes:
                # 开地图，点「前往」让队伍走过去
                await a.hit("(b=>({x:b.x+(b.w||0)/2,y:b.y+(b.h||0)/2}))(HUD.map)",after=.3)
                if idle<3:await a.shot('map')
                w=await a.ev(E("const b=twMapButtons.find(b=>b.id==='walk');return b?[b.x+b.w/2,b.y+b.h/2]:twMapButtons.map(b=>[b.id,b.room,b.x|0,b.y|0])"))
                if isinstance(w,list) and len(w)==2 and not isinstance(w[0],list):
                    await a.pt('down',9,*w);await a.fr(.08);await a.pt('up',9,*w);a.taps+=1;await a.fr(.2)
                else:a.log('地图上没有前往键',w)
                if await a.ev("HUD.mapBig"):await a.hit("({x:LW*.5,y:LH-6})",after=.2)
                await a.ev("H.run(12,null,20,()=>H.foes().length>0)");idle+=1
                if idle<3:await a.shot('walk')
                if not await a.ev("H.foes().length") and idle>25:a.log('走不动了',await a.st());await a.shot('stuck');break
                continue
            idle=0
            if hand:await a.ev("H.run(5,H.%s,12,()=>!H.foes().length)"%POL)
            else:await a.ev("H.run(6,null,15)")
            s=await a.st();now=s.get('t',0)
            if now-lastshot>(22 if hand else 40) or (s.get('boss') and not str(s['boss'][0]) in last):
                lastshot=now;last+=str((s.get('boss') or [''])[0]);await a.shot(('手' if hand else '自')+'%d'%now)
            if int(now/30)!=tp:tp=int(now/30);a.log(s,'按键',await a.ev("H.press"),'躲',await a.ev("H.dodge"),'死',await a.ev("H.deaths"))
        a.log('打完',await a.st(),await a.errs());await a.fr(1.5);await a.shot('end')
        T=await a.texts();print('画布上的字',len(T))
        for x in T:
            if len(x[0])>=5:print('  ',x)
        out=await ui_walk(a,14,stop=lambda s:False,pref=['需求','换上','确认更换','收下','放弃用不上的','贪婪','下一件','分配结果','坐骑掷点','继续'],read=3)
        await a.shot('result');print(await a.txt('#pbody',1500));print(await a.btns('#ui'))
        r=await a.ev(E("const e=[...document.querySelectorAll('#s-pop .scroll,#pbody')].map(e=>[e.className||e.id,e.scrollHeight,e.clientHeight]);return e"));print('要不要往下滑',r)
        await a.ev(E("for(const e of document.querySelectorAll('#s-pop .scroll,#pbody'))e.scrollTop=9999;return 1"));await a.shot('result2')
        await a.tt('回城',root='#ui',after=.5);await asyncio.sleep(1.5);await a.fr(1.5);await a.shot('back');a.log(await a.st(),await a.txt('#s-city',500))
        await a.fr(25);await a.shot('back2');print('红点',await a.ev("[...document.querySelectorAll('#ui .dot,#cbar .dot')].filter(e=>e.getBoundingClientRect().width>0).map(e=>(e.closest('button')||e.parentElement).innerText.trim().slice(0,12))"))
        print(await a.ev("[CH.keystone,CH.khShards,CH.khOrTry,CH.ksWeekBest,CH.bag.map(i=>ITEM[i].n+ITEM[i].il),CH.gold]"))
        for t in ['好友','公会']:
            await a.tt(t,root='#cbar,#s-city',after=.6);await a.shot('after_'+t);print(t,await a.txt('#ui>.on,#s-bonds,#s-soc',700));await a.tt('×',root='#ui',after=.4,quiet=True)
        await a.tt('碎片',root='#ui',after=.8);await a.shot('orange');print((await a.txt('#s-pop',900)));print(await a.btns('#s-pop'))
        r=await a.tt('升到二阶',root='#s-pop',after=.6,quiet=True) or await a.tt('升阶',root='#s-pop',after=.6,quiet=True);await a.shot('orange2');print(await a.txt('#s-pop',400));print(await a.btns('#s-pop'))
        a.log('结束',await a.errs())
    finally:await bye(g)
asyncio.run(main())
