// 涿鹿之野。化身使用独立九帧图集，沿用原版移动边界、受击与死亡判定。
// 进了涿鹿就能变，形态不复制到存档，跨图时由 QL 调用 leave。
const Beast = (() => {
  const forms = {
    rhino:{name:'巨犀',move:'冲撞',sheet:'heroXiqu',height:[72,69,70,68,70,81,69,70,66],stride:[0,4,1,3,2,0],r:39,icon:'w_charge',length:190,sec:.36,leap:0, radius:54, dmg:315,stun:.60,cd:2.4},
    tiger:{name:'猛虎',move:'扑击',sheet:'heroTiger',height:[76,73,71,73,74,73,79,73,78],stride:[0,4,1,3,2,0],r:37,icon:'r_exec', length:220,sec:.32,leap:40,radius:78, dmg:400,stun:.35,cd:2.6},
    ape:  {name:'巨猿',move:'跳砸',sheet:'heroZhuyan',height:[73,73,72,70,71,73,73,89,70],stride:[0,1,2,4,3,2],r:36,icon:'w_quake',length:145,sec:.49,leap:54,radius:143,dmg:300,stun:1.2,cd:3.1}
  };
  // 化身的伤害只看等级和装备强度，不吃各职业自己的天赋，七个职业变了都一样猛，不输给他们拿手的打法。
  const MIGHT=5.6;
  let form='', game=null, action=null, nextBasic=0, nextSkill=0, hitTime=-10, landed=-10, clouds=[], hired='', hinted='', scold=-99;
  const legal = g=>g && g.ridge && g.ridge.id?.[0]==='g' && g.player?.alive && g.state==='play';
  const valid = e=>e?.team===1 && e.alive && !e.reset && !e.fly && !(e.down>0) && !(e.swal>0);
  const gap = (a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const clamp01 = x=>Math.min(1,Math.max(0,x));
  const scale = ()=>Math.min(1.13,VIEW.z/.85);
  function bind(g) {
    if(game===g)return;
    game=g;form=hired='';action=null;nextBasic=nextSkill=0;hitTime=landed=-10;clouds=[];
  }
  const live=()=>game===G && game?.ridge && game.player.alive ? form : '';
  function enter(f){
    if(!Object.prototype.hasOwnProperty.call(forms,f)||!legal(G)||G.player.stun>0)return false;
    bind(G);const p=G.player;
    if(action)return false;
    if(form===f)return true;
    if(p.cast)cancelCast(G,p);
    p.queue=p.chase=p.dash=null;
    if(G.input?.press)G.input.press.length=0;
    form=f;hitTime=landed=-10;
    rise(p,'cyan');
    return true;
  }
  function leave(){
    const was=live();
    if(was)rise(game.player,'gold');
    action=null;form='';hitTime=landed=-10;
    return !!was;
  }
  function rise(p,color){
    ring(p.x,p.y,14,74,.4,color==='cyan'?'85,245,221':'255,206,98',4);
    burst(p.x,p.y,16,16,color,92,4,.44,118);
  }
  function nearest(g,reach,combatOnly=false){
    const p=g.player,a=g.byId[p.target];
    const can=e=>valid(e)&&(!combatOnly||e.combat)&&gap(p,e)<=reach+e.r&&QGeo.clear(p.x,p.y,e.x,e.y);
    if(can(a))return a;
    let chosen=null,best=Infinity;
    for(const e of g.units)if(can(e)){const d=gap(p,e)-e.r;if(d<best){chosen=e;best=d}}
    return chosen;
  }
  function attack(g,e,amt,stun){
    if(!valid(e))return;
    const p=g.player;
    p.target=e.id;
    dealDmg(g,p,e,amt*MIGHT*p.pow,{raw:1,khEcho:1,phys:1,melee:1});
    if(stun)stunMob(e,stun);
    burst(e.x,e.y,18,6,'gold',85,3,.25,40);
  }
  // 路径和技能仍走玩家原有的碰撞、控制与冷却。摇杆或指定目标优先。
  function drive(g){
    const p=g.player,o=g.autoOpt,f=forms[form];
    if(!g.auto||!f||!p.alive||p.dash||p.stun>0||action||Math.hypot(g.input.mx,g.input.my)>.05)return true;
    let e=g.byId[p.pick];
    if(!valid(e)){
      p.pick=0;e=g.byId[p.target];
      if(!valid(e)||!e.combat)e=null;
      if(!e)for(const u of g.units)if(valid(u)&&u.combat&&(!e||gap(u,p)<gap(e,p)))e=u;
    }
    // 去做化身任务的路上不变回来，近处两窝之间直接跑过去。
    if(!e&&g.ridge.road){if(form!==want())leave();return false}
    if(!e&&o&&!o.hold&&o.r>0&&p.hp>=p.hpMax*.85){
      const prey=Posts.hunt();
      for(const u of g.units)if(valid(u)&&!u.elite&&(prey?prey.includes(u.mob):u.lv<=p.lv+2)&&!(u.fieldBlocked>g.t)&&
        Math.hypot(u.x-o.ax,u.y-o.ay)<=o.r&&(!e||gap(u,p)<gap(e,p)))e=u;
    }
    if(!e)return true;
    p.target=e.id;
    if(p.hp<p.hpMax*.35)usePotion(g,p);
    if(khFieldRoute(g,p,e))return true;
    const d=gap(p,e)-e.r;
    if(d<=f.length+f.radius*.65&&press(1))return true;
    if(d>68&&!hasBuff(p,'root'))moveTo(p,e.x,e.y,4);
    else if(d<=81)basic(g);
    return true;
  }
  function basic(g,auto=false){
    if(g.t<nextBasic||action)return false;
    const p=g.player,e=nearest(g,81,auto);
    if(!e&&auto)return false;
    nextBasic=g.t+.62;hitTime=g.t;landed=-10;
    if(e)p.face=Math.atan2(e.y-p.y,e.x-p.x);
    const x=e?e.x:p.x+Math.cos(p.face)*62, y=e?e.y:p.y+Math.sin(p.face)*62;
    clouds.push({x,y,type:'claw',t:0,dir:Math.cos(p.face)<0?-1:1});
    sfx('swing',.62);
    if(e){attack(g,e,154,0);sfx('hit',.48)}
    return true;
  }
  function press(i){
    if(!live())return false;
    if(i===3)return leave();
    const g=game,p=g.player;
    if(!legal(g)||p.stun>0||action)return false;
    if(i===0)return basic(g);
    if(i!==1||g.t<nextSkill||hasBuff(p,'root'))return false;
    const f=forms[form],input=g.input||{};
    const directed=Math.hypot(input.mx||0,input.my||0)>.15;
    // Stick direction wins. Otherwise pounce toward a selected nearby enemy.
    const target=directed?null:crowd(g,f)||nearest(g,f.length+f.radius*.65);
    let a=p.face||0, length=f.length;
    if(directed)a=Math.atan2(input.my,input.mx);
    else if(target){
      a=Math.atan2(target.y-p.y,target.x-p.x);
      // 尽量让伸出的爪或拳与目标接触，避免兽形的身体遮住敌人。
      if(form!=='rhino')length=Math.min(length,Math.max(0,gap(p,target)-target.r-54));
    }
    p.face=a;p.chase=null;
    nextSkill=g.t+f.cd;nextBasic=Math.max(nextBasic,g.t+f.sec+.06);
    action={f,t:0,ux:Math.cos(a),uy:Math.sin(a),a,length,hits:new Set()};
    sfx('rush',.72);
    burst(p.x,p.y,3,9,'gold',86,4,.29,42);
    return true;
  }
  // 做化身任务时不拨摇杆，就朝能撞到最多怪的那边去。盯着精英的时候只扑精英。
  function crowd(g,f){
    const p=g.player,prey=form===want()&&Posts.hunt(),a=g.byId[p.target];
    if(!prey?.length||valid(a)&&a.elite)return null;
    const reach=f.length+f.radius*.65,near=g.units.filter(e=>valid(e)&&!e.elite&&(e.combat||prey.includes(e.mob))&&gap(p,e)<=f.length+f.radius+e.r);
    let best=null,most=0;
    for(const e of near){
      const d=gap(p,e);
      if(d>reach+e.r||!QGeo.clear(p.x,p.y,e.x,e.y))continue;
      const far=form==='rhino'?f.length:Math.min(f.length,Math.max(0,d-e.r-54)),ux=(e.x-p.x)/(d||1),uy=(e.y-p.y)/(d||1);
      let n=0;
      for(const o of near){
        const k=form==='rhino'?Math.min(far,Math.max(0,(o.x-p.x)*ux+(o.y-p.y)*uy)):far;
        if(Math.hypot(o.x-p.x-ux*k,o.y-p.y-uy*k)<=f.radius+o.r)n++
      }
      if(n>most||n===most&&best&&d<gap(p,best)){most=n;best=e}
    }
    return best
  }
  // 小怪挨了撞往两边倒，巨猿落地往外掀。
  function shove(e,a){
    if(e.elite||e.kind!=='mob')return;
    const p=game.player,out=form==='rhino'?((e.x-p.x)*-a.uy+(e.y-p.y)*a.ux<0?-1:1):0;
    let ux=out?a.ux*.6-a.uy*out:e.x-p.x,uy=out?a.uy*.6+a.ux*out:e.y-p.y;
    const d=Math.hypot(ux,uy)||1,q=QGeo.move(e.x,e.y,ux/d*30,uy/d*30);
    e.x=q.x;e.y=q.y
  }
  function impact(g,a,x0,y0){
    const p=g.player,rx=p.x-x0,ry=p.y-y0,dd=rx*rx+ry*ry,f=a.f;
    for(const e of g.units){
      if(!valid(e)||a.hits.has(e.id)||!QGeo.clear(p.x,p.y,e.x,e.y))continue;
      const k=dd?clamp01(((e.x-x0)*rx+(e.y-y0)*ry)/dd):0;
      if(Math.hypot(e.x-x0-rx*k,e.y-y0-ry*k)>f.radius+e.r)continue;
      a.hits.add(e.id);
      if(form!=='tiger')shove(e,a);
      attack(g,e,f.dmg,f.stun);
    }
  }
  function step(g,dt){
    const a=action,p=g.player,f=a.f,old=clamp01(a.t/f.sec);
    a.t+=dt;
    const t=clamp01(a.t/f.sec), d=(t-old)*a.length;
    const x=p.x,y=p.y;
    const q=QGeo.move(x,y,a.ux*d,a.uy*d);
    p.x=q.x;p.y=q.y;p.moving=1;p.face=a.a;p.walk+=d*.08;
    if(form==='rhino')impact(g,a,x,y);
    if(t<1)return;
    if(form!=='rhino')impact(g,a,p.x,p.y);
    const kind=form;
    // 打中了缓一口气，脆皮职业冲进怪堆也站得住。
    if(a.hits.size)healU(g,p,p,p.hpMax*(.04+.012*Math.min(5,a.hits.size)),1);
    action=null;landed=g.t;hitTime=-10;
    if(kind==='tiger'){
      clouds.push({x:p.x+32*a.ux,y:p.y+32*a.uy,type:'claw',t:0,dir:a.ux<0?-1:1,big:true});
    }else {
      clouds.push({x:p.x,y:p.y,type:kind,t:0});
      FX.shake=Math.max(FX.shake,kind==='ape'?4:2);
    }
    sfx(kind==='ape'?'quake':'hit',.77);
    burst(p.x,p.y,4,kind==='ape'?23:11,'gold',132,4,.44,94);
  }
  // 每格 384 × 224。脚点统一为 (192,216)，倒数第二格为腾空姿势。
  // 形态切换页与场景共用原图；不改模型的横纵比例。
  function sprite(c,kind,frame,x,y,dir,k,angle=0){
    const im=IMAGES[forms[kind].sheet];
    if(!im||!(im.naturalWidth||im.width))return;
    c.save();
    c.translate(x,y);c.scale(dir*k,k);if(angle)c.rotate(angle);
    c.imageSmoothingEnabled=true;
    c.drawImage(im,(frame%3)*384,(frame/3|0)*224,384,224,-84,-94.5,168,98);
    c.restore();
  }
  function preview(c,kind){
    if(!forms[kind])return;
    const w=c.canvas.width,h=c.canvas.height;
    c.clearRect(0,0,w,h);
    const k=Math.min(w/143,h/86);
    sprite(c,kind,0,w*.48,h*.93,1,k);
  }
  function lift(){
    if(!action)return 0;
    const k=clamp01(action.t/action.f.sec);
    if(form==='rhino')return Math.pow(Math.sin(k*Math.PI*2),2)*4*scale();
    const air=clamp01((k-.11)/.89);
    return 4*air*(1-air)*action.f.leap*scale();
  }
  function pose(){
    const p=game.player,f=forms[form];
    if(action){
      const k=action.t/f.sec;
      if(form==='rhino')return k<.14?6:k<.43?7:k<.58?6:k<.86?7:8;
      return k<.11?6:7;
    }
    const landingAge=game.t-landed;
    if(landingAge<.24)return landingAge<.14?8:6;
    const swing=game.t-hitTime;
    if(swing<.30)return swing<.055?6:swing<.225?5:4;
    if(p.moving)return f.stride[Math.floor(p.walk*.55)%f.stride.length];
    return 0;
  }
  function body(c,x,y,o,d){
    const p=game.player,frame=pose(),k=scale()*d;
    // Face instantly during a strike. Straight up/down retains the last side.
    const dx=action?action.ux:Math.cos(p.face),dir=Math.abs(dx)>.16?Math.sign(dx):(o.dir||1);
    let advance=0,tilt=0;
    if(action){
      const progress=clamp01(action.t/action.f.sec);
      if(form!=='rhino')tilt=(progress-.5)*(form==='ape'?.33:.27);
    }else if(game.t-landed<.24){
      advance=4*Math.sin(Math.PI*(game.t-landed)/.24);
    }else if(game.t-hitTime<.30){
      const u=clamp01((game.t-hitTime)/.30);
      advance=8*Math.sin(u*Math.PI);tilt=.04*Math.sin(u*Math.PI*2);
    }else if(!p.moving){
      tilt=.009*Math.sin(game.t*2.6);
    }
    if(o.hit)advance-=Math.min(4,o.hit*6);
    sprite(c,form,frame,x+dir*advance*k,y,dir,k,tilt);
  }
  function button(c,g,i){
    if(i!==0&&i!==1&&i!==3)return;
    const f=forms[form],b=HUD.btn[i],{x,y,r}=b;
    const sk=SK[i===0?'w_slash':i===1?f.icon:'h_roll'];
    const name=i===0?'普攻':i===1?f.name+f.move:'还原';
    const cd=Math.max(0,(i===0?nextBasic:i===1?nextSkill:0)-g.t);
    const ready=i===3||(!action&&cd<=0&&g.player.stun<=0);
    khPilotButton(c,x,y,r,ready,sk,name,false,sk);
    if(cd<=0)return;
    c.save();c.beginPath();c.moveTo(x,y);c.arc(x,y,r,-Math.PI/2,TAU*clamp01(cd/(i===0?.62:f.cd))-Math.PI/2);
    c.fillStyle='rgba(8,12,17,.42)';c.fill();c.restore();
    if(i===1)txt(c,cd.toFixed(1),x,y+3,'700 13px '+FONTN,'#fff','center',3);
  }
  function groundFX(c,g){
    const p=g.player,z=VIEW.z;
    if(action){
      const a=action,[x,y]=W2S(p.x,p.y),dy=a.uy*KY,r=Math.hypot(a.ux,dy)||1;
      const hue=form==='rhino'?'#98ede1':form==='tiger'?'#ffdf8d':'#ffb189';
      fxSpeed(c,x,y-lift()-20*z,a.ux/r,dy/r,z*(form==='rhino'?72:46),20*z,a.t,7,61,hue);
      if(form==='rhino')fxDust(c,p.x,p.y,a.t,{n:10,sd:4});
      else ringAt(c,p.x,p.y,32,'rgba(25,19,24,.16)','rgba(234,229,189,.5)',1);
    }
    for(const q of clouds){
      const [x,y]=W2S(q.x,q.y),t=q.t;
      if(q.type==='claw'){
        if(t<.34)fxClaw(c,x,y-22*z,(q.big?70:42)*z,q.dir,clamp01(t/.13),clamp01((t-.14)/.2),{col:'#ed993f'});
      }else{
        const slam=q.type==='ape';
        fxRing(c,q.x,q.y,8,slam?143:64,t,.43,slam?'#ffe39f':'#d0fff9');
        fxCrack(c,q.x,q.y,slam?139:57,t,.68,22,slam?9:4,false);
        fxRocks(c,q.x,q.y,t,{n:slam?16:6,sd:12,sp:slam?156:92,vz:185});
      }
    }
  }

  /* —— 据点任务 —— 名册里写了 trip:'rhino' 'tiger' 'ape' 的，变成那种兽打倒的才算。 */
  // 眼下这一项要变成什么，不用变就是空的。
  function want(){
    if(G?.ridge?.id?.[0]!=='g')return '';
    const v=Posts.view();
    return v.phase==='work'&&forms[v.at?.trip]?v.at.trip:''
  }
  const asks=()=>{const f=want();return f&&form!==f?f:''};
  // 屏幕上的大按键：点一下就变，变完接着去找怪。
  function answer(){
    const f=want();
    if(!f||!enter(f))return;
    QL.state.lastForm=f;QL.status();Posts.go()
  }
  const remind=f=>{if(G.t-scold<6)return;scold=G.t;toast('先点「化身'+forms[f].name+'」，变身打倒的才算')};
  // 全自动走近了自己变。这一项打完、身边没怪了就变回来，好骑马回去交差。
  function serve(g){
    const f=want(),p=g.player;
    if(!f){
      if(hired&&form===hired&&!action&&!g.units.some(u=>valid(u)&&u.combat)){leave();QL.status()}
      if(!form||form!==hired)hired='';
      return
    }
    if(form===f){hired=f;return}
    hired='';
    if(action||g.tick%5)return;
    const j=Posts.view().at,e=Posts.targets(j).find(e=>gap(e,p)<430&&QGeo.clear(p.x,p.y,e.x,e.y));
    if(!e)return;
    if(!g.auto||!Posts.run){if(hinted!==j.id){hinted=j.id;scold=-99;remind(f)}return}
    if(enter(f)){hired=f;QL.cancel();QL.status()}
  }
  // 怪的样子：row 排开站着等撞，flee 见人就跑，swarm 见了化身一拥而上。别的照旧巡游。
  function mind(g,e){
    const o=e.wildPoint,m=o?.mood,p=g.player;
    if(!m||e.combat||e.reset||e.dash||e.stun>0)return false;
    const d=gap(p,e);
    if(d>870)return false;
    if(m==='swarm'){
      if(form&&form===want()&&d<380&&QGeo.clear(e.x,e.y,p.x,p.y))engage(g,e,p);
      return e.combat
    }
    e.mx=e.my=0;
    if(m==='row'){
      const q={x:o.home.x+Math.sin(g.t*.8+o.seq)*15,y:o.home.y+Math.cos(g.t*.6+o.seq*2)*10};
      if(gap(e,q)>5)QWild.steer(g,e,q,.2);
      return true
    }
    if(!p.alive||d>300)return false;
    if(!e.flee||g.t>e.flee.till||gap(e,e.flee)<10){
      const a=Math.atan2(e.y-p.y,e.x-p.x);e.flee=null;
      for(const k of [0,.6,-.6,1.2,-1.2,1.9,-1.9]){
        const q={x:e.x+Math.cos(a+k)*95,y:e.y+Math.sin(a+k)*95,till:g.t+.5};
        if(gap(q,o.home)<300&&QGeo.clear(e.x,e.y,q.x,q.y)){e.flee=q;break}
      }
    }
    if(e.flee)QWild.steer(g,e,e.flee,.9);
    return true
  }

  // Wildlife is scenery, never copied into g.units, so target lock and AoE
  // ignore it. Regions reuse their local art coordinates in a continuous world.
  let habitat=null;
  const deer=a=>a.art==='fuzhu'||a.art==='lushu';
  const small=a=>a.size<.8;
  function habitatFor(g){
    const id=g.ridge?.id;
    if(!id||!QPts[id])return null;
    // 兽群已经回来了，这几处一直有鹿来往。
    const open=['g01','g04','g11','g15','g17'].includes(id);
    if(habitat?.game===g&&habitat.id===id)return habitat;
    const rows=(QPts[id].wild||[]).slice();
    if(open&&(id==='g01'||id==='g04')){
      rows.push([262,165,'fuzhu',1,1],[212,179,'fuzhu',.68,1],[155,204,'lushu',.86,1]);
    }
    const animals=rows.map(([x,y,art,size=1,dir=1],i)=>{
      const pt=QXY(id,x,y),p=art==='guanguan'?pt:QGeo.snap(pt.x,pt.y);
      return {art,size,dir,home:p,x:p.x,y:p.y,i,walk:i*.84,scare:0,z:0,mv:0,
        boss:art==='xiqu'||art==='zhuyan',bird:art==='guanguan',phase:i*2.41};
    });
    const migrating=id==='g18'||id==='g16'||open&&['g01','g15','g17'].includes(id);
    habitat={game:g,id,animals,migrating,time:0,left:QXY(id,35,202),right:QXY(id,829,202)};
    return habitat;
  }
  function closest(a,group,accept){
    let best=null,d=Infinity;
    for(const q of group)if(a!==q&&accept(q)){
      const score=gap(a,q);
      if(score<d){d=score;best=q}
    }
    return best;
  }
  function go(a,x,y,speed,dt){
    const dx=x-a.x,dy=y-a.y,d=Math.hypot(dx,dy),k=d>2?Math.min(dt*speed/d,1):0;
    const q=a.bird?{x:a.x+dx*k,y:a.y+dy*k}:QGeo.move(a.x,a.y,dx*k,dy*k);
    const done=gap(a,q);
    if(done>0.04&&Math.abs(dx)>5)a.dir=dx<0?-1:1;
    a.mv+=((done>.04?1:0)-a.mv)*Math.min(1,dt*11);
    a.walk+=done*.105;a.x=q.x;a.y=q.y;
  }
  function herd(g,h,dt){
    const {animals,id}=h;
    if(!animals.length)return;
    const p=g.player,t=h.time+=dt;
    const wolves=[];
    if(id[0]==='g')for(const e of g.units)if(valid(e)&&e.mob==='wolf'&&gap(e,p)<900)wolves.push(e);
    // Only unengaged wolves play out a short hunt. Never move a fighting,
    // stunned or leashing enemy or drag it into the player's aggro range.
    if(id==='g07'||id==='g10'||id==='g17'){
      for(const w of wolves){
        if(w.combat||w.stun>0||w.bc||gap(w,p)<213||((t+w.id*.4)%8)>4)continue;
        const victim=closest(w,animals,deer);
        if(!victim)continue;
        const d=gap(w,victim);if(d<39||d>385)continue;
        const dx=(victim.x-w.x)/d,dy=(victim.y-w.y)/d;
        const q=QGeo.move(w.x,w.y,dx*84*dt,dy*84*dt);
        if(Math.hypot(q.x-w.hx,q.y-w.hy)>131||gap(q,p)<211)continue;
        w.x=q.x;w.y=q.y;w.face=Math.atan2(dy,dx);w.walk+=dt*8;w.moving=1;
      }
    }
    const threats=wolves.concat(animals.filter(a=>a.art==='mafu'));
    for(const a of animals){
      const phase=a.phase,home=a.home,young=small(a);
      let tx=home.x+54*Math.sin(t*.65+phase),ty=home.y+39*Math.cos(t*.48+phase),speed=31;
      let lift=0;
      if(a.art==='mafu'){
        // The wild tiger stalks for a moment, then breaks into a sprint.
        const calf=closest(a,animals,deer),hunt=t%11;
        if(calf&&hunt<5.2){tx=calf.x;ty=calf.y;speed=hunt<1.4?36:135}
        else speed=82;
      }else if(a.art==='zhuyan'){
        const k=(t+(young?4.15:0))%6;
        const f=clamp01((k%3)/.72),sign=k<3?1:0;
        tx=home.x-(sign?f:1-f)*(young?104:164);ty=home.y+(home.x-tx)*.26;
        lift=4*f*(1-f)*(young?36:56);speed=260;
      }else if(a.bird){
        tx=home.x+59*Math.sin(t*.55+phase);ty=home.y+31*Math.sin(t*.8+phase);
        if(id==='g12'){lift=30+11*Math.sin(t*2.7+phase);speed=60}
      }else if(deer(a)&&h.migrating){
        // The leaders and calves cross in staggered family groups. Return
        // from the far bank without teleporting at the edge of the screen.
        const travel=(t+Math.max(0,(home.x-h.left.x)/76))%26;
        const u=travel<13?travel/13:2-travel/13;
        tx=h.left.x+(h.right.x-h.left.x)*u;
        ty=home.y*.66+h.left.y*.34+34*Math.sin(u*Math.PI+phase*.1);
        speed=104+(a.i%3)*4;
      }else if(deer(a)&&young&&id==='g11'){
        const mother=closest(a,animals,v=>deer(v)&&!small(v));
        if(mother){tx=mother.x-43;ty=mother.y+17;speed=t<.7?16:108}
      }else if(a.art==='xiqu'&&a.size<.4){
        const adult=animals.find(v=>v.art==='xiqu'&&v.size>.4);
        if(adult){tx=adult.x-61;ty=adult.y+27;speed=60}
      }
      const hunter=closest(a,threats,()=>true);
      const fear=hunter&&gap(a,hunter)<(a.bird?183:156)&&!a.boss;
      const person=p.alive&&gap(a,p)<(form?132:94);
      if(fear||person){
        const from=person?p:hunter,dist=gap(a,from)||1;
        a.scare=.48;a.fx=(a.x-from.x)/dist;a.fy=(a.y-from.y)/dist;
        if(dist<1.01){a.fx=a.dir;a.fy=.3}
      }
      if(a.scare>0){
        a.scare-=dt;
        tx=a.x+a.fx*116;ty=a.y+a.fy*116;speed=a.bird?156:a.boss?68:129;
        if(a.bird)lift=48+7*Math.sin(t*9);
      }
      // Light separation maintains individual silhouettes at a bottleneck.
      for(const q of animals)if(q!==a){
        const d=gap(a,q),r=(a.size+q.size)*21;
        if(d<r&&d>.01){tx+=(a.x-q.x)*(r-d)/d;ty+=(a.y-q.y)*(r-d)/d}
      }
      go(a,tx,ty,speed,dt);
      a.z+=((lift||0)-a.z)*Math.min(1,dt*(a.bird?5:24));
    }
  }
  function drawHerd(c,h){
    const k=VIEW.z/.85;
    for(const a of h.animals.slice().sort((a,b)=>a.y-b.y)){
      const [x,y]=W2S(a.x,a.y);
      if(x< -90||x>LW+90||y< -20||y>LH+150)continue;
      const s=a.size*k,r=(a.boss?58:20)*s;
      c.beginPath();c.ellipse(x,y,r,r*.27,0,0,TAU);
      c.fillStyle=a.z>10?'rgba(35,22,12,.12)':'rgba(35,22,12,.24)';c.fill();
      const draw=a.boss?drawDyBoss:drawDy;
      draw(c,x,y-a.z*k,a.art,{s,dir:a.dir,t:h.time+a.phase,walk:a.walk,mv:a.mv,at:4});
    }
  }
  function tick(g,dt=TICK){
    bind(g);
    if(!g.ridge)return;
    if(form&&!legal(g))leave();
    for(let i=clouds.length-1;i>=0;i--)if((clouds[i].t+=dt)>.75)clouds.splice(i,1);
    if(form){
      if(action)step(g,dt);
      else if(g.player.stun<=0&&(g.khBasic||g.auto))basic(g,true);
    }
    const h=habitatFor(g);
    if(h)herd(g,h,dt);
  }
  function floor(c,g){
    if(!g?.ridge)return;
    const h=habitatFor(g);
    c.save();
    if(h&&!Zhuolu.zones.has(h.id))drawHerd(c,h);
    if(g===game&&(action||clouds.length))groundFX(c,g);
    c.restore();
  }
  return {
    forms,enter,leave,press,want,asks,answer,remind,serve,mind,tick,floor,body,button,lift,preview,drive,
    // 动物和巨树按各自脚点排序，树下的母鹿和羊圈外的鹿群不会被树根切断。
    animals(g,out,vis){
      const h=habitatFor(g);
      if(h)for(const a of h.animals)if(vis(a.x,a.y,165))out.push([a.y,56,a])
    },
    animal(c,a){
      c.save();drawHerd(c,{animals:[a],time:habitat.time});c.restore()
    },
    get form(){return live()},
    busy:()=>!!action&&!!live(),
    label:()=>forms[form]?.name||'',
    height:()=>(forms[form].height[pose()]+6)*scale(),
    radius:()=>forms[form].r*scale()
  };
})();
