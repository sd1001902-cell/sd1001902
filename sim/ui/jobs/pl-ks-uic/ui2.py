import sys
from kh import *
part=sys.argv[1]
SIL="""(()=>{for(let i=0;i<%d;i++){tickG(G);if(G.state!=='play'||(G.ks&&G.ks.done)||G.result)break;if(%s)break;twContext&&G.tw&&twContext(G);metaEvents();G.ev.length=0}return [SCREEN,G.state,+G.t.toFixed(0),!!(G.ks&&G.ks.done),G.result||'',(()=>{const b=G.units.find(e=>e.team===1&&e.kind==='boss'&&e.combat&&e.alive);return b?[b.mob,+(b.hp/b.hpMax).toFixed(2)]:0})(),Object.values(G.tw?.bossGroups||{}).filter(i=>G.tw.beaten[i]).length]})()"""
async def txt(g,sel):return await g.ev("(document.querySelector('%s')?.innerText||'').replace(/\\s+/g,' ').slice(0,1800)"%sel)
async def faults(g):print('故障记录',await g.ev("khFaults().slice(-4).map(r=>[r.where,r.scr,r.at,r.boss,r.sec,r.n,String(r.text||r.msg||r.e||JSON.stringify(r)).slice(0,500)])"))
async def main():
    g=await boot(cls='warrior' if part in('ptank','pheal0') else 'priest' if part=='pheal' else 'mage',tree=0,gear='T3')
    try:
        if part=='end':
            await g.ev("CH.keystone={dg:'xuangong',lv:10,wk:weekKey(Date.now())};saveGame();G=null;uiShow('');ksStart((()=>{const ids=[];for(const r of ksNeedRoles()){const c=ksApplicants().find(a=>a.r===r&&!ids.includes(a.i));c&&ids.push(c.i)}return ids})());1")
            print('进',await wait(g,"SCREEN==='play'&&!!G&&G.tk&&khAtlas(G)?1:0",60));await g.ev(CLOCK);await g.ev("khLeadSet(3);setAuto(true);1")
            last="Object.values(G.tw.bossGroups).filter(i=>G.tw.beaten[i]).length>=2&&G.units.some(e=>e.team===1&&e.kind==='boss'&&e.combat&&e.alive&&!e.sumBy&&e.hp<e.hpMax*.06)"
            for k in range(1400):
                r=await g.ev(SIL%(30,last))
                if r[3] or r[1]!='play' or (r[5] and r[6]>=2 and r[5][1]<.07):break
            print('快死',r);S=[await g.shot('e0')]
            for k in range(120):
                r=await g.ev("(()=>{__fr(10);return [!!G.ks.done,G.state,SCREEN]})()")
                if r[0]:break
            print('打完',r)
            for k,n in enumerate((6,30,60,90,120)):
                await g.ev("__fr(%d);1"%n);S.append(await g.shot('e%d'%(k+1)));print(n,await g.ev("[G.state,SCREEN,PAUSED]"))
            print('结算',await txt(g,'#pbody'),'|',await txt(g,'#pbtns'));sheet(S,'end',2,844);await faults(g)
        if part=='end5':
            print('进',await five(g,'xuangong'));await wait(g,"G.tk&&khAtlas(G)?1:0",60);await g.ev(CLOCK);await g.ev("setAuto(true);1")
            last="G.units.some(e=>e.team===1&&e.kind==='boss'&&e.combat&&e.alive&&!e.sumBy&&e.hp<e.hpMax*.08)&&Object.values(G.tw?.bossGroups||{}).filter(i=>G.tw.beaten[i]).length>=2"
            for k in range(1400):
                r=await g.ev(SIL%(30,last))
                if r[4] or r[1]!='play' or (r[5] and r[6]>=2 and r[5][1]<.09):break
            print('快死',r);S=[await g.shot('f0')]
            for k in range(160):
                r=await g.ev("(()=>{__fr(10);return [G.state,G.result||'',SCREEN]})()")
                if r[0]!='play':break
            print('打完',r)
            for k,n in enumerate((6,30,60,90,120)):
                await g.ev("__fr(%d);1"%n);S.append(await g.shot('f%d'%(k+1)));print(n,await g.ev("[G.state,SCREEN,PAUSED]"))
            print('结算',await txt(g,'#pbody'),'|',await txt(g,'#pbtns'));sheet(S,'end5',2,844);await faults(g)
        if part=='meet':
            await g.ev("CH.keystone={dg:'xiong',lv:14,wk:weekKey(Date.now())};CH.ksBest={};for(const d of KS_DG)CH.ksBest[d]={lv:13,time:500,inTime:true,limit:720};CH.ksScore=ksScore(CH);saveGame()")
            await city(g);await asyncio.sleep(1);await g.ev("openMeetKs(()=>enterCity());1");await asyncio.sleep(2.5);S=[await g.shot('m0')]
            print(await g.ev("[SCREEN,[...document.querySelectorAll('.on,[id^=s-]')].map(e=>e.id+':'+e.className).slice(0,20)]"));print('集合石',await g.ev("document.body.innerText.replace(/\\s+/g,' ').slice(0,1600)"))
            print('键',await g.ev("[...document.querySelectorAll('[data-ms-act]')].map(b=>b.dataset.msAct+':'+(b.dataset.v||'')+':'+(b.innerText||'').replace(/\\s+/g,' ').slice(0,18)).slice(0,60)"))
            for t in('visitors','find'):
                ok=await g.ev("(()=>{const b=[...document.querySelectorAll('[data-ms-act=\"kstab\"]')].find(b=>b.dataset.v==='%s');b&&b.click();return !!b})()"%t);await asyncio.sleep(1);S.append(await g.shot('m_'+t));print(t,ok,await g.ev("document.body.innerText.replace(/\\s+/g,' ').slice(0,1200)"))
            sheet(S,'meet',2,844)
        if part in('ptank','pheal'):
            await g.ev("CH.keystone={dg:'xiong',lv:12,wk:weekKey(Date.now())};saveGame();G=null;uiShow('');ksStart((()=>{const ids=[];for(const r of ksNeedRoles()){const c=ksApplicants().find(a=>a.r===r&&!ids.includes(a.i));c&&ids.push(c.i)}return ids})());1")
            print('进',await wait(g,"SCREEN==='play'&&!!G&&G.tk&&khAtlas(G)?1:0",60));await g.ev(CLOCK);await g.ev("khLeadSet(3);setAuto(true);__fr(120);1");S=[await g.shot(part+'0')]
            print('能指挥',await g.ev("[khOrderOn(G),G.tank===G.player,khRaidOrder(G,'pull3'),khRaidOrder(G,'focus'),khRaidOrder(G,'skip')]"))
            await g.ev(SIL%(900,'0'));await g.ev("__fr(20);1");S.append(await g.shot(part+'1'))
            await g.ev("setAuto(false);__fr(20);1");print('基础自动',await g.ev("[G.auto,G.khBasic,khOrderOn(G)]"));S.append(await g.shot(part+'2'));sheet(S,part,2,844)
        print('报错',g.errors[:4])
    finally:await bye(g)
asyncio.run(main())
