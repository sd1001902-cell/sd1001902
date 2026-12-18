'use strict';
// 沉渊三祝：两名坦克要把会走的两个祝分开拉。坦克点了弹射挑衅、群体喝令时，
// 两祝贴在一起只能单体嘲讽，否则会把两个一起拉走，两个坦克来回抢同一对祝（2026-12-18 玩家反馈）。
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const raw=fs.readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(raw);
function run(){
  const ch=newChar('seal','human','mage','试祝');
  ch.lv=40;
  const ps=charStats(ch);
  function scene(heroic){
    const done=raidBosses('tianqing').slice(0,raidBosses('tianqing').indexOf('tq_chen'));
    const g=newDungeon(ps,'tianqing',45119,{heroic,from:0,done});
    if(!g.m7)m7Init(g);
    for(const u of g.units)if(u.team===1&&u.pk)u.alive=false;
    const b=g.bossU.find(u=>u.mob==='tq_chen');
    g.party.forEach((p,i)=>{p.x=p.px=b.x+(i-5)*16;p.y=p.py=b.y+100+i*4});
    g.player.target=b.id;engage(g,b,g.player);raidMapTick(g,TICK);assert.equal(g.boss,b);
    const L=m7Council(g,b),by=m=>L.find(q=>q.mob===m);
    return {g,b,L,by};
  }
  for(const heroic of [false,true]){
    const {g,b,by}=scene(heroic);
    const [A,B]=g.tanks;
    assert(A&&B&&A!==B&&!A.self&&!B.self,'需要两名电脑坦克');
    const xing=by('tq_xing'),chen=by('tq_chen'),chao=by('tq_chao');
    assert(xing&&chen&&chao);
    // 两名坦克都点了会波及旁边目标的嘲讽天赋。
    for(const t of [A,B]){t.flags.t_throwtaunt=1;t.flags.t_masstaunt=1;t.cds={}}
    // 会走的两个祝贴在一起，都在一名坦克身上；另一名坦克只拉走分给自己的那个（一号坦克沉祝、二号坦克腥祝）。两名坦克各试一次。
    assert.deepEqual([A.cls,B.cls].sort(),['paladin','warrior']);
    for(const [hold,pick,own,stay] of [[A,B,xing,chen],[B,A,chen,xing]]){
      for(const q of [xing,chen]){q.combat=true;q.x=hold.x+(q===xing?20:-20);q.y=hold.y;q.target=hold.id;q.threat={[hold.id]:9999};q.buffs=[]}
      pick.x=own.x+80;pick.y=own.y;pick.gcd=0;pick.cds={};
      mech7Duty(g,pick);
      assert.equal(own.target,pick.id,pick.cls+' 拉走自己那个祝');
      assert.equal(stay.target,hold.id,pick.cls+' 不应顺带把另一个祝拉走');
      assert(!pick.m7one,'单体嘲讽标记用完即清');
      // 挑目标时先打身上拉着的祝；G.tank 跟着首领来回换也不影响。
      g.tank=hold;assert.equal(mech7Target(g,pick,null,[]),own);
      g.tank=pick;assert.equal(mech7Target(g,pick,null,[]),own);
    }
    // 普通战斗里的弹射挑衅、群体喝令仍照常波及旁边的怪。
    {
      const P=g.tanks.find(t=>t.cls==='paladin');
      for(const q of [xing,chen]){q.x=A.x+(q===xing?20:-20);q.y=A.y;q.target=A.id;q.threat={[A.id]:9999};q.buffs=[]}
      P.x=xing.x+60;P.y=xing.y;P.cds={};P.gcd=0;P.target=xing.id;
      assert.equal(castSk(g,P,'pl_taunt'),'ok');
      assert.equal(xing.target,P.id);assert.equal(chen.target,P.id,'群体喝令照常拉走身边的祝');
    }
  }
  // 整场跑一段：会走的两个祝绝大多数时间相距超过同源距离。
  for(const heroic of [false,true]){
    const {g,b,L}=scene(heroic);
    for(const t of g.tanks){t.flags.t_throwtaunt=1;t.flags.t_masstaunt=1}
    const near=MOB.tq_chen.m7.find(a=>a.k==='council').near;
    // 临时角色没穿装备，测站位时给全队极高血量并每帧补满，只看坦克怎么拉。
    for(const p of g.party)p.hpMax=p.hp=1e8;
    let n=0,close=0;const t0=g.t;
    while(g.t<t0+90){
      for(const p of g.party)if(p.alive)p.hp=p.hpMax;
      if(g.khDuty)g.khDuty.last=g.t; // 玩家本人不操作，跳过团本挂机撤退。
      tickG(g);g.ev.length=0;
      assert.equal(g.state,'play');
      if(g.tick%30)continue;
      const mv=L.filter(q=>m7Live(q)&&q.combat&&q.def.spd>0);
      if(mv.length<2||g.t<t0+15)continue; // 开战后先给两名坦克 15 秒分开
      n++;if(Math.hypot(mv[0].x-mv[1].x,mv[0].y-mv[1].y)<near)close++;
    }
    assert(n>=60,'样本不足 '+n);
    // 改前两祝整段都贴在一起（75/75）。祝被治疗拉走时，分到它的坦克自己单体嘲讽接回。
    assert(close/n<.1,(heroic?'英雄':'普通')+'两祝靠得太近 '+close+'/'+n);
    console.log((heroic?'英雄':'普通')+'三祝 开战 15–90 秒两祝同源 '+close+'/'+n);
  }
  return true;
}
const body=raw.replace('/* party05-end */',()=>';globalThis.run='+run+';');
const disk=new Map(),node={querySelectorAll(){return []},classList:{add(){},remove(){}}};
let seed=455;const math=Object.create(Math);math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const env={assert,console,Math:math,Date,window:{addEventListener(){}},setInterval(){},requestAnimationFrame(){},performance:{now:()=>0},
  document:{head:{insertAdjacentHTML(){}},querySelector(){return node},querySelectorAll(){return []}},
  localStorage:{getItem:k=>disk.get(k)??null,removeItem:k=>disk.delete(k),setItem:(k,v)=>disk.set(k,v)}};
vm.runInNewContext(body,env);
assert(env.run());
console.log('council-tank-test ok');
