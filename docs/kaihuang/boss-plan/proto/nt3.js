// 女妖「安魂 · 每人三声」最小原型：每 30 秒一次，6 秒内每人只许出 Q 声；量各主修这 6 秒的伤害和平时比
const CF=JSON.parse(ARG);const Q=CF.q||3,LEN=6,EV=30,F0=16;
let S=null;const per={};
const c0=castSk;
castSk=(g,u,id,loud,basic)=>{
  if(!S||u.team!==0)return c0(g,u,id,loud,basic);
  const sk=SK[id];const snd=sk&&(sk.gcd||sk.cast>0);
  if(S.on&&CF.on&&snd&&(basic||(S.n[u.id]||0)>=Q))return 'mute';
  const r=c0(g,u,id,loud,basic);
  if(r==='ok'&&snd)S.n[u.id]=(S.n[u.id]||0)+1;
  return r;
};
const t0=NT_CHAPEL.tick;
NT_CHAPEL.tick=(g,b,n,dt)=>{
  t0(g,b,n,dt);if(n.horse)return;
  const el=g.t-n.t0,k=Math.floor((el-F0)/EV),ph=el-F0-k*EV,on=k>=0&&ph<LEN;
  if(!S||S.on!==on){if(S)flush(g);S={on,t:g.t,n:{},d:Object.fromEntries(g.party.map(u=>[u.id,[u.dmg,u.heal]]))}}
};
function flush(g){const t=g.t-S.t;for(const u of g.party){if(!u.alive)continue;const k=roleOf(u)+' '+u.cls+(u.flags.khBranch?u.flags.khBranch-1:u.tree),o=per[k]||={on:[0,0,0,0],off:[0,0,0,0]};const a=S.on?o.on:o.off;a[0]+=t;a[1]+=u.dmg-S.d[u.id][0];a[2]+=u.heal-S.d[u.id][1];a[3]+=S.n[u.id]||0}}
let win=0,N=0,T=0,D=0;
for(const [cls,ti] of CF.cls)for(let i=0;i<CF.n;i++){S=null;const r=raidRun({dg:'night',boss:'nt_siren',gear:'T3',heroic:true,cls,ti,i,master:6});S=null;N++;win+=r.win;T+=r.t;D+=r.deaths;if(r.err)out('报错',r.err)}
out('胜'+win+'/'+N+' '+Math.round(T/N)+'秒 死'+(D/N).toFixed(1));
for(const [k,o] of Object.entries(per).sort()){const r=(a,i)=>a[i]/a[0];out(k.padEnd(15)+' 平时每6秒出'+(r(o.off,3)*6).toFixed(1)+'声 安魂时'+(r(o.on,3)*6).toFixed(1)+'声｜伤害比'+(r(o.on,1)/r(o.off,1)).toFixed(2)+' 治疗比'+(o.off[2]?(r(o.on,2)/r(o.off,2)).toFixed(2):'-'))}
