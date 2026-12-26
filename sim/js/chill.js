/* 炎、雷补不补冰刺：代打照常，另加「寒气快没了就补一发」。看补了是赚是亏 */
const SA8=soloAI;let HK=null;soloAI=function(G,u,dt){if(HK&&HK(G,u))return;return SA8(G,u,dt)};
const chillUp=w=>(G,u)=>{if(u.cast||u.gcd>0||!(G.t>.5)||khReady(G,'m_pyro'))return false;const t=G.byId[u.target],b=hasBuff(t,'chill');return (!b||b.t<w)&&!(u.cds.m_ice>0)&&castSk(G,u,'m_ice')==='ok'};
for(const ti of [0,2])for(const gear of ['T1','T3'])for(const n of [1,3]){const st=charStats(dress('mage',ti,{gear,core:gear==='T3'?1:0,com:gear==='T3'?1:0})),r=[];
  for(const h of [null,chillUp(.2),chillUp(1.2)]){HK=h;let d=0;for(let s=0;s<6;s++)d+=feel({cls:'mage'},{secs:150,seed:45119+1911*s,stats:st,drive:'best',n}).dps/6;r.push(d)}
  HK=null;out(['炎','','雷'][ti],gear,n+'目标','照常',Math.round(r[0]),'寒气断了才补',(100*(r[1]/r[0]-1)).toFixed(1)+'%','提前 1.2 秒补',(100*(r[2]/r[0]-1)).toFixed(1)+'%','｜寒气在不在',st.sk.includes('m_ice'),'碎冰',!!st.flags.shatter)}
