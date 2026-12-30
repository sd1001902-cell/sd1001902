# 预警画的和实际挨打的对不上：在真场景里站在画线外面挨打
import sys,os
D=os.path.dirname(os.path.abspath(__file__))
if os.environ.get('KH_LOCAL'):sys.path.insert(0,os.path.join(D,'..','..'))
from kh import *
GO="""const b=G.bossU.find(u=>u.mob==='%s');for(const u of G.units)if(u.team===1&&u.kind!=='boss'&&!u.arena){u.alive=false;u.hp=0}G.party.forEach((u,i)=>{u.x=u.px=b.x+(i%%5-2)*55;u.y=u.py=b.y+150+Math.floor(i/5)*45});G.region=G.map.regions.find(r=>r.id===b.arena.reg)||G.region;CAM.x=G.player.x;CAM.y=G.player.y-80;G.player.target=b.id;return b.name"""
HOLD="window.__h=()=>{for(const u of G.party){u.hp=u.hpMax;u.alive=true}const b=G.boss;if(b&&b.hp<b.hpMax*.6)b.hp=Math.round(b.hpMax*.6)};const T=tickG;window.__pin=null;window.__dmg=[];const DD=dealDmg;dealDmg=function(g,s,t,a,o){const h=t.hp,r=DD.apply(this,arguments);if(t===G.player&&o&&o.khN)window.__dmg.push([o.khN,Math.round((h-t.hp)/t.hpMax*100),+G.t.toFixed(2)]);return r};tickG=function(g){if(window.__pin&&g===G){const p=g.player;p.x=p.px=__pin[0];p.y=p.py=__pin[1];p.mx=p.my=0;g.input.mx=g.input.my=0;p.dash=p.chase=null}else if(g===G&&g.boss&&g.boss.combat){botAI(g,g.player,TICK);g.input.mx=g.player.mx;g.input.my=g.player.my}const r=T.apply(this,arguments);if(g===G)__h();return r};window.__at=(x,y,a,al,pe)=>[x+al*Math.cos(a)-pe*Math.sin(a),y+al*Math.sin(a)+pe*Math.cos(a)];return 1"
async def one(g,name,ready,pin,done,label):
    for i in range(700):
        r=await g.ev("(()=>{for(let i=0;i<4;i++){__fr(1);if(%s)return 1}return 0})()"%ready)
        if r==1:break
    else:print('没等到',name);return
    print(name,'就位',J(await g.ev(E("const r=(%s);window.__pin=r;window.__dmg=[];return r"%pin))));await g.ev("__fr(8)")
    P=[await g.shot(name+'_1',88)]
    for i in range(400):
        if await g.ev("(()=>{__fr(1);return (%s)?1:0})()"%done):break
    await g.ev("__fr(3)");P.append(await g.shot(name+'_2',88));print(name,'掉血',J(await g.ev("window.__dmg")));await g.ev("window.__pin=null");sheet(P,name,2,800,[label+' · 判定前，人站在画出来的范围外面',label+' · 判定后'])
async def main():
    w=sys.argv[1]
    if w=='beam':
        g=await boot(cls='mage',tree=0,gear='T0',lv=40);print(await g.ev("(()=>{dgWhy=()=>'';G=null;uiShow('');enterDungeon('ruins');return 1})()"));await asyncio.sleep(1);await g.ev(E("G.five.done=4;setupStage(G,4,false);return G.boss.mob"));await asyncio.sleep(5);await g.ev(CLOCK);await g.ev(E(HOLD));await g.ev(E("const b=G.boss;engage(G,b,G.tank);for(const a of b.abil)a.t=a.a.k==='beam'?2:1e9;return 1"))
        await one(g,'beam',"G.beam&&G.beam.warm<=0&&G.beam.t<5.6","(()=>{const q=G.beam,d=230,a=q.a-Math.sign(q.om)*(44/d);window.__bm=1;return [q.x+Math.cos(a)*d,q.y+Math.sin(a)*d]})()","window.__dmg.some(d=>1)","扫场光束")
        await bye(g);return
    g=await boot(cls='mage',tree=0,gear='T3',lv=40);print('进',await raid(g,'tianqing',True));await g.ev(CLOCK);m='tq_xiqu' if w!='ge' else 'tq_ge'
    if m=='tq_ge':await g.ev(E("for(const b of G.bossU)if(G.bossU.indexOf(b)<G.bossU.findIndex(u=>u.mob==='tq_ge')){b.alive=false;b.hp=0}return 1"))
    print(await g.ev(E(GO%m)))
    for i in range(12):await g.ev("__fr(5)");await asyncio.sleep(.4)
    await g.ev(E(HOLD));await g.ev(E("const b=G.bossU.find(u=>u.mob==='%s');G.boss=b;G.r3.pullT=b.id;engage(G,b,G.tank,false,true);return b.combat"%m))
    if w=='ram':await one(g,'ram',"G.bp&&G.bp.ram&&G.bp.ram.locked","(()=>{const r=G.bp.ram;for(const s of [1,-1]){const q=__at(r.x,r.y,r.a,170,48*s);if(Math.hypot(q[0]-G.boss.arena.x,q[1]-G.boss.arena.y)<G.boss.arena.r-20)return q}return __at(r.x,r.y,r.a,120,48)})()","!G.bp.ram||G.bp.ram.from","犀渠抵角")
    if w=='fall':await one(g,'fall',"G.bp&&G.bp.fall&&G.bp.fall.t<2.2","(()=>{const f=G.bp.fall,A=G.boss.arena;const near=(x,y)=>Math.min(...f.ends.map(q=>{const c=Math.cos(q.a),d=Math.sin(q.a),X=x-q.x,Y=y-q.y,al=X*c+Y*d;return al<0||al>q.l?1e9:Math.abs(X*d-Y*c)}));for(const q of f.ends)for(const al of [170,230,140,300])for(const s of [1,-1]){const p=__at(q.x,q.y,q.a,al,40*s);if(Math.hypot(p[0]-A.x,p[1]-A.y)<A.r-25&&Math.abs(near(p[0],p[1])-40)<.7)return p}return [A.x,A.y]})()","!G.bp.fall","犀渠倒树")
    if w=='ge':await one(g,'ge',"G.bp&&G.bp.duel&&G.bp.duel.strike&&G.bp.duel.strike.type===1&&G.byId[G.bp.duel.id]===G.player","(()=>{const m=G.bp.duel.strike,d=G.bp.duel;for(const s of [1,-1]){const q=__at(m.x,m.y,m.a,110,38*s);if(Math.hypot(q[0]-d.x,q[1]-d.y)<d.r-15)return q}return __at(m.x,m.y,m.a,100,38)})()","!(G.bp.duel&&G.bp.duel.strike&&G.bp.duel.strike.type===1)","叔戈直刺")
    print('ERR',J(g.errors[:4]),J(await g.ev("khFaults().slice(0,4).map(r=>[r.where,r.n,r.at,r.text.slice(0,200)])")));await bye(g)
asyncio.run(main())
