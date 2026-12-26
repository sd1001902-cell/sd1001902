'use strict';
// 用法 node tests/boss-isolation.cjs 旧版网页 [新版网页]。两个进程以同一份临时角色、相同输入逐拍对照。
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const {spawnSync}=require('node:child_process');
function audit(){
 loadGame();SND_ON=false;
 const ch=makeChar('mage',{tree:1,gear:'T2'});
 const build={
  five:()=>newDungeon(charStats(ch),'ruins',991,{auto:true}),
  key:()=>newDungeon(charStats(ch),'xuangong',17,{auto:true,ks:{lv:8,aff:['xiangliu','jiuying']}}),
  field:()=>newField(charStats(ch),ch.fac,345,{zone:'wastes'}),
  arena:()=>newArena(arenaStats(ch),arenaFoe(ch,mkRng(9),{cls:'hunter',tree:1,tier:3}).ps,33,{lvl:3,lvlP:1}),
  bg:()=>{const T=bgTeams(ch,mkRng(8));return newBg(T.a,T.b,71,{})}
 };
 for(const [kind,fn] of Object.entries(build)){
  reseed(511);G=fn();G.auto=true;G.bar=ch.bar;
  const hash=digest();
  for(let i=0;i<1200&&G.state==='play';i++){
   tickG(G);
   assert(!G.bp);
   hash.update(JSON.stringify([G.tick,G.t,G.state,G.units.map(u=>[u.id,u.alive,u.x,u.y,u.hp,u.hpMax,u.res,u.shield,u.target,u.dmg,u.heal,u.cast?.id,u.stun,u.cds]),G.ev.map(e=>[e.k,e.u,e.s,e.t,e.d,e.id])]));
   G.ev.length=0;
  }
  assert(G.tick>0,kind);out(kind,G.tick,hash.digest('hex'));
 }
}
if(process.argv[2]==='--run'){
 const source=fs.readFileSync(path.join(__dirname,'boss-run.cjs'),'utf8')
  .replace("const runner=fs.readFileSync(path.join(__dirname,'boss-sim.js'),'utf8');","const runner='('+audit.toString()+')();';env.digest=digest;");
 const digest=()=>require('node:crypto').createHash('sha256');
 vm.compileFunction(source,['__dirname','require','audit','digest'])(__dirname,require,audit,digest);
}else{
 function check(file){
  const r=spawnSync(process.execPath,[__filename,'--run','--html='+file],{encoding:'utf8'});
  assert.equal(r.status,0,r.stderr);return r.stdout;
 }
 const base=check(process.argv[2]),now=check(process.argv[3]||'index.html');
 assert.equal(now,base);console.log(now);
}
