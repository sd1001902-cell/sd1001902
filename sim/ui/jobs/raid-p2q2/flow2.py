# 流程二：指挥轮盘每个键、一键战术卡、晨光二选一。真触摸点，量队友照不照做
from rh import *
W,H=int(sys.argv[1]),int(sys.argv[2])
async def lay(g):return await g.ev("(()=>{const l=khWheelLayout(G);return {btn:l.btn,keys:l.keys.map(k=>[k.key,k.x,k.y])}})()")
async def tapL(g,x,y,id=5):
    await g.ev("__pt('down',%d,%f,%f)"%(id,x,y));await fr(g,1);await g.ev("__pt('up',%d,%f,%f)"%(id,x,y));await fr(g,1)
async def spread(g):return await g.ev("(()=>{const L=G.party.filter(u=>u.alive&&u!==G.player&&!isTank(G,u));let m=[];for(const u of L){let d=1e9;for(const v of L)if(v!==u)d=Math.min(d,dist(u,v));m.push(d)}m.sort((a,b)=>a-b);return Math.round(m[m.length>>1])})()")
async def main():
    g=await boot(cls='mage',tree=2,gear='T1',w=W,h=H)
    try:
        await g.ev(E("const o=raidBosses('youdu');raidWeek(CH,false).done=o.slice(0,o.indexOf('t_yong'));saveGame();return 1"));await raid(g,'youdu',False);await prep(g);l=await lay(g);say('键位',l)
        await fr(g,2);await g.shot('ord_idle')
        await tapL(g,l['btn']['x'],l['btn']['y']);await fr(g,2);say('点指挥',await g.ev("!!G.khWheel"));await g.shot('ord_wheel')
        K={k:(x,y) for k,x,y in l['keys']}
        await tapL(g,*K['focus']);await fr(g,2);say('没开战点集火',await g.ev("G.khOrder&&G.khOrder.note&&G.khOrder.note.msg"));await g.shot('ord_before')
        say('开打',await g.ev("__boss('t_yong')"));await g.ev("__adv(240)")
        await g.ev("(()=>{for(const u of G.party){u.hpMax*=20;u.hp=u.hpMax}const b=G.boss;b.hpMax*=20;b.hp=b.hpMax;return 1})()")
        async def order(k,point=None):
            await tapL(g,l['btn']['x'],l['btn']['y']);await fr(g,1);o=await g.ev("!!G.khWheel");await tapL(g,*K[k]);await fr(g,1)
            if point:
                await fr(g,1);await g.shot('ord_%s_pick'%k);say('等点地',await g.ev("G.khWheel&&G.khWheel.pick"));await tapL(g,*point);await fr(g,1)
            r=await g.ev("(()=>{const a=G.khOrder;return a?{note:a.note&&a.note.msg,focus:a.focus&&[a.focus.id,+(a.focus.end-G.t).toFixed(1)],move:a.move&&[a.move.key,Object.keys(a.move.slots).length,a.move.x|0,a.move.y|0],off:a.offense&&[a.offense.key,+(a.offense.end-G.t).toFixed(1)],guard:a.guard}:null})()")
            await fr(g,2);await g.shot('ord_'+k);return [o,r]
        # 集火：先选一只召出来的，没有就选首领
        say('集火',await order('focus'))
        say('散开前间距',await spread(g));say('分散',await order('spread'));await g.ev("__adv(75)");say('2.5 秒后间距',await spread(g),await g.ev("G.khOrder&&G.khOrder.move?Object.entries(G.khOrder.move.slots).map(([i,p])=>Math.round(dist(G.byId[i],p))):0"));await fr(g,2);await g.shot('ord_spread2')
        await g.ev("__adv(180)")
        pt=await g.ev("(()=>{const [x,y]=W2S(G.player.x-60,G.player.y+20);return [x,y]})()")
        say('集合',await order('gather',pt));await g.ev("__adv(75)");say('集合后离点',await g.ev("G.khOrder&&G.khOrder.move?Object.entries(G.khOrder.move.slots).map(([i,p])=>Math.round(dist(G.byId[i],p))):0"),await spread(g));await fr(g,2);await g.shot('ord_gather2')
        await g.ev("__adv(150)")
        # 留爆发 30 秒：期间输出队友不开；再点爆发看开了几个
        cnt="G.party.filter(u=>u!==G.player&&u.alive&&roleOf(u)==='dps'&&khBurstLeft(G,u)).length"
        await g.ev("(()=>{for(const u of G.party)u.cds[u.sk[SK_SLOTS]]=0;return 1})()")
        say('留爆发',await order('hold'));mx=0
        for i in range(20):
            await g.ev("__adv(15)");mx=max(mx,await g.ev(cnt) or 0)
        say('留的 10 秒里最多几个在爆发',mx)
        await g.ev("(()=>{for(const u of G.party)u.cds[u.sk[SK_SLOTS]]=0;return 1})()");say('爆发',await order('burst'));mx=0
        for i in range(10):
            await g.ev("__adv(15)");mx=max(mx,await g.ev(cnt) or 0)
        say('5 秒里几个开了',mx,await g.ev("G.khOrder&&G.khOrder.offense&&G.khOrder.offense.used"))
        say('团减',await order('guard'));await g.ev("__adv(60)");say('2 秒后',await g.ev("[G.khOrder&&G.khOrder.note&&G.khOrder.note.msg,khOrderProtected(G)]"));await fr(g,1);await g.shot('ord_guard2')
        say('撤令',await order('cancel'));
        # 误触：开着轮盘再点空白、按住拖到键上松手
        await tapL(g,l['btn']['x'],l['btn']['y']);await tapL(g,W*0.45*await g.ev("LW")/W,await g.ev("LH")*0.62);say('点空白关',await g.ev("!!G.khWheel"))
        b=l['btn'];x,y=K['burst'];await g.ev("__pt('down',7,%f,%f)"%(b['x'],b['y']));await fr(g,1)
        for i in range(6):await g.ev("__pt('move',7,%f,%f)"%(b['x']+(x-b['x'])*(i+1)/6,b['y']+(y-b['y'])*(i+1)/6));await fr(g,1)
        await fr(g,1);await g.shot('ord_drag');await g.ev("__pt('up',7,%f,%f)"%(x,y));await fr(g,1);say('按住拖出去松手',await g.ev("G.khOrder&&G.khOrder.offense&&G.khOrder.offense.key"))
        # 一键战术卡：打几个首领，记录出过的卡和点了以后的结果
        await g.ev("(()=>{window.__cards=[];const f=khTacticTick;khTacticTick=function(g,force){const r=f.apply(this,arguments);const s=g.khTips;if(s)for(const q of s.show){if(!q.ticket.logged){q.ticket.logged=1;__cards.push([+(g.t-(g.boss?.combatT||g.t)).toFixed(1),g.boss?.mob,q.kind,q.label,q.hint||'',+(q.end-g.t).toFixed(1)])}}return r};return 1})()")
        say('报错',g.errors[:6])
    finally:await bye(g)
async def cards():
    # 24 个首领里抽 6 个，记卡、点卡
    g=await boot(cls=sys.argv[4],tree=int(sys.argv[5]),gear=GEAR[dgof(sys.argv[6])],w=W,h=H)
    try:
        b=sys.argv[6];await g.ev(E("const o=raidBosses('%s');raidWeek(CH,true).done=o.slice(0,o.indexOf('%s'));saveGame();return 1"%(dgof(b),b)));await raid(g,dgof(b),True);await prep(g)
        await g.ev("(()=>{window.__cards=[];const f=khTacticTick;khTacticTick=function(g,force){const r=f.apply(this,arguments);const s=g.khTips;if(s)for(const q of s.show){if(!q.ticket.logged){q.ticket.logged=1;q.ticket.at=g.t;__cards.push(q)}}return r};return 1})()")
        say('开打',await g.ev("__boss('%s')"%b));n=0
        for k in range(1200):
            r=await g.ev("(()=>{for(let i=0;i<300;i++){if(!__one())return ['end',SCREEN];if(__cards.length)return ['card']}return ['go',G.t]})()")
            if r[0]=='end':say('完',r);break
            if r[0]=='card':
                q=await g.ev("(()=>{const q=__cards.shift();window.__q=q;return [+(G.t-G.boss.combatT).toFixed(1),q.kind,q.label,q.hint||'',+(q.end-G.t).toFixed(1)]})()")
                await fr(g,2);nm='card_%s_%d'%(b,n)
                if n<8:await g.shot(nm,q=74)
                c=await g.ev("khTacticCells(G).map(c=>[c.x,c.y,c.w,c.h,c.pick&&c.pick.label])")
                await g.ev("__adv(20)");c2=await g.ev("khTacticCells(G).map(c=>[c.x+c.w/2,c.y+c.h/2])")
                if c2:
                    x,y=c2[0];await tapL(g,x,y,9)
                say('卡',q,c,'0.7秒后还在' if c2 else '0.7秒后没了',await g.ev("G.khOrder&&G.khOrder.note&&G.khOrder.note.msg"),nm);n+=1
        say('报错',g.errors[:6])
    finally:await bye(g)
asyncio.run(cards() if len(sys.argv)>3 and sys.argv[3]=='cards' else main())
