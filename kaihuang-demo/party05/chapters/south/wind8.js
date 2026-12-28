// 陨星荒原的临时遭遇。存档只保留已经保护的车队、活跃事件及领奖时间。
// 预警、可打断读条、转火目标使用原战场单位，地表标记与碰撞使用荒原的脚底坐标。
function Wind8(d){
  const z='waste',s=d.state.story,P=d.p,q=DT.maps[z].points,centre={x:q.north.x,y:q.north.y-52};
  const wf=d.state.wind8||={won:{},again:{},open:[],turn:0,until:0};
  wf.progress||={};
  let b=null,last=-1,incident=null,list=[],announcement=0;
  const on=()=>d.zone===z&&d.nativeGame&&d.fight?.spawnTrial;
  const near=(p,r)=>dDist(P,p)<=r&&DT.clear(z,P,p);
  const clean=a=>a&&!a.gone&&a.hp>0;
  const sites0=[
    {id:'wagon',title:'商队遭袭',label:'解救商队',lv:3,x:565,y:877,xp:260,place:'西南驿道',
     prompt:'断轴旁有两枚弩箭。先击退埋伏的盗匪，第二批会从马车后赶来。',groups:[['robber'],['xbow','robber']],
     ask:'查验断轴',line:'弩箭从背风沟射来，车轴挡不了多久。你打算怎么救下车夫？',
     options:['先掩护车夫，迎击弩手和盗匪','放开辕马冲散弩手，拦住两名盗匪'],alt:['robber','robber'],
     last:'撬起车轴',success:'车队赶在入夜前回到落星驿',actor:['人族车夫','warrior','human']},
    {id:'herd',title:'兽群迁徙',label:'绕到下风口',lv:4,x:978,y:810,xp:380,place:'刺鬃草甸南',
     prompt:'饥饿的兽群正冲向驿站。驱开前锋，避开领兽的冲撞，护住牧人。',groups:[['wolf','juru'],['cboar']],
     ask:'辨认兽迹',line:'母兽一直在呼唤幼崽。吹响牧笛可以引开大群，但要独自面对护群的领兽。',
     options:['吹响牧笛，躲开领兽冲撞','掷出草料，引两头山膏离群'],alt:['boar','boar'],
     last:'放下引兽草',success:'兽群沿旧河道散去',actor:['牧人','hunter','elf']},
    {id:'ore',title:'陨星异动',label:'试探矿脉',lv:6,x:1264,y:553,xp:560,place:'晶簇地东坡',
     prompt:'岩芯里有声音。取样时别站在碎晶上，晶壳破裂会向外炸开。',groups:[['shard','shard'],['cboar','shard']],
     ask:'剥离晶壳',line:'外层裂了，内层还在跳。矿脉左侧有兽爪印，右侧的裂片摇摇欲坠。',
     options:['从兽穴一侧开采，留意并封冲撞','掀开晶盖，躲开碎晶连爆'],alt:['shard','shard','shard'],
     last:'封存矿样',success:'破碎的星核平静了下来',actor:['探矿人','mage','qingqiu']},
    {id:'ferry',title:'渡口争夺',label:'夺回渡口',lv:8,x:926,y:82,xp:720,place:'旧河碑东侧',
     prompt:'信徒占了渡头，弩手封住栈道。先破火力点，再击退追兵，升起己方的旗帜。',groups:[['xbow','acolyte'],['zealot','xbow']],
     ask:'放下跳板',line:'信徒要割断缆绳，祭徒在另一侧纵火。只够把一块跳板拉上来。',
     options:['截断祭徒的路，拦住弩手和信徒','升起外板，打断两名祭徒'],alt:['acolyte','acolyte'],
     last:'升起阵营旗',success:'最后一艘渡船靠岸了',actor:['摆渡人','paladin','kuafu']}
  ].map(a=>({...a,at:DT.snap(z,a.x*1.5,a.y*1.5)}));
  const tag='wind:incident',idol='wind:zhuyuan',pillar='wind:sluice';
  const now=()=>d.state.seconds;
  function populate(force=false){
    const n=now();
    if(!force&&last===d.ch.lv&&n<wf.until)return;
    const available=sites0.filter(a=>d.ch.lv>=a.lv&&(wf.again[a.id]||0)<=n);
    const shift=n>=wf.until;
    if(shift&&wf.open.length)wf.turn++;
    if(shift||!wf.until)wf.until=n+170;
    if(!force&&shift&&list.length){
      const local=list.find(x=>dDist(P,x.at)<178);
      if(local)wf.open=[local.id];
      else wf.open=[];
    }
    const chosen=[];
    function include(id){
      const a=available.find(x=>x.id===id);
      if(a&&!chosen.includes(a)&&chosen.length<2)chosen.push(a)
    }
    if(incident)include(incident.a.id);
    for(const a of available)if(d.trip?.at&&dDist(d.trip.at,a.at)<1)include(a.id);
    for(const a of available)if(dDist(P,a.at)<170)include(a.id);
    if(!shift)wf.open.forEach(include);
    if(shift)for(const id of wf.open)if(available.some(x=>x.id===id&&dDist(P,x.at)<178))include(id);
    for(let j=0;j<available.length;j++)include(available[(wf.turn+j)%available.length].id);
    list=chosen;wf.open=list.map(a=>a.id);last=d.ch.lv
  }
  function enter(){
    b=incident=null;last=-1;list=[];announcement=0;
    if(on())populate(true)
  }
  function leaveEvent(){
    d.fight.endTrial(tag);incident=null
  }
  function team(){
    const g=d.nativeGame;
    return g.party.filter(h=>h.alive&&dDist({x:h.x/d.K,y:h.y/d.KY},P)<115)
  }
  function aid(pct,at){
    const g=d.nativeGame;
    for(const u of team())healU(g,null,u,u.hpMax*pct,1);
    d.fx(at.x,at.y-12,'清泉涌出','#96edff')
  }
  function clearEvent(a){
    const run=incident;
    if(!run||run.a!==a||run.left||run.step!==a.groups.length||!near(a.at,24)||!on())return;
    delete wf.progress[a.id];
    leaveEvent();
    const won=wf.won[a.id]||0;
    wf.won[a.id]=won+1;wf.again[a.id]=now()+120;
    wf.until=Math.min(wf.until,now()+120);
    const reward=won?Math.round(a.xp/3):a.xp;
    const g=d.nativeGame,net=gainXp(d.ch,reward);
    const gold=a.lv*3;d.ch.gold+=gold;
    for(const u of team()){
      const ally=u.pineActor;
      if(u!==g.player&&ally?.ally&&run.helpers.has(ally.cls)){
        const r=gainXp(ally.ch,reward);ally.ch.gold+=gold;
        if(r.up)khApplyHeroStats(g,u,charStats(ally.ch))
      }
    }
    d.story.event('wind',{id:a.id,xp:net.v,title:a.title});
    d.fight.stats();d.fx(P.x,P.y-21,'+'+net.v+' 经验　+'+gold+' 金币','#ffdb83');
    d.toast(a.success+' · '+(won?'再援':'初次援助')+' +'+net.v);
    populate(true);d.save()
  }
  function wave(alt=false){
    const run=incident,a=run.a;
    const mobs=alt?a.alt:a.groups[run.step];run.step++;
    run.left=0;
    mobs.forEach((id,i)=>{
      const sign=i?1:-1;
      const tryQ=(x,y)=>DT.snap(z,a.at.x+x,a.at.y+y);
      let at=i===2?tryQ(0,-25):tryQ(sign*27,run.step===1?-13:11);
      if(!DT.clear(z,a.at,at))at=tryQ(sign*9,0);
      const unit=d.fight.spawnTrial({id,lv:a.lv,at,tag,name:id==='cboar'&&a.id==='herd'?'独牙领兽':undefined,hpK:mobs.length>2?.57:mobs.length>1?.83:1.15});
      if(!unit)return;
      run.left++;unit.u.lock=.55;
      if(DT.clear(z,unit,P))engage(d.nativeGame,unit.u,d.nativeGame.player);
    });
    if(!run.left){leaveEvent();d.toast('这里暂时无法迎战');return}
    d.toast(a.title+' · '+run.step+'/'+a.groups.length)
  }
  function decide(run){
    const a=run.a;
    if(incident!==run||run.left||run.step!==1||!near(a.at,24))return;
    d.dialog(a.ask,a.line,a.options.map((label,i)=>[label,()=>{
      if(incident!==run||run.left||run.step!==1||!near(a.at,24)||!on())return;
      wave(i===1)
    }]))
  }
  function start(a){
    if(incident||!on()||!list.includes(a)||!near(a.at,24)||d.fight.info().battle)return;
    if(wf.progress[a.id]){
      const old=wf.progress[a.id];
      incident={a,step:old.step,left:0,helpers:new Set(old.helpers||[])};
      if(old.step===1)decide(incident);
      else clearEvent(a);
      return
    }
    d.dialog(a.title,a.prompt,[[a.label,()=>{
      if(!on()||incident||!list.includes(a)||!near(a.at,24)||d.fight.info().battle)return;
      incident={a,step:0,left:0,helpers:new Set()};wave()
    }]])
  }
  function incidentTick(){
    const n=now();
    if(!incident){
      populate();
      for(const a of list)if(dDist(P,a.at)<105&&n>announcement&&!d.fight.info().battle){
        announcement=n+45;d.toast('附近 · '+a.title+'　'+a.place);break
      }
    }else{
      if(dDist(P,incident.a.at)>152){leaveEvent();d.toast('离开了支援地点，可返回重试');return}
    }
  }
  function sites(){
    if(!on())return [];
    return list.map(({id,at,lv,title,place})=>({id,at,lv,title,place}))
  }
  function target(){
    if(!b)return null;
    const stones=b.stones.filter(clean);
    if(stones.length)return stones.sort((a,t)=>dDist(P,a)-dDist(P,t))[0];
    return clean(b.unit)?b.unit:null
  }
  function abandon(){
    if(!b)return;
    b=null;d.fight.endTrial(idol);d.fight.endTrial(pillar)
  }
  function raise(){
    const a=d.fight.spawnTrial({id:'hpriest',lv:9,tag:idol,at:centre,hpK:9.7,name:'断流祭司·烛渊'});
    if(!a)return;
    a.u.def={...a.u.def,art:['human','hpriest',1.42],ranged:475,proj:'vbolt',iv:4.5,dmg:90,noauto:0};
    a.u.r=18;a.u.abil=[];a.u.spd=0;a.elite=a.u.elite=true;
    b={unit:a,stones:[],stage:0,spell:0,alert:'',next:0,steps:0,final:false};
    d.toast('烛渊 · 这条河，已经献给星神了！')
  }
  function stage(phase){
    const a=b.unit,u=a.u,g=d.nativeGame;
    b.stage=phase;
    u.bc=null;b.prayer=null;
    const x=phase===1?-1:1;
    b.stones=[];
    for(let k=0;k<phase;k++){
      const side=k?-x:x;
      const at=DT.snap(z,centre.x+side*42,centre.y+12);
      const obj=d.fight.spawnTrial({id:'shard',lv:9,tag:pillar,at,hpK:.95,name:side>0?'东引流柱':'西引流柱'});
      if(!obj)continue;
      obj.u.def={...obj.u.def,art:['shard',1.28],ranged:620,noauto:1,burst:null};
      obj.u.spd=0;obj.u.abil=[];obj.u.prio=5;
      b.stones.push(obj);engage(g,obj.u,g.player)
    }
    a.sealed=b.stones.length>0;
    // 引流时祭司双手维持封印，只保留有预警、可躲避的地面技。
    // 不按职业减伤，远近战都可借击碎石柱恢复。
    if(a.sealed){u.def.noauto=1;u.swing=null}
    b.alert='有蓝线护身，先击碎引流柱';b.next=d.t+3;
    d.toast(phase===1?'向西转火 · 击碎引流柱':'双柱锁河 · 击碎东西两柱');
  }
  function restored(){
    if(!b)return;
    const g=d.nativeGame,a=b.unit;
    if(a.sealed&&!b.stones.some(clean)){
      a.sealed=false;a.u.def.noauto=0;b.alert='封印已破，攻击烛渊';b.next=Math.max(b.next,d.t+1.5);d.toast(b.alert);
      if(g.auto||!g.player.target)g.input.target=a.id
    }
  }
  function sermon(last){
    const a=b.unit,u=a.u,g=d.nativeGame;
    const ab={k:'cast',n:last?'最后的献祭':'逆流祭祷',eff:'bolt',cast:last?5.2:4.3,intr:1,dmg:last?1450:850};
    mobAbil(g,u,{a:ab},g.player,true);
    b.prayer={cast:u.bc,last};b.alert=last?'打断或点「反转封环」':'打断或点「拉开泄水闸」';
    d.toast(ab.n+' · '+b.alert);
    b.next=d.t+ab.cast+2
  }
  function sever(){
    if(!b?.prayer)return;
    const a=b.unit,last=b.prayer.last;
    b.prayer=null;a.u.bc=null;a.u.stun=1.32;
    b.alert=last?'星火熄灭，击败烛渊':'逆流祭祷被打断';
    d.fx(a.x,a.y-40,b.alert,'#a0ffe7');aid(.08,centre)
  }
  function attack(kind){
    const a=b.unit,u=a.u,g=d.nativeGame,p=g.player;
    const o={s:u.id,t:2.1,dmg:450};
    const ang=datan2(p.y-u.y,p.x-u.x);
    if(kind===0){
      addZone(g,{...o,kind:'cone',x:u.x,y:u.y,a:ang,r:440,half:.51,t:2.4,dmg:490,n:'枯水冲击'});
      u.act='cleave';u.face=ang;
      b.alert='枯水冲击，向侧面闪开'
    }else if(kind===1){
      addZone(g,{...o,kind:'circle',x:p.x,y:p.y,r:76,n:'河床崩裂'});
      if(b.stage>1)for(const sign of [-1,1]){
        addZone(g,{...o,kind:'circle',x:p.x+sign*148,y:p.y-78*sign,r:68,t:2.6,dmg:330,n:'余裂'})
      }
      u.act='raise';b.alert='河床崩裂，离开红圈'
    }else{
      for(let j=0;j<=Number(b.stage>0);j++)
        addZone(g,{...o,kind:'line',x:u.x,y:u.y,a:ang-j*1.36,len:410,w:64,t:2.25,dmg:335,n:'逆涌'});
      u.act='cast';b.alert='逆涌，移出红线'
    }
    u.actT=0;b.next=d.t+(a.sealed?6.8:b.final?4.4:5.8)
  }
  function battle(){
    const g=d.nativeGame;
    if(s.priestDown||s.i!==19||!s.part||d.ch.lv<8){abandon();return}
    if(!b){
      if(!incident&&dDist(centre,P)<84&&DT.clear(z,centre,P))raise();
      return
    }
    if(!clean(b.unit)||b.unit.u.reset||dDist(centre,P)>184){abandon();return}
    const a=b.unit,u=a.u,hp=a.hp/a.max;
    if(!u.combat)return;
    if(!b.next){b.next=d.t+1.6;b.alert='留意红色警示，绕到祭司身侧'}
    if(b.prayer){
      if(u.bc!==b.prayer.cast){
        if(u.stun>0)sever();
        else{b.prayer=null;b.alert='祭祷成功，注意恢复生命'}
      }
      return
    }
    restored();
    if(!a.sealed){
      if(b.stage===0&&hp<.74)return stage(1);
      if(b.stage===1&&hp<.43)return stage(2);
      if(!b.final&&hp<.22){b.final=true;return sermon(true)}
    }
    if(d.t<b.next||u.stun>0)return;
    if(!a.sealed&&b.steps>=2&&!b.final){
      b.steps=0;return sermon(false)
    }
    b.steps++;attack(b.spell++%3);
  }
  function tick(){
    if(!on())return;
    battle();
    if(!b)incidentTick()
  }
  // 原版自动闪避会让弓手连续退到另一座桥。危险结束后仅给全自动角色回场方向。
  function regroup(u){
    if(!b||!b.unit.u.combat||u.dash||u.stun>0)return;
    const g=d.nativeGame,a=target();
    if(!a)return;
    if(!u.target||g.byId[u.target]?.pineActor?.sealed)u.target=a.id;
    if(dDist(P,centre)<86&&DT.clear(z,P,a))return;
    if(g.zones.some(v=>v.team===0&&inZone(v,u.x,u.y,16)))return;
    const p=DT.clear(z,P,centre)?centre:DT.path(z,P,centre)?.[0];
    if(!p)return;
    const x=p.x*d.K-u.x,y=p.y*d.KY-u.y,r=Math.hypot(x,y);
    if(r>1){u.mx=x/r;u.my=y/r}
  }
  function event(kind,a){
    if(!on())return;
    if(kind==='death'){
      abandon();if(incident)leaveEvent();return
    }
    if(!a||!a.tag)return;
    if(kind==='interrupt'&&a===b?.unit){sever();return}
    if(kind!=='kill'||a.sum)return;
    if(a.tag===tag&&incident){
      for(const u of d.nativeGame.party)if(u.pineActor?.ally&&(a.score[u.id]||a.aids[u.id]))incident.helpers.add(u.pineActor.cls);
      if(--incident.left<=0){
        wf.progress[incident.a.id]={step:incident.step,helpers:[...incident.helpers]};
        d.toast(incident.a.title+' · 回金旗处'+(incident.step===1?incident.a.ask:incident.a.last))
      }
    }else if(a.tag===pillar&&b){
      aid(.22,a);restored()
    }else if(a===b?.unit){
      s.priestDown=true;abandon();d.toast('河水重新流动了 · 回北桥分水口打开水闸');d.save()
    }
  }
  function action(){
    if(!on()||P.hp<=0)return null;
    // 场内视线通畅即可操作。远程职业退到外圈仍应看到与预警一致的按钮。
    if(b?.prayer&&b.unit.u.bc===b.prayer.cast&&near(centre,184)){
      const current=b.prayer;
      return {id:'wind:valve',label:current.last?'反转封环':'拉开泄水闸',act:()=>{
        if(!on()||b?.prayer!==current||b.unit.u.bc!==current.cast||!near(centre,184))return;
        sever()
      }}
    }
    if(b)return null;
    if(incident){
      const run=incident,a=run.a;
      if(run.left||!near(a.at,24))return null;
      return run.step===1?{id:tag,label:a.ask,act:()=>decide(run)}:{id:tag,label:a.last,act:()=>clearEvent(a)}
    }
    const a=list.find(a=>near(a.at,24));
    return a&&!d.fight.info().battle?{id:'wind:'+a.id,label:a.title,act:()=>start(a)}:null
  }
  function info(){
    if(!on())return '';
    if(b)return b.prayer&&b.alert||b.unit.sealed&&'蓝线封印 · 转火'+(target()?.name||'引流柱')||b.alert||'接近断流祭司';
    if(incident)return incident.left?incident.a.title+' · '+incident.step+' / '+incident.a.groups.length:
      '回金旗处'+(incident.step===1?incident.a.ask:incident.a.last);
    const a=list.find(a=>dDist(P,a.at)<90);return a?'附近 · '+a.title:''
  }
  function draw(c){
    if(!on())return;
    const t=d.t;
    function path(points,col,width){
      c.beginPath();c.moveTo(points[0],points[1]);
      for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
      c.strokeStyle=col;c.lineWidth=width;c.stroke()
    }
    function oval(x,y,rx,ry,col,edge,w=1){
      c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);
      if(col){c.fillStyle=col;c.fill()}
      if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke()}
    }
    function banner(a){
      const {x,y}=a.at,dist=dDist(P,a.at),wave=Math.sin(t*3.3);
      if(dist>338)return;
      const waiting=incident?.a===a,ready=waiting&&!incident.left;
      const tone=ready?'#a7f5d2':waiting?'#fd9a76':'#ffdd90';
      const blue='#654934';
      if(d.nativeArt?.people){
        const [name,cls,race]=a.actor;
        PineRender.resident(d,{...a.at,name,cls,race},false,false)
      }
      oval(x,y,15,7,'#d79d4a24',tone,1);
      oval(x-8,y,4,1.5,'#271d1e99');
      path([x-8,y,x-8,y-34],blue,1.8);
      path([x-8,y-30,x-17,y-31+wave,x-23,y-30-wave,x-19,y-26,x-23,y-22-wave,x-8,y-22,x-8,y-30],blue,.9);
      c.fillStyle=ready?'#347d71':a.id==='ferry'?(d.ch.fac==='seal'?'#204372':'#8b3c38'):'#8f3631';c.fill();
      path([x-11,y-27,x-14,y-25,x-17,y-27],tone,1.1);
      oval(x-8,y-34,1.3,1.3,tone);
      if(waiting&&incident.left)return;
      const text=ready?(incident.step===1?a.ask:a.last):a.title;
      c.font='bold 8px '+FONT;c.textAlign='center';c.lineWidth=2.2;c.strokeStyle='#302721';
      c.strokeText(text,x,y-43+wave);c.fillStyle=tone;c.fillText(text,x,y-43+wave)
    }
    c.save();c.lineJoin='round';
    for(const a of list)banner(a);
    if(b&&clean(b.unit)){
      const a=b.unit,x=a.x,y=a.y,sealed=a.sealed;
      const color=sealed?'#9aeeff':b.final?'#ffbd74':'#dfabff';
      oval(x,y,19,10,'#41244257',color);
      c.setLineDash([2,5]);c.lineDashOffset=-t*7;oval(x,y,23,12,null,color,1.3);
      c.setLineDash([]);
      for(const obj of b.stones.filter(clean)){
        const X=obj.x,Y=obj.y;
        path([x,y-23,X,Y-16],'#14628e',3);
        path([x,y-23,X,Y-16],color,1.4);
        oval(X,Y,13,6,null,color,1.3);
        if(!d.weak)for(let i=0;i<3;i++){
          const f=(t*.8+i/3)%1;
          oval(X+(x-X)*f,Y-16+(y-7-Y)*f,1.9,1.5,'#fff')
        }
      }
      if(b.prayer){
        const cast=b.prayer.cast,frac=1-cast.t/cast.dur;
        oval(x,y,27+22*frac,14+11*frac,null,'#ffcf78',1.35)
      }
    }
    c.restore()
  }
  return {enter,tick,event,action,info,draw,target,sites,regroup,point:()=>s.i===19&&s.part&&!s.priestDown?centre:null}
}
