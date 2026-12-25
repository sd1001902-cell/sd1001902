// 翻滚之后 2.5 秒里吃到的大伤害。shadow=1 时只记“本来会滚”的时刻，不真滚
const SH=JSON.parse(ARG).shadow;let RL=null,NX=0,BH=[],DT=null,GG=null;
{const c=castSk;castSk=function(g,u,id){if(g!==GG){GG=g;RL=null;NX=0;}
 if(u!==g.player||id!=='h_roll')return c.apply(this,arguments);
 const b=g.boss,x=u.x,y=u.y,o={t:+g.t.toFixed(1),togo:Math.round(u.togo||0),dz:u.ai.dz,db0:Math.round(dist(u,b)),wv:(g.night?.tr?.list||[]).map(w=>w.key+':'+w.waves.map(v=>v.done?'x':(v.at-g.t).toFixed(1)).join('/')).join('+'),cast:g.night?.cast?.kind||'',hits:[],hit:0,dead:0};
 if(SH){if(g.t<NX)return 'cd';NX=g.t+7;o.db1=Math.round(Math.hypot(x+u.mx*150-b.x,y+u.my*150-b.y));RL=o;out('R '+JSON.stringify(o));return 'cd'}
 const r=c.apply(this,arguments);if(r==='ok'){o.db1=Math.round(dist(u,b));RL=o;out('R '+JSON.stringify(o))}return r}}
{const d=dealDmg;dealDmg=function(g,s,t,v,o){const p=g.player;if(t!==p||!p.alive)return d.apply(this,arguments);const h=p.hp+Math.max(0,p.shield||0),r=d.apply(this,arguments),l=(h-p.hp-Math.max(0,p.shield||0))/p.hpMax;
 if(l>=.3||!p.alive){const n=RL&&g===GG&&g.t-RL.t<=2.5;out('H '+JSON.stringify({b:g.night?.type,t:+g.t.toFixed(1),l:+l.toFixed(2),n:(o&&(o.khN||o.n))||s?.name||'?',since:RL&&g===GG?+(g.t-RL.t).toFixed(1):null,dead:p.alive?0:1,roll:n?RL:null}))}return r}}
