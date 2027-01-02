# 团本首领摸尸体：真浏览器截图
import os,sys
sys.path[:0]=[os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..')]
from kh import *
CLOCK=r"""(()=>{if(window.__ck)return 1;window.__ck=1;const raf=window.requestAnimationFrame.bind(window);let q=[];window.requestAnimationFrame=f=>{if(window.__ck===2)return raf(f);q.push(f);return q.length};window.__vt=performance.now()+300;
window.__fr=(n=1,ms=1000/60)=>{for(let i=0;i<n;i++){window.__vt=Math.max(window.__vt+ms,LAST+1);const L=q;q=[];for(const f of L){try{f(window.__vt)}catch(e){console.error(String(e))}}}return 1};window.__clkOff=()=>{window.__ck=2;const L=q;q=[];for(const f of L)raf(f);return 1};window.__clkOn=()=>{window.__ck=1;window.__vt=performance.now()+300;return 1};return 1})()"""
# 只走逻辑不画画面：战斗、走路、慢拍、弹窗倒计时都照常。n 帧，每帧 1/30 秒
FAST=r"""(()=>{window.__fast=(n)=>{for(let i=0;i<n;i++){khPaintMode=SCREEN;khPaintNext=1e15;khPaintAt=-1e9;__fr(1,1000/30)}khPaintNext=0;return 1};return 1})()"""

CLS=os.environ.get('CLS','mage');HERO=len(sys.argv)>2
DRV=r"""(()=>{window.__drive=(boss,dg,hero)=>{
  for(const d of ['youdu','tianqing','night'])for(const k of raidBosses(d)){CH.dg[k]=1;(CH.khHeroBook||={});}
  delete CH.khLoot;const order=raidBosses(dg),w=raidWeek(CH,hero);w.done.length=0;w.done.push(...order.slice(0,order.indexOf(boss)));
  enterDungeon(dg,hero);uiShow('');PAUSED=false;
  const g=G,b=g.bossU.find(u=>u.mob===boss),p=g.player;
  for(const u of g.units)if(u.team===1&&!u.arena){u.alive=false;u.deadT=99}
  const c=g.crownKing?.id===b.id||g.crownClimb?.id===b.id?b.arena:b;
  g.party.forEach((u,i)=>{const a=1.2+i*.55;u.x=u.px=c.x+Math.cos(a)*(150+i*8);u.y=u.py=c.y+Math.sin(a)*(130+i*6);clampB(g,u);u.px=u.x;u.py=u.y});
  CAM.x=p.x;CAM.y=p.y;
  if(['nt_rider','nt_dragon','nt_king','nt_gargoyle'].includes(boss)){
    for(const u of g.party)u.hpMax=u.hp=1e9;
    for(let T=1;T<30*260&&!g.khCredited?.[boss];T++){
      JOY.on=true;if(g.state==='play'){botAI(g,p,TICK);g.input.mx=p.mx;g.input.my=p.my}
      if(!b.combat&&b.alive&&T%30===5){if(g.crownKing?.id===b.id&&g.crownKing.phase!=='ready'||g.crownClimb?.id===b.id&&g.crownClimb.phase!=='ready')g.input.pull=1;else{engage(g,b,p);b.combat=true}}
      for(const u of g.party){u.alive=true;u.hp=u.hpMax;u.swal=0}
      if(T%15===0&&b.combat)for(const e of g.units.slice())if(e.team===1&&e.alive&&(e.combat||e.ntOwner===b.id)&&!e.reset)dealDmg(g,p,e,e.hpMax*(boss==='nt_dragon'?.008:.02),{raw:1});
      if(boss==='nt_dragon'&&T%150===0)for(const e of g.units.slice())if(e.ntSide&&e.alive)for(const q of g.party)if(e.alive&&(q.x-b.x)*(e.ntSide===1?-1:1)>0)dealDmg(g,q,e,e.hpMax,{raw:1});
      __fast(1)
    }
    JOY.on=false;g.input.mx=g.input.my=0;
  }else{__fast(20);if(g.m7?.us&&boss==='tq_chen'){for(const u of g.units.slice())if(u.m7main===b.id)u.alive=false}kill(g,b,p);__fr(4)}
  return [g.state,CH.khLoot?.length,SCREEN]};return 1})()"""
async def main():
    g=await boot(CLS,0,'T3',40,w=874,h=402,dpr=2,safe=True)
    try:
        await g.ev(CLOCK);await g.ev(FAST)
        await g.ev(DRV)
        await g.ev(E("CH.khCorpses={v:1,seq:0,rows:[],auto:true};return 1"))
        async def sh(n):await asyncio.sleep(.8);await g.ev("__fr(3)");await g.pg.screenshot(path=OUT+'/d_%s.png'%n)
        async def reset():await g.ev(E("PEND=null;PAUSED=false;G=null;resetPlay();delete CH.khLoot;return 1"))
        # 四、坐船过天倾墟，战利品跟到脚边
        print('鲲鹏',await g.ev("__drive('tq_kunpeng','tianqing',false)"));await g.ev("__fr(60)")
        print(await g.ev(E("const ok=raidTripStart(G,'cloud',G.map.regions[1]);__fr(400);CAM.x=G.player.x;CAM.y=G.player.y;__fr(40);return [ok,G.crownTransfer,HUD.ctxOn?.s,khEco.get('corpse').spots(G).map(v=>[v.x-G.player.x,v.y-G.player.y,v.bag])]")));await sh('11战利品')
        for boss,dg,call,n in [('nt_wolf','night','crownTransitStart(G,G.map.regions[1])','12过桥'),('nt_siren','night','crownTransitStart(G,G.map.regions[3])','13升降台'),('t_taowu','youdu',"raidTripStart(G,'prison',G.map.regions[1])",'14囚车')]:
            print(boss,await g.ev("__drive('%s','%s',false)"%(boss,dg)));await g.ev("__fr(60)")
            print(await g.ev(E("const ok="+call+";__fr(660);CAM.x=G.player.x;CAM.y=G.player.y;__fr(40);return [ok,!!G.crownTransfer,HUD.ctxOn?.s,khEco.get('corpse').spots(G).map(v=>[Math.round(v.x-G.player.x),Math.round(v.y-G.player.y),v.bag])]")));await sh(n)
            await g.ev(E("HUD.ctxOn?.fn();return 1"))
            for i in range(60):
                if (await g.ev(E("__fr(2);return khEco.get('corpse').motion(G)?.elapsed||0")) or 0)>.5:break
            print('翻',i);await sh(n+'翻');await reset()
        print(await g.ev(E("return khFaults().map(r=>r.where+r.text.slice(0,200))")),g.errors[:3])
    finally:await bye(g)
asyncio.run(main())
