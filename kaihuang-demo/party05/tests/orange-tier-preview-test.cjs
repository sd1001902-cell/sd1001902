'use strict';
// node tests/orange-tier-preview-test.cjs [index.html]
// 集合石名单、成长页写的橙装阶数与进场后实际生效的一致。三座团本各配 T1、T2、T3 一队，逐人核对。
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const meetOpen=require('./meet-fill.cjs');
function check(){
  loadGame();
  const tiers=(html,m)=>[khOrangeId(m.c,m.sp),khOrangeComId(m.c)].map(id=>{
    const at=html.indexOf('>'+esc(ITEM[id].n)+' ');
    return at<0?0:+html.slice(at+esc(ITEM[id].n).length+2).match(/^(\d)阶/)[1];
  });
  let seen=0,edge=0,crews=0;const wrong=[];
  for(const [t,id] of ['youdu','tianqing','night'].entries())for(const gear of ['T1','T2','T3']){
    const me=outfit(gear,'mage',1);me.name='检查员';
    SAVE.chars.length=0;addChar(me);CH=me;CH.khCrewGear={};socWorld();
    const q={kind:'raid',drafts:{},preferred:{},faces:new Map(),heroic:false};
    MEET.roster(q,id,0);MEET.fill(q);
    assert(q.B.every(Boolean));
    q.B.forEach((m,i)=>{
      if(m.self)return;
      // 同一身套装配不同进度。橙装会把均值抬过 50、52、54、56 几条线，正是名单写高的地方。
      const eq={...outfit(gear,m.c,m.sp).eq},line=[50,52,54,56][i%4];
      const spare=outfit(gear==='T3'?'T2':'T3',m.c,m.sp).eq;
      for(const s of SLOTS){
        const il=khGuildIl(eq);
        if(il<line-.6&&ITEM[spare[s]]?.il>ITEM[eq[s]]?.il||il>=line&&ITEM[spare[s]]?.il<ITEM[eq[s]]?.il)eq[s]=spare[s];
      }
      const full=0xffffff,path={normal:full,heroic:i%2?full:0,runs:5,best:i%3?15:12};
      const kit={eq,lv:40,log:[],seen:[],path};
      const profile=khBotProfile(CH,m.id,m.n,m.c,m.r,40);
      if(profile.key)CH.khCrewGear[profile.key]=kit;else profile.p.kit=kit;
    });
    const list=q.B.map((m,i)=>{
      if(m.self)return null;
      q.slot=i;q.pick=null;q.paint=[];
      const a=tiers(MEET.dossier(q),m),b=tiers(MEET.journey(q,m),m);
      return {m,a,b};
    });
    CH.meetStone={'10_0':q.B,pick10:0};
    G=newDungeon(charStats(CH),id,4500+t,{heroic:false,from:0,done:[]});
    assert(meetApply(G));
    for(const x of list){
      if(!x)continue;
      const {m,a,b}=x,u=G.party.find(p=>p.name===m.n);
      assert(u&&u.tree===m.sp,m.n);
      const live=[u.flags.khOrT||0,u.flags.khOrComT||0];
      seen++;
      if(khGuildIl(u.gear.guildBase.eq)<u.il)edge++;
      if(''+a!==''+live||''+b!==''+live)wrong.push([DUNGEON[id].n,gear,m.c+m.sp,'原装 '+khGuildIl(u.gear.guildBase.eq)+' 实穿 '+u.il,'名单 '+a,'成长页 '+b,'进场 '+live].join(' '));
    }
    G=null;crews++;
  }
  assert.equal(seen,81);assert(edge>20,'样本里要有被橙装抬高装等的人 '+edge);
  assert(!wrong.length,wrong.length+' 人对不上\n'+wrong.slice(0,6).join('\n'));
  console.log('通过 ·',crews,'队',seen,'人，名单、成长页、进场的橙装阶数一致');
}
const src=fs.readFileSync(__dirname+'/heroic-gear-sim.cjs','utf8');
const suit=src.slice(src.indexOf('  function outfit('),src.indexOf('  function fight('));
const raw=fs.readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1];
const disk=new Map(),node={querySelectorAll(){return []},classList:{add(){},remove(){}}};
let seed=455;const math=Object.create(Math);math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const env={assert,console,Math:math,Date:class extends Date{static now(){return Date.parse('2026-12-18T12:00:00+07:00')}},
  window:{addEventListener(){}},setInterval(){},requestAnimationFrame(){},performance:{now:()=>0},
  document:{head:{insertAdjacentHTML(){}},querySelector(){return node},querySelectorAll(){return []}},
  localStorage:{getItem:k=>disk.get(k)??null,removeItem:k=>disk.delete(k),setItem:(k,v)=>disk.set(k,v)}};
vm.runInNewContext(raw.replace('return {open,apply,replace,chatSlots};',()=>meetOpen('roster,fill,dossier,journey'))
  .replace('/* party05-end */',()=>suit+';globalThis.run='+check+';'),env);
env.run();
