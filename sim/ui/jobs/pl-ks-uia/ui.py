import sys
from kh import *
part=sys.argv[1];W,H=(int(sys.argv[2]),int(sys.argv[3])) if len(sys.argv)>3 else (844,390)
AFF={'taotie':'ksFeast','xiangliu':'ksPool','xingtian':'ksRage','bifang':'ksFire','kunhua':'ksKun','jiuying':'ksCast'}
HOOK="""(()=>{window.__sv=[];const f=ksEvents;ksEvents=(G,e)=>{if(window.__want&&e.k===window.__want)window.__got=(window.__got||0)+1;window.__sv.push(e.k);return f(G,e)};return 1})()"""
async def txt(g,sel):return await g.ev("(document.querySelector('%s')?.innerText||'').replace(/\\s+/g,' ').slice(0,1500)"%sel)
async def main():
    g=await boot(cls='mage',tree=0,gear='T3',w=W,h=H)
    try:
        if part=='panel':
            await g.ev("CH.keystone={dg:'xiong',lv:9,wk:weekKey(Date.now())};CH.ksBest={};for(const d of KS_DG)CH.ksBest[d]={lv:8,time:500,inTime:true,limit:720};CH.ksScore=ksScore(CH);CH.ksWeekBest=null;CH.ksChest={lv:9,wk:20261228};saveGame()")
            await city(g);await g.ev("openMeetKs(()=>enterCity());1");await asyncio.sleep(1);S=[]
            S.append(await g.shot('p_apps'));print('申请页',await txt(g,'#s-meet'))
            for t in('visitors','find'):
                await g.ev("(()=>{const b=[...document.querySelectorAll('#s-meet [data-ms-act=\"kstab\"]')].find(b=>b.dataset.v==='%s');b&&b.click();return !!b})()"%t);await asyncio.sleep(.6);S.append(await g.shot('p_'+t));print(t,await txt(g,'#s-meet'))
            print('按钮',await g.ev("[...document.querySelectorAll('#s-meet [data-ms-act]')].map(b=>b.dataset.msAct+':'+(b.innerText||'').replace(/\\s+/g,' ').slice(0,14)).slice(0,60)"))
            # 第一辆车
            await g.ev("(()=>{const b=[...document.querySelectorAll('#s-meet .ms-list button')][0];b&&b.click();return 1})()");await asyncio.sleep(.5);S.append(await g.shot('p_car'));print('车',await txt(g,'#s-meet'))
            await g.ev("ksChestPick();1");await asyncio.sleep(.6);S.append(await g.shot('p_chest'));print('宝箱',await txt(g,'#pbody'))
            sheet(S,'panel_%d'%W,2,800)
        if part=='war':
            a=sys.argv[4];dg=sys.argv[5];lv=12
            print('进',await keystone(g,dg,lv,[a]));await g.ev("uiShow('');PAUSED=false;1");await wait(g,"G.tk&&khAtlas(G)?1:0",60);await g.ev(CLOCK);await g.ev(HOOK)
            await g.ev("khLeadSet(3);setAuto(true);window.__want='%s';window.__got=0;1"%AFF[a]);S=[await g.shot('w_%s_0'%a)];n=0
            for k in range(900):
                r=await g.ev("(()=>{__fr(6);return [window.__got,SCREEN,G.state,+G.t.toFixed(1),G.tw.pullCue?.stage||'']})()")
                if isinstance(r,dict):print(r);break
                if r[0]>n:
                    n=r[0];await g.ev("__fr(9);1");S.append(await g.shot('w_%s_%d'%(a,n)));await g.ev("__fr(45);1");S.append(await g.shot('w_%s_%db'%(a,n)))
                    if len(S)>=5:break
                if r[2]!='play':break
            print(a,dg,'事件',n,'到',r);sheet(S,'war_%s'%a,2,844)
        if part=='wheel':
            await keystone(g,'xiong',12,['taotie']);await g.ev("uiShow('');PAUSED=false;1");await wait(g,"G.tk&&khAtlas(G)?1:0",60);await g.ev(CLOCK);await g.ev("__fr(60);1");S=[await g.shot('o_0')]
            b=await g.ev("(()=>{const l=khWheelLayout(G);return [l.btn.x,l.btn.y,l.keys.map(k=>[k.key,k.x,k.y])]})()");print(b)
            async def tap(x,y,i):await g.ev("__pt('down',%d,%f,%f),__fr(2),__pt('up',%d,%f,%f),__fr(2),1"%(i,x,y,i,x,y))
            await tap(b[0],b[1],11);S.append(await g.shot('o_open'));K={k[0]:k for k in b[2]}
            await tap(K['pull3'][1],K['pull3'][2],12);await g.ev("__fr(20);1");S.append(await g.shot('o_pull3'));print('点拉三组',await g.ev("[khLeadCount(),G.tw.chain&&G.tw.chain.ids,G.khOrder?.note?.msg,G.auto,G.khBasic]"))
            for k in range(200):
                r=await g.ev("(()=>{__fr(6);return G.tw.chain?.phase||''})()")
                if r=='packed':break
            await g.ev("__fr(12);1");S.append(await g.shot('o_packed'));await tap(b[0],b[1],13);await tap(K['focus'][1],K['focus'][2],14);print('没选怪点集火',await g.ev("G.khOrder?.note?.msg"));S.append(await g.shot('o_focus'))
            await tap(b[0],b[1],15);await tap(K['skip'][1],K['skip'][2],16);print('绕行',await g.ev("[G.khOrder?.note?.msg,G.tw.skip&&[...G.tw.skip]]"));await g.ev("__fr(10);1");S.append(await g.shot('o_skip'));sheet(S,'wheel_%d'%W,2,844)
        if part=='end':
            await g.ev("CH.keystone={dg:'xiong',lv:12,wk:weekKey(Date.now())};saveGame();G=null;uiShow('');ksStart(ksApplicants().length?(()=>{const ids=[];for(const r of ksNeedRoles()){const c=ksApplicants().find(a=>a.r===r&&!ids.includes(a.i));c&&ids.push(c.i)}return ids})():null);1")
            await wait(g,"SCREEN==='play'&&!!G&&G.tk&&khAtlas(G)?1:0",60);await g.ev(CLOCK);await g.ev("khLeadSet(3);setAuto(true);1");S=[]
            for k in range(1400):
                r=await g.ev("(()=>{for(let i=0;i<30;i++){tickG(G);if(G.state!=='play'||G.ks.done)break;twContext(G);metaEvents();G.ev.length=0}return [SCREEN,G.state,+G.t.toFixed(0),!!G.ks.done]})()")
                if isinstance(r,dict):print(r);break
                if r[3] or r[1]!='play':break
            print('打完',r);S.append(await g.shot('e_last'))
            for k in range(8):await g.ev("__fr(30);1");S.append(await g.shot('e_%d'%k))if k in(0,3,7) else None
            print('结算',await txt(g,'#pbody'),await txt(g,'#pbtns'),await g.ev('SCREEN'));sheet(S,'end',2,844)
        print('报错',g.errors[:4])
    finally:await bye(g)
asyncio.run(main())
