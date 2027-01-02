// 坦克护甲超出六成的部分按一半折成最大生命：各阶多几成血、多撑几秒
const ON=A.on,f0=khApplyStats;khApplyStats=function(ch,o,base,rating,armor){const r=f0(ch,o,base,rating,armor);const raw=base+armor/(armor+1200+20*ch.lv),ex=Math.max(0,raw-.6);o.capRaw=raw;if(globalThis.__cap&&ex>0&&o.role==='tank')o.hpMax=Math.round(o.hpMax*(1+ex*.5));return r};
for(const k of A.specs){const [c,t]=pick(k);const row=[];
 for(const tier of ['G','T0','T1','T2','T3','H3']){const ch=gearUp(c,t,tier,1,1);globalThis.__cap=0;const s0=charStats(ch);globalThis.__cap=1;const s1=charStats(ch);globalThis.__cap=0;
  const live=s=>[[6000,1.5],[9000,1.5],[16000,2.5]].map(([hit,iv])=>{const x=dpsOf(c,t,s,{seeds:4,secs:100,extra:{hurt:hit,hurtIv:iv,hook:(g,p)=>{p.hp=p.hpMax}}});return +(s.hpMax/x.t).toFixed(1)});
  row.push({tier,raw:+(s0.capRaw*100).toFixed(1),hp0:s0.hpMax,hp1:s1.hpMax,up:+((s1.hpMax/s0.hpMax-1)*100).toFixed(1),l0:live(s0),l1:live(s1)})}
 out(JSON.stringify({k,row}))}
