// 倒悬星河 · 不向地表猎场或任务表注册。照常用原版战斗单位、技能判定、脚点和仇恨。
Object.assign(MOB,{
  hollow_fox:{n:'拾光玄狐',art:['dy','xuanhu',1.28],hp:1740,dmg:114,iv:1.65,spd:146,r:13,
    abil:[{k:'cone',n:'掠灯',range:105,half:.85,wind:1.4,dmg:225,cd:8,first:2}]},
  hollow_shell:{n:'盐镜珠蟞',art:['dy','zhubie',1.32],hp:2020,dmg:104,iv:2,spd:109,r:15,
    abil:[{k:'cast',n:'盐霜',eff:'bolt',cast:2.2,dmg:265,cd:6,first:1.3,intr:1}]},
  hollow_guard:{n:'照渊 · 负星龟',art:['dy','longgui',2.14],boss:1,hp:5600,dmg:148,iv:2.1,spd:101,r:25,
    abil:[{k:'circleT',n:'落星照影',cnt:1,self:1,r:45,delay:1.85,dmg:326,cd:8,first:1.4},
          {k:'cone',n:'翻江',range:140,half:.85,wind:1.6,dmg:335,cd:10,first:4.8},
          {k:'cast',n:'逆流星涌',eff:'bolt',cast:2.3,dmg:375,cd:12,first:9,intr:1}]}
});

function HollowFight(d,g){
  const f=d.fight,enter=f.enter,field=f.field,player=g.player;
  const h=d.state.hollow|| (d.state.hollow={});
  const actors=new Map();
  const sites={hollow_fox:{x:222,y:585},hollow_shell:{x:1367,y:427},hollow_guard:{x:823,y:137}};
  f.riverTarget=id=>{
    const a=actors.get(id)?.a||sites[id];
    return {x:a.x,y:a.y}
  };
  // 只在转镜后显示守兽。以事件怪身份入场，点选或驻足才触发，寻路和自动选敌不抢先开怪。
  function spawn(id,lv,bit){
    // 任务要打的那只由任务自己放，这里不再摆一只一样的。
    if(actors.has(id)||d.quest.hunting?.(id))return;
    const a=f.spawnTrial({id,lv,at:sites[id],tag:id});
    if(!a)return;
    a.event=id;
    actors.set(id,{a,bit,wait:0})
  }
  function reveal(){
    if(h.mirror&&!h.boss)spawn('hollow_guard',7,0)
  }
  f.enter=()=>{
    enter();
    if(!(h.hunts&1))spawn('hollow_fox',5,1);
    if(!(h.hunts&2))spawn('hollow_shell',6,2);
    reveal()
  };
  f.field=dt=>{
    // 借用试炼的回收接口，在地表结算前清掉同源投射物、预警及索引。
    // 击败只记入本角色探索状态，不触发地表任务、练级击杀或重复掉落。
    let save=false;
    for(const e of g.ev){
      if(e.k!=='die')continue;
      const a=g.byId[e.u]?.pineActor,enc=actors.get(a?.tag);
      if(!enc||enc.a!==a||a.u.alive)continue;
      f.endTrial(a.tag);actors.delete(a.tag);
      if(enc.bit){
        h.hunts=(h.hunts|enc.bit);
        d.fx(a.x,a.y-14,enc.bit===1?'风铃草又响了':'镜滩重归清澈','#b9f8ff')
      }else{
        h.boss=1;
        d.toast('星下庭重现星轨，河心的倒影亮了。')
      }
      save=true
    }
    field(dt);
    if(save)d.save();
    reveal();
    for(const enc of actors.values()){
      const {a}=enc;
      if(!player.alive||a.u.combat||a.u.reset||d.trip||d.voyage||d.p.moving||d.busy||
          dDist(d.p,a)>(enc.bit?14:19)||!f.canHit(a.u,player)){
        enc.wait=0;continue
      }
      enc.wait+=dt;
      if(enc.wait>=.8)engage(g,a.u,player)
    }
  };
  // 贴地光斑与标记不参与命中，战斗中退让。击败后将龟背七颗星留在石庭。
  f.drawHollow=c=>{
    if(f.battle())return;
    c.save();
    function track(x,y,stars,color){
      if(Math.abs(x-d.p.x)>490||Math.abs(y-d.p.y)>240)return;
      c.strokeStyle=color;c.lineWidth=.75;c.beginPath();
      for(const [dx,dy] of stars)c.lineTo(x+dx,y+dy);
      c.globalAlpha=.55;c.stroke();
      let i=0;
      for(const [dx,dy] of stars){
        const r=1.7+.45*Math.sin(d.t*2+i++);
        c.globalAlpha=.25;c.fillStyle=color;c.beginPath();c.arc(x+dx,y+dy,r*2,0,TAU);c.fill();
        c.globalAlpha=.95;c.fillStyle='#fffbe0';c.beginPath();c.arc(x+dx,y+dy,r*.6,0,TAU);c.fill()
      }
    }
    const guard=actors.get('hollow_guard')?.a;
    if(h.boss||guard)track(823,140,[[-36,-5],[-26,2],[-9,3],[1,9],[20,8],[29,-3],[12,-5],[1,9]],'#8ce5ff');
    for(const {a,bit} of actors.values()){
      if(bit===1)track(a.x,a.y,[[-19,-2],[-15,3],[-9,5]],'#ffbc60');
      if(bit===2)track(a.x,a.y,[[-14,3],[-9,7],[0,4],[9,7],[14,3]],'#adf6ff')
    }
    c.restore()
  }
}
