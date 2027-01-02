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
        # 一、手指点画面上的尸体（开着自动拾取）
        print('鸓',await g.ev("__drive('t_lei','youdu',false)"));await g.ev("__fr(110)");await sh('1光柱')
        q=await g.ev(E("const v=khEco.get('corpse').spots(G)[0],[x,y]=W2S(v.x,v.y),b=HUD.ctx,r=$('#c')?.getBoundingClientRect?.();return [x,y,LW,LH,b.x,b.y,b.w,b.h,HUD.ctxOn?.s]"));print(q)
        await g.pg.mouse.click(q[0]/q[2]*874,(q[1]-8)/q[3]*402)
        for i in range(60):
            if (await g.ev(E("__fr(2);return khEco.get('corpse').motion(G)?.elapsed||0")) or 0)>.35:break
        print('点尸体后',i);await sh('2翻找')
        for i in range(20):
            if (await g.ev(E("__fr(2);return khEco.get('corpse').motion(G)?.elapsed||0")) or 0)>1.0:break
        await sh('3提起');
        for i in range(8):
            await g.ev("__fr(3)")
            if not await g.ev(E("return khEco.get('corpse').motion(G)?1:0")):break
        await g.ev("__fr(3)");await sh('4金光');await g.ev("__fr(40)");await sh('5掷点')
        print(await g.ev(E("return [SCREEN,CH.khLoot?.length]")));await reset()
        # 二、点互动键，共工（尾王）
        print('共工',await g.ev("__drive('tq_gonggong','tianqing',true)"));await g.ev("__fr(110)");await sh('6尾王')
        q=await g.ev(E("const b=HUD.ctx;return [(b.x+b.w/2)/LW*874,(b.y+b.h/2)/LH*402,b.w,b.h,HUD.ctxOn?.s]"));print(q);await g.pg.mouse.click(q[0],q[1])
        for i in range(60):
            if (await g.ev(E("__fr(2);return khEco.get('corpse').motion(G)?.elapsed||0")) or 0)>.5:break
        print('点互动键后',i);await sh('7尾王翻找');await reset()
        # 三、尾王没摸就点离开
        print('饕餮',await g.ev("__drive('t_taotie','youdu',true)"));await g.ev("__fr(60)")
        await g.ev(E("khAskExit();return 1"));await sh('8离开确认')
        await g.pg.click('#pbtns button:has-text("离开")');await g.ev("__fr(4)");await sh('9离开先掷点')
        for i in range(14):
            t=await g.ev(E("const b=[...document.querySelectorAll('#pbtns button')].filter(b=>!b.disabled);const n=$('#ptitle').textContent;const k=b.find(x=>/放弃$|继续|收下/.test(x.textContent));if(!/打通/.test(n)&&k)k.onclick();return [n,CH.khLoot?.length,SCREEN]"));await g.ev("__fr(30)")
            if '打通' in (t[0] or ''):break
        print(t);await sh('10通关页');await reset()
        # 四、坐船过天倾墟，战利品跟到脚边
        print('鲲鹏',await g.ev("__drive('tq_kunpeng','tianqing',false)"));await g.ev("__fr(60)")
        print(await g.ev(E("const ok=raidTripStart(G,'cloud',G.map.regions[1]);__fr(400);CAM.x=G.player.x;CAM.y=G.player.y;__fr(40);return [ok,G.crownTransfer,HUD.ctxOn?.s,khEco.get('corpse').spots(G).map(v=>[v.x-G.player.x,v.y-G.player.y,v.bag])]")));await sh('11战利品')
        print(await g.ev(E("return khFaults().map(r=>r.where+r.text.slice(0,200))")),g.errors[:3])
    finally:await bye(g)
asyncio.run(main())
