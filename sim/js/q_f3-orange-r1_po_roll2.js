// 治疗、坦克：全身绿字 80 / 100 的真实差，和面板估算对照
loadGame();SND_ON=false;const RA=JSON.parse(ARG);
function withRoll(ch,r){const d=khGearEnsure(ch);for(const s of SLOTS){const p=d.eq[s];if(p&&khGearCanRoll(ch,p))p.roll=[r,r]}return ch}
for(const k of RA.specs){const [cls,ti]=pick(k),heal=(TREE[cls][ti].role)==='heal';
 const mk=r=>{const ch=makeChar(cls,{tree:ti,gear:'T3'});delete ch.khGear;or(ch,cls,ti,1,0);CH=ch;return withRoll(ch,r)};
 const S={},V={};
 for(const r of [80,100]){const ch=mk(r);S[r]=charStats(ch)}
 const a=S[80],b=S[100],sec=s=>s.sec;
 if(heal)for(const K of RA.ks){for(const r of [80,100]){const x=dpsOf(cls,ti,()=>charStats(mk(r)),{seeds:RA.seeds,secs:120,drive:'best',extra:{party:K}});V[r]={v:x.v.map((_,i)=>1),h:x.h}}
  const f=s=>s.pow*s.healP*(1+.5*sec(s).crit)*(1+.5*sec(s).haste);
  out(JSON.stringify({k,K,sim:+(100*(V[100].h/V[80].h-1)).toFixed(2),h80:Math.round(V[80].h),est:+(100*(f(b)/f(a)-1)).toFixed(2),crit:[sec(a).crit,sec(b).crit],haste:[sec(a).haste,sec(b).haste],healP:[a.healP,b.healP],mana:[sec(a).mana,sec(b).mana]}))}
 else for(const [hit,iv] of RA.hits){for(const r of [80,100]){const x=dpsOf(cls,ti,()=>charStats(mk(r)),{seeds:RA.seeds,secs:120,drive:'best',extra:{hurt:hit,hurtIv:iv,hook:(g,p)=>{p.hp=p.hpMax}}});V[r]=x.t/S[r].hpMax}
  const f=s=>s.hpMax/(sec(s).taken*sec(s).phys*(1-s.armor)*(1-sec(s).dodge-sec(s).parry-.35*sec(s).block));
  out(JSON.stringify({k,hit,sim:+(100*(V[80]/V[100]-1)).toFixed(2),est:+(100*(f(b)/f(a)-1)).toFixed(2),sec:[a,b].map(s=>['taken','phys','dodge','parry','block'].map(q=>+sec(s)[q].toFixed(4)))}))}
}
