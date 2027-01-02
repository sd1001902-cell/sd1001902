// 量：全身绿字 80 / 90 / 100 的真实木桩差，和面板估算对照
loadGame();SND_ON=false;const RA=JSON.parse(ARG);
function withRoll(ch,r){const d=khGearEnsure(ch);for(const s of SLOTS){const p=d.eq[s];if(p&&khGearCanRoll(ch,p))p.roll=Array.isArray(r)?r.slice():[r,r]}return ch}
function est(s,ch){const v=s.sec,w=KH_STAT_W[s.cls+khSpec(ch)?.ti]||[.5,.5,0,0,.45];const [c,h,m,,p]=w;return s.pow*s.dmgP*(1+v.crit*c)*(1+v.haste*h)*(1+v.mastery*m)*(1+v.pen*p)}
for(const k of RA.specs){const [cls,ti]=pick(k);
 for(const gear of RA.gears){
  const mk=r=>{const ch=makeChar(cls,{tree:ti,gear});delete ch.khGear;or(ch,cls,ti,1,1);CH=ch;return withRoll(ch,r)};
  const res={},e={};
  for(const r of [80,90,100]){const ch=mk(r),st=charStats(ch);e[r]=est(st,ch);if(RA.sim){res[r]=dpsOf(cls,ti,()=>charStats(ch),{seeds:RA.seeds,secs:150})}}
  const o={k,gear,est90:+(100*(e[90]/e[80]-1)).toFixed(2),est100:+(100*(e[100]/e[80]-1)).toFixed(2)};
  if(RA.sim){o.sim90=cmp(res[80],res[90]);o.sim100=cmp(res[80],res[100])}
  out(JSON.stringify(o));
 }}
