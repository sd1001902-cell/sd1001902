// 接在 kx.js 后面：记录坦克带头的行为。o.haul 拉几组；o.off 关掉某个新功能做对照
const LD={};
const ldReset=()=>{for(const k in LD)delete LD[k];Object.assign(LD,{start:0,want:{},got:{},stop:0,stopWhy:{},avoid:0,rushT:0,rushAt:null,ahead0:0,after:0,hw:{},bind:0,first:{t:0,o:0,p:0},cap:0})};
ldReset();
{const f=khLeadStart;khLeadStart=function(g,e,n,fo){const r=f(g,e,n,fo);if(r){const c=g.tw.chain;LD.start++;LD.want[n]=(LD.want[n]||0)+1;if(!c.rush)LD.got[c.ids.length]=(LD.got[c.ids.length]||0)+1;else LD.boss=(LD.boss||0)+1}return r}}
{const f=twPullStop;twPullStop=function(g,c){if(c?.wild&&c.phase==='gather'&&c.count<c.ids.length){LD.stop++;const t=g.tank,w=!t.alive?'坦克倒':t.hp<t.hpMax*.5?'坦克半血':g.t-c.at>c.eta+5?'太久没接上':g.party.some(u=>!u.alive)?'有人倒':g.party.some(u=>u.hp<u.hpMax*.35)?'有人残血':'治疗没蓝或太远';LD.stopWhy[w]=(LD.stopWhy[w]||0)+1}return f(g,c)}}
{const f=khLeadWipe;khLeadWipe=function(g){const n=g.tw?.haul||0;if(g.state==='wipe')LD.hw[n]=(LD.hw[n]||0)+1;const c0=g.tw?.haulCap;f(g);if(g.tw?.haulCap&&g.tw.haulCap!==c0)LD.cap++}}
{const f=khBindCast;khBindCast=function(g,u){const r=f(g,u);if(r)LD.bind++;return r}}
{const f=engage;engage=function(g,e,u,...a){const was=e?.combat;const r=f(g,e,u,...a);if(!was&&e?.combat&&e.twIdx!=null&&g.ks){const k=u===g.tank?'t':u===g.player?'p':'o';LD.first[k]++;if(khLeadAhead(g)&&e.kind!=='boss')LD.after++}return r}}
{const f=twTick;const g0=f;}
const OFF={lead:()=>{khLeadOn=()=>false},rush:()=>{khLeadAhead=()=>false},bind:()=>{khBindReady=()=>false},catch:()=>{khCatchOn=()=>false}};
const trip0=trip;
trip=function(o,i){ldReset();const sv=[khLeadOn,khLeadAhead,khBindReady,khCatchOn];
  const b0=build;build=(a,b)=>{const r=b0(a,b);khLeadSet(o.haul||2);return r};
  if(o.off)OFF[o.off]();
  try{const r=trip0(o,i);r.haul=o.haul||2;r.off=o.off||'';r.ign=o.ign?o.ign.join(':'):'';r.ld=JSON.parse(JSON.stringify(LD));r.cil=+(G.party.filter(u=>u!==G.player).reduce((q,u)=>q+(u.il||u.gear?.il||0),0)/4).toFixed(1);delete r.route;delete r.Z;delete r.area;delete r.leaks;delete r.ride;return r}
  finally{[khLeadOn,khLeadAhead,khBindReady,khCatchOn]=sv;build=b0}};
