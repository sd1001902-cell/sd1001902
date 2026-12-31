// 先沿马厩实际边界裁剪，再画地面、读条进度、边线和掠过的骑影。
function ntYardClip(c,a){
  if(!a?.rim)return;
  const [x,y]=W2S(a.x,a.y);
  c.beginPath();ntArenaPath(c,a,x,y,VIEW.z,VIEW.z*KY);c.clip()
}
/* 永夜王庭 · 压场招式（2026-12-19 重做）。
   用户反馈：T3 首领像傻子，战斗程序化，团灭点单一；无头骑士冲锋画面那么大只冲两个小位置。
   每个首领在原有机制之外再按血量阶段轮换几种覆盖全场或大范围的招式：分两波冲过全场的骑阵和直线、
   由内向外或由外向内的环、半场斩、辐射光、跟人走的分散圈、要人数的承伤圈。招式之间随机轮换，方向和缺口每次都变。
   - 安全的地方一定有，但要看清、提前走，有的要走两次（先躲单数道再躲双数道，先离开内环再回到已经炸过的内环）。
   - 一招打中多人（普通和英雄均为 3 人）或承伤圈人数不够，算一次关键失误：走原来的永夜烙印，第三次团灭。
   - 电脑队友每招单独判断反应：按团本熟练度（khCrewRateBase）决定会不会慢、会不会漏，满级大幅少错但不为零。
     中招记进复盘，同一场重试时这招更专心（复练过的招失误率减半）。
   - 结算、寻路和画面共用同一组形状：strip 长条、circle 圆、ring 环带、cone 扇形、half 半场。 */
const NT_TERROR=(()=>{
  // 普通 / 英雄：一招中了多少人算关键失误，基础伤害（最大生命的比例），出招间隔（一阶段，二阶段）。
  const RULE={
    normal:{crowd:3,pct:.7,gap:[11.5,9],warn:.92,first:10},
    heroic:{crowd:3,pct:.62,gap:[12,9.5],warn:.82,first:9}
  };
  // 各首领的招式伤害系数：骑士、狼王原来最好打，加重；石像鬼本来就卡输出时限，减轻。
  const BOSS_K={nt_rider:1.5,nt_wolf:1.3,nt_gargoyle:1,nt_king:1.1};
  const NAME={
    rideVolley:'铁骑围猎',rideCross:'交叉骑阵',rideBack:'折返骑阵',skullScream:'头颅尖啸',ghostFire:'幽火践踏',
    stoneRain:'石雨坠落',stoneCross:'裂地十字',stoneGale:'石翼风暴',
    wolfRun:'群狼奔袭',wolfPounce:'月蚀扑杀',wolfHowl:'血月嚎',
    bloodTide:'血潮回卷',batDive:'蝠群俯冲',bloodRose:'蔷薇血宴',
    mirrorHalf:'镜裂半场',prism:'棱光辐射',shardRain:'裂镜齐落',
    soundWave:'音浪',wail:'哀嚎',hymnLane:'圣歌长廊',
    starFall:'群星坠落',starTrail:'星轨斩',starTower:'星陨',
    dragonSweep:'龙息横扫',wingStorm:'龙翼风暴',dragonStar:'坠星'
  };
  // 每个首领一阶段、二阶段轮换的招式。二阶段指原有机制的半血（伯爵三段时按 35% 以下算）。
  const PLAN={
    nt_gargoyle:[['stoneRain','stoneGale'],['stoneRain','stoneCross','stoneGale']],
    nt_wolf:[['wolfRun','wolfPounce'],['wolfRun','wolfPounce','wolfHowl']],
    nt_count:[['bloodTide','batDive'],['bloodTide','batDive','bloodRose']],
    nt_witch:[['mirrorHalf','prism'],['mirrorHalf','prism','shardRain']],
    nt_rider:[['ghostFire','skullScream'],['ghostFire','skullScream']],
    nt_siren:[['soundWave','hymnLane'],['soundWave','wail','hymnLane']],
    nt_king:[['starFall','starTrail'],['starFall','starTrail','starTower']],
    nt_dragon:[['dragonSweep','wingStorm'],['dragonSweep','wingStorm','dragonStar']]
  };
  // 骑阵由骑士的冲锋和落马阶段触发，不在日常轮换里。
  const MOVES=Object.fromEntries(Object.entries(PLAN).map(([id,phases])=>[id,[...new Set(phases.flat())]]));
  MOVES.nt_rider.push('rideVolley','rideCross','rideBack');
  // 复盘和永夜烙印共用的名字。
  const REVIEW={
    rideVolley:['被铁骑踩中','先躲亮起的单数道，冲过去马上进刚踩过的道'],
    rideCross:['交叉骑阵没躲开','找横竖都不亮的格子，第一波过去再挪'],
    rideBack:['折返骑阵没躲开','幽骑会掉头再冲一次，先让开红道再打头'],
    ghostFire:['被幽火践踏踩中','点到你就往人少处跑，留下的幽火会烧八秒，别站回去'],
    skullScream:['尖啸圈叠在一起','点名就散开，离别人一个圈远'],
    stoneRain:['被石雨砸中','看到落石圈立刻出圈，点名的人别站人堆'],
    stoneCross:['被裂地十字扫中','十字亮起就往斜角走'],
    stoneGale:['没跟上石翼风暴','看清先炸内圈还是外圈，炸完马上换边'],
    wolfRun:['被狼群冲中','狼群分两波，先躲亮的道再回刚冲过的道'],
    wolfPounce:['被扑杀扇面扫中','扇面对着谁，谁往侧面跑，大家散开'],
    wolfHowl:['血月嚎圈叠在一起','点名就散开'],
    bloodTide:['血潮没躲开','看清先炸内圈还是外圈，炸完马上换边'],
    batDive:['被蝠群俯冲撞到','斜线分两波，先躲亮的再回去'],
    bloodRose:['蔷薇血宴人数不够','分开进金圈分担，每朵蔷薇都要站够人，别挤在一朵里'],
    mirrorHalf:['镜裂半场没换边','先躲先亮的半场，碎完马上跑回去'],
    prism:['被棱光扫中','站在两道光中间，第二轮会转过来再挪半格'],
    shardRain:['裂镜齐落圈叠在一起','点名就散开，别站人堆'],
    soundWave:['没跟上音浪','音浪一圈一圈往外推，跟着已经炸过的那圈走'],
    wail:['哀嚎圈人不够','大家进金圈一起分担'],
    hymnLane:['被圣歌长廊扫中','长廊分两波，先躲亮的道'],
    starFall:['被群星砸中','落星分两批，先躲先亮的圈'],
    starTrail:['被星轨斩中','斜线分两波，先躲亮的再回去'],
    starTower:['星陨人数不够','每个星陨至少站两个人'],
    dragonSweep:['被龙息横扫','看龙头朝哪边，往另一边跑，第二口会扫回来'],
    wingStorm:['被龙翼风暴扫中','风道分两波，先躲亮的道'],
    dragonStar:['坠星圈叠在一起','点名就散开']
  };
  // 压场招式比原有机制更难读：队友在这些招上的失误率在团本熟练度规则上再乘这个数。
  const TERROR_HARD=1.8;
  const rule=g=>g.heroic?RULE.heroic:RULE.normal;
  const arenaOf=b=>b.arena||{x:b.x,y:b.y,r:480};
  /* ---------------- 形状 ---------------- */
  // 棱光根部细，贴着女巫也有缝可站，过了标准宽度再慢慢变宽，远程不能站远了就不动。没写 taper 的长条一律等宽。
  const beam=(s,al)=>s.taper?Math.min(Math.max(0,al)*s.taper,s.hw+Math.max(0,al-s.hw/s.taper)*.1):s.hw;
  // 长条的外框，画面和判定用同一组边。
  function strip(s,len=s.len){
    if(!s.taper)return [[0,-s.hw],[len,-s.hw],[len,s.hw],[0,s.hw]];
    const k=Math.min(len,s.hw/s.taper),w=beam(s,k),e=beam(s,len);
    return [[0,0],[k,-w],[len,-e],[len,e],[k,w]];
  }
  function inside(s,x,y,pad=0){
    switch(s.k){
      case 'circle':return len2(x-s.x,y-s.y)<=s.r+pad;
      case 'ring':{const d=len2(x-s.x,y-s.y);return d>=s.r0-pad&&d<=s.r1+pad}
      case 'strip':{
        const dx=x-s.x,dy=y-s.y,c=dcos(s.a),sn=dsin(s.a),al=dx*c+dy*sn,pe=Math.abs(-dx*sn+dy*c);
        return al>=-pad&&al<=s.len+pad&&pe<=beam(s,al)+pad;
      }
      case 'cone':{
        const d=len2(x-s.x,y-s.y);
        if(d>s.len+pad)return false;
        if(d<30)return true;
        return Math.abs(angDiff(s.a,datan2(y-s.y,x-s.x)))<=s.half+pad/Math.max(60,d);
      }
      case 'half':return (x-s.x)*dcos(s.a)+(y-s.y)*dsin(s.a)>=-pad;
    }
    return false;
  }
  function shapePos(g,s){
    if(s.follow){
      const u=g.byId[s.follow];
      if(u?.alive&&!s.locked){s.x=u.x;s.y=u.y}
    }
    return s;
  }
  // 整个场地按一个方向切成等宽的道，奇偶两组。
  function lanes(a,ang,w,parity){
    const out=[],c=dcos(ang),s=dsin(ang),px=-s,py=c;
    // 骑阵覆盖整座凹形跑马场。用顶点在行进方向和横向的投影，避免场角超出旧半径。
    let side=a.r,half=a.r+60;
    if(a.boss==='nt_rider'&&a.rim)for(const [x,y] of a.rim){
      side=Math.max(side,Math.abs(x*px+y*py));
      half=Math.max(half,Math.abs(x*c+y*s)+60)
    }
    const K=Math.ceil(side/w)+1;
    for(let k=-K;k<=K;k++){
      if(((k%2)+2)%2!==parity)continue;
      const off=k*w;
      if(Math.abs(off)>side+w*.5)continue;
      out.push({k:'strip',x:a.x+px*off-c*half,y:a.y+py*off-s*half,a:ang,len:half*2,hw:w*.5,lane:1});
    }
    return out;
  }
  function spokes(c,ang,count,len,hw,taper=0){
    const out=[];
    for(let i=0;i<count;i++)out.push({k:'strip',x:c.x,y:c.y,a:ang+i*TAU/count,len,hw,taper});
    return out;
  }
  function randIn(g,a,pad=60){
    const r=(a.r-pad)*Math.sqrt(g.rnd()),t=g.rnd()*TAU;
    const v={x:a.x+dcos(t)*r,y:a.y+dsin(t)*r};
    return a.edges?ntRoomClip(a,v,pad):v;
  }
  function pickPeople(g,count,noTank=true){
    const pool=liveP(g).filter(u=>!(noTank&&isTank(g,u)));
    const out=[];
    while(out.length<count&&pool.length)out.push(pool.splice((g.rnd()*pool.length)|0,1)[0]);
    return out;
  }
  /* ---------------- 招式 ----------------
     每招返回若干「波」：at 结算时间，shapes 形状，pct 伤害；soak 承伤圈另记人数。 */
  function volley(g,b,a,ang,w,warn,gap,cross){
    const first=g.rnd()<.5?0:1;
    return [
      {at:g.t+warn,shapes:lanes(a,ang,w,first),ride:1},
      {at:g.t+warn+gap,shapes:lanes(a,cross?ang+PI/2:ang,w,cross?first:1-first),ride:1}
    ];
  }
  function bands(g,a,c,cuts,warn,gap,outward){
    const list=[];
    for(let i=0;i<cuts.length-1;i++)list.push({k:'ring',x:c.x,y:c.y,r0:cuts[i],r1:cuts[i+1]});
    if(!outward)list.reverse();
    return list.map((s,i)=>({at:g.t+warn+i*gap,shapes:[s]}));
  }
  function drops(g,a,targets,randoms,r,warn){
    const shapes=[];
    for(const u of targets)shapes.push({k:'circle',x:u.x,y:u.y,r,follow:u.id,lockAt:g.t+warn-1.25,mark:u.id});
    for(let i=0;i<randoms;i++){const p=randIn(g,a,r*.6);shapes.push({k:'circle',x:p.x,y:p.y,r})}
    return shapes;
  }
  function towers(g,a,count,need,r,warn){
    const t0=g.rnd()*TAU,out=[];
    for(let i=0;i<count;i++){
      const t=t0+i*TAU/count,d=a.r*.42;
      out.push({k:'circle',x:a.x+dcos(t)*d,y:a.y+dsin(t)*d,r,need});
    }
    return [{at:g.t+warn,shapes:[],soak:out}];
  }
  function aimAt(g,b){
    const p=pickPeople(g,1)[0]||g.player;
    return datan2(p.y-b.y,p.x-b.x);
  }
  function build(g,b,n,key){
    const a=arenaOf(b),R=rule(g),wk=R.warn,late=n.stage>=2,hero=g.heroic;
    const W=(t)=>t*wk*(late&&hero?.92:1);
    const ang=g.rnd()*PI;
    switch(key){
      case 'rideVolley':return {waves:volley(g,b,a,g.rnd()<.5?0:PI/2,104,W(2.8),W(1.05)),pct:1,hard:1.25};
      case 'rideCross':{
        // 先横后竖；英雄再补一波斜冲，三波都要找格子。
        const base=g.rnd()<.5?0:PI/2,w=volley(g,b,a,base,110,W(2.9),W(1.15),true);
        if(hero)w.push({at:w[1].at+W(1.15),shapes:lanes(a,base+PI/4,118,g.rnd()<.5?0:1),ride:1});
        return {waves:w,pct:1,hard:1.35};
      }
      case 'rideBack':return {waves:volley(g,b,a,g.rnd()<.5?0:PI/2,104,W(2.4),W(1.0)),pct:.6,hard:1.1};
      case 'skullScream':{
        const t=pickPeople(g,hero?5:4);
        return {waves:[{at:g.t+W(2.8),shapes:drops(g,a,t,0,115,W(2.8)),spread:1}],pct:.85,hard:1};
      }
      case 'ghostFire':{
        const t=pickPeople(g,3);
        return {waves:[
          {at:g.t+W(2.6),shapes:drops(g,a,t,hero?6:4,92,W(2.6))},
          {at:g.t+W(3.9),shapes:drops(g,a,[],hero?7:5,92,0)}
        ],pct:.9,hard:1,trail:1};
      }
      case 'stoneRain':{
        const t=pickPeople(g,3);
        return {waves:[
          {at:g.t+W(2.6),shapes:drops(g,a,t,hero?5:4,95,W(2.6))},
          {at:g.t+W(3.8),shapes:drops(g,a,[],hero?6:4,95,0)}
        ],pct:.9,hard:1};
      }
      case 'stoneCross':{
        const s=[];
        for(const u of [b,...g.units.filter(e=>e.alive&&e.ntOwner===b.id&&e.mob==='nt_twin')])
          s.push(...spokes(u,ang,4,a.r*2.2,52));
        const s2=[];
        for(const u of [b,...g.units.filter(e=>e.alive&&e.ntOwner===b.id&&e.mob==='nt_twin')])
          s2.push(...spokes(u,ang+PI/4,4,a.r*2.2,52));
        return {waves:[{at:g.t+W(2.8),shapes:s},{at:g.t+W(4.1),shapes:s2}],pct:1,hard:1.15};
      }
      case 'stoneGale':return {waves:bands(g,a,a,[0,a.r*.42,a.r+60],W(2.8),W(1.5),g.rnd()<.5),pct:1,hard:1.05};
      case 'wolfRun':return {waves:volley(g,b,a,ang,100,W(2.7),W(1.0),late&&hero),pct:1,hard:late&&hero?1.25:1};
      case 'wolfPounce':{
        const a1=aimAt(g,b),a2=a1+PI*(g.rnd()<.5?.62:-.62);
        const w=[{at:g.t+W(2.3),shapes:[{k:'cone',x:b.x,y:b.y,a:a1,half:.62,len:a.r*1.9}]}];
        if(late)w.push({at:g.t+W(3.5),shapes:[{k:'cone',x:b.x,y:b.y,a:a2,half:.62,len:a.r*1.9}]});
        return {waves:w,pct:1,hard:1.1,anchor:b.id};
      }
      case 'wolfHowl':{
        const t=pickPeople(g,hero?5:4);
        return {waves:[{at:g.t+W(2.8),shapes:drops(g,a,t,0,118,W(2.8)),spread:1}],pct:.85,hard:1};
      }
      case 'bloodTide':return {waves:bands(g,a,a,[0,a.r*.46,a.r+60],W(2.8),W(1.45),g.rnd()<.5),pct:1,hard:1.05};
      case 'batDive':return {waves:volley(g,b,a,PI/4+(g.rnd()<.5?0:PI/2),96,W(2.7),W(1.0),late&&hero),pct:1,hard:1};
      case 'bloodRose':return {waves:towers(g,a,2,hero?3:2,92,W(4.4)),pct:1,hard:1};
      case 'mirrorHalf':{
        const h=g.rnd()*TAU;
        return {waves:[
          {at:g.t+W(2.8),shapes:[{k:'half',x:a.x,y:a.y,a:h}]},
          {at:g.t+W(4.3),shapes:[{k:'half',x:a.x,y:a.y,a:h+PI}]}
        ],pct:.95,hard:1.15};
      }
      case 'prism':{
        // 英雄原来 8 道，离女巫 170 码内没有安全缝，近战整招够不着，人堆也最容易一次中三个。
        const c={x:b.x,y:b.y},cnt=6,hw=hero?42:50,taper=hero?.25:0;
        return {waves:[
          {at:g.t+W(2.6),shapes:spokes(c,ang,cnt,a.r*2,hw,taper)},
          {at:g.t+W(3.8),shapes:spokes(c,ang+PI/cnt,cnt,a.r*2,hw,taper)}
        ],pct:.95,hard:1.1};
      }
      case 'shardRain':{
        const t=pickPeople(g,hero?5:4);
        return {waves:[{at:g.t+W(2.8),shapes:drops(g,a,t,0,110,W(2.8)),spread:1}],pct:.85,hard:1};
      }
      case 'soundWave':{
        const cuts=[0,a.r*.3,a.r*.62,a.r+60];
        return {waves:bands(g,a,b,cuts,W(2.8),W(1.35),true),pct:1,hard:1.15};
      }
      case 'wail':return {waves:[{at:g.t+W(4.4),shapes:[],soak:[{k:'circle',...ntNear(b,b.x,b.y+110,140),r:135,need:hero?6:5}]}],pct:1,hard:1};
      case 'hymnLane':return {waves:volley(g,b,a,ang,100,W(2.7),W(1.0),late&&hero),pct:1,hard:1};
      case 'starFall':return {waves:[
        {at:g.t+W(2.6),shapes:drops(g,a,pickPeople(g,3),hero?6:4,100,W(2.6))},
        {at:g.t+W(3.8),shapes:drops(g,a,[],hero?7:5,100,0)}
      ],pct:.9,hard:1};
      case 'starTrail':return {waves:volley(g,b,a,PI/4+(g.rnd()<.5?0:PI/2),100,W(2.7),W(1.0),late&&hero),pct:1,hard:1};
      case 'starTower':return {waves:towers(g,a,3,2,82,W(4.4)),pct:1,hard:1};
      case 'dragonSweep':{
        const a1=aimAt(g,b);
        return {waves:[
          {at:g.t+W(3),shapes:[{k:'cone',x:b.x,y:b.y,a:a1,half:1.35,len:a.r*2.2}]},
          {at:g.t+W(4.4),shapes:[{k:'cone',x:b.x,y:b.y,a:a1+PI,half:1.35,len:a.r*2.2}]}
        ],pct:1,hard:1.15,anchor:b.id};
      }
      case 'wingStorm':return {waves:volley(g,b,a,ang,120,W(2.8),W(1.05),late&&hero),pct:1,hard:1};
      case 'dragonStar':{
        const t=pickPeople(g,hero?5:4);
        return {waves:[{at:g.t+W(2.8),shapes:drops(g,a,t,0,120,W(2.8)),spread:1}],pct:.85,hard:1};
      }
    }
    return null;
  }
  /* ---------------- 出招与结算 ---------------- */
  function launch(g,b,n,key){
    const T=n.tr||(n.tr={list:[],next:g.t+rule(g).first,last:'',ver:0});
    const p=build(g,b,n,key);
    if(!p)return null;
    const R=rule(g),stage=(n.stage>=2?1.1:1)*(BOSS_K[b.mob]||1);
    const w={key,name:NAME[key],t0:g.t,waves:p.waves,pct:R.pct*p.pct*stage,hard:p.hard||1,
      spread:p.waves.some(v=>v.spread),late:{},dest:{},hit:{},hits:0,end:p.waves[p.waves.length-1].at,anchor:p.anchor||0,trail:p.trail||0};
    for(const v of w.waves){v.done=false;if(v.soak)v.assign=assign(g,v.soak)}
    T.list.push(w);T.ver++;
    decide(g,w);
    // 提示条一直挂到最后一波落地（普通提示只挂 3.5 秒，长招会提前消失）。
    // 内外圈先炸哪边是随机的，照这一次的先后说。
    const first=key==='stoneGale'?w.waves[0].shapes[0]:null;
    const cue=first?(first.r0?'先进内圈，外圈炸完马上出来':'先离开内圈，内圈炸完马上回来'):REVIEW[key]?.[1]||'看清地面再走';
    if(g.khDuty&&ntFresh(g,key))ev(g,{k:'khDuty',task:'ntTerror',boss:g.khDuty.mob,u:g.player.id,text:w.name+' · '+cue,dur:w.end-g.t+.3});
    ev(g,{k:'ntTerror',key,u:b.id});
    return w;
  }
  // 承伤圈：每个圈按距离派 need+1 个非坦克去站，多的一人是余量。
  function assign(g,list){
    const out={},count=new Map(list.map(s=>[s,0]));
    // 先派非坦克，按离哪个圈近、哪个圈还缺人轮流分；不够再叫坦克补。
    for(const tanks of [false,true]){
      const pool=liveP(g).filter(u=>isTank(g,u)===tanks&&!out[u.id]);
      while(pool.length){
        const s=list.filter(q=>count.get(q)<q.need+(tanks?0:1)).sort((p,q)=>count.get(p)-count.get(q))[0];
        if(!s)break;
        pool.sort((p,q)=>dist(p,s)-dist(q,s));
        const u=pool.shift();out[u.id]=s;count.set(s,count.get(s)+1);
      }
    }
    return out;
  }
  // 每招每人判一次：反应多慢、会不会漏。熟练度高的人少错；玩家自己不替他判。
  function decide(g,w){
    let severe=0;
    for(const u of g.party){
      if(!u.alive||u.kind!=='bot'||u.skill===undefined){w.late[u.id]=0;continue}
      const focused=khCrewFocused(g,u,w.key);
      const rate=Math.min(.9,raidCrewRate(g,u,'re',focused)*TERROR_HARD*w.hard*(w.spread?1.1:1)*(bpStrikes(g)?1.35:1));
      const S=skillOf(u),warn=w.waves[0].at-g.t;
      if(g.rnd()<rate&&severe<4){
        severe++;
        // 漏看：等到快结算才动，多半来不及；偶尔整招站着不动。
        w.late[u.id]=g.rnd()<.35?99:warn*(.85+g.rnd()*.3);
      }else w.late[u.id]=(focused?.08:.14)+S.re*raidCrewEase(g,u,'re')*(.25+.6*g.rnd());
    }
  }
  function hitUnit(g,b,w,u,k){
    if(!u.alive)return;
    // 一下最多打掉九成血：满血吃一下不死，叠圈、带着烙印或残血再吃才会倒。
    dealDmg(g,b,u,u.hpMax*Math.min(.9,w.pct)*k*(isTank(g,u)?.85:1),{raw:1,khTerror:k===1,khN:w.name});
    if(!w.hit[u.id]){w.hit[u.id]=1;w.hits++}
    if(u.kind==='bot'){skMis(g,u,'hit');khCrewLearn(g,u,w.key)}
    if(w.key==='rideBack'){cancelCast(g,u);if(u===g.player)ntFaultWave(g,'returnRide')}
    ev(g,{k:'ntTerrorHit',key:w.key,t:u.id});
  }
  function resolve(g,b,n,w,v){
    v.done=true;v.flash=g.t;
    if(v.soak){
      for(const s of v.soak){
        const ins=liveP(g).filter(u=>len2(u.x-s.x,u.y-s.y)<=s.r+6);
        s.got=ins.length;
        if(ins.length>=s.need){for(const u of ins)raidHit(g,b,u,w.pct*.55*s.need/ins.length,w.name)}
        else{
          w.fail=1;
          for(const u of liveP(g))raidHit(g,b,u,w.pct*(.7-.12*ins.length),w.name);
          if(g.state!=='play')return;
        }
      }
      return;
    }
    const people=liveP(g);
    for(const u of people){
      let k=0;
      for(const s of v.shapes){
        if(w.spread&&s.mark===u.id){
          // 点名者自己挨一下；圈里每多站一个人，所有人都多挨一下。
          continue;
        }
        if(inside(s,u.x,u.y,u.r*.4))k++;
      }
      if(w.spread){
        const own=v.shapes.find(s=>s.mark===u.id);
        if(own)raidHit(g,b,u,w.pct*.32,w.name);
        if(k)hitUnit(g,b,w,u,k);
      }else if(k)hitUnit(g,b,w,u,1);
      if(g.state!=='play')return;
    }
    if(w.trail){
      for(const s of v.shapes)if(g.rnd()<.4)ntHazard(g,b,s,Math.min(70,s.r*.7),'幽火',8);
    }
  }
  function finish(g,b,n,w){
    const R=rule(g);
    const bad=w.fail||w.hits>=R.crowd;
    if(bad){
      khReviewFault(g,w.key);
      ntFaultWave(g,'terror',w.name+(w.fail?'人数不够':'失守'));
      ntNote(g,false,w.name+(w.fail?' · 人数不够':' · 中了 '+w.hits+' 人'));
    }else if(!w.hits)ntNote(g,true,w.name+' · 全躲开了');
    ev(g,{k:'ntTerrorEnd',key:w.key,hits:w.hits,bad:!!bad});
  }
  function tick(g,b,n){
    const T=n.tr||(n.tr={list:[],next:g.t+rule(g).first,last:'',ver:0});
    for(let i=T.list.length-1;i>=0;i--){
      const w=T.list[i];
      if(w.anchor){const e=g.byId[w.anchor];if(e?.alive)for(const v of w.waves)if(!v.done)for(const s of v.shapes)if(s.k==='cone'){s.x=e.x;s.y=e.y}}
      for(const v of w.waves){
        for(const s of v.shapes){
          shapePos(g,s);
          if(s.lockAt&&g.t>=s.lockAt)s.locked=true;
        }
        if(!v.done&&g.t>=v.at){resolve(g,b,n,w,v);if(g.state!=='play'||g.night!==n)return}
      }
      if(w.waves.every(v=>v.done)&&g.t>=w.end+.55){
        T.list.splice(i,1);T.ver++;
        finish(g,b,n,w);
        if(g.state!=='play'||g.night!==n)return;
      }
    }
    if(T.list.length){
      // 压场招式没放完，原有机制顺延，免得两套站位叠在一起。
      const hold=Math.max(...T.list.map(w=>w.end))+.6,m=n.manor;
      // 首领在放压场招式，正面斩、点名圈这些普通技能等放完再出：大家躲招时坦克会挪，首领转身就会扫到人堆。
      for(const e of [b,...g.units.filter(e=>e.alive&&e.ntOwner===b.id&&e.kind==='boss')])
        for(const ab of e.abil||[])if(ab.a&&ab.a.k!=='summon')ab.t=Math.max(ab.t,hold-g.t+1.6);
      if(n.next<hold)n.next=hold;
      if(m)for(const k of ['boil','spawn','cast'])if(m[k]<hold)m[k]=hold;
      return;
    }
    if(g.t<T.next)return;
    if(!ready(g,b,n))return;
    const active=NT_PLANS[b.mob];
    if(active){
      const list=active.terror||[];
      if(!list.length||active.pause?.(g,b,n))return;
      launch(g,b,n,list[0]);
      T.next=g.t+rule(g).gap[n.stage>=2?1:0];
      return
    }
    const plan=PLAN[b.mob];if(!plan)return;
    const pool=plan[n.stage>=2&&(b.mob!=='nt_count'||n.stage>=3||b.hp<=b.hpMax*.5)?1:0].filter(k=>k!==T.last);
    if(!pool.length)return;const key=pool[(g.rnd()*pool.length)|0];
    T.last=key;
    launch(g,b,n,key);
    const gap=rule(g).gap[n.stage>=2?1:0];
    T.next=g.t+gap*(.9+.2*g.rnd());
  }
  // 原有的读条、转阶段、龙的空中和龙心阶段时不出压场招式，避免两套站位互相打架。
  function ready(g,b,n){
    if(n.cast||n.court?.trial||n.court?.support||n.drake?.relay)return false;
    if(b.mob==='nt_rider'&&n.head)return false;
    if(b.mob==='nt_dragon'&&(n.pillars||n.breach||n.stage>=3||n.split||b.ntPose==='fly'))return false;
    if(g.khDuty?.wave)return false;
    if(g.zones.some(z=>z.team===0&&z.t>0&&z.s===b.id&&z.kind!=='cone'))return false;
    const m=n.manor,soon=t=>t>g.t&&t-g.t<8.6;
    // 原有机制快到了就先不出，等它放完再插进空档，免得把原有机制往后推。
    if(soon(n.next))return false;
    if(m&&(m.read||m.moon||m.beam||m.burn.length||soon(m.cast)||soon(m.boil)||m.count&&n.stage>=2&&soon(m.spawn)||!m.count&&soon(m.spawn)))return false;
    if(n.hush?.length||n.sisters?.some(q=>!q.dead))return false;
    return true;
  }
  /* ---------------- 电脑队友（和开着自动的玩家）怎么躲 ---------------- */
  function active(g,n,u){
    const T=n.tr;if(!T?.list.length)return null;
    let first=null,later=[],soak=null,mark=null;
    for(const w of T.list){
      if(g.t-w.t0<(w.late[u.id]||0))continue;
      for(const v of w.waves){
        if(v.done)continue;
        if(v.assign?.[u.id])soak={w,s:v.assign[u.id]};
        // 跟着自己的圈：分散圈一直跟，落石圈锁定前也跟，锁定前先离人群远点。
        for(const s of v.shapes)if(s.mark===u.id&&(w.spread||!s.locked))mark={w,s};
        if(!first||v.at<first.at-1e-6)first={w,v,at:v.at};
      }
    }
    if(!first&&!soak)return null;
    const danger=[],next=[];
    for(const w of T.list){
      if(g.t-w.t0<(w.late[u.id]||0))continue;
      for(const v of w.waves){
        if(v.done)continue;
        const list=first&&v.at<=first.at+.45?danger:next;
        for(const s of v.shapes)if(!(s.mark===u.id&&(w.spread||!s.locked)))list.push(s);
      }
    }
    return {danger,next,soak,mark,first};
  }
  function unsafe(list,x,y,pad){
    for(const s of list)if(inside(s,x,y,pad))return true;
    return false;
  }
  // 棱光的缝越靠近女巫越窄。近战少留几码余量，就能站在够得着她的地方，免得每招都跑出去。
  const snug=(st,u)=>st.first?.v.shapes[0]?.taper&&CLS[u.cls]?.auto?.melee;
  const room=(st,u,extra)=>snug(st,u)?u.r+(extra>6?8:4):u.r+extra;
  function score(g,b,u,st,x,y){
    const a=arenaOf(b);
    if(a.concave&&b.mob==='nt_rider'){
      // 凹角另一侧看似安全，但冲刺时可能被围栏卡住。
      if(!ntRoomHas(a,x,y,22)||!ntRiderClear(a,u.x,u.y,x,y,u.r))return 1e9
    }else if(len2(x-a.x,y-a.y)>a.r-34||a.edges&&!ntRoomHas(a,x,y,22))return 1e9;
    let v=len2(x-u.x,y-u.y)/Math.max(110,u.spd||150);
    if(unsafe(st.danger,x,y,room(st,u,16)))v+=40;
    if(unsafe(st.next,x,y,u.r+10))v+=2.2;
    // 原有的地面招（斩星、回斩、点名圈）还没落地的，也一起躲。
    for(const z of g.zones)if(z.team===0&&z.kind!=='soak'&&z.t>0&&inZone(z,x,y,u.r+12)&&!(isTank(g,u)&&z.kind==='cone'))v+=30;
    if(st.mark){
      for(const p of g.party)if(p!==u&&p.alive&&len2(p.x-x,p.y-y)<st.mark.s.r+u.r+22)v+=6;
    }
    if(isTank(g,u)){
      // 两个坦克各拉各的（双生石像鬼要分开拉），躲招时别跑到一起；也别把首领拖离原地太远。
      for(const t of g.tanks)if(t!==u&&t.alive&&len2(t.x-x,t.y-y)<300)v+=(300-len2(t.x-x,t.y-y))*.02;
      return v+len2(x-u.x,y-u.y)*.004;
    }
    const melee=CLS[u.cls]?.auto?.melee,d=len2(x-b.x,y-b.y);
    if(snug(st,u))v+=Math.max(0,d-b.r-u.r-MELEE_R)*.02;
    if(melee)v+=Math.max(0,d-150)*.0035;
    else if(roleOf(u)==='heal')v+=Math.max(0,d-420)*.002;
    else v+=Math.max(0,d-330)*.0025;
    return v;
  }
  // 下一波要从这里走多远才安全：只给分数最好的几个点算，免得每拍算太多。
  function escape(st,u,x,y,a){
    if(!st.next.length||!unsafe(st.next,x,y,u.r+10))return 0;
    for(const r of [40,80,130,190])for(let i=0;i<8;i++){
      const t=i*TAU/8;
      const X=x+dcos(t)*r,Y=y+dsin(t)*r;
      if(!unsafe(st.next,X,Y,u.r+10)&&(!a?.concave||ntRiderClear(a,x,y,X,Y,u.r)))return r/Math.max(110,u.spd||150);
    }
    return 2;
  }
  function plan(g,b,n,u,st){
    const list=[];
    // 按本波结算前能跑出的距离选方向。分散圈一直跟人，仍按队友间距选点。
    const speed=u.spd*(hasBuff(u,'slow')?.6:1);
    const reach=st.first.w.spread?Infinity:Math.max(0,st.first.at-g.t-TICK)*speed;
    const rings=[0,45,85,130,180,240,310,390],ang=16;
    for(const r of rings)for(let i=0;i<(r?ang:1);i++){
      const t=i*TAU/ang+(u.id%7)*.11,c=dcos(t),s=dsin(t),x=u.x+c*r,y=u.y+s*r;
      let v=score(g,b,u,st,x,y);
      // 在命中半径外多留 4 点余量。赶不到的安全点仍优于留在危险区，避免原地不动。
      if(r>reach&&unsafe(st.danger,u.x+c*reach,u.y+s*reach,u.r*.4+4))v+=20;
      list.push({x,y,v});
    }
    list.sort((p,q)=>p.v-q.v);
    let best=null,bv=1e9;
    for(const p of list.slice(0,8)){
      const v=p.v+escape(st,u,p.x,p.y,b.arena)*2.5;
      if(v<bv){bv=v;best=p}
    }
    return best;
  }
  function duty(g,b,n,u){
    const st=active(g,n,u);
    if(!st)return 0;
    if(st.soak){
      const s=st.soak.s;
      if(len2(u.x-s.x,u.y-s.y)<s.r*.55)return dutyStand(g,u);
      dutyHold(u);u.mx=u.my=0;
      return moveTo(u,s.x+(u.id%3-1)*18,s.y+(u.id%2?14:-14),8)?2:1;
    }
    const crowd=st.mark&&g.party.some(p=>p!==u&&p.alive&&len2(p.x-u.x,p.y-u.y)<st.mark.s.r+u.r+14);
    const zoned=g.zones.some(z=>z.team===0&&z.kind!=='soak'&&z.t>0&&inZone(z,u.x,u.y,u.r+8)&&!(isTank(g,u)&&z.kind==='cone'));
    // 女巫的第二波会换边。第一波安全时先靠近分界线，保持安全距离；
    // 棱光间隙站稳后不再影步回中心。只在队友已看见预警后执行，仍可能迟到或漏看。
    // 提前换位属于熟练操作。生疏队友按原有反应躲，复盘指定了这招也可以提前准备。
    const keyNow=st.first?.w.key;
    const prepared=(keyNow==='mirrorHalf'||keyNow==='prism')&&u.kind==='bot'&&
      (khCrewMastery(g,u)>=10||(g.khDuty?.plan?.key===keyNow&&khCrewFocused(g,u,keyNow)));
    const mirror=prepared&&keyNow==='mirrorHalf',prism=prepared&&keyNow==='prism';
    if(mirror||prism)dutyHold(u);
    if(!unsafe(st.danger,u.x,u.y,room(st,u,10))&&!crowd&&!zoned){
      if(mirror&&st.next.length){
        const h=st.danger[0],c=dcos(h.a),s=dsin(h.a);
        const margin=-((u.x-h.x)*c+(u.y-h.y)*s);
        const step=margin-(u.r+36),x=u.x+c*step,y=u.y+s*step;
        if(step>45&&score(g,b,u,st,x,y)<20){
          return moveTo(u,x,y,8)?2:1;
        }
      }
      if(mirror||prism)return dutyStand(g,u);
      // 已经安全：站住输出，别为了追首领走进下一波。
      return unsafe(st.next,u.x,u.y,u.r)||isTank(g,u)?0:dutyStand(g,u);
    }
    const T=n.tr,key=u.id;
    let d=T.plans?.[key];
    if(!d||d.ver!==T.ver||g.t-d.t>.35||zoned||unsafe(st.danger,d.x,d.y,room(st,u,6))){
      const p=plan(g,b,n,u,st);
      if(!p)return 0;
      d=(T.plans||(T.plans={}))[key]={x:p.x,y:p.y,ver:T.ver,t:g.t};
    }
    dutyHold(u);u.mx=u.my=0;
    return moveTo(u,d.x,d.y,7)?2:1;
  }
  /* ---------------- 画面 ---------------- */
  const COL={
    lane:['rgba(222,40,30,.44)','rgba(255,92,70,.62)','#ffb28a'],
    next:['rgba(120,70,160,.12)','rgba(180,130,230,.34)','rgba(207,169,242,.5)'],
    soak:['rgba(240,190,70,.20)','rgba(255,216,108,.55)','#ffe08a']
  };
  function path(c,s){
    const z=VIEW.z;
    c.beginPath();
    switch(s.k){
      case 'circle':{const [x,y]=W2S(s.x,s.y);c.ellipse(x,y,s.r*z,s.r*z*KY,0,0,TAU);break}
      case 'ring':{
        const [x,y]=W2S(s.x,s.y);
        c.ellipse(x,y,s.r1*z,s.r1*z*KY,0,0,TAU);
        if(s.r0>2){c.moveTo(x+s.r0*z,y);c.ellipse(x,y,s.r0*z,s.r0*z*KY,0,0,TAU,true)}
        break;
      }
      case 'strip':{
        const c0=dcos(s.a),s0=dsin(s.a);
        strip(s).forEach(([al,pe],i)=>{const [x,y]=W2S(s.x+c0*al-s0*pe,s.y+s0*al+c0*pe);i?c.lineTo(x,y):c.moveTo(x,y)});
        c.closePath();break;
      }
      case 'cone':{
        const [x,y]=W2S(s.x,s.y);c.moveTo(x,y);
        for(let i=0;i<=20;i++){const t=s.a-s.half+i*2*s.half/20,[px,py]=W2S(s.x+dcos(t)*s.len,s.y+dsin(t)*s.len);c.lineTo(px,py)}
        c.closePath();break;
      }
      case 'half':{
        const R=1400,cx=dcos(s.a),sy=dsin(s.a),px=-sy,py=cx;
        const pts=[[px*R,py*R],[px*R+cx*R,py*R+sy*R],[-px*R+cx*R,-py*R+sy*R],[-px*R,-py*R]];
        pts.forEach(([dx,dy],i)=>{const [x,y]=W2S(s.x+dx,s.y+dy);i?c.lineTo(x,y):c.moveTo(x,y)});
        c.closePath();break;
      }
    }
  }
  function fill(c,s,col,q,g){
    path(c,s);
    c.save();
    if(s.k==='half'){
      // 半场只画场地里的部分。
      const b=g.byId[g.night.b],a=arenaOf(b),[x,y]=W2S(a.x,a.y),z=VIEW.z;
      c.clip();c.beginPath();if(a.edges)ntArenaPath(c,a,x,y,z,z*KY);else c.ellipse(x,y,a.r*z,a.r*z*KY,0,0,TAU);c.clip();
    }
    c.fillStyle=col[0];c.fill('evenodd');
    if(s.k==='half'){
      // 半场在花纹地板上不显眼：加深一层，再画一条分界虚线，进度从分界线往外推。
      c.fill('evenodd');
      const R=1400,cx=dcos(s.a),sy=dsin(s.a),px=-sy,py=cx;
      const [x0,y0]=W2S(s.x+px*R,s.y+py*R),[x1,y1]=W2S(s.x-px*R,s.y-py*R);
      c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.lineWidth=4;c.setLineDash([12,8]);c.strokeStyle=col[2];c.stroke();c.setLineDash([]);
      if(q>0){
        const d=q*1000;c.beginPath();
        [[px*R,py*R],[px*R+cx*d,py*R+sy*d],[-px*R+cx*d,-py*R+sy*d],[-px*R,-py*R]].forEach(([dx,dy],i)=>{const [x,y]=W2S(s.x+dx,s.y+dy);i?c.lineTo(x,y):c.moveTo(x,y)});
        c.closePath();c.fillStyle=col[1];c.globalAlpha=.55;c.fill();c.globalAlpha=1;
      }
    }else{
      if(g.night?.type==='nt_rider'&&col===COL.lane){
        c.strokeStyle='rgba(26,9,5,.62)';c.lineWidth=4;c.stroke()
      }
      c.lineWidth=2;c.strokeStyle=col[2];c.stroke()
    }
    c.restore();
    if(q>0&&s.k!=='half'){
      // 进度：圈和环从中间往外长，长条从起点往终点长。
      c.save();path(c,s);c.clip('evenodd');c.globalAlpha=.85;
      if(s.k==='strip'){
        const c0=dcos(s.a),s0=dsin(s.a),L=s.len*q;
        c.beginPath();
        strip(s,L).forEach(([al,pe],i)=>{const [x,y]=W2S(s.x+c0*al-s0*pe,s.y+s0*al+c0*pe);i?c.lineTo(x,y):c.moveTo(x,y)});
        c.closePath();c.fillStyle=col[1];c.fill();
      }else{
        const [x,y]=W2S(s.x,s.y),z=VIEW.z,r=(s.k==='circle'?s.r:s.k==='ring'?s.r1:s.len)*q;
        c.beginPath();c.ellipse(x,y,r*z,r*z*KY,0,0,TAU);c.fillStyle=col[1];c.fill();
      }
      c.restore();
    }
  }
  // 只读当前各招还未结算的第一波。分摊圈是要进去的，自己携带的分散圈也不提示逃离。
  function danger(n,x,y,id,pad=0,all=false){
    if(!n)return false;
    for(const s of n.zones||[])if(len2(x-s.x,y-s.y)<=s.r+pad)return true;
    for(const s of n.manor?.pools||[])if(len2(x-s.x,y-s.y)<=s.r+pad)return true;
    for(const w of n.tr?.list||[]){
      for(const v of w.waves){
        if(v.done)continue;
        if(!v.soak)for(const s of v.shapes){
          if(!all&&w.spread&&s.mark===id)continue;
          if(inside(s,x,y,pad))return true
        }
        if(!all)break
      }
    }
    return false
  }
  // 先画余波和后炸的道，再画先炸的道。只换绘制顺序，不动结算、队友选路共用的 waves。
  function ground(c,g,n,b,t,edgeOnly=false){
    const T=n.tr;if(!T?.list.length)return;
    c.save();c.lineJoin='round';
    if(n.type==='nt_rider')ntYardClip(c,b.arena);
    for(const urgent of [false,true])for(const w of T.list){
      const current=w.waves.find(v=>!v.done);
      for(const v of w.waves){
        if(v.done){
          if(!urgent&&!edgeOnly&&v.flash&&g.t-v.flash<.4){
            c.globalAlpha=1-(g.t-v.flash)/.4;
            for(const s of v.shapes)fill(c,s,['rgba(255,236,190,.55)','rgba(255,240,200,.7)','#fff3c8'],0,g);
            if(v.ride)for(const s of v.shapes)rider(c,g,s,(g.t-v.flash)/.4,b);
            c.globalAlpha=1;
          }
          continue;
        }
        const first=v===current;
        if(urgent!==first)continue;
        const span=Math.max(.5,v.at-w.t0),q=clamp(1-(v.at-g.t)/span,0,1);
        const col=v.soak?COL.soak:first?COL.lane:COL.next;
        if(edgeOnly){
          for(const s of v.soak||v.shapes){
            path(c,s);
            if(first){c.strokeStyle='rgba(26,9,5,.62)';c.lineWidth=4;c.stroke()}
            c.lineWidth=2;c.strokeStyle=col[2];c.stroke()
          }
          continue
        }
        for(const s of v.shapes)fill(c,s,col,first?q:0,g);
        if(v.soak)for(const s of v.soak){
          fill(c,s,COL.soak,q,g);
          const [x,y0]=W2S(s.x,s.y),y=y0-s.r*VIEW.z*KY-12,cnt=liveP(g).filter(u=>len2(u.x-s.x,u.y-s.y)<=s.r+6).length;
          c.font='700 15px '+FONT;c.textAlign='center';c.textBaseline='middle';
          c.lineWidth=3;c.strokeStyle='#1a1214';c.strokeText('站够 '+cnt+'/'+s.need,x,y);
          c.fillStyle=cnt>=s.need?'#b6f5c0':'#ffe08a';c.fillText('站够 '+cnt+'/'+s.need,x,y);
        }
        if(first&&w.spread)for(const s of v.shapes)if(s.mark===g.player.id){
          const [x,y]=W2S(s.x,s.y);
          c.font='700 13px '+FONT;c.textAlign='center';c.lineWidth=3;c.strokeStyle='#1a1214';
          c.strokeText('散开',x,y-s.r*VIEW.z*KY-8);c.fillStyle='#ffd27a';c.fillText('散开',x,y-s.r*VIEW.z*KY-8);
        }
      }
    }
    c.restore();
  }
  // 骑阵、狼群冲过时，沿每条道画一排影子掠过。
  function rider(c,g,s,k,b){
    if(s.k!=='strip'||FX.low)return;
    const id=b.mob==='nt_rider'?'nt_rider':b.mob==='nt_wolf'?'nt_wolf':'';
    if(!id)return;
    const al=s.len*k,[x,y]=W2S(s.x+dcos(s.a)*al,s.y+dsin(s.a)*al);
    ntDrawMonster(c,x,y,id,{t:g.t,s:.3*VIEW.z,dir:dcos(s.a)>=0?1:-1,mv:1});
  }
  function status(g,n){
    const w=n.tr?.list?.[0];
    if(!w)return '';
    const v=w.waves.find(x=>!x.done);
    return v?w.name+' · '+Math.max(.1,v.at-g.t).toFixed(1)+'秒':'';
  }
  // 单测专门演练原有机制时关掉自动出招（直接 launch 的骑阵不受影响）。
  function mute(n){(n.tr||(n.tr={list:[],next:0,last:'',ver:0})).next=Infinity}
  return {tick,duty,ground,danger,status,launch,mute,inside,lanes,REVIEW,NAME,MOVES};
})();
Object.assign(KH_REVIEW,NT_TERROR.REVIEW);
