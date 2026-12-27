'use strict';
// node tests/crown-throne-ground-test.cjs [index.html] [--heroic]
// 用真实坐标和脚圈判断台阶穿越。坐标约定独立于游戏的碰撞函数，防止实现和断言同错。
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const meetOpen=require('./meet-fill.cjs');
const args=process.argv.slice(2),file=args.find(v=>!v.startsWith('--'));
const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
function expand(name){return read('src/'+name).replace(/^\/\* @include ([a-z0-9._/-]+) \*\/$/gm,(_,sub)=>expand(sub))}
const raw=file?fs.readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1]:expand('game.js');
const src=read('tests/heroic-gear-sim.cjs'),kit=src.slice(src.indexOf('  function outfit('),src.indexOf('  function fight('));
function run(){
  const cx=2625,half=860,edge=-1040,seed=45119,petR=8,eps=.001;
  const key=heroic?'H3':'T3',king='nt_king',guard='nt_star_guard';
  const done=raidBosses('night').slice(0,6),guards=new Set(),pets=new Set();
  let frames=0,lowest=Infinity;
  loadGame();
  const ch=outfit(key,'hunter',0);
  SAVE.chars.length=0;addChar(ch);socWorld();
  const q={drafts:{},preferred:{},faces:new Map(),heroic};
  MEET.roster(q,'night',0);MEET.fill(q);
  for(const m of q.B)if(!m.self){
    m.x=.82;
    const p=khBotProfile(CH,m.id,m.n,m.c,m.r,40),gear={eq:outfit(key,m.c,m.sp).eq,lv:40,log:[],seen:[]};
    if(p.key)(CH.khCrewGear||={})[p.key]=gear;else p.p.kit=gear
  }
  CH.meetStone={'10_0':q.B,pick10:0};
  function setup(x,y,crown=true){
    CH.crewMem={};delete CH.khReview;reseed(seed);
    const g=newDungeon(charStats(ch),'night',seed,{crown,heroic,done});
    assert(meetApply(g));assert.equal(g.party.length,10);
    for(const u of g.units)if(u.team===1&&u.kind!=='boss')u.alive=false;
    for(const u of g.party)if(u!==g.player)u.khCrewXP[king]=11;
    ntMoveParty(g,g.map.regions[3],[x,y]);ntDistrictTick(g,0,true);
    g.ev.length=0;
    return {g,p:g.player,b:g.bossU.find(u=>u.mob===king)}
  }
  function place(u,x,y){
    u.x=u.px=x;u.y=u.py=y;u.mx=u.my=0;
    if(u.pet){u.pet.x=u.pet.px=x;u.pet.y=u.pet.py=y}
  }
  function foot(u,why,r=u.r){
    assert(Number.isFinite(u.x+u.y+r),why+' 非有限坐标或脚圈');
    if(Math.abs(u.x-cx)>half||u.y>0)return;
    const clearance=u.y-edge-r;
    assert(clearance>=-eps,why+' 穿墙 '+JSON.stringify({x:u.x,y:u.y,r,clearance}));
    lowest=Math.min(lowest,clearance)
  }
  function frame(g,b,label){
    tickG(g);frames++;
    if(g.ev.length&&g.state==='play'&&b.alive)crewEvents(g);
    g.ev.length=0;
    if(!heroic||label!=='战斗'||g.state!=='wipe')assert.equal(g.state,'play',label+' '+g.t);
    const tag=label+' t='+g.t.toFixed(2)+' ';
    for(const u of g.party){
      foot(u,tag+u.name);
      if(u.pet){pets.add(u.id);foot(u.pet,tag+u.name+'契兽',u.pet.r??petR)}
    }
    if(b.alive&&(g.night?.type===king||b.combat))foot(b,tag+'伪王');
    for(const u of g.units)if(u.mob===guard&&u.alive){guards.add(u.id);foot(u,tag+'影卫')}
  }
  function checkBridge(g,open){
    // 过渡端的收坡可以比桥面宽，仍要确保未放下前冲不过去、放下后沿中线无障碍。
    const u={kind:'pc',team:0,r:14,px:3460,py:-960,x:3820,y:-960};
    clampB(g,u);
    assert(open?u.x===3820:u.x<=3590-u.r+eps,'吊桥开闭与碰撞不一致 '+u.x);
    if(open)for(const side of [-1,1]){
      const v={kind:'pc',team:0,r:14,px:3900,py:-960,x:3900,y:-960+side*400};
      clampB(g,v);assert(Math.abs(v.y+960)+v.r<=210+eps,'冲出吊桥');
    }
  }
  function wall(g,label){
    // 角色和 AI 的下一步均要被拦住。大跨度按同一落点验证，不能把整队扔进上层。
    for(const dx of [-860,-744,-414,-152,0,144,432,751,860])for(const r of [12,19,32]){
      for(const mode of ['walk','dash','blink','point']){
        const u={team:0,kind:mode==='walk'?'bot':'pc',sealIn:1,x:cx+dx,y:edge-346,r};
        if(mode!=='point'){u.px=u.x;u.py=mode==='walk'?edge+r+.25:-849}
        if(mode==='walk')u.y=u.py-5;
        if(mode==='dash')u.dash={tid:1,t:0};
        clampB(g,u);foot(u,label+' '+mode);
      }
    }
    // 已重叠的角色即便朝身后墙面被推开，脚圈也必须留在下层。
    if(g.seal?.closed){
      const u=g.party.find(v=>v!==g.player&&v.alive),b=g.boss;
      const clone={...u,buffs:[],cds:{},pet:null,t2:null,queue:null,cast:null,dash:null};
      const saved={x:b.x,y:b.y};
      b.x=cx;b.y=edge+b.r;
      place(clone,cx,b.y-5);unitUpdate(g,clone,TICK);foot(clone,label+' 首领防重叠推挤');
      Object.assign(b,saved)
    }
  }
  {
    const {g}=setup(cx,-851,false),u={kind:'pc',team:0,x:cx,y:-1220,r:12};
    clampB(g,u);assert.equal(u.y,-1220,'非实景副本误用墙体');
  }
  {
    const {g,b}=setup(cx,-888);
    wall(g,'开战前');checkBridge(g,false);
    const h=g.player,m=g.party.find(u=>u.cls==='mage'),w=g.party.find(u=>u.cls==='warrior');
    assert(m&&w);
    for(const [u,id] of [[h,'h_roll'],[m,'m_blink']]){
      place(u,cx,-959);u.my=-1;
      assert.equal(castSk(g,u,id,true),'ok',id+' 未实际施放');
      assert(u.y<-960,id+' 没有位移');foot(u,id);
      assert.equal(u.py,u.y,id+' 绘制插值未归位');
    }
    place(w,cx,-871);w.dash={tid:b.id,t:0};
    for(let i=0;i<18&&w.dash;i++){
      w.px=w.x;w.py=w.y;unitUpdate(g,w,TICK);foot(w,'冲锋第'+i+'帧')
    }
    assert(w.y<-900,'冲锋没有实际推进');
    const owner=g.party.find(u=>u.pet);assert(owner,'缺少契兽');
    place(owner,cx,edge+owner.r);owner.face=PI/2;
    for(let i=0;i<24;i++){unitUpdate(g,owner,TICK);foot(owner.pet,'贴墙的契兽',owner.pet.r??petR)}
    console.log('开战前的墙面、翻滚、闪现、冲锋及契兽通过')
  }
  {
    const {g,b,p}=setup(1380,-1380);
    assert(ntAtlasStart(g,g.map.zones.find(z=>z.boss===king)));
    for(let i=0;i<600&&g.ntRoute;i++)frame(g,b,'西北墙角绕行');
    assert(p.x>cx-460&&raidPullTarget(g)===b,'在禁卫区上方沿墙导航时卡住');
    g.input.my=-1;
    for(let i=0;i<78;i++)frame(g,b,'贴墙持续向上');
    assert(p.y>=edge+p.r-eps&&p.y<=edge+p.r+1,'王座前沿既要挡墙也要可接近');
    assert(!b.combat&&!g.seal,'贴墙行走不应自动开怪');
    console.log('西北墙角自动绕行、持续上推通过');
  }
  // 从西侧实际沿地图前往王座。接近时队伍不擅自接战，确认开打后再沿中阶下楼。
  {
    const {g,b,p}=setup(1460,-882);
    const zone=g.map.zones.find(z=>z.boss===king);
    assert(ntAtlasStart(g,zone),'不能导航至王座');
    const start=b.y;
    for(let i=0;i<630&&g.ntRoute;i++)frame(g,b,'西侧接近');
    assert(p.x>cx-460,'寻路没有抵达王座 '+p.x);
    assert(!g.seal&&!b.combat,'接近时擅自开战');
    assert.equal(raidPullTarget(g)?.id,b.id,'实际导航抵达点未出现开怪按钮');
    let moving=0,biggest=0;
    g.input.pull=1;g.input.ntPullId=b.id;
    for(let i=0;i<200&&!g.seal?.closed;i++){
      const y=b.y;frame(g,b,'点击开战');
      const delta=b.y-y;
      if(delta>.01){moving++;biggest=Math.max(biggest,delta)}
      if(g.crownKing?.phase==='walk')assert(!g.seal&&!b.combat,'伪王在梯子上提前接战');
    }
    assert(start<edge&&moving>40&&biggest<32,'伪王未走下中阶 '+JSON.stringify({start,moving,biggest,now:b.y}));
    foot(b,'主动下楼结束');console.log('实景过场',moving,'帧，单步最大',biggest.toFixed(2));
    frame(g,b,'接战首帧');
    assert(g.seal?.closed&&b.combat&&g.night?.type===king,'王座接战失败');
    wall(g,'已接战');
    // 本项检查碰撞与过桥。英雄伪王允许真实团灭，逐帧校验所有尝试和跑回，仍须击杀。
    let retries=0,startFight=g.t;
    while(b.alive&&g.t-startFight<300){
      if(p.alive){
        botAI(g,p,TICK);
        if(g.tick%30===0)g.input.press.push(0);
        if(g.t-b.combatT>1&&!(p.cds[p.sk[SK_SLOTS]]>0))g.input.press.push(SK_SLOTS);
        g.input.mx=p.mx;g.input.my=p.my;
      }
      frame(g,b,'战斗');
      if(g.state==='wipe'){
        console.log('伪王重整',g.t.toFixed(2),g.bpWhy||'队伍阵亡');
        assert(++retries<=3&&heroic&&b.alive,'王座重打仍失败');
        assert(!crownBridgeOpen(g),'团灭后提前开桥');
        retryStage(g);assert.equal(g.state,'play');g.input.mx=g.input.my=0;
        assert(ntAtlasStart(g,zone),'重整后不能导航至王座');
        for(let i=0;i<1200&&(g.ntRoute||g.calm<4.5);i++)frame(g,b,'重整跑回');
        assert(raidPullTarget(g)===b,'重整后不能重新接战');
        for(let i=0;i<250&&!g.seal?.closed;i++){
          if(!raidFighting(g)&&raidPullTarget(g)===b&&g.crownKing?.phase!=='walk'){
            g.input.pull=1;g.input.ntPullId=b.id
          }
          frame(g,b,'重新开战')
        }
        frame(g,b,"重开首帧");
        assert(g.seal?.closed&&b.combat&&g.night?.type===king,'王座重新接战失败');
        startFight=g.t
      }
    }
    assert(!b.alive&&guards.size&&pets.size,'没有完整触发击杀、影卫与契兽');
    g.input.mx=g.input.my=0;
    for(let i=0;i<90;i++)frame(g,b,'战后');
    assert(!g.seal&&crownBridgeOpen(g),'战后吊桥未开放');
    wall(g,'已击杀');checkBridge(g,true);
    const dragon=g.map.zones.find(z=>z.boss==='nt_dragon');
    assert(ntAtlasStart(g,dragon),'不能导航至东侧吊桥');
    const crossed=new Set();
    for(let i=0;i<700&&crossed.size<10;i++){
      frame(g,b,'战后自动过桥');
      for(const u of g.party)if(u.x>=3700&&u.x<=5000){
        assert(Math.abs(u.y+960)+u.r<=210+eps,'出桥后越出桥面 '+u.name);
        crossed.add(u.id)
      }
    }
    assert.equal(crossed.size,10,'自动跟队卡在王座出口');
    console.log(heroic?'英雄':'普通',frames,'帧',guards.size,'个影卫，10人自动过桥，最小墙边距',lowest.toFixed(3))
  }
}
const disk=new Map(),node={querySelectorAll(){return []},classList:{add(){},remove(){}}};
let seed=455;const math=Object.create(Math);math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const env={assert,console,Math:math,reseed:s=>{seed=s>>>0},Date:class extends Date{static now(){return Date.parse('2026-12-18T12:00:00+07:00')}},
  heroic:args.includes('--heroic'),window:{addEventListener(){}},setInterval(){},requestAnimationFrame(){},performance:{now:()=>0},
  document:{head:{insertAdjacentHTML(){}},querySelector(){return node},querySelectorAll(){return []}},
  localStorage:{getItem:k=>disk.get(k)??null,removeItem:k=>disk.delete(k),setItem:(k,v)=>disk.set(k,v)}};
const body=raw.replace('return {open,apply,replace,chatSlots};',()=>meetOpen('roster,fill'))
  .replace('/* party05-end */',()=>kit+';globalThis.run='+run+';');
vm.runInNewContext(body,env);env.run();
