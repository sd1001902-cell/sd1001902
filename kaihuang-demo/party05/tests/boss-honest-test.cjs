'use strict';
// node tests/boss-honest-test.cjs [index.html]
// 写首领介绍时查到的九处：说的和做的不一样，或者照着做也做不成（2026-12-31 首领手册）。
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const file=process.argv[2]||path.resolve(__dirname,'../index.html');
const raw=fs.readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1];
const gear=read('tests/heroic-gear-sim.cjs');
const helpers=gear.slice(gear.indexOf('  function outfit('),gear.indexOf('  function fight('))+read('tests/boss-sim.js').split('loadGame();')[0];
function verify(){
  const scene=(id,heroic,dg)=>{
    disk.clear();reseed(455);G=null;loadGame();
    const kit=dg==='youdu'?'T1':'T2';
    team(dg,{gear:kit,crewGear:kit,cls:'hunter',ti:0,heroic,skill:.82});
    const g=G=startRaid(dg,id,45119,{heroic,master:11}),b=toBoss(g,id);
    pull(g,b);for(let k=0;k<60&&!b.combat;k++)tickG(g);
    assert.equal(g.bp.id,id);
    for(let i=0;i<30;i++)tickG(g);
    g.ev.length=0;return {g,b,s:g.bp,p:g.player}
  };
  const said=g=>g.ev.filter(e=>e.k==='khDuty').map(e=>e.text).join('｜');
  const bad=[],ok=(v,t)=>{if(!v)bad.push(t)};
  // 1 蚩尤：站在兵器圈里任何一个地方，车都会开过来，拔得掉
  for(const heroic of [false,true])for(const side of [0,1,2,3]){
    const {g,b,s,p}=scene('tq_chiyou',heroic,'tianqing');
    s.cd=0;s.cart=null;g.auto=false;
    let q=null;
    for(let i=0;i<30*17&&!s.taken.size&&g.state==='play';i++){
      for(const u of g.party){u.hp=u.hpMax;u.alive=true;u.stun=0;u.kb=null}b.hp=b.hpMax*.9;s.strike=9;
      const f=s.fog;
      if(f){
        // 只走到兵器圈的边上，朝车的那一侧、背车的一侧和左右两侧各试一遍
        q??=s.posts.slice().sort((a,c)=>dist(a,f)-dist(c,f))[0];
        const a=(q.from??=datan2(f.y-q.y,f.x-q.x))+side*PI/2,to={x:q.x+dcos(a)*66,y:q.y+dsin(a)*66},d=dist(p,to),l=Math.min(d,dist(p,f)>128?0:5);
        if(d>1){p.x+=(to.x-p.x)/d*l;p.y+=(to.y-p.y)/d*l}
        f.by=p;f.away=0
      }
      g.input.mx=g.input.my=0;tickG(g);g.ev.length=0
    }
    ok(s.taken.size,'蚩尤'+(heroic?'英雄':'普通')+' 站在兵器圈的第 '+side+' 侧，车一直够不着')
  }
  // 2 梼杌：铁链挣断，普通不能比英雄疼
  const snap=heroic=>{
    const {g,b,s}=scene('t_taowu',heroic,'youdu');
    for(let i=0;i<30*60&&!s.link;i++){for(const u of g.party){u.hp=u.hpMax;u.alive=true}b.hp=b.hpMax*.95;tickG(g)}
    assert(s.link,'铁链一直没绷紧');
    for(const u of g.party){u.hp=u.hpMax;u.shield=0;u.alive=true}
    ydLockEnd(g,b,s,false);
    const v=g.party.filter(u=>!isTank(g,u)).map(u=>1-u.hp/u.hpMax);return v.reduce((a,c)=>a+c,0)/v.length
  };
  const easy=snap(false),hard=snap(true);
  ok(easy<hard&&easy>.12&&hard<.6,'铁链挣断：普通掉 '+Math.round(easy*100)+'%，英雄掉 '+Math.round(hard*100)+'%');
  // 3 石翼风暴：提示要跟这一次先炸哪边对上
  const court=(id,heroic)=>{
    const ch=newChar('seal','human','mage','实话');ch.lv=40;CH=ch;const list=raidBosses('night');
    const g=G=newDungeon(charStats(ch),'night',45119,{crown:!['nt_king','nt_dragon','nt_rider'].includes(id),from:0,done:list.slice(0,list.indexOf(id)),heroic});
    if(!g.m7)m7Init(g);
    for(const u of g.units)if(u.team===1&&u.pk)u.alive=false;
    const b=g.bossU.find(u=>u.mob===id),p=g.player;g.t=17;
    g.party.forEach((u,i)=>{u.x=u.px=b.x+(i-5)*22;u.y=u.py=b.y+110+(i%3)*18});
    p.target=b.id;engage(g,b,p);raidMapTick(g,TICK);g.seal.closed=1;for(const u of g.party)u.sealIn=1;
    ntStart(g,b);return {g,b,p,n:g.night}
  };
  {
    const order=new Set();
    for(let i=0;i<12;i++){
      const {g,b,n}=court('nt_gargoyle',true);NT_TERROR.mute(n);g.khDuty.told=null;g.ev.length=0;g.rnd=()=>i%2?.9:.1;
      const w=NT_TERROR.launch(g,b,n,'stoneGale'),inner=w.waves[0].shapes[0].r0===0,t=g.ev.find(e=>e.task==='ntTerror')?.text||'';
      order.add(inner);if(t)ok(inner?t.includes('先离开内圈'):t.includes('先进内圈'),'石翼风暴先炸'+(inner?'内':'外')+'圈，却喊「'+t+'」')
    }
    ok(order.size===2,'两种先后都要测到')
  }
  // 4 伯爵：没有虹吸和血蝠了，提示里也不能再有
  for(const h of [false,true])ok(!/虹吸|血蝠/.test(khDutyNotes('nt_count',h).join()),'伯爵开场还在喊虹吸、血蝠');
  ok(!/镜光/.test(khDutyNotes('nt_witch',true).join()),'女巫开场还在喊镜光');
  // 5 黑龙：接齐四束光不能喊没有的加成
  {
    const {g,b,n}=court('nt_dragon',true);n.drake??={ward:2,pierce:2};n.count=4;n.lights=4;n.stage=3;n.final??=g.t+40;g.ev.length=0;
    ntAdvance(g,b,n,4);const t=g.ev.map(e=>e.text||e.n||'').join('｜')+n.goal;
    ok(!t.includes('15%')&&!n.perfect,'黑龙喊了没有的龙心加成：'+t)
  }
  // 6 叔戈：铁甲头十秒只等玩家，要说出来
  {
    const {g,b,s}=scene('tq_ge',false,'tianqing');s.duel=g.m7.duel=null;s.cd=30;s.armor=.01;g.ev.length=0;
    for(let i=0;i<5&&!b.m7arm;i++)tickG(g);
    ok(b.m7arm&&/队友不上/.test(said(g)),'叔戈铁甲没说队友在等你：'+said(g))
  }
  // 7 相柳：点着领唱头不算养头；真养头、不养了都要说
  {
    const {g,b,s,p}=scene('tq_xiangliu',false,'tianqing');
    const frame=()=>{for(const u of g.party){u.hp=u.hpMax;u.alive=true}b.hp=b.hpMax*.9;s.spits.length=0;s.cd=9;s.plan.tick(g,b,s,TICK)};
    for(let i=0;s.heads.length<5&&i<60*30;i++){s.grow=0;frame()}
    // 留四个头和一处断颈。人站远，别自己踩上去
    s.heads.splice(4).forEach(h=>{b.m7h.slots[h.m7slot].id=0;h.alive=false});
    const slot=b.m7h.slots.findIndex((v,i)=>!v.id);
    const neck=()=>{s.necks=[{i:slot,...{x:b.m7h.slots[slot].x,y:b.m7h.slots[slot].y},t:10,r:50,p:0,acc:0,by:0}]};
    p.x=p.px=b.x;p.y=p.py=b.y+640;s.sealedUntil=0;
    const lead=s.heads[0],other=s.heads[1];s.song={lead,t:8};
    neck();g.bp.choice=g.bp.focus=lead.id;frame();ok(s.necks[0]?.by,'点着领唱头，队友就不来封断颈了');
    g.ev.length=0;neck();g.bp.choice=g.bp.focus=other.id;frame();ok(!s.necks[0]?.by,'点着别的蛇头应当算养头');
    ok(/养头/.test(said(g)),'改成养头没说');
    g.ev.length=0;p.x=p.px=s.necks[0].x;p.y=p.py=s.necks[0].y;frame();ok(/不养了/.test(said(g)),'踩断颈改成封头没说')
  }
  // 8 九尾狐：幻身以后不替玩家挑目标，点中真身才接着打
  {
    CH=newChar('seal','human','mage','认狐');CH.lv=40;SAVE.chars=[CH];SAVE.cur=0;
    const h=G=newDungeon(charStats(CH),'xuangong',45119,{}),q=h.tw,p=h.player;
    const e=h.units.find(u=>u.mob==='jiuweihu'&&u.team===1),z=q.bossGroups;
    if(z[15]===e.twIdx)q.beaten[z[7]]=q.beaten[z[12]]=true;
    for(const u of h.units)if(u.team===1&&u.twIdx!==e.twIdx)u.alive=false;
    h.party.forEach((u,i)=>{u.x=u.px=e.x+(i-2)*60;u.y=u.py=e.y+140});q.where=twRoom(p);h.pull=true;
    h.auto=false;h.khBasic=true;
    engage(h,e,h.tank);p.target=e.id;
    const a=e.def.m4.find(v=>v.k==='mirror');
    m4Fire(h,e,a);assert(h.m4.mir,'幻身没放出来');
    const fakes=h.m4.mir.fakes;
    for(let i=0;i<60;i++){for(const u of h.party)if(u!==p){u.stun=1;u.hp=u.hpMax}p.hp=p.hpMax;h.input.mx=h.input.my=0;tickG(h);ok(!fakes.includes(p.target),'幻身后自动选中了幻象');if(bad.length)break}
    ok(!p.target&&h.m4.mir?.pops===0,'没点目标，手上应当空着，也不该碰炸幻象');
    h.ev.length=0;p.gcd=0;p.cast=null;ok(castSk(h,p,khBasicId(p),true)==='fox','没点真身就出手，应当提示先认真身');
    h.input.target=e.id;tickG(h);ok(p.target===e.id,'点中真身没选上')
  }
  // 9 王庭：满血第一次踩中余震、裂隙、余焰，留一口气；带着烙印再踩照样倒
  for(const [id,shock,dmg] of [['nt_gargoyle','rock',2100],['nt_dragon','crack',1940],['nt_dragon','fire',1600]]){
    const {g,b,p,n}=court(id,true);NT_TERROR.mute(n);
    const step=()=>{
      for(const u of g.party){u.hp=u.hpMax;u.shield=0;u.alive=true}
      if(g.khDuty)g.khDuty.wave=null,g.khDuty.waveCd=0;
      g.zones.length=0;addZone(g,{kind:'circle',s:b.id,n:'试',ntShock:shock,x:p.x,y:p.y,r:40,t:.001,dmg:b.pow*dmg});
      tickG(g);return p.alive?p.hp/p.hpMax:0
    };
    n.brand=0;const first=step(),brand=n.brand,second=step();
    ok(first>.04&&brand===1,'英雄'+MOB[id].n+' 满血第一次踩中'+shock+'剩 '+Math.round(first*100)+'%，烙印 '+brand);
    ok(second<=0,'带着烙印再踩'+shock+'应当倒下')
  }
  assert(!bad.length,'\n'+bad.join('\n'));
  console.log('九处说的和做的对上了。铁链挣断：普通掉 '+Math.round(easy*100)+'%，英雄掉 '+Math.round(hard*100)+'%')
}
let seed=455;const math=Object.create(Math);math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const disk=new Map(),node={querySelectorAll(){return []},classList:{add(){},remove(){}}};
const env={ARG:'',assert:require('node:assert/strict'),console,Math:math,reseed:s=>{seed=s>>>0},disk,Date:class extends Date{static now(){return Date.parse('2026-12-18T12:00:00+07:00')}},
  window:{addEventListener(){}},setInterval(){},requestAnimationFrame(){},performance:{now:()=>0},
  document:{head:{insertAdjacentHTML(){}},querySelector(){return node},querySelectorAll(){return []}},
  localStorage:{clear:()=>disk.clear(),getItem:k=>disk.get(k)??null,removeItem:k=>disk.delete(k),setItem:(k,v)=>disk.set(k,v)}};
const body=raw.replace('return {open,apply,replace,chatSlots};',()=>require('./meet-fill.cjs')('roster,fill'))
 .replace('/* party05-end */',()=>'(function(){'+helpers+';globalThis.run='+verify+';})();');
vm.runInNewContext(body,env);env.run();
