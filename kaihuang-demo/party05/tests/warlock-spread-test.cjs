'use strict';
// node tests/warlock-spread-test.cjs [index.html]。两组怪一并传染，校验目标边缘和逐跳归属。
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const file=path.resolve(process.argv[2]||path.join(__dirname,'../index.html'));
const raw=fs.readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(raw,'找不到 05 版程序');
function run(){
  CH=newChar('seal','human','warlock','试蔓延');CH.lv=40;assert(khTalTop(CH,0));
  const {ok,equal:eq}=assert,ids=['wl_rot','wl_pain','wl_soul'];
  const cast=(g,u,id)=>{u.gcd=0;eq(castSk(g,u,id,true),'ok',id)};
  const put=(e,x,y)=>{e.x=e.px=x;e.y=e.py=y};
  {
    const g=G=fieldSample(charStats(CH),'seal',37),p=g.player;
    for(const e of g.units)if(e.team===1)e.alive=false;
    const x=0,y=0;put(p,x-150,y);
    const wolf=(pack,dx,dy)=>{
      const e=mkMob(g,'wolf',40,x+dx,y+dy,{pack});
      e.hp=e.hpMax=1e9;e.spd=e.aggro=0;e.stun=30;return e;
    };
    const main=wolf(1,0,0),first=Array.from({length:7},(_,i)=>wolf(1,-40-i*20,-30));
    const second=Array.from({length:7},(_,i)=>wolf(2,40+i*20,40));
    // 第二组最外两只只差 1 码。组内共同进战，咒却只能到目标边缘 210 码为止。
    const edge=wolf(2,0,0),outer=wolf(2,0,0);
    put(edge,x+210+edge.r,y);put(outer,x+211+outer.r,y);second.push(edge);
    const dead=wolf(3,10,10),friend=mkHero(g,charStats(CH),x,y+20,false);dead.alive=false;
    const targets=first.concat(second);
    const tick=es=>{for(let i=0;i<34;i++){for(const e of es)unitUpdate(g,e,TICK);g.t+=TICK;g.tick++}};
    p.target=main.id;for(const id of ids)cast(g,p,id);
    friend.target=first[0].id;cast(g,friend,'wl_rot');
    tick([main]);ok(first.every(e=>e.combat)&&second.every(e=>!e.combat),'施法前应只有第一组进战');
    g.ev.length=0;cast(g,p,'wl_plague');
    const events=g.ev.filter(e=>e.k==='wlSpread');eq(events.length,1);
    const info=events[0];eq(info.u,p.id);eq(info.t,main.id);
    eq(info.ids.length,targets.length,'一次瘟疫蔓延应覆盖两组共 15 只副目标');
    assert.deepEqual(new Set(info.ids),new Set(targets.map(e=>e.id)),'事件应恰好列出所有副目标且不重复');
    for(const e of targets){
      ok(e.combat,'未拉入战斗 '+e.id);
      for(const id of ids){
        const source=hasBuff(main,id,p.id),copy=hasBuff(e,id,p.id);
        ok(copy&&source,id+' 未传到 '+e.id);eq(copy.t,source.t,'按剩余时间复制');
      }
    }
    ok(outer.combat,'同组边界外小怪应随组进战，但不能中咒');
    ok(hasBuff(first[0],'wl_rot',friend.id),'不得覆盖同队术士的咒');
    for(const e of [outer,dead,friend,p])for(const id of ids)ok(!hasBuff(e,id,p.id),'禁止越界、连锁或误传 '+e.id);
    const hp=targets.map(e=>e.hp);g.ev.length=0;tick(targets.concat(outer));
    targets.forEach((e,i)=>{
      const hits=g.ev.filter(v=>v.k==='dmg'&&v.s===p.id&&v.t===e.id);
      for(const id of ids)ok(hits.some(v=>v.wl===id&&v.v>0),id+' 缺少本人逐跳伤害 '+e.id);
      const total=g.ev.filter(v=>v.k==='dmg'&&v.t===e.id).reduce((sum,v)=>sum+v.v,0);
      eq(hp[i]-e.hp,total,'两位术士的伤害应与实际扣血一致');ok(e.threat[p.id]>0,'缺少施法者仇恨');
    });
    eq(outer.hp,outer.hpMax,'边界外一只不应因身旁副目标中咒而受伤');
  }
  { // 幽都狱标准推进，两队真实驻军，第一队已开，第二队由玩家传染带入战斗。
    const g=G=newDungeon(charStats(CH),'youdu',517,{landPace:'standard'}),p=g.player;
    const packs=g.landForces.post.map(k=>k.team),a=packs[0],t=a[0];
    const b=packs.find(es=>es!==a&&es[0].pk.reg===t.pk.reg&&es[0].pk.forceKind==='elite');
    put(p,t.x+40,t.y+50);p.target=t.id;
    for(const id of ids)cast(g,p,id);
    b.forEach((e,i)=>put(e,t.x+60+i*20,t.y-40));ok(b.every(e=>!e.combat));
    cast(g,p,'wl_plague');
    ok(b.every(e=>e.combat&&ids.every(id=>hasBuff(e,id,p.id))),'幽都狱旁组未全部进战挂满三咒');
  }
  console.log('瘟疫蔓延通过，两组 15 个副目标、210 码边缘、事件名单、伤害归属与幽都狱主动开怪。');
}
vm.runInNewContext(require('./field-fixture.cjs')(raw).replace('/* party05-end */',()=>';('+run.toString()+')();'),{
  assert,console,document:{head:{insertAdjacentHTML(){}},querySelectorAll(){return []},querySelector(){return null}},
  window:{addEventListener(){}},setInterval(){}
},{filename:file,timeout:30000});
