import sys
from kh import *
part=sys.argv[1]
SIL="""(()=>{for(let i=0;i<%d;i++){tickG(G);if(G.state!=='play'||(G.ks&&G.ks.done)||G.result)break;if(%s)break;twContext&&G.tw&&twContext(G);metaEvents();G.ev.length=0}return [SCREEN,G.state,+G.t.toFixed(0),!!(G.ks&&G.ks.done),G.result||'',(()=>{const b=G.units.find(e=>e.team===1&&e.kind==='boss'&&e.combat&&e.alive);return b?[b.mob,+(b.hp/b.hpMax).toFixed(2)]:0})(),Object.values(G.tw?.bossGroups||{}).filter(i=>G.tw.beaten[i]).length]})()"""
async def txt(g,sel):return await g.ev("(document.querySelector('%s')?.innerText||'').replace(/\\s+/g,' ').slice(0,1800)"%sel)
async def faults(g):print('故障记录',await g.ev("khFaults().slice(-4).map(r=>[r.where,r.scr,r.at,r.boss,r.sec,r.n,String(r.text||r.msg||r.e||JSON.stringify(r)).slice(0,500)])"))
ELL="""(()=>{const P=CanvasRenderingContext2D.prototype;window.__neg=[];window.__negN=0;for(const k of ['ellipse','arc']){const f=P[k];P[k]=function(x,y,a,b,...r){const bad=k==='arc'?a<0:a<0||b<0;if(bad){window.__negN++;if(__neg.length<3)__neg.push([k,Math.round(a),G?.t,String(new Error().stack).split('\\n').slice(2,6).join(' < ')]);if(window.__soft)return k==='arc'?f.call(this,x,y,Math.abs(a),b,...r):f.call(this,x,y,Math.abs(a),Math.abs(b),...r)}return f.call(this,x,y,a,b,...r)}}return 1})()"""
async def main():
    g=await boot(cls='warrior' if part in('ptank','pheal0') else 'priest' if part=='pheal' else 'mage',tree=0,gear='T3')
    try:
        if part in('end','endr'):
            await g.ev("CH.keystone={dg:'xuangong',lv:10,wk:weekKey(Date.now())};saveGame();G=null;uiShow('');ksStart((()=>{const ids=[];for(const r of ksNeedRoles()){const c=ksApplicants().find(a=>a.r===r&&!ids.includes(a.i));c&&ids.push(c.i)}return ids})());1")
            print('进',await wait(g,"SCREEN==='play'&&!!G&&G.tk&&khAtlas(G)?1:0",60));await g.ev(CLOCK);await g.ev(ELL);await g.ev('window.__soft=%s;1'%('true' if part=='end' else 'false'));await g.ev("khLeadSet(3);setAuto(true);1")
            last="Object.values(G.tw.bossGroups).filter(i=>G.tw.beaten[i]).length>=2&&G.units.some(e=>e.team===1&&e.kind==='boss'&&e.combat&&e.alive&&!e.sumBy&&e.hp<e.hpMax*%s)"%('.06' if part=='end' else '.995')
            for k in range(1400):
                r=await g.ev(SIL%(30,last))
                if r[3] or r[1]!='play' or (r[5] and r[6]>=2 and r[5][1]<(.07 if part=='end' else 1)):break
            print('快死',r);S=[await g.shot('e0')]
            for k in range(120 if part=='end' else 1500):
                r=await g.ev("(()=>{__fr(10);return [!!G.ks.done,G.state,SCREEN]})()")
                if r[0] or r[2]!='play':break
            print('打完',r,'负半径',await g.ev('[__negN,__neg]'))
            for k,n in enumerate((6,30,60,90,120)):
                await g.ev("__fr(%d);1"%n);S.append(await g.shot('e%d'%(k+1)));print(n,await g.ev("[G.state,SCREEN,PAUSED]"))
            print('结算',await txt(g,'#pbody'),'|',await txt(g,'#pbtns'));sheet(S,part,2,844);await faults(g)
        if part in('end5','end5r'):
            print('进',await five(g,'xuangong'));await wait(g,"G.tk&&khAtlas(G)?1:0",60);await g.ev(CLOCK);await g.ev(ELL);await g.ev('window.__soft=%s;1'%('true' if part=='end5' else 'false'));await g.ev("setAuto(true);1")
            last="G.units.some(e=>e.team===1&&e.kind==='boss'&&e.combat&&e.alive&&!e.sumBy&&e.hp<e.hpMax*%s)&&Object.values(G.tw?.bossGroups||{}).filter(i=>G.tw.beaten[i]).length>=2"%('.08' if part=='end5' else '.995')
            for k in range(1400):
                r=await g.ev(SIL%(30,last))
                if r[4] or r[1]!='play' or (r[5] and r[6]>=2 and r[5][1]<(.09 if part=='end5' else 1)):break
            print('快死',r);S=[await g.shot('f0')]
            for k in range(160 if part=='end5' else 1500):
                r=await g.ev("(()=>{__fr(10);return [G.state,G.result||'',SCREEN]})()")
                if r[0]!='play' or r[2]!='play':break
            print('打完',r,'负半径',await g.ev('[__negN,__neg]'))
            for k,n in enumerate((6,30,60,90,120)):
                await g.ev("__fr(%d);1"%n);S.append(await g.shot('f%d'%(k+1)));print(n,await g.ev("[G.state,SCREEN,PAUSED]"))
            print('结算',await txt(g,'#pbody'),'|',await txt(g,'#pbtns'));sheet(S,part,2,844);await faults(g)
        if part=='meet':
            await g.ev("CH.keystone={dg:'xiong',lv:14,wk:weekKey(Date.now())};CH.ksBest={};for(const d of KS_DG)CH.ksBest[d]={lv:13,time:500,inTime:true,limit:720};CH.ksScore=ksScore(CH);saveGame()")
            await city(g);await asyncio.sleep(1);print(await g.ev("(()=>{try{G=null}catch(e){}openMeetKs(()=>enterCity());return [SCREEN,!!G]})()"));await asyncio.sleep(2.5);S=[await g.shot('m0')]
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
