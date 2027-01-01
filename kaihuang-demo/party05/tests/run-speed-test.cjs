'use strict';
// node tests/run-speed-test.cjs [index.html]。全自动跑图的速度：五人本和秘境一个样，每一拍走的路不超过移速乘骑乘；画面快慢、窗口开关都不会让一局跑得比真时间快。
const {readFileSync}=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const file=process.argv[2]||'index.html';
const raw=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(raw,'找不到 05 版程序');
function run(){
  const {ok}=assert;
  const hero=(cls,ti)=>{const c=newChar('seal','human',cls,'测速');c.lv=40;khTalTop(c,ti);CH=c;SAVE.chars=[c];SAVE.cur=0;khMountGrant(c,'horse',{});c.khSaddle='horse';c.khMounted=1;return c};
  const table=[];
  function dash(cls,ti,dg,lv,walk){
    const g=G=newDungeon(charStats(hero(cls,ti)),dg,991,lv?{ks:{lv,aff:[],own:true,pre:true}}:{}),p=g.player;khMountSync(g,CH);
    g.auto=!walk;g.manual=!!walk;
    for(const u of g.party){u.hp=u.hpMax=1e8;u.pow*=14}
    let n=0,far=0;const steps=[];
    const name=cls+ti+' '+dg+(lv?' '+lv+' 层':' 五人本')+(walk?' 点寻路':'');
    while(g.state==='play'&&g.t<240&&n<420){
      for(const u of g.party)u.hp=u.hpMax;
      // 五人本和秘境同一张图：点「自动寻路」就是朝下一处走过去开打
      if(walk&&!g.pull&&!p.cast&&!g.proj.length&&!g.tw.aim&&!g.tw.destination){const e=khAtlas(g).plan(g);if(e)khAtlas(g).target(e)}
      g.ev.length=0;const at=g.party.map(u=>[u,u.x,u.y,u.dash,u.kb]);tickG(g);
      const hop=new Set(g.ev.filter(e=>e.k==='blink'||e.k==='sk'&&e.id==='w_charge').map(e=>e.u));      // 冲锋离得近时一拍就到，不算跑
      for(const [u,x,y,d,k] of at){
        if(d||u.dash||k||u.kb||hop.has(u.id)||!u.alive)continue;
        const step=Math.hypot(u.x-x,u.y-y),cap=u.spd*khRideSpeed(g,u)*(g.pb.h_horn>0?1.08:1)*TICK;
        // 刚收马、刚上马那一拍按快的算；被首领身子挤开、贴着墙角滑一下不算跑
        const lim=Math.max(cap,u.spd*(khRideInFight(g)&&g.calm>.2?1:1.35)*(g.pb.h_horn>0?1.08:1)*TICK)+.05;
        if(u===p||!g.boss?.combat)ok(step<=lim+(g.boss?.combat?6:.6),name+' 第 '+g.t.toFixed(2)+' 秒 '+(u===p?'玩家':u.name)+' 一拍走了 '+step.toFixed(1)+'，最多该走 '+lim.toFixed(1));
        if(u===p&&step>.5&&g.calm>4&&!khRideInFight(g)){steps.push(step);n++}
      }
      far=Math.max(far,g.stageI||g.tw?.where||0);
    }
    ok(n>100,name+' 只量到 '+n+' 拍赶路，走到第 '+far+' 段');
    const v=steps.sort((a,b)=>a-b)[Math.floor(n*.95)]*30;table.push([name,Math.round(v)]);
    // 取偏快的那一拍：停步、贴墙的小碎步不算，新秘境图踩着水会收马走慢
    ok(v>p.spd*1.2&&v<=p.spd*1.35*1.081,name+' 赶路 '+v.toFixed(0));
    return v;
  }
  const who=[['warlock',0],['warlock',1],['mage',0],['hunter',0],['warrior',0]],maps=['xiong','tiangui','ruins','xuangong','liubo'];
  maps.forEach((dg,i)=>{
    const [cls,ti]=who[i],a=dash(cls,ti,dg,0),b=dash(cls,ti,dg,8);
    ok(Math.abs(a/b-1)<.1,dg+' 五人本 '+a.toFixed(0)+'，秘境 '+b.toFixed(0)+'，两边该一样快');
    if(i<2)dash(cls,ti,dg,0,true);
  });
  for(const ti of [0,1])dash('warlock',ti,'liubo',0);
  // 一局的钟只能比真时间慢，不能比真时间快。120 帧、60 帧、低帧、忽快忽慢，野外开着窗口也一样
  khSampleSync=khPaintCost=khObjective=khPilotRelease=render=drawHud=khDrawOrders=drawChatHud=saveGame=slowTick=()=>{};khSampleCost=()=>false;CX={fillRect(){}};khFieldHudBegin=()=>CX;khFieldHudEnd=khEcoScene.tick=()=>{};
  hero('warlock',1);let now=1e6;
  const pace=(what,steps)=>{const t=G.t,from=now;LAST=now;ACC=0;for(const ms of steps)khFrame(now+=ms);const real=(now-from)/1000,game=G.t-t;ok(game<=real+TICK+1e-6,what+' 真时间 '+real.toFixed(2)+' 秒，里面过了 '+game.toFixed(2)+' 秒');return game/real};
  const beat=(ms,sec)=>Array(Math.round(sec*1000/ms)).fill(ms);
  SCREEN='play';PAUSED=false;G=newDungeon(charStats(CH),'xiong',991,{ks:{lv:8,aff:[],own:true,pre:true}});khMountSync(G,CH);G.auto=true;G.manual=false;
  for(const u of G.party)u.hp=u.hpMax=1e8;
  for(const ms of [1000/120,1000/60,33,66,90])ok(pace('每帧 '+ms.toFixed(0)+' 毫秒',beat(ms,3))>.9);
  pace('忽快忽慢',Array.from({length:120},(_,i)=>i%7?9:140));
  const fake=()=>{const g=G=newField(charStats(CH),'seal',7,{});khMountSync(g,CH);g.player.hp=g.player.hpMax=1e8;return g};
  fake();SCREEN='trail';PAUSED=true;khKeepRolling(()=>{});ok(khRollWindow());pace('野外开着地图',beat(1000/60,3));
  // 野外开着窗口切进秘境，登记的那扇窗不能跟过去
  SCREEN='play';PAUSED=false;G=newDungeon(charStats(CH),'xiong',991,{ks:{lv:8,aff:[],own:true,pre:true}});ok(!khRollWindow());pace('从野外切进秘境',beat(1000/60,3));
  console.log('跑图速度专项通过：'+table.map(x=>x.join(' ')).join('，'));
}
vm.runInNewContext(require('./field-fixture.cjs')(raw).replace('/* party05-end */',()=>';('+run.toString()+')();'),{
  assert,console,document:{head:{insertAdjacentHTML(){}},querySelectorAll(){return []},querySelector(){return null}},
  window:{addEventListener(){}},setInterval(){}
},{filename:file,timeout:300000});
