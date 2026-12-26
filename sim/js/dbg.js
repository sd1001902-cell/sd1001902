const cls='rogue',ti=1,st=charStats(dress(cls,ti));let log=[];
const R=feel({cls},{secs:40,seed:45119,stats:st,drive:'glow',hook:(g,p,b,i)=>{if(i%6===0&&g.t>5&&g.t<14){const m=glowMap(g,p);log.push(g.t.toFixed(1)+' 点'+(p.cp||0)+' 能'+Math.round(p.res)+' 影步冷'+(p.cds.r_step||0).toFixed(1)+' 亮['+[...m].map(([k,v])=>k+':'+v).join(' ')+'] 能按['+[...m.keys()].filter(k=>canPress(g,p,k)).join(' ')+'] 队'+(p.queue?.id||'')+' cd处决'+(p.cds.r_exec||0).toFixed(1))}}});
for(const l of log)out(l);
