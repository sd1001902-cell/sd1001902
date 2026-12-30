/* 南境野外。英雄皆使用同一 charStats、mkHero、castSk、unitUpdate、dealDmg。
   每个英雄持有自己的施法视图，轮到他时只把眼前可攻的单位列为敌人。
   交战对象共享生命、仇恨、控制和护盾。坐标换算只发生在地形 / 战斗内核边界。 */
const DawnFight = d => {
  const K=3.6, DTICK=1/30, P=d.p, rnd=mkRng((d.state.seed||17371)+3469);
  let zone,points,heroes=[],mobs=[],items=[],index={},player,seq=0,carry=0,near=[],sparks=[],blasts=[],lastPk=-100;
  const sq=(a,b)=>(a.x-b.x)**2+(a.y-b.y)**2;
  const len=(a,b)=>Math.sqrt(sq(a,b));
  const visible=(a,b)=>DT.clear(zone,a,b);
  // 当玩家还按着摇杆时，即使回到中心死区也不接受 AI 的移动指令。
  const steering=()=>!!(d.joy||d.handPressed);
  const dir=(e,q)=>{ if(Math.abs(q.x-e.x)>.5)e.face=q.x>e.x?1:-1; };
  const live=e=>!!(e && e.u.alive && !e.gone);
  const signal=(type,v)=>d.story?.event(type,v);
  const popup=(a,txt,c)=>{ if(sq(a,P)<230*230)d.fx(a.x,a.y-21,txt,c); };
  const note=(a,txt)=>{if(sq(a,P)<144*144)d.toast(txt)};
  const act=(a,q,ms=.34)=>{dir(a,q);a.attacking=ms};
  const scale=e=>{const u=e.u;u.x=e.x*K;u.y=e.y*K;u.px=u.x;u.py=u.y};
  function place(a,x,y){
    a.x=x;a.y=y;
    if(a===player){P.x=x;P.y=y}
    scale(a)
  }
  function shift(a,dx,dy){
    if(Math.abs(dx)+Math.abs(dy)<.001)return;
    const v=DT.move(zone,a,dx,dy);dir(a,v);
    a.moving=Math.abs(v.x-a.x)+Math.abs(v.y-a.y)>.01;
    place(a,v.x,v.y);
    if(a===player&&a.moving){P.face=a.face;P.moving=true}
  }
  function follow(a,b,step,stop=0){
    if(!step||a.u.stun>0||hasBuff(a.u,'root')||a.u.dash)return;
    const straight=visible(a,b);
    let q=b;
    if(!straight){
      if(!a.route||d.t>a.repath){
        a.route=DT.path(zone,a,b);
        a.repath=d.t+.5;
      }
      while(a.route.length&&sq(a,a.route[0])<1)a.route.shift();
      if(!a.route.length)return;
      q=a.route[0]
    }else a.route=null;
    const l=len(a,q),mult=l?Math.max(0,Math.min(step,l-(straight?stop:0)))/l:0;
    if(mult)shift(a,(q.x-a.x)*mult,(q.y-a.y)*mult)
  }
  function project(a){
    const u=a.u;
    if(u.x!==a.x*K||u.y!==a.y*K)shift(a,u.x/K-a.x,u.y/K-a.y);
    if(!u.alive)return;
    if(u.actT<.20&&u.act!=='cast')a.attacking=Math.max(.2-u.actT,a.attacking||0);
    if(u.cast)a.cast={name:SK[u.cast.id].n,id:u.cast.id,t:u.cast.dur-u.cast.t,dur:u.cast.dur,interruptible:true,x:a.x,y:a.y};
    else if(!a.mob)a.cast=null;
  }
  function make(u,x,y,area,more){
    const a={x,y,area,id:u.id,kind:u.kind,mob:u.mob,cls:u.mob?'':u.cls,name:u.name,race:u.race,fac:u.fac,face:1,moving:false,
      home:{x,y},born:{x,y},idle:0,cd:0,attacking:0,until:0,elite:!!u.elite,enemy:u.mob?true:u.fac!==d.ch.fac,
      claim:'',story:false,next:0,protect:0,cast:null,awake:0,...more};
    Object.defineProperties(a,{u:{value:u},hp:{get:()=>u.hp,enumerable:true},max:{get:()=>u.hpMax,enumerable:true},
      lv:{get:()=>u.lv,enumerable:true},hit:{get:()=>u.hitT>0,enumerable:true}});
    index[a.id]=a;items.push(a);return a;
  }
  function hero(ch,pos,me,area){
    const g=baseG('field',Math.floor(rnd()*2147483647));
    g.bounds={t:'r',w:18000,h:18000}; g.nid=++seq;
    const u=mkHero(g,charStats(ch),pos.x*K,pos.y*K,true);
    g.nid=10000+u.id*100000;g.pull=true;g.t=d.t;g.khBasic=true;
    u.def={};u.threat={};u.pack=-1;
    const a=make(u,pos.x,pos.y,area,{kind:me?'pc':'bot',chase:false,goal:null,think:0});
    Object.defineProperties(a,{g:{value:g},ch:{value:ch}});
    heroes.push(a);return a
  }
  function refresh(h){
    if(h&&index[h.id]===h)refreshHero(h.g,charStats(h.ch));
  }
  function stats(){
    if(!player)return;
    const u=player.u;
    refresh(player);
    P.max=u.hpMax;P.hp=u.hp;
  }
  function safe(a){
    return zone!=='waste'||sq(a,points.camp)<=87**2||sq(a,points.ruins)<43**2||
      sq(a,points.toPine)<43**2||sq(a,points.toPeach)<43**2||sq(a,points.toMarsh)<36**2;
  }
  function war(a){return live(a)&&!a.mob&&a.lv>=5&&!safe(a)&&a.protect<=d.t}
  const member=h=>h===player||!!h?.ally;
  const linked=(h,q)=>zone==='pine'&&h!==q&&member(h)&&member(q)&&!q.mob;
  // 未组成队伍的行人不能代打主线。玩家已经交战后，同行者才可以接手。
  const storyFoe=(a,h)=>h===player||h.ally&&live(player)&&sq(player,a)<132**2&&
    (a.u.threat[player.id]>0||a.focus===h.id||player.focus===a.id&&a.u.combat);
  function hostile(h,e){
    if(!live(h)||!live(e)||e===h||e.retiring)return false;
    if(e.mob)return !e.story||storyFoe(e,h);
    return e.fac!==h.fac&&war(e)&&war(h)&&!hasBuff(e.u,'immune')&&
      !(CLS[h.cls].auto?.melee&&hasBuff(e.u,'evade'));
  }
  function closest(h,ok,r){
    let q=null,best=r*r;
    for(const a of items){
      const l=sq(h,a);
      if(l<best&&live(a)&&a!==h&&ok(a)){q=a;best=l}
    }
    return q;
  }
  function hostileNear(h,r,needCombat=false){
    return closest(h,a=>hostile(h,a)&&(!needCombat||a.focus===h.id||a.u.threat?.[h.id]>0)&&visible(h,a),r);
  }
  function spawnSpot(q,dx,dy,free=10){
    const t=DT.snap(zone,q.x+dx,q.y+dy);
    if(visible(q,t)&&len(q,t)>free&& !items.some(a=>live(a)&&sq(a,t)<free*free))return t;
    let opt=q,best=-1;
    for(let i=0;i<30;i++){
      const b=i*2.399963, r=Math.max(18,Math.hypot(dx,dy))*(1-(i%5)*.16);
      const v={x:q.x+Math.cos(b)*r,y:q.y+Math.sin(b)*r};
      if(!DT.free(zone,v.x,v.y)||!visible(q,v))continue;
      let score=Math.min(r,free*3)-.04*len(v,t);
      for(const a of items)if(live(a)&&sq(a,v)<free*free*2)score-=30;
      if(score>best){best=score;opt=v}
    }
    return {x:opt.x,y:opt.y}
  }
  function mob(id,lv,area,xy,story=false,sum=false,variant='',rare=false){
    const q=DT.snap(zone,xy.x,xy.y);
    const g=baseG('field',++seq);g.nid=seq;
    const u=mkMob(g,id,lv,q.x*K,q.y*K,{hpK:sum?.65:rare&&id==='xingxing'?1.45:1,dmgK:FIELD_DMG});
    if(rare)u.elite=1;
    const e=make(u,q.x,q.y,area,{story,sum,variant,rare,focus:0,wait:.9,turn:0,score:{},aids:{},resp:0,special:false});
    if(variant)e.name=variant;
    e.face=rnd()<.5?-1:1;
    mobs.push(e);return e;
  }
  function spawnEvent({id='boar',lv=1,x,y,name,event}){
    if(zone!=='pine'||!MOB[id]||!event||!Number.isFinite(x+y))return null;
    const q=DT.snap(zone,x,y);
    if(sq(q,{x,y})>16**2||PineLayout.wet(q.x,q.y,3)||PineLayout.nearRoad(q.x,q.y,2))return null;
    const a=mob(id,lv,'farm',q,false,false,name);
    a.event=event;
    visibleSet();
    return a
  }
  function endEvent(a){
    if(zone!=='pine'||!a?.event||index[a.id]!==a||a.u.combat||a.focus||a.cast)return false;
    a.gone=true;a.u.alive=false;
    for(const h of heroes)if(h.focus===a.id)untarget(h);
    visibleSet();return true
  }
  const SCRIPT={
    pine:{mill:['wolf',1,-128,-42],barn:['juru',2,69,-102]},
    peach:{ferry:['juru',1,28,5],bridge:['wolf',2,28,0]},
    waste:{wolves:['greymane',3,-43,-10],boars:['boar',4,47,14],pit:['hook',6,-52,8],
      crystal:['shardmom',8,56,8],cult:['acolyte',7,33,18],arch:['xingxing',8,28,9]}
  };
  function start(area,id){
    const s=SCRIPT[zone]?.[area];
    if(!s)return null;
    const existing=mobs.find(e=>e.story&&!e.sum&&e.area===area&&live(e));
    if(existing)return existing;
    const spot=zone==='pine'?pineStaging(area,s[2],s[3]):spawnSpot(points[area],s[2],s[3],13);
    const a=mob(s[0],s[1],area,spot,true);
    if(zone==='pine'){
      const wait=area==='mill'?{x:-31,y:-8}:{x:33,y:-16};
      a.bait=pineStaging(area,wait.x,wait.y);
      a.lurking=true;
    }
    a.face=a.x<points[area].x?1:-1;
    visibleSet();
    return a
  }
  function finish(area){
    for(const e of mobs)if(e.story&&e.area===area){
      e.gone=true;e.u.alive=false;e.cast=e.u.bc=null;
      if(player?.focus===e.id)untarget(player);
    }
    visibleSet();
  }
  const PACKS={
    peach:[['fox',2,'bibi','juru','bibi'],['dam',2,'huashe','juru']],
    waste:[
      ['wolves',3,'wolf','juru','wolf','juru'],['boars',4,'boar','zhuru','boar','zhuru'],
      ['river',5,'huashe','wolf','xingxing','d_shuima'],
      ['pit',6,'robber','xbow','zaochi','robber'],['crystal',7,'shard','mingshe','cboar','shard'],
      ['cult',7,'zealot','hpriest','suanyu','zealot'],['arch',8,'xingxing','yonghe','bibi'],
      ['north',9,'xuangui','shengyu','d_shuima','qitu']
    ]
  };
  // 松风村先划定兽窝、巡逻区和安全通道。所有出生点均在美术地形上单独选取。
  // 不能让跨河的吸附落点把野兽放到主路上。
  const pineNests=[
    {x:1281,y:147,name:'松林狼窝',members:[['wolf',-20,10],['wolf',12,-12]]},
    {x:1218,y:114,name:'碎石洞',members:[['juru',8,2]]},
    {x:1411,y:267,name:'狌狌的岩坪',members:[['xingxing',-4,0]],rare:'赤眉狌狌'},
    {x:159,y:335,name:'松果堆',members:[['juru',0,0]],lv:1,region:'grove'},
    {x:476,y:73,name:'林间兽径',members:[['bibi',0,0]],lv:2,region:'copse'},
    {x:872,y:893,name:'南坡鸟巢',members:[['shengyu',0,0]],lv:2,region:'orchard'},
    {x:1090,y:621,name:'浅滩龟巢',members:[['xuangui',0,0]],lv:3,region:'shore',rare:'青苔旋龟'},
    {x:1352,y:642,name:'朱獳林地',members:[['zhuru',0,0]],lv:2,region:'wood'}
  ];
  const forest=(q,def)=>{
    if(!def.region&&!(q.x>1085&&q.y<417-(q.x-1150)*48/318-50&&sq(q,points.tracks)>53**2))return false;
    if(typeof PineLayout==='undefined')return true;
    return !PineLayout.nearRoad(q.x,q.y,6)&&!PineLayout.wet(q.x,q.y,9)&&
      !PineLayout.objects.some(o=>Math.abs(o.x-q.x)<o.w*.46+5&&o.y-q.y>-13&&o.y-q.y<o.h*.97+4)
  };
  let nests=[];
  const habitats=()=>zone==='pine'?nests:[];
  function pineStaging(area,dx,dy){
    const o=points[area],except=d.story?.residents?.()||[];
    const den=dx*dx+dy*dy>60**2;
    const ok=t=>DT.free('pine',t.x,t.y)&&(den?DT.path('pine',t,o).length:visible(o,t))&&
      !except.some(b=>sq(t,b)<29**2)&&!items.some(b=>b!==player&&live(b)&&sq(b,t)<14**2);
    let fallback;
    for(const scale of [1,.81,.64,1.17])for(const k of [0,.49,-.49,.96,-.96,1.5,-1.5,2.2,-2.2,3.14]){
      const x=o.x+(Math.cos(k)*dx-Math.sin(k)*dy)*scale;
      const y=o.y+(Math.sin(k)*dx+Math.cos(k)*dy)*scale;
      const spot={x,y};
      if(!ok(spot))continue;
      if(sq(P,spot)>19**2)return spot;
      fallback=spot
    }
    return fallback||spawnSpot(o,dx,dy,13)
  }
  function populatePine(){
    nests=[];
    for(const def of pineNests){
      const nest={...DT.snap('pine',def.x,def.y),name:def.name,rare:!!def.rare};
      if(!forest(nest,def)||sq(nest,def)>48**2)continue;
      let inhabited=false;
      for(const [id,dx,dy] of def.members){
        const q=DT.snap('pine',nest.x+dx,nest.y+dy);
        if(!forest(q,def)||!visible(q,nest)||mobs.some(a=>sq(q,a)<20**2))continue;
        const a=mob(id,def.lv||2,def.region||'tracks',q,false,false,def.rare||'',!!def.rare);
        // 读档或切图不会跳过稀有怪的复活时间。
        const remaining=(d.state.pineRare?.[id]||0)-(d.state.seconds??d.t);
        if(a.rare&&remaining>0){a.u.hp=0;a.u.alive=false;a.resp=d.t+remaining}
        inhabited=true;
        a.nest=nest;
        a.track=[q];
        for(const [x,y] of [[11,12],[-3,17],[-12,-7],[4,-15]]){
          const next={x:q.x+x,y:q.y+y};
          if(forest(next,def)&&DT.free('pine',next.x,next.y)&&visible(q,next)&&visible(a.track[a.track.length-1],next))a.track.push(next)
        }
        a.way=0;
      }
      if(inhabited)nests.push(nest);
    }
  }
  // 已完成任务的精英在支路重返野外。它们可争夺，也保留原有精英掉落。
  // 落星驿主路、地标互动点和复活道路上不生成。切图后仍按累计游戏秒数计时。
  const HAUNTS=[['wolves',165,666],['pit',244,434],['crystal',1398,375]];
  let revisitAt=0,roamers={};
  function revisit(){
    const s=d.state.story||{},elapsed=d.state.seconds??d.t;
    revisitAt=d.t+1;
    for(const [area,x,y] of HAUNTS){
      if(roamers[area]||!(area==='wolves'?s.i>8:s.props?.[area]))continue;
      const spot=DT.snap(zone,x,y);
      if((d.state.eliteNext?.[area]||0)>elapsed||sq(P,spot)<32**2)continue;
      const [id,lv]=SCRIPT.waste[area];
      const a=roamers[area]=mob(id,lv,area,spot);
      a.roamer=true
    }
  }
  function populate(){
    if(zone==='pine')return populatePine();
    for(const [area,lv,...species] of PACKS[zone]||[]){
      const q=points[area];
      for(let i=0;i<species.length;i++){
        if(area==='arch'&&species[i]==='bibi'){
          // 断拱西侧是放绳梯的位置，飞扑留在东岸蓄水坡，避开救援队落脚点。
          mob(species[i],lv,area,DT.snap(zone,q.x+182,q.y-30));continue
        }
        const v=(i+.05)*2*Math.PI/species.length,rad=76+21*(i%2);
        const aim={x:q.x+Math.cos(v)*rad,y:q.y+Math.sin(v)*rad};
        const options=[];
        for(let j=0;j<18;j++){
          const start=j?{x:q.x+Math.cos(v+.33*j)*rad,y:q.y+Math.sin(v+.33*j)*rad}:aim;
          const t=DT.snap(zone,start.x,start.y);
          if(Object.values(points).some(pt=>sq(t,pt)<55*55)||items.some(a=>sq(a,t)<35*35))continue;
          options.push(t);if(len(t,aim)<24)break
        }
        if(!options.length)continue;
        const p=options.sort((a,b)=>sq(a,aim)-sq(b,aim))[0];
        mob(species[i],lv,area,p);
      }
    }
    if(zone!=='waste')return;
    const side=d.ch.fac==='seal'?'star':'seal';
    const patrol=[['river','猎星客','rogue',5,side],['pit','逐云','hunter',6,side],
      ['crystal','夜航','mage',7,d.ch.fac],['boars','木鱼','warrior',5,d.ch.fac],
      ['arch','横笛','warrior',8,side],['north','照海','paladin',9,side]];
    for(const [area,name,cls,lv,fac] of patrol){
      const race=FAC[fac].races[lv%3],ch=newChar(fac,race,cls,name);
      ch.lv=lv;
      for(const slot of ['weapon','hands','chest','legs']){
        const item=greenFor(cls,slot,Math.max(0,tierOf(lv)-1));
        if(ITEM[item]&&mayEquip(ch,ITEM[item]))ch.eq[slot]=item;
      }
      const q=points[area],pos=spawnSpot(q,fac==='seal'?-100:100,47,20);
      const a=hero(ch,pos,false,area);
      a.think=d.t+rnd()*2;
    }
  }
  function enter(){
    const old=player;
    zone=d.zone;points=DT.maps[zone].points;
    heroes=[];mobs=[];items=[];index={};near=[];blasts=[];sparks=[];carry=0;
    player=hero(d.ch,P,true,'');
    if(old){
      const u=player.u,base=old.u;
      u.hp=Math.max(1,Math.min(u.hpMax,Math.round(base.hp/base.hpMax*u.hpMax)));
      u.res=Math.min(u.resMax,base.res);
      u.cds=base.cds;u.potCd=base.potCd;
      player.protect=old.protect;
    }else if(P.max>1&&P.hp>0){
      player.u.hp=Math.min(player.max,Math.max(1,Math.round(player.max*P.hp/P.max)));
    }
    player.face=P.face||1;
    P.hp=player.hp;P.max=player.max;
    populate();
    roamers={};
    if(zone==='pine')d.friends?.enter({hero,player,get mobs(){return mobs},index,select,untarget,follow,live,place,refresh});
    if(zone==='waste')revisit();
    visibleSet()
  }

  /* 一次行动只使用自己的天赋、冷却与被动。射线和位移都复用地形判定。 */
  function view(h){
    const g=h.g,u=h.u;
    for(const v of g.units)if(v!==u)delete g.byId[v.id];
    g.units.length=1;g.units[0]=u;g.byId[u.id]=u;u.team=0;g.t=d.t;
    g.party.length=1;g.party[0]=u;
    g.khBasic=h===player&&d.mode===1;g.manual=true;
    for(const a of items){
      if(a===h||sq(a,h)>205**2)continue;
      if(linked(h,a)&&live(a)&&visible(h,a)){
        a.u.team=0;g.party.push(a.u);g.units.push(a.u);g.byId[a.id]=a.u;
        continue
      }
      if(!hostile(h,a))continue;
      // 避免治疗仇恨、群攻或陷阱把路人的战斗转嫁给玩家，在点选后仍可主动参战。
      if(zone==='pine'&&a.mob&&a.focus&&a.focus!==h.id&&!linked(h,index[a.focus])&&
        h.focus!==a.id&&!a.u.threat[h.id])continue;
      // 避免路过的冒险者被顺劈或宠物误伤，进而触发一场无意的阵营战。
      if(!a.mob&&a.focus!==h.id&&h.focus!==a.id)continue;
      if(!visible(h,a))continue;
      const v=a.u;
      v.team=1;
      if(!a.mob){
        v.combat=a.focus===h.id||h.focus===a.id;
        v.bc=v.cast?{n:SK[v.cast.id].n,intr:1}:null;
        v.khBurst=a.g.khBurst;
      }
      g.units.push(v);g.byId[a.id]=v;
    }
    return g
  }
  function contact(h,q){
    if(!live(h)||!live(q))return;
    h.until=d.t+4;h.g.calm=0;
    if(!q.mob){
      q.until=d.t+4;q.g.calm=0;
      if(!q.focus||!live(index[q.focus])||q!==player){
        q.focus=h.id;q.u.target=h.id;
        if(q!==player)q.chase=true
      }
      return
    }
    q.u.threat[h.id]=Math.max(1,q.u.threat[h.id]||0);
    if(!q.focus){q.focus=h.id;q.wait=.85;q.u.autoT=.85}
    q.u.combat=true
  }
  function untarget(h){
    h.focus=h.u.target=0;h.chase=false;h.pending=null;h.route=null;
    h.u.dash=null;
    if(h.u.cast?.sk.tg==='enemy')cancelCast(h.g,h.u);
    if(SK[h.u.queue?.id]?.tg==='enemy')h.u.queue=null;
  }
  function cancel(){
    if(!player)return;
    player.chase=false;player.pending=null;player.route=null;
    player.rest=d.t+1;player.anchor=null;
  }
  function select(h,e,run){
    if(!hostile(h,e))return;
    if(h.focus!==e.id){
      h.pending=null;h.route=null;
      if(h.u.cast?.sk.tg==='enemy')cancelCast(h.g,h.u);
      if(h.u.queue)h.u.queue=null;
    }
    h.focus=h.u.target=e.id;h.chase=run;h.rest=0;
    dir(h,e);
  }
  const colors={fire:'#ff803e',ice:'#62d7ff',arrow:'#ead9ac',holy:'#ffe976',meteor:'#ff742d',vbolt:'#eb77ff'};
  function flash(a,c,r=10,kind='pulse',other=null,dur=.32){
    if(sparks.length>55||sq(P,a)>240**2)return;
    sparks.push({x:a.x,y:a.y,r,kind,c,t:dur,dur,end:other?{x:other.x,y:other.y}:null});
  }
  function reward(e){
    const ch=d.ch;
    if(e.story){if(!e.sum)ch.kills++;signal('kill',e);return}
    const output=onKill(ch,{mob:e.mob,lv:e.lv,elite:e.elite,sum:e.sum,x:e.u.x,y:e.u.y},false,d.nativeGame);
    if(output.up){stats();d.toast('升到 '+ch.lv+' 级')}
    popup(e,'+'+output.xp+' 经验','#ffe893');
    if(output.items.length)d.toast('拾取 · '+output.items.map(id=>ITEM[id].n).join('、'));
    signal('kill',e);d.save();
  }
  // 小队只计算打掉的实际生命。各成员需在附近实际输出、承伤或支援。
  // 普通猎物保护全部参与者，稀有按队伍分组结算；同分时先命中的一方保留归属。
  function villageCredit(a){
    const groups=new Map(),participants=[];
    for(const h of heroes){
      if(!live(h)||sq(h,a)>155**2)continue;
      const hit=a.score[h.id]||0;
      if(!hit&&!a.aids[h.id])continue;
      const team=member(h)?player:h;
      groups.set(team,(groups.get(team)||0)+hit);
      participants.push(h)
    }
    const first=index[a.firstBy];
    let owner=member(first)?player:first;
    if(a.rare){
      for(const [team,total] of groups)if(total>(groups.get(owner)||0))owner=team;
      if(participants.includes(player)&&owner&&owner!==player)note(a,'稀有猎物归 '+owner.name+' · 有效伤害领先')
    }
    return participants.filter(h=>{
      const team=member(h)?player:h;
      return (!a.rare||team===owner)&&(groups.get(team)>0||!a.rare)
    })
  }
  function die(a,by){
    if(a.resp||a.gone)return;
    a.u.hp=0;a.u.alive=false;a.cast=null;
    flash(a,'#ffdf9a',17);
    if(a.mob){
      a.resp=d.t+25+rnd()*9;
      if(a.roamer){
        a.resp=d.t+150;
        (d.state.eliteNext||={})[a.area]=(d.state.seconds??d.t)+150;
        d.save()
      }
      if(a.u.def.burst&&!a.story)blasts.push({x:a.x,y:a.y,r:18,name:'碎裂',t:1.1,dur:1.1,source:a});
      if(zone==='pine'){
        if(a.rare){
          a.resp=d.t+150;
          (d.state.pineRare||={})[a.mob]=(d.state.seconds??d.t)+150;
        }
        const awards=villageCredit(a),credited=a.story||awards.includes(player);
        d.friends?.kill(a,by,awards.filter(h=>h.villager));
        if(a.event)d.events?.kill(a,by,credited);
        if(credited)reward(a);
        if(a.rare&&!credited)d.save();
        if(a.story||a.sum||a.event)a.gone=true;
      }else{
      let owner=null,big=-1;
      for(const id in a.score){
        const h=index[id];if(!live(h)||sq(h,a)>190**2)continue;
        if(a.score[id]>big){big=a.score[id];owner=h}
      }
      if(a.story||owner===player||(!owner&&by===player)){
        if(!a.story&&a.claim&&a.claim!==player.fac){
          d.toast('夺回 '+a.name+' 的战利品');signal('steal',a)
        }
        reward(a)
      }else if(a.score[player.id]>0){
        note(a,'战利品属于 '+(owner?.name||'对方')+' · 伤害最高')
      }
      if(a.story||a.sum)a.gone=true;
      }
    }else{
      untarget(a);
      a.resp=d.t+(a===player?3.5:23);
      if(a===player){
        P.hp=0;d.stop();
        const who=by?.name||'荒原';
        d.toast(who+' 击倒了你 · 即将复活');
        signal('death',{by});
        for(const h of heroes)if(h!==player){delete h.u.threat[a.id];if(h.focus===player.id)h.pause=d.t+40}
        for(const mob of mobs)if(mob.story&&live(mob))reset(mob);
      }else if(by===player){
        d.state.pkWins=(d.state.pkWins||0)+1;
        d.toast('野外胜利 · 击败 '+a.name);
        signal('pk',a);d.save()
      }
    }
    for(const h of heroes)if(h.focus===a.id)untarget(h);
  }
  function process(g){
    for(let j=0;j<g.ev.length;j++){
      const e=g.ev[j],a=index[e.s||e.by||e.u],b=index[e.t];
      if(e.k==='dmg'&&b&&!b.gone){
        // 只计实际打掉的生命。最后一击的溢出伤害不能改变战利品归属。
        const plus=(b.mob?Math.min(e.v,Math.max(0,b.max-(b.credited||0))):e.v)+(e.abs||0);
        if(a&&!a.mob){
          if(b.mob&&plus>0){
            b.credited=(b.credited||0)+Math.max(0,plus-(e.abs||0));
            b.claim=b.claim||a.fac;
            b.firstBy=b.firstBy||a.id;
            b.score[a.id]=(b.score[a.id]||0)+plus;
            if(zone==='pine'&&b.rare&&a===player&&!b.contested&&Object.keys(b.score).some(id=>!member(index[id]))){
              b.contested=true;note(b,'稀有争夺 · 同行合计有效伤害最高的一方获胜')
            }
            if(a===player&&!b.story&&!b.contested&&b.claim!==a.fac){
              b.contested=true;note(b,'争夺中 · 累计伤害最高者获得掉落')
            }
          }
          if(a!==b)contact(a,b);
        }
        if(zone==='pine'&&a?.mob&&!b.mob&&plus>0)a.aids[b.id]=true;
        b.hurtBy=a||b.hurtBy;
        if(b===player||a===player){
          if(e.v)popup(b,(e.crit?'暴击 ':'')+(b===player?'−':'')+e.v,b===player?'#ff826d':e.crit?'#ffda5b':'#fffcea');
          else if(e.abs)popup(b,'吸收','#93eaf1');
          flash(b,b===player?'#ff7744':'#fff2a5',8,'hit');
        }
      }else if(e.k==='heal'&&e.v>0&&b){
        if(linked(a,b)){
          for(const m of mobs)if(live(m)&&m.u.combat&&(m.focus===b.id||m.score[b.id]>0||m.aids[b.id])&&sq(a,m)<155**2)
            m.aids[a.id]=true;
          flash(a,'#7cf7c0',6,'trail',b)
        }
        if(member(b)){popup(b,'+'+Math.round(e.v),'#9affe1');flash(b,'#93ffbd',13)}
      }else if(e.k==='die'&&a){
        die(a,a.hurtBy);
      }else if(e.k==='intr'&&b){
        b.cast=null;
        if(!b.mob)cancelCast(b.g,b.u);
        popup(b,'打断','#91eeff');if(a===player)signal('interrupt',b);
      }else if((e.k==='sk'||e.k==='khBurst')&&a){
        if(b&&a!==b)act(a,b);
        if(a===player)signal('skill',{id:e.id});
        if(e.k==='khBurst'){popup(a,SK[e.id].n,'#ffd76d');flash(a,SK[e.id].col,26)}
        if(b&&a!==b&&SK[e.id]?.range==='melee')flash(a,SK[e.id].col,15,'slash',b);
        if(SK[e.id]?.intr&&b&&!b.mob&&b.u.cast&&b.u.stun>0)cancelCast(b.g,b.u);
      }else if(e.k==='swing'&&a&&b)flash(a,'#fff5df',12,'slash',b);
      else if(e.k==='blink'&&a)flash({x:e.ox/K,y:e.oy/K},'#83e6ff',7,'trail',a);
    }
    g.ev.length=0;g.zones.length=0;
    if(player){P.hp=player.hp;P.max=player.max}
  }
  function revive(h){
    const {g,u}=h;
    const q=h===player?(h.checkpoint||points.camp||points.watch||points.plaza):h.born;
    place(h,q.x,q.y);
    h.resp=0;h.protect=d.t+(h===player?45:20);h.until=0;h.hurtBy=null;
    h.peace=d.t+9;h.anchor=null;h.rest=d.t+2;
    g.pdead=0;g.khBurst=null;g.proj=[];g.fz=[];g.traps=[];g.calm=8;
    g.ev=[];g.pb={};
    Object.assign(u,{team:0,alive:true,hp:u.hpMax,res:CLS[h.cls].res.start,act:'',buffs:[],bc:null,cast:null,
      moving:0,combat:false,target:0,stun:0,hitT:0,queue:null,threat:{},shield:0,dash:null,cp:0,gcd:0});
    if(h===player){
      P.hp=h.hp;P.moving=false;d.stop();
      d.toast(zone==='waste'?'就近复活 · 45 秒阵营保护':'已复活 · 短时免受怪物主动追击');d.save()
    }
  }
  function potion(){
    if(!live(player))return false;
    const g=view(player),u=player.u;
    u.pot=d.ch.pot;
    if(!usePotion(g,u)){
      d.toast(!u.pot?'药水用完了':u.potCd>0?'药水冷却 '+Math.ceil(u.potCd)+' 秒':'生命已满');return false
    }
    d.ch.pot=u.pot;process(g);d.save();return true
  }
  const why={res:'资源不足',notarget:'没有合适目标',nodot:'没有可净化的效果',range:'距离太远',moving:'停下脚步再施法',stun:'受控中',unknown:'技能尚未学会',cd:'技能冷却中'};
  function reach(h,id){
    const r=SK[id]?.range;
    return r==='melee'?20:typeof r==='number'?r/K:0
  }
  function release(h,id,manual=false,basic=false){
    const u=h.u,t=index[h.focus],action=SK[id];
    if(!action||!u.sk.includes(id)||!u.alive)return false;
    const g=h.g;
    if(action.tg==='enemy'){
      if(!hostile(h,t)||!g.byId[t.id])return false;
      if(sq(h,t)>(reach(h,id)+(t.elite?4:1))**2)return false;
      if(id==='w_charge'&&len(h,t)<19)return false;
      if(basic&&!t.u.combat)contact(h,t);
      dir(h,t);u.target=t.id
    }
    if(h.moving){
      const dx=h===player?P.dirX||0:0,dy=h===player?P.dirY||0:0,r=Math.hypot(dx,dy);
      u.mx=r?dx/r:h.face;u.my=r?dy/r:0;
    }else{
      u.mx=u.my=0;if(!u.target||action.tg==='self')u.face=h.face<0?Math.PI:0;
    }
    const result=castSk(g,u,id,manual,basic);
    u.mx=u.my=0;
    if(result==='ok'||result==='queued'){
      if(action.tg==='enemy'&&t)contact(h,t);
      if(action.tg==='enemy'&&t&&action.intr&&!t.mob&&t.u.cast&&t.u.stun>0)cancelCast(t.g,t.u);
      project(h);
      return true
    }
    if(manual&&why[result])d.toast(why[result]);
    return false
  }
  function pick(x,y){
    if(!live(player))return false;
    let best=1e8,q=null;
    for(const a of near){
      if(!live(a)||a.villager)continue;
      const radius=a.elite?19:15,v=Math.hypot(x-a.x,(y-a.y+10)*.87);
      if(v<=radius&&v<best){best=v;q=a}
    }
    if(!q)return false;
    if(!hostile(player,q)){
      if(!q.enemy)d.toast(q.name+' · 本阵营冒险者');
      else if(q.retiring)d.toast('怪物正在归位');
      else if(player.protect>d.t)d.toast('复活保护剩余 '+Math.ceil(player.protect-d.t)+' 秒');
      else d.toast(!war(player)?'5 级后可在荒原非安全区交战':'对手受到保护');
      return true
    }
    const held=steering();
    if(!held)d.stop();
    select(player,q,!held);
    if(!held)P.face=player.face;
    player.picked=d.t+3;
    player.pending=CLS[player.cls].sk[0];
    return true
  }
  function skill(id){
    const h=player,u=h?.u,s=SK[id];
    if(!live(h)||!s||!u.sk.includes(id))return false;
    if(s.tg==='enemy'){
      let t=index[h.focus];
      if(!hostile(h,t)){
        t=hostileNear(h,150,true)||closest(h,e=>e.mob&&hostile(h,e)&&visible(h,e),145);
        if(!t){d.toast('先点选一个敌人');return false}
        select(h,t,false)
      }
      if(!visible(h,t)||len(h,t)>reach(h,id)){
        const held=steering();
        if(!held)d.stop();
        select(h,t,!held);h.pending=id;return true;
      }
    }
    const g=view(h);
    const ok=release(h,id,true);
    if(ok)h.pending=null;
    process(g);return ok
  }
  function projectiles(h,dt){
    const {g,u}=h;
    for(let i=g.proj.length-1;i>=0;i--){
      const p=g.proj[i],t=g.byId[p.tid];
      if(p.k==='meteor'){
        if((p.t-=dt)>0)continue;
        g.proj.splice(i,1);flash({x:p.x/K,y:p.y/K},'#ff843b',26);
        for(const e of g.units)if(e.alive&&e.team!==u.team&&Math.hypot(e.x-p.x,e.y-p.y)<=95+e.r)
          dealDmg(g,u,e,e.id===p.tid?p.dmg:p.dmg*.5,{raw:1});
        continue
      }
      if(!t?.alive||t.team===u.team){g.proj.splice(i,1);continue}
      const l=dist(p,t),step=p.spd*dt;
      if(l>step+t.r*.6){
        p.x+=(t.x-p.x)*step/l;p.y+=(t.y-p.y)*step/l;
        if(!DT.free(zone,p.x/K,p.y/K))g.proj.splice(i,1);
        continue
      }
      g.proj.splice(i,1);
      if(p.khBasic)u.khBasicAct=true;
      if(u.t2)u.t2p=p;
      const hit=khProjectileDamage(g,u,t,p);
      if(p.khBurst&&hit&&khProcActor(g,u))khArcBurst(g,u,t,true);
      if(u.t2)tal2Proj(g,u,t,p,hit);
      u.khBasicAct=false;
      if(p.slow&&p.khLanded&&t.alive){addBuff(t,'chill',5);addBuff(t,'slow',p.slow)}
      const a=index[t.id];if(a)flash(a,colors[p.k]||'#ffee83',10,'hit')
    }
    for(let i=g.fz.length-1;i>=0;i--){
      const f=g.fz[i];f.t-=dt;f.acc+=dt;
      if(f.acc>=.5){
        f.acc-=.5;
        for(const e of g.units)if(e.team!==u.team&&e.alive&&dist(e,f)<=f.r+e.r)dealDmg(g,u,e,f.dmg,{thr:f.thr,nocrit:1,khPeriodic:f.k})
      }
      if(f.t<=0)g.fz.splice(i,1)
    }
    for(let i=g.traps.length-1;i>=0;i--){
      const f=g.traps[i];
      const target=g.units.find(e=>e.team!==u.team&&e.alive&&dist(e,f)<=e.r+f.r);
      if(target){
        dealDmg(g,u,target,f.dmg,{raw:1});
        if(target.alive)addBuff(target,'root',f.root);
        if(f.boom)for(const e of g.units)if(e.team!==u.team&&e.alive&&e!==target&&dist(e,f)<=110+e.r)
          dealDmg(g,u,e,f.boom,{raw:1});
        flash({x:f.x/K,y:f.y/K},'#7cf3ff',18)
      }
      if(target||(f.t-=dt)<=0)g.traps.splice(i,1);
    }
  }

  function choose(h){
    if(h.villager)return d.friends.choose(h);
    if(h===player){
      let e=index[h.focus];
      if(e&&(!hostile(h,e)||sq(h,e)>180**2)){untarget(h);e=null}
      if(d.mode===2&&e?.mob&&!e.story&&!h.pending&&!(h.picked>d.t)){
        const boss=closest(h,a=>a.story&&hostile(h,a)&&visible(h,a),85);
        if(boss){select(h,boss,true);return}
      }
      if(d.mode===2&&!h.pending&&e?.mob==='greymane'){
        const add=closest(h,a=>a.sum&&a.story&&a.area===e.area,108);
        if(add){select(h,add,true);return}
      }
      if(e||d.mode===0||d.t<h.think)return;
      h.think=d.t+.12;
      const obj=closest(h,a=>a.story&&!a.lurking&&hostile(h,a)&&visible(h,a),81);
      const enemy=obj||hostileNear(h,110,true);
      if(enemy)select(h,enemy,d.mode===2||!!obj);
      else if(d.mode===2&&!P.moving&&!d.trip&&!steering()&&!d.story?.holding?.()&&!(h.rest>d.t||h.peace>d.t)){
        const field=closest(h,a=>a.mob&&!a.event&&!a.rare&&hostile(h,a)&&visible(h,a)&&a.lv<=h.lv+1&&
          !(zone==='pine'&&a.focus&&index[a.focus]?.villager&&!index[a.focus].ally),52);
        if(field&&!field.lurking&&(!field.nest||sq(field.nest,h)<48**2)){if(!h.anchor)h.anchor={x:h.x,y:h.y};if(sq(field,h.anchor)<95**2)select(h,field,true)}
      }
      return
    }
    const old=index[h.focus],q=points[h.area];
    if(old===player&&(!hostile(h,old)||sq(h,old)>91**2||sq(player,q)>131**2||sq(h,q)>140**2)){
      untarget(h);h.pause=d.t+18;h.goal=h.home;h.idle=0;
      if(player.focus===h.id&&!(player.picked>d.t))untarget(player);
      delete h.u.threat[player.id];delete player.u.threat[h.id];
    }else if(old&&(!hostile(h,old)||sq(h,old)>140**2||sq(h,q)>160**2))untarget(h);
    if(d.t<h.think)return;
    h.think=d.t+.38+rnd()*.47;
    // 主动开战限制在争夺点附近。路过的新人和正打任务怪的队伍不强拉进战。
    const duel=hostile(h,player)&&sq(player,q)<131**2&&sq(h,player)<68**2&&visible(h,player);
    const challenged=player.focus===h.id;
    if(duel&&(challenged||(d.t-lastPk>55&&!(h.pause>d.t)&&!d.trip&&!P.moving&&!d.joy&&
      Math.abs(h.lv-player.lv)<=1&&player.hp>player.max*.62&&h.hp>h.max*.55&&
      !mobs.some(a=>a.story&&live(a)&&sq(player,points[a.area])<130**2)&&
      (sq(h,player)<32**2||index[player.focus]?.claim===h.fac||h.area==='river')))){
      if(h.focus!==player.id&&lastPk<d.t-5){d.toast(h.name+' 盯上了你 · 点红名还击');lastPk=d.t}
      select(h,player,true);return
    }
    if(h.focus)return;
    const enemy=closest(h,a=>!a.story&&a.mob&&hostile(h,a)&&visible(h,a)&&sq(a,h.home)<110**2,85);
    if(enemy&&h.hp>h.max*.45){select(h,enemy,true);return}
    if(sq(h,h.home)>45**2||!h.goal||sq(h,h.goal)<8**2){
      const r=h.area==='river'?40:60,ang=rnd()*6.28;
      h.goal=DT.snap(zone,q.x+Math.cos(ang)*r,q.y+Math.sin(ang)*r);
      h.idle=d.t+.7+rnd()*2;
    }
  }
  function heroSpeed(h){
    const u=h.u;
    if(u.stun>0||u.dash||hasBuff(u,'root'))return .00001;
    return u.spd/158*(h.lv>=3&&h.cls==='hunter'?1.08:1)*(hasBuff(u,'slow')?.6:1)
  }
  function rotate(h,target,dt){
    const {u,g}=h,basic=CLS[h.cls].sk[0],main=h.pending||basic;
    const me=h===player,auto=!me||d.mode===2,rest=me&&(d.trip||steering()||h.rest>d.t);
    // 使用原来的友方目标选择、法力和技能冷却。只有全自动模式才会代替玩家作决定。
    if(auto&&g.party.length>1&&!u.cast&&!(u.gcd>0)&&!rest&&!h.pending&&d.t>=(h.careAt||0)){
      h.careAt=d.t+.21;
      const other=g.party[1];
      if(target?.mob&&target.focus===other.id&&u.thr>other.thr&&
        (release(h,'w_taunt')||release(h,'pl_taunt')))return;
      if(other.hp<other.hpMax*.73&&other.hp/other.hpMax<h.hp/h.max){
        if(other.hp<other.hpMax*.45&&release(h,'p_ward'))return;
        if(!hasBuff(other,'hot')&&release(h,'p_hot'))return;
        if(!h.moving&&(release(h,'p_mend')||release(h,'pl_light')))return
      }
    }
    if(!target){
      if(!me&&!h.villager&&h.goal&&d.t>=h.idle)follow(h,h.goal,22*dt,3);
      return
    }
    const l=len(h,target),within=l<=reach(h,main)&&!!g.byId[target.id];
    if(me&&auto&&!h.pending&&!(h.picked>d.t)&&d.story?.holding?.()&&!within)return;
    if(!within&&!rest&&(h.chase||auto)&&!u.cast){
      follow(h,target,dt*(zone==='pine'?(d.moveSpeed?.(h.until>d.t)??55):55)*heroSpeed(h),Math.min(18,reach(h,main)*.83));
      if(h.moving&&u.cast)cancelCast(g,u);
      return
    }
    if(!g.byId[target.id])return;
    if(h.pending&&within&&!h.moving){
      const id=h.pending;
      h.pending=null;
      if(release(h,id,me))return;
    }
    if(me&&d.mode===0)return;
    if(auto){
      if((target.cast?.interruptible||target.u.cast)&&release(h,INTR_SK[h.cls]))return;
      if(!u.cast&&d.t>=h.next){
        h.next=d.t+(me?.12:.25+rnd()*.20);
        const ratio=h.hp/h.max;
        if(ratio<.55&&['p_mend','pl_light','w_wall','r_evade'].some(id=>release(h,id)))return;
        if(ratio<.7&&!hasBuff(u,'hot')&&release(h,'p_hot'))return;
        if(ratio<.68&&u.shield<=0&&release(h,'p_ward'))return;
        if(target.elite||!target.mob)release(h,u.sk[SK_SLOTS]);
        if(!live(target))return;
        if(h.cls==='rogue'){
          if(u.cp>=3&&release(h,'r_exec'))return;
          if(!hasBuff(target.u,'poison',u.id)&&release(h,'r_poison'))return;
        }
        if(h.cls==='warrior'&&l<36&&release(h,'w_quake'))return;
        if(h.cls==='paladin'&&l<37&&release(h,'pl_ground'))return;
        if(h.cls==='mage'&&l<34&&release(h,'m_ring'))return;
        if(h.cls==='hunter'&&l<25&&release(h,'h_trap'))return;
        if(!u.gcd||u.gcd<.03){
          for(const id of u.sk){
            if(me&&id==='w_charge'&&(steering()||d.story?.holding?.()))continue;
            if(id&&id!==basic&&SK[id]?.tg==='enemy'&&!SK[id].intr&&!['w_taunt','pl_taunt','r_poison','r_exec'].includes(id)&&release(h,id))return
          }
        }
        if(within)release(h,basic)
      }
    }else if(within&&!h.moving&&!u.cast&&!u.queue&&!(u.gcd>0)&&!(u.cds[basic]>0)){
      release(h,basic,false,true)
    }
  }
  function updateHero(h,dt){
    const {u,g}=h;
    if(!live(h)){if(h.resp&&d.t>=h.resp)revive(h);return}
    if(h!==player&&!h.ally&&sq(h,P)>315**2&&!h.focus&&h.until<=d.t)return;
    if(h!==player)h.moving=false;
    if(h===player&&P.moving){
      h.moving=true;
      if(u.cast)cancelCast(g,u)
    }
    choose(h);
    view(h);
    g.tick++;g.calm=h.until>d.t?0:g.calm+dt;
    if(u.cast&&u.cast.tid&&!g.byId[u.cast.tid])cancelCast(g,u);
    if(u.queue?.tid&&!g.byId[u.queue.tid])u.queue=null;
    if(u.dash&&!g.byId[u.dash.tid])u.dash=null;
    if(g.pb.p_pray&&((g.pbT+=dt)>=3)){g.pbT-=3;healU(g,null,u,u.hpMax*.01,1)}
    khTickPaths(g,dt);khBurstTick(g,true);
    if(u.chase)u.chase=null;
    const target=index[h.focus];
    if(live(target)&&g.byId[target.id]&&target.u.combat&&target.mob&&target.focus===h.id)h.until=d.t+4;
    rotate(h,live(target)?target:null,dt);
    if(h.moving&&u.cast)cancelCast(g,u);
    if(h.moving&&!u.dash)u.moving=1;
    const prevPet=u.pet?{x:u.pet.x/K,y:u.pet.y/K}:null;
    unitUpdate(g,u,dt);
    if(u.pet&&prevPet){
      const nxt=DT.move(zone,prevPet,u.pet.x/K-prevPet.x,u.pet.y/K-prevPet.y);
      if(!DT.free(zone,nxt.x,nxt.y)||sq(h,nxt)>116**2){nxt.x=h.x;nxt.y=h.y}
      u.pet.x=nxt.x*K;u.pet.y=nxt.y*K;h.pet=nxt;
    }else h.pet=null;
    project(h);projectiles(h,dt);process(g);
    if(h===player){
      if(!P.moving)P.face=h.face;
      P.hp=h.hp;P.max=h.max;
    }
  }
  function reset(a){
    if(a.sum){a.gone=true;a.u.alive=false;return}
    const u=a.u;
    Object.assign(u,{reset:false,combat:false,buffs:[],cast:null,bc:null,stun:0,threat:{},hp:u.hpMax,alive:true,
      shield:0,autoT:.7,act:'',hitT:0,stuck:0,target:0});
    Object.assign(a,{score:{},aids:{},firstBy:0,credited:0,focus:0,cast:null,claim:'',special:false,turn:0,resp:0,
      hurtBy:null,retiring:false,contested:false,attacking:0,wait:.9,route:null,charge:null});
    if(a.story)place(a,a.home.x,a.home.y);
    if(a.bait){a.lurking=true;a.approach=false}
    for(const h of heroes)if(h.focus===a.id)untarget(h)
  }
  function aim(a){
    const u=a.u;
    let best=null,v=0;
    const taunt=hasBuff(u,'taunt');
    for(const h of heroes){
      if(!live(h)||a.story&&!storyFoe(a,h)||zone==='waste'&&safe(h))continue;
      const threat=taunt?.by===h.id?1e9:u.threat[h.id]||0;
      if(threat>0&&h===player&&!a.story&&!a.elite&&sq(h,a.home)>53**2){
        // 跑出巡逻半径、已经进入另一场主线交战，不跨越据点叠加追兵。
        const current=index[h.focus];
        if(current?.story&&current.area!==a.area&&sq(h,points[current.area])<78**2)continue;
      }
      // 主线遭遇以地标为圆心；从两侧接近的远程角色应有同样的闪避空间。
      if(threat>v&&sq(h,a.story?points[a.area]:a.home)<(a.story?186:119)**2){v=threat;best=h}
    }
    if(best)return best;
    if(a.focus||a.retiring||a.event||a.rare)return null;
    for(const h of heroes){
      if(!live(h)||a.story&&h!==player||zone==='waste'&&safe(h)||h.peace>d.t)continue;
      if(a.nest&&(sq(h,a.nest)>46**2||d.trip||h.villager||sq(h,points.tracks)<=43**2))continue;
      const aggro=a.story?(a.sum?70:a.elite?74:65):a.lv+3<h.lv?13:zone==='waste'?25:18;
      if(!a.story&&h===player&&a.lv>h.lv+2&&Object.values(points).some(p=>sq(p,h)<34**2))continue;
      if(!a.story&&h===player&&index[h.focus]?.story)continue;
      if(sq(h,a)<aggro**2&&visible(a,h)){
        contact(h,a);return h
      }
    }
    return null
  }
  function retreat(e,dt){
    if(!e.retiring){
      e.retiring=true;e.u.reset=true;e.u.combat=false;e.focus=0;e.u.threat={};e.cast=e.u.bc=null;
      for(const h of heroes)if(h.focus===e.id)untarget(h)
    }
    if(sq(e,e.home)<2||e.sum){e.u.reset=false;reset(e);return}
    follow(e,e.home,90*dt)
  }
  function strike(a,h,amt,isMelee=false,magic=false){
    if(!live(h)||!visible(a,h)||zone==='waste'&&safe(h))return;
    const g=view(h);
    h.until=d.t+4;g.calm=0;a.u.team=1;
    dealDmg(g,a.u,h.u,amt,{melee:+isMelee,phys:magic?0:1});
    if(isMelee)flash(a,'#ffbe88',13,'slash',h);
    else flash(a,magic?'#d38eff':'#fed3a2',9,'trail',h);
    process(g)
  }
  function lineDist(v,c){
    const x=c.x-c.sx,y=c.y-c.sy,k=Math.max(0,Math.min(1,((v.x-c.sx)*x+(v.y-c.sy)*y)/(x*x+y*y||1)));
    return Math.hypot(v.x-(c.sx+k*x),v.y-(c.sy+k*y));
  }
  function wind(a,h,kind,name,dur,r,amt,limit=0){
    const ox=a.x,oy=a.y;
    let x=h.x,y=h.y;
    if(kind==='line'){
      const l=Math.max(1,len(a,h));
      // 直线招式不能在拐角误伤，也不可触发墙另一面的锁扣。
      x=ox;y=oy;
      for(let i=2;i<=limit;i+=2){
        const v={x:ox+(h.x-ox)*i/l,y:oy+(h.y-oy)*i/l};
        if(!visible(a,v))break;
        x=v.x;y=v.y
      }
    }else if(kind==='ring'){x=ox;y=oy}
    const c=a.cast={sx:ox,sy:oy,x,y,kind,name,r,amt,dur,t:dur,interruptible:kind==='spell',tid:h.id};
    a.u.bc={n:name,dur,t:0,intr:+c.interruptible,hard:!c.interruptible};
    a.ability=name;a.wait=dur+(a.elite?3.6:5);
    a.attacking=dur;dir(a,h);
    if(a.story||h===player)signal('windup',a)
  }
  function enemyPower(a,h){
    const n=a.turn++;
    switch(a.mob){
      case 'greymane':return wind(a,h,'leap','跃扑',1.68,20,410);
      case 'boar':case 'zhuru':case 'cboar':case 'd_shuima':
        return wind(a,h,'line',a.mob==='d_shuima'?'踏浪':'冲撞',1.55,7.5,295,94);
      case 'hook':return n%2===0?wind(a,h,'line','飞钩',1.68,6,350,101):wind(a,h,'ring','横钩',1.42,32,400);
      case 'shardmom':return n%2===0?wind(a,h,'line','裂地',1.95,8.5,415,112):wind(a,h,'mark','晶刺',1.55,23,374);
      case 'hpriest':case 'acolyte':return wind(a,h,'spell','星火',2.45,14,435);
      case 'shengyu':case 'qitu':return wind(a,h,'spell','落羽',2.25,14,388);
      case 'xingxing':case 'yonghe':return wind(a,h,'ring','捶地',1.28,25,275);
      case 'mingshe':case 'huashe':case 'suanyu':return wind(a,h,'mark','毒雨',1.38,18,262);
      case 'xuangui':return wind(a,h,'ring','甩尾',1.6,32,352);
      case 'bibi':return wind(a,h,'leap','扑翼',1.35,17,208);
      default:a.wait=100
    }
  }
  function resolve(a,c){
    a.cast=a.u.bc=null;
    const h=index[c.tid];if(!live(h))return;
    a.u.autoT=.62;
    const line=c.kind==='line',hook=c.name==='飞钩',crystal=c.name==='裂地',charge=line&&!hook&&!crystal;
    const end={x:c.x,y:c.y};
    let broken=null;
    if(line&&a.story){
      const lock=points[a.area];
      if(lock&&lineDist(lock,c)<12+c.r*.45&&Math.hypot(c.sx-c.x,c.sy-c.y)>10&&visible(lock,end)){
        broken=lock;
        // 锁和矿壳会挡下直线攻击；站在机关上仍受到伤害。
        const dx=c.x-c.sx,dy=c.y-c.sy,
          progress=Math.max(0,Math.min(1,((lock.x-c.sx)*dx+(lock.y-c.sy)*dy)/(dx*dx+dy*dy)));
        end.x=c.sx+dx*progress;end.y=c.sy+dy*progress
      }
    }
    if(c.kind==='leap'||charge){
      let deltaX=end.x-a.x,deltaY=end.y-a.y;
      const k=c.kind==='leap'?Math.max(0,1-11/(Math.hypot(deltaX,deltaY)||1)):1;
      shift(a,deltaX*k,deltaY*k);flash(c,'#ff9767',c.r+4);
    }
    if(line){
      flash({x:c.sx,y:c.sy},crystal?'#73dbff':hook?'#d4d3be':'#ff8a4f',c.r,crystal?'shards':'trail',end,.45);
    }else flash(c,'#ff8260',c.r);
    const targets=a.story?heroes.filter(member):heroes;
    const segment=broken?{...c,...end}:c;
    for(const f of targets){
      if(!live(f)||safe(f)&&zone==='waste')continue;
      if(zone==='pine'&&!a.story&&f!==h&&!linked(h,f)&&!a.u.threat[f.id])continue;
      if(c.kind==='spell'?f===h&&len(f,a)<117:line?lineDist(f,segment)<=c.r+2:len(f,c)<=c.r){
        strike(a,f,c.amt,false,crystal||c.kind==='spell'||c.kind==='mark');
        if(hook&&live(f)&&visible(f,a)){
          const fraction=Math.max(0,1-14/Math.max(1,len(f,a)));
          shift(f,(a.x-f.x)*fraction,(a.y-f.y)*fraction);f.u.stun=.65;
        }
      }
    }
    if(broken&&live(a)&&live(player)){
      popup(broken,'击破','#ffdc7f');flash(broken,'#ffdb70',24);
      signal('hitprop',a)
    }
  }

  function updateMob(a,dt){
    const u=a.u;
    if(a.gone)return;
    if(!live(a)){
      if(a.resp&&a.resp<=d.t&&sq(P,a.home)>(a.nest?84:30)**2){
        place(a,a.home.x,a.home.y);reset(a)
      }
      return
    }
    if(sq(P,a)>368**2&&!a.focus&&!a.retiring)return;
    a.moving=false;u.team=1;
    if(a.retiring)return retreat(a,dt);
    if(u.buffs.length||u.stun>0||u.hitT>0){
      // 持续伤害按原施放者结算，战利品始终按有效伤害划分。
      const owner=index[u.buffs.find(b=>b.by&&index[b.by]?.g)?.by]||index[a.focus]||player;
      const g=view(owner);
      g.byId[a.id]=u;
      unitUpdate(g,u,dt);process(g);
      if(!live(a))return;
    }
    if(a.bait&&a.lurking){
      if(a.focus||player.focus===a.id){a.lurking=false}
      else{
        if(!a.approach&&sq(P,points[a.area])<90**2)a.approach=true;
        if(!a.approach)return;
        if(sq(a,a.bait)>2){follow(a,a.bait,dt*36);return}
        a.lurking=false
      }
    }
    const h=aim(a);
    if(!h){
      if(a.focus||a.sum){retreat(a,dt);return}
      if(a.story){const guard=a.bait||a.home;if(sq(a,guard)>9)follow(a,guard,18*dt);return}
      if(a.event)return;
      if(a.nest){
        if(d.t>a.idle&&sq(a,a.track[a.way])<=4){
          a.way=(a.way+1)%a.track.length;a.idle=d.t+1+rnd()*2
        }
        if(d.t>=a.idle&&sq(a,a.track[a.way])>4)follow(a,a.track[a.way],12*dt);
        return
      }
      if(d.t>a.idle){
        const angle=rnd()*Math.PI*2;
        const next={x:a.home.x+Math.cos(angle)*15,y:a.home.y+Math.sin(angle)*12};
        a.goal=visible(a.home,next)?next:a.home;a.idle=d.t+3+rnd()*4
      }
      if(a.goal&&sq(a,a.goal)>3)follow(a,a.goal,9*dt);
      return
    }
    if(sq(a,a.story?points[a.area]:a.home)>(a.story?208:139)**2)return retreat(a,dt);
    a.focus=h.id;u.target=h.id;u.combat=true;h.until=d.t+4;
    if(a.cast&&!u.bc)a.cast=null;
    if(u.stun>0)return;
    u.autoT=Math.max(0,u.autoT-dt);
    a.wait-=dt;
    if(a.cast){
      const c=a.cast;
      c.t-=dt;u.bc.t=c.dur-c.t;
      if(c.t<=0)resolve(a,c);
      return
    }
    if(a.mob==='greymane'&&a.hp<=a.max*.5&&!a.special){
      a.special=true;
      const w=mob('wolf',3,a.area,spawnSpot(a,24,8,10),a.story,true);
      contact(h,w);w.u.stun=.8;
      a.ability='嗥叫';signal('windup',a);popup(a,'嗥叫','#ffd682');return
    }
    const distance=len(a,h),sight=visible(a,h);
    dir(a,h);
    if(a.wait<=0&&sight&&distance<(a.elite?95:83)){
      enemyPower(a,h);
      if(a.cast)return
    }
    const range=u.def.ranged?u.def.ranged/K*.81:a.elite?19:16;
    if((!sight||distance>range)&&!hasBuff(u,'root')){
      const rate=u.spd/K*(hasBuff(u,'slow')?.6:1);
      follow(a,h,dt*rate,range-2);
    }else if(sight&&distance<=range+1&&!u.def.noauto&&u.autoT<=0){
      u.autoT=u.def.iv;act(a,h);
      strike(a,h,u.def.dmg,!u.def.ranged,['huashe','mingshe','suanyu'].includes(a.mob))
    }
  }
  function frame(){
    const dt=DTICK;
    player.x=P.x;player.y=P.y;player.face=P.face||1;player.moving=P.moving;scale(player);
    if(zone==='pine'){
      // 记录近景路人的本步起点。绕行与多个重叠者的侧推共享一个步幅，不叠加瞬移。
      for(const a of heroes)if(a.villager){a.prevX=a.x;a.prevY=a.y}
      d.friends?.tick(dt)
    }
    if(zone==='waste'&&d.t>=revisitAt)revisit();
    // 记住最近一段脱战道路。避免死后跑完整张地图，也不在刚才的怪群脚下复活。
    if(live(player)&&player.until<=d.t&&!(player.peace>d.t)&&(!player.foot||sq(P,player.foot)>57**2)){
      if(!mobs.some(a=>live(a)&&sq(P,a)<38**2)){
        player.checkpoint=player.foot||{x:P.x,y:P.y};
        player.foot={x:P.x,y:P.y}
      }
    }
    for(const a of items)if(a.attacking>0)a.attacking=Math.max(0,a.attacking-dt);
    for(const h of heroes)updateHero(h,dt);
    for(const a of mobs)updateMob(a,dt);
    for(let j=blasts.length-1;j>=0;j--){
      const f=blasts[j];
      if((f.t-=dt)>0)continue;
      blasts.splice(j,1);flash(f,'#55c6ff',f.r);
      for(const h of heroes)if(live(h)&&sq(h,f)<=f.r**2)strike(f.source,h,260,false,true);
    }
    // 移动物体不叠脚，敌人先让位。卡在窄桥时以地形碰撞为准。
    for(const h of heroes){
      if(!live(h)||h!==player&&sq(P,h)>215**2)continue;
      for(const a of items){
        if(a===h||!live(a)||a.cast||a===player)continue;
        const min=a.elite?14:11;
        if(sq(a,h)>=min*min||!visible(h,a))continue;
        const r=len(a,h);
        let correction=min-r;
        if(a.villager){
          const walked=Math.hypot(a.x-a.prevX,a.y-a.prevY);
          const budget=(a.ally||a.focus?92:56)*dt-walked;
          if(budget<=0)continue;
          correction=Math.min(correction,budget)
        }
        const k=correction/(r||1);
        shift(a,(r?a.x-h.x:1)*k,(a.y-h.y)*k)
      }
    }
    if(items.some(a=>a.gone)){
      for(const a of items)if(a.gone)delete index[a.id];
      items=items.filter(a=>!a.gone);mobs=mobs.filter(a=>!a.gone)
    }
  }
  function visibleSet(){
    near.length=0;
    for(const a of items)if(a!==player&&live(a)&&Math.abs(a.x-P.x)<340&&Math.abs(a.y-P.y)<220)near.push(a)
  }
  function tick(dt){
    if(!player||zone!==d.zone)return;
    for(let i=sparks.length-1;i>=0;i--)if((sparks[i].t-=dt)<=0)sparks.splice(i,1);
    carry+=Math.max(0,Math.min(dt,.25));
    while(carry>=DTICK-1e-9){
      carry-=DTICK;frame();
    }
    visibleSet()
  }
  function info(){
    const a=player,u=a?.u,g=a?.g;
    if(!u)return {units:[],target:null,cd:{},skills:[],safe:true};
    const t=index[a.focus];
    return {units:near,target:live(t)?t:null,skills:u.sk,cd:u.cds,gcd:Math.max(0,u.gcd),
      resource:u.res,cap:u.resMax,potCD:Math.max(0,u.potCd),cast:a.cast,
      dead:!live(a),respawn:Math.max(0,(a.resp||0)-d.t),protect:Math.max(0,a.protect-d.t),
      safe:safe(P),pk:war(a),battle:live(a)&&a.until>d.t,speed:heroSpeed(a),shield:u.shield,
      cp:u.cp||0,attacking:a.attacking||0,hit:u.hitT>0,burst:khBurstLeft(g,u),pet:a.pet||null}
  }
  function draw(c){
    if(!player)return;
    c.save();
    c.lineJoin='round';c.lineCap='round';
    function ring(x,y,r,col,width=1,fill=0,part=1){
      if(!(r>0))return;
      c.lineWidth=width;c.strokeStyle=col;c.fillStyle=col;
      c.beginPath();c.arc(x,y,r,-Math.PI/2,Math.PI*2*part-Math.PI/2);
      if(fill){const alpha=c.globalAlpha;c.globalAlpha*=fill;c.fill();c.globalAlpha=alpha}
      c.stroke()
    }
    function line(x,y,a,b,col,w){
      c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.lineWidth=w;c.strokeStyle=col;c.stroke()
    }
    function warn(v){
      const k=Math.min(1,Math.max(0,1-v.t/v.dur)),clr='#ff6741';
      if(v.kind==='line'){
        line(v.sx,v.sy,v.x,v.y,'rgba(89,8,7,.72)',2*v.r+1.5);
        line(v.sx,v.sy,v.x,v.y,'rgba(249,73,32,.61)',2*v.r);
        line(v.sx,v.sy,v.sx+(v.x-v.sx)*k,v.sy+(v.y-v.sy)*k,'#ffd683',1.7);
        const angle=Math.atan2(v.y-v.sy,v.x-v.sx);
        for(const dir of [-1,1])line(v.x,v.y,v.x-Math.cos(angle+dir*.7)*7,v.y-Math.sin(angle+dir*.7)*7,'#fff6c6',1.4);
      }else if(v.kind==='spell'){
        const t=index[v.tid];
        if(t){line(v.sx,v.sy-14,t.x,t.y,'#f6b042',.8);ring(t.x,t.y,10,'#ffc244',1,.15,1)}
        ring(v.sx,v.sy,11,'#fff6a5',1.4,.2,k)
      }else{
        ring(v.x,v.y,v.r,'#641010',2.8,.32);ring(v.x,v.y,v.r,clr,1.7,.28);
        ring(v.x,v.y,Math.max(.1,v.r*k),'#ffc377',.9,.21);
        ring(v.x,v.y,v.r,'#fff1bc',1.8,0,k);
        if(v.kind==='leap'){
          ring(v.x,v.y+1,4,'#ffbd85',1,.7);
          for(let i=-1;i<=1;i++)ring(v.x+i*4.5,v.y-5+Math.abs(i)*2,1.5,'#ffbd85',.9,.9)
        }
      }
    }
    for(const a of near)if(a.mob&&a.cast)warn(a.cast);
    for(const v of blasts)warn(v);
    for(const h of heroes){
      if(!live(h)||h!==player&&sq(P,h)>315**2)continue;
      for(const f of h.g.fz)ring(f.x/K,f.y/K,f.r/K,f.k==='rain'?'#a5ecff':f.k==='cloud'?'#b8f675':'#ffe778',1,.25);
      for(const f of h.g.traps)ring(f.x/K,f.y/K,f.r/K,'#7bdfff',1,.28);
      for(const p of h.g.proj){
        const col=colors[p.k]||'#ffe29a',t=index[p.tid];
        if(p.k==='meteor'){ring(p.x/K,p.y/K,26,col,1,.25);continue}
        const x=p.x/K,y=p.y/K-10;
        if(t){
          const a=Math.atan2(t.y-y-10,t.x-x);
          line(x-Math.cos(a)*10,y-Math.sin(a)*10,x,y,'#522a17',2.4);
          line(x-Math.cos(a)*10,y-Math.sin(a)*10,x,y,col,1.4)
        }
        ring(x,y,p.big?3:1.9,col,.85,.8);
        ring(x,y,1,'#fff8db',.8,.9)
      }
      if(h.u.shield>0||h.protect>d.t){
        ring(h.x,h.y-12,16,h.protect>d.t?'#91ffd5':'#89e7ff',.95,.15)
      }
      if(h!==player&&h.mob===undefined&&h.enemy&&h.focus===player.id&&war(h)){
        ring(h.x,h.y,9+Math.sin(d.t*4),'#ff7a57',1.2,.25);
      }
    }
    for(const a of near){
      if(a.elite){
        // 三种星骸污染，精英轮廓外还保留可辨识的爪痕、钩链和晶刺。
        const col=a.mob==='hook'?'#ffb06c':a.mob==='shardmom'?'#81e6ff':'#ffec93';
        c.save();c.translate(a.x,a.y);c.scale(1,.54);
        ring(0,0,15.3,col,1.5,.13);
        for(let i=0;i<3;i++){
          const angle=d.t*.42+i*2*Math.PI/3;
          c.save();c.rotate(angle);c.translate(16,0);
          c.beginPath();c.moveTo(-3,0);c.lineTo(0,-2.5);c.lineTo(a.mob==='shardmom'?8:4,0);c.lineTo(0,2.5);c.closePath();c.fillStyle=col;c.fill();c.restore()
        }
        c.restore()
      }
    }
    for(const a of sparks){
      const k=1-a.t/a.dur;c.globalAlpha=(1-k)*.93;
      if(a.kind==='hit'){
        for(let i=0;i<5;i++){
          const ca=Math.cos(1.25664*i),sa=Math.sin(1.25664*i),r=a.r*k;
          line(a.x+ca*r,a.y+sa*r-11,a.x+ca*(r+5),a.y+sa*(r+5)-11,a.c,1.5)
        }
      }else if(a.kind==='slash'){
        const v=Math.atan2(a.end.y-a.y,a.end.x-a.x);
        c.beginPath();c.strokeStyle=a.c;c.lineWidth=2.1;
        c.arc(a.x,a.y-10,a.r+3*k,v-.86+1.3*k,v+.58+1.3*k);c.stroke()
      }else if(a.end){
        if(a.kind==='shards'){
          for(let j=0;j<=6;++j){
            const px=a.x+(a.end.x-a.x)*j/6,py=a.y+(a.end.y-a.y)*j/6;
            const height=15*Math.sin(Math.max(0,Math.min(1,k*1.6-j*.1))*Math.PI);
            c.beginPath();c.fillStyle=a.c;c.moveTo(px-6,py);c.lineTo(px+3,py-height);c.lineTo(px+5,py);c.closePath();c.fill()
          }
        }else line(a.x,a.y-10,a.end.x,a.end.y-10,a.c,2.1);
      }else ring(a.x,a.y,a.r*(.1+.9*k),a.c,1.6,.2);
    }
    c.restore()
  }
  return {enter,tick,draw,skill,pick,potion,stats,info,start,call:start,finish,cancel,habitats,spawnEvent,endEvent}
};
