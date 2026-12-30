# 场景目录：把人放到指定场景并让它动起来（全自动打怪、团本开打、飞行、化身……）
from pf import *
from ent import raidprep,prep_open,OPENALL
# 逐帧计时：js 是游戏自己算和下绘制命令的时间，gpu 是把命令真正画出来的时间（云端是软件画，只比快慢）
BENCH=r"""(()=>{if(window.__bench)return 1;const S=window.__S={tick:0,render:0,hud:0,ui:0,n:0};const now=performance.now.bind(performance);
const w=(k,f)=>function(){const t=now();try{return f.apply(this,arguments)}finally{S[k]+=now()-t}};
{const f=tickG;tickG=w('tick',f)}{const f=render;render=w('render',f)}{const f=drawHud;drawHud=w('hud',f)}
window.__cal=()=>{const t=now();let x=0;for(let i=0;i<4e6;i++)x=(x*1.0000001+i%7)%1e6;window.__calx=x;return now()-t};
window.__keep=()=>{if(!G)return;if(window.__heal!==0&&G.party)for(const u of G.party){if(!u.alive&&window.__revive){u.alive=true;u.deadT=0}if(u.alive)u.hp=u.hpMax}
 if(window.__bosshp&&G.boss?.alive){const b=G.boss;if(b.hp<b.hpMax*window.__bosshp)b.hp=b.hpMax*window.__bosshp}
 if(PEND&&window.__nopend)PEND=null};
const st=a=>{const s=a.slice().sort((x,y)=>x-y),q=p=>s[Math.min(s.length-1,Math.floor(p*s.length))];return {med:+q(.5).toFixed(2),p95:+q(.95).toFixed(2),max:+s[s.length-1].toFixed(1),avg:+(a.reduce((x,y)=>x+y,0)/a.length).toFixed(2)}};
window.__bench=async(n,opt={})=>{const js=[],px=[],all=[],T=[],R=[],H=[],c0=__cal();let over=0;const t0=now();
 for(let i=0;i<n;i++){__keep();if(opt.move&&G){const a=(i/opt.move)|0,d=[[1,0],[0,1],[-1,0],[0,-1]][a%4];KEYS.d=d[0]>0;KEYS.a=d[0]<0;KEYS.s=d[1]>0;KEYS.w=d[1]<0}
  S.tick=S.render=S.hud=0;const a=now();__fr(1,opt.ms||1000/60);const b=now();CX.getImageData(0,0,1,1);const c=now();
  js.push(b-a);px.push(c-b);all.push(c-a);T.push(S.tick);R.push(S.render);H.push(S.hud);
  if(i%6===5)await new Promise(r=>setTimeout(r,0));if(now()-t0>(opt.cap||60000))break}
 for(const k of 'wasd')KEYS[k]=0;const c1=__cal();
 return {n:js.length,js:st(js),px:st(px),all:st(all),tick:st(T),render:st(R),hud:st(H),cal:+((c0+c1)/2).toFixed(2),cw:CV.width,ch:CV.height,low:FX.low,scr:SCREEN,state:G&&G.state,combat:!!(G&&G.player&&G.player.combat),units:G?G.units.filter(u=>u.alive).length:0,npcs:G&&G.npcs?G.npcs.length:0,parts:FX.parts.length,where:G?[G.dgId||G.zone&&G.zone.id||G.kind,Math.round(G.player.x),Math.round(G.player.y)]:SCREEN}};
// 每帧到底下了多少绘制命令、贴了多少像素（和机器快慢无关）
window.__count=async(n)=>{const P=CanvasRenderingContext2D.prototype,C={img:0,imgpx:0,fill:0,stroke:0,text:0,rect:0,grad:0,save:0,shadow:0,off:0,offpx:0,get:0},old={};
 const wrap=(k,f)=>{old[k]=P[k];P[k]=function(){f.call(this,...arguments);return old[k].apply(this,arguments)}};
 const main=CV;const area=function(w,h){const m=this.getTransform();return Math.abs((w*m.a)*(h*m.d))||0};
 wrap('drawImage',function(im,...a){const w=a.length>=8?a[6]:a.length>=4?a[2]:im.width,h=a.length>=8?a[7]:a.length>=4?a[3]:im.height,s=area.call(this,w,h);if(this.canvas===main){C.img++;C.imgpx+=Math.min(s,main.width*main.height*1.0)}else{C.off++;C.offpx+=s}});
 for(const [k,m] of [['fill','fill'],['stroke','stroke'],['fillText','text'],['strokeText','text'],['fillRect','rect'],['createRadialGradient','grad'],['createLinearGradient','grad'],['save','save'],['getImageData','get']])wrap(k,function(){C[m]++;if(this.shadowBlur>0)C.shadow++});
 try{for(let i=0;i<n;i++){__keep();__fr(1);if(i%6===5)await new Promise(r=>setTimeout(r,0))}}finally{for(const k in old)P[k]=old[k]}
 const o={};for(const k in C)o[k]=+(C[k]/n).toFixed(1);o.over=+(C.imgpx/n/(main.width*main.height)).toFixed(2);o.offover=+(C.offpx/n/(main.width*main.height)).toFixed(2);delete o.imgpx;delete o.offpx;return o};
return 1})()"""
DRIVE=E("""if(!window.__drv){window.__drv=1;const f=tickG;tickG=function(g){const p=g.player;if(window.__drive&&p&&p.alive&&g.state==='play'){try{botAI(g,p,TICK)}catch(e){}g.input.mx=p.mx;g.input.my=p.my;if(g.tick%30===0)g.input.press.push(0);if(g.tick%300===30)g.input.press.push(SK_SLOTS)}return f(g)}}window.__drive=1;return 1""")
async def aev(g,s):      # 等异步结果
    return await g.pg.evaluate("s=>window.__ev(s)",s)
async def tools(g):
    await g.ev(CLOCK);r=await g.ev(BENCH)
    if r!=1:print('BENCH',r)
async def loaded(g,sec=12):      # 用真时钟跑到图都到齐
    t=time.time()
    while time.time()-t<sec:
        await asyncio.sleep(.4)
        if g.srv.active==0 and time.time()-max([x[1] or 0 for x in g.srv.log] or [0])>1.2:return
async def warm(g,n=90):
    for i in range(n//15):await g.ev("__fr(15)");await asyncio.sleep(.03)
# ———— 场景 ————
async def s_city(g,z):await g.ev(E("G=null;enterCity();return 1"));await wait(g,"!!G&&!!G.pine&&SCREEN==='play'?1:0",30)
async def s_south(g,z,x=None,y=None,auto=True):
    if z=='hollow':await prep_open(g)
    await south(g,z,x,y)
    if auto:await g.ev("khSetMode(2)")
async def s_marsh(g,i,k=None,auto=True):
    await marsh(g,i,k)
    if auto:await g.ev("khSetMode(2)")
async def s_ridge(g,z,i,auto=True):
    await ridge(g,z,i)
    if auto:await g.ev("khSetMode(2)")
async def s_fly(g,z,i):
    await ridge(g,z,i);print('起飞',await g.ev("Ridge.Flight.start('%s')"%i))
async def s_beast(g,i,f):
    await ridge(g,'zhuolu',i);print('化身',await g.ev("Ridge.Beast.enter('%s')"%f));await g.ev("khSetMode(2)")
async def s_five(g,d):
    if d=='ruins':await prep_open(g)
    await five(g,d);await asyncio.sleep(1);await g.ev("khSetMode(2)")
async def s_ks(g,d,lv=12,aff=('taotie',)):
    await keystone(g,d,lv,list(aff));await wait(g,"!khAtlas(G)?.loading?1:0",40);await g.ev("khSetMode(2)")
# 跳到团本第几个首领开打
async def s_raid(g,d,k,heroic=False):
    if not await g.ev("!!(G&&G.dgId==='%s'&&G.heroic===%s)"%(d,'true' if heroic else 'false')):
        if not getattr(g,'_rd',None)==(d,heroic):
            r=await raid(g,d,heroic);g._rd=(d,heroic)
            if not r:print('没进去',d)
    r=await g.ev(E("""const d='%s',h=%s,O=raidBosses(d);const w=raidWeek(CH,h);w.done=O.slice(0,%d);PEND=null;uiShow('');G=null;enterDungeon(d,h);if(!G)return 'no G';const b=G.bossU.find(u=>u.mob===O[%d])||G.bossU.find(u=>u.alive);
 for(const u of G.units)if(u.team===1&&u.kind!=='boss')u.alive=false;G.party.forEach((u,i)=>{u.x=u.px=b.x+(i%%5-2)*60;u.y=u.py=b.y+120+Math.floor(i/5)*45});G.region=G.map.regions.find(r=>r.id===b.arena.reg)||G.region;try{ntDistrictTick(G,0,true)}catch(e){}
 CAM.x=G.player.x;CAM.y=G.player.y;return [b.mob,G.party.length]"""%(d,'true' if heroic else 'false',k,k)))
    await asyncio.sleep(.6);await loaded(g,10)
    await g.ev(E("const b=G.bossU.find(u=>u.alive);G.player.target=b.id;G.input.pull=1;window.__pullid=b.id;return 1"));return r
async def pull(g):      # 假时钟下确认真的开打了
    for i in range(20):
        r=await g.ev(E("__fr(6);const b=G.byId[window.__pullid];if(!b)return 'none';if(!b.combat){G.player.target=b.id;G.input.pull=1}return !!b.combat"))
        if r is True:return True
    return r
async def s_arena(g):await arena(g)
async def s_bg(g):await bg(g)
SC={}
def sc(k,n,char,f,*a,**kw):SC[k]=dict(n=n,char=char,f=f,a=a,kw=kw)
A=dict(cls='mage',gear='T3',lv=40,fac='seal');B=dict(A,fac='star');L=dict(cls='warrior',gear='T0',lv=8,fac='seal')
sc('bell','主城 钟塔城广场',A,s_city,'bell');sc('sun','主城 扶桑营广场',B,s_city,'sun')
for z,n,pts in [('waste','陨星荒原',[(None,None),(1150,760),(1900,500)]),('pine','松风村',[(None,None),(683,470)]),('peach','桃溪村',[(None,None),(1000,600)]),('hollow','倒悬星河',[(None,None),(1000,600)])]:
    for i,(x,y) in enumerate(pts):sc('%s%d'%(z,i+1),'%s 第%d处'%(n,i+1),A,s_south,z,x,y)
for i,n in [('bridge','南境长桥'),('village','听雨村'),('snake','万蛇谷'),('gate','沉星古城')]:sc('m_'+i,'青岚泽 '+n,A,s_marsh,i)
for i in (0,3):sc('sub%d'%i,'青岚泽水下 第%d片'%(i+1),A,s_marsh,'sub',i)
for i in ('s01','s05','s09','s13'):sc(i,'幽都山 '+i,A,s_ridge,'youshan',i)
sc('fly','幽都山 飞行 s04',A,s_fly,'youshan','s04')
for i in ('g01','g08','g12','g16'):sc(i,'涿鹿 '+i,A,s_ridge,'zhuolu',i)
sc('ape','涿鹿 化身巨猿 g08',A,s_beast,'g08','ape')
NM={'ruins':'星陨遗迹','xiong':'凶水泽','xuangong':'黑水玄宫','liubo':'流波海墟','tiangui':'北极天柜'}
for d,n in NM.items():sc('five_'+d,'五人本 '+n,A,s_five,d);sc('ks_'+d,'秘境 '+n,A,s_ks,d)
RB={'youdu':8,'tianqing':8,'night':8}
for d,n in RB.items():
    for k in range(n):sc('%s%d'%(d,k+1),'十人本 %s 第%d个首领'%({'youdu':'幽都狱','tianqing':'天倾墟','night':'永夜王庭'}[d],k+1),A,s_raid,d,k)
sc('arena','竞技场',A,s_arena);sc('bg','战场',A,s_bg)
# 橙装、套装、爆发特效全开的十人战：六个职业各一场
async def s_fx(g,d,k,ti):
    r=await g.ev(E("const a=khOrangeId(CH.cls,%d),c=khOrangeComId(CH.cls);CH.khOrT={};CH.eq[ITEM[a].slot]=a;CH.khOrT[a]=3;CH.eq[ITEM[c].slot]=c;CH.khOrT[c]=3;saveGame();return [ITEM[a].n,ITEM[c].n]"%ti));print('橙装',r)
    return await s_raid(g,d,k,False)
for c,ti,n in [('warrior',0,'战士'),('paladin',2,'惩戒骑'),('hunter',0,'猎人'),('rogue',1,'刺客'),('priest',2,'咒牧'),('mage',1,'炎法')]:
    sc('fx_'+c,'十人战特效全开 '+n+' 双橙',dict(cls=c,tree=ti,gear='T3',lv=40,fac='seal'),s_fx,'tianqing',4,ti)
