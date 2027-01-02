import sys;from kh import *
# 参数：职业 系 装备 团本 英雄 首领下标 标签
async def main():
    cls,tree,gear,dg,h,bi,tag=sys.argv[1:8];h=h=='1';bi=int(bi)
    g=await boot(cls,int(tree),gear,w=844,h=390)
    try:
        await g.ev(E("CH.gold=9000;SAVE.soc||socWorld();return 1"))
        await g.ev(E("raidWeek(CH,%s).done=raidBosses('%s').slice(0,%d);CH.dg=CH.dg||{};for(const d of ['youdu','tianqing','night'])for(const b of raidBosses(d))CH.dg[b]=1;return 1"%('true' if h else 'false',dg,bi)));print(tag,'进本',await raid(g,dg,h));await asyncio.sleep(1.5)
        print('队伍',await g.ev(E("return G.party.map(u=>u.cls+u.tree+' '+(u.il||0))")))
        await g.ev(E("window.__c=[];const o=khCall;khCall=function(G,k,m,s){const t=Math.round(G.t*10)/10;const L=window.__c;if(!L.length||L[L.length-1][2]!==m)L.push([t,k,m,s||0]);return o.apply(this,arguments)};const b0=banner;banner=function(m,c,t){window.__c.push([Math.round(G.t*10)/10,'横幅',String(m),0]);return b0.apply(this,arguments)};return 1"))
        await g.ev(CLOCK)
        names=[]
        async def sh(n):names.append(await g.shot(tag+'_'+n,72))
        await g.ev(E("const L=raidBosses('%s');const b=G.bossU.find(u=>u.mob===L[%d]);for(const u of G.units)if(u.team===1&&u.kind!=='boss')u.alive=false;G.party.forEach((u,i)=>{u.x=u.px=b.x+(i%%5-2)*60;u.y=u.py=b.y+170+Math.floor(i/5)*45});G.khBasic=true;window.__b=b.id;return b.mob"%(dg,bi)))
        await g.ev("__fr(40)");await sh('0开打前')
        print('开打前提示',await g.ev("window.__c"))
        await g.ev(E("window.__c=[];G.input.pull=1;G.input.ntPullId=window.__b;return 1"))
        last='';shots=0;t0=None;cards=[]
        for k in range(110):
            r=await g.ev(E("if(G.khDuty)khRaidActive(G);__fr(30);const b=G.byId[window.__b],p=G.player;const c=window.__c,l=c.length?c[c.length-1][2]:'';const T=(typeof khTacticChoices==='function'?khTacticChoices(G):[]).map(q=>q.label+'/'+(q.hint||''));return {t:G.t,st:G.state,scr:SCREEN,l,T,bh:b.hp/b.hpMax,ph:p.hp/p.hpMax,al:p.alive,tgt:b.target===p.id,low:G.party.filter(u=>u.alive&&u.hp<u.hpMax*.5).length,dead:G.party.filter(u=>!u.alive).length}"))
            if not isinstance(r,dict) or '__err' in r:print('ERR',r);break
            if r['T'] and r['T'] not in cards:cards.append(r['T'])
            if r['l']!=last and shots<7:last=r['l'];shots+=1;await sh('%d_%s'%(shots,re.sub(r'[^\w]','',last)[:8]))
            if r['st']!='play' or r['scr']!='play':break
        await g.ev(E('CH.khEco;return 1'));print('打到',r);print('提示流水',await g.ev("window.__c"));print('一键战术卡',cards)
        if r['st']=='play':
            await g.ev(E("for(const u of G.party){u.alive=true;u.hp=u.hpMax}const b=G.byId[window.__b];b.hp=1;return 1"));
            for k in range(14):
                await g.ev("__fr(30)");
                if await g.ev("SCREEN")!='play':break
            await g.ev("__clkOff()");await asyncio.sleep(1.2);await sh('8倒下')
            print('倒下后画面',await g.ev(E("return [SCREEN,G.state,(document.querySelector('#s-pop')?.innerText||'').replace(/\\s+/g,' ').slice(0,500)]")))
            await asyncio.sleep(3);await sh('9倒下后')
            print('再后',await g.ev(E("return [SCREEN,G.state,(CH.khLoot||[]).length,(document.querySelector('#s-pop')?.innerText||'').replace(/\\s+/g,' ').slice(0,500)]")))
        else:
            await g.ev("__clkOff()");await asyncio.sleep(1.5);await sh('8团灭')
            print('团灭页',await g.ev(E("return (document.querySelector('#s-pop')?.innerText||'').replace(/\\s+/g,' ').slice(0,800)")))
        if tag.startswith('book'):
            await g.ev(E("G.khLoot=null;khBook(()=>{},'%s',%s);return 1"%(dg,'true' if h else 'false')));await asyncio.sleep(1);await sh('开荒册')
            await g.ev(E("bpHonorBook(()=>{});return 1"));await asyncio.sleep(1);await sh('挑战册')
            print('挑战册',await g.ev(E("return document.querySelector('#s-pop').innerText.replace(/\\s+/g,' ').slice(0,1500)")))
        print('报错',g.errors[:5]);sheet(names,'拼_'+tag,3,620,q=76)
    finally:await bye(g)
asyncio.run(main())
