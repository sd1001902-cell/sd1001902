# 采集与打怪对照：rate.py 地图 等级 技能1,技能2 分钟 [all]   输出采到多少、值多少、打怪同时长收入
import sys
from kh import *
MAP,LV,SK,MIN=sys.argv[1],int(sys.argv[2]),sys.argv[3].split(','),float(sys.argv[4])
async def go(g):
    if MAP=='waste':await south(g,'waste',1100,800)
    elif MAP=='marsh':await marsh(g,'bridge')
    else:await ridge(g,MAP,'s05' if MAP=='youshan' else 'g08')
DRV=r"""(()=>{window.__S={n:{},miss:0,steps:0,fight:0,nofind:0,t0:G.t,walk:0,last:null,why:{}};window.__vnow=Date.now();khEco.now=()=>window.__vnow;
const ga=khEco.get('gather');
window.__step=(ms)=>{window.__vnow+=ms;__fr(1,ms);const S=__S,p=G.player;S.steps++;
  if(!p.alive){S.dead=(S.dead||0)+1;return}
  if(p.combat){S.fight++;return}
  if(ga.motion(G)||window.__busy>0){window.__busy-=ms;
    // 钓鱼：看到咬钩就提竿
    const c=HUD.ctxOn;if(c&&c.bite){c.fn();window.__busy=300}
    return}
  if(khWalk.goal){S.walk++;return}
  const b=khEco.read(CH).gather,t=Math.max(khEco.now(),b.at||0);
  const L=khEco.nodes(G).filter(n=>ALLOW.includes(n.skill)&&!(b.ready?.[n.id]>t)&&ga.progress(CH,n.skill).tier>=n.tier&&!(S.bad?.[n.id]>G.t));
  if(!L.length){S.nofind++;return}
  const n=L.map(n=>[Math.hypot(n.x-p.x,n.y-p.y),n]).sort((a,b)=>a[0]-b[0])[0];
  if(n[0]>60){if(!khWalk.go(G,n[1].x,n[1].y)){(S.bad??={})[n[1].id]=G.t+600;S.miss++}S.near=0;return}
  const c=HUD.ctxOn;
  if(c&&c.node){c.fn();window.__busy=900;S.near=0}
  else{S.near=(S.near||0)+1;if(S.near>25){(S.bad??={})[n[1].id]=G.t+600;S.near=0;S.miss++}}
};return 1})()"""
async def main():
    g=await boot('mage',1,'T1' if LV>=40 else 'T0',LV,w=844,h=390,dpr=1)
    await g.ev(E("for(const s of SLOTS){if(CH.lv<40){const x=greenFor('mage',s,tierOf(CH.lv));if(x)CH.eq[s]=x}}khMountGrant(CH,'horse',{});CH.khSaddle='horse';CH.khMounted=1;CH.khCorpses={v:1,seq:0,rows:[],auto:true};saveGame();return 1"))
    await go(g);await asyncio.sleep(1.5)
    await g.ev(E("PAUSED=false;uiShow('');khSetMode(0);return 1"))
    # 熟练度给够到本级能采的最高品阶，量的是老手
    xp={1:{},10:30,20:80,30:150}[max(k for k in (1,10,20,30) if k<=LV)]
    await g.ev(E("khEco.tx(CH,d=>{d.gather.skills=%s;if(%s)d.gather.xp=Object.fromEntries(%s.map(k=>[k,%s]));d.gather.legacy={};return true});return CH.khEco"%(J(SK),J(bool(xp)),J(SK),xp if xp else 1)))
    nodes=await g.ev(E("const c={};for(const n of khEco.nodes(G)){const k=n.skill+n.tier;c[k]=(c[k]||0)+1}return c"));print('图上采集点',json.dumps(nodes))
    print('骑乘',await g.ev("[G.khRide,khRideSpeed(G,G.player)]"))
    await g.ev(CLOCK);await g.ev(DRV.replace('ALLOW',J(SK)))
    frames=int(MIN*60*10)
    for k in range(0,frames,150):
        r=await g.ev("(()=>{for(let i=0;i<150;i++)__step(100);return [+(G.t-__S.t0).toFixed(0),CH.khEco.mats,__S.fight,__S.nofind,__S.miss,__S.walk,G.khRide]})()")
        if isinstance(r,dict):print(r);break
        if k%1500==0:print(json.dumps(r,ensure_ascii=False),flush=True)
    await g.shot('gather_'+MAP)
    v=await g.ev(E("let s=0,n=0;const o={};for(const k in CH.khEco.mats){const q=CH.khEco.mats[k];o[khEco.catalog[k].name]=q;n+=q;s+=q*khEco.catalog[k].marketPrice}return {gt:+(G.t-__S.t0).toFixed(0),n,value:s,net:Math.round(s*.9),o,xp:CH.khEco.gather.xp,fight:__S.fight,walk:__S.walk,steps:__S.steps,nofind:__S.nofind,miss:__S.miss,dead:__S.dead||0}"))
    print('采集',MAP,LV,SK,json.dumps(v,ensure_ascii=False))
    # 同样时长开全自动打怪，看金币和会不会顺手采
    await g.ev(E("G.player.hp=G.player.hpMax;khWalk.stop();window.__g0=CH.gold;window.__k0=CH.kills;window.__m0=JSON.stringify(CH.khEco.mats);window.__x0=JSON.stringify(CH.khEco.gather.xp);window.__t1=G.t;khSetMode(2);return G.auto"))
    for k in range(0,frames,150):await g.ev("(()=>{for(let i=0;i<150;i++){window.__vnow+=100;__fr(1,100)}return 1})()")
    print('全自动打怪',MAP,LV,await g.ev(E("return {t:+(G.t-__t1).toFixed(0),gold:CH.gold-__g0,kills:CH.kills-__k0,采到变化:JSON.stringify(CH.khEco.mats)!==__m0,熟练变化:JSON.stringify(CH.khEco.gather.xp)!==__x0,bag:CH.bag.length,auto:G.auto}")))
    await g.shot('auto_'+MAP);print('报错',g.errors[:3]);await bye(g)
asyncio.run(main())
