// 每个首领实际放出来的招，和聊天支招里点名的招对一对
loadGame();const A4=JSON.parse(ARG),DISK4=[...disk.entries()];
const SEEN={};let NOW='';const add4=x=>{if(!x||!NOW)return;const o=SEEN[NOW]||(SEEN[NOW]={});o[x]=(o[x]||0)+1};
try{const o=NT_TERROR.launch;NT_TERROR.launch=function(g,b,n,key){const r=o.apply(this,arguments);if(r)add4('压场:'+(NT_TERROR.NAME[key]||key));return r}}catch(e){out('HOOK '+e)}
try{const o=ntNote;ntNote=function(g,w,x){add4('字:'+String(x).replace(/[\d.]+/g,'N').slice(0,30));return o.apply(this,arguments)}}catch(e){}
try{const o=addZone;addZone=function(g,z){const r=o.apply(this,arguments);if(z?.n)add4('圈:'+z.n);return r}}catch(e){out('HOOK2 '+e)}
drivePlayer=function(g,b){const p=g.player;if(!p.alive||!b.combat)return;if(['wolf','stone'].includes(g.night?.cast?.kind))dutyHold(p);botAI(g,p,TICK);if(g.tick%30===0&&g.khDuty)khRaidActive(g);const n=g.night;
 if(g.t-b.combatT>1&&!(p.cds[p.sk[SK_SLOTS]]>0))g.input.press.push(SK_SLOTS);g.input.mx=p.mx;g.input.my=p.my};
for(const [dg,boss] of A4.list)for(const heroic of [false,true])for(let i=0;i<(A4.n||2);i++){
  disk.clear();for(const [k,v] of DISK4)disk.set(k,v);reseed(4111);loadGame();G=null;reseed(1000+i*37);
  team(dg,{heroic,gear:'T3',crewGear:'T3',cls:'mage',ti:0});CH.crewMem={};const g=startRaid(dg,boss,45119+i*1911,{heroic,master:12}),b=toBoss(g,boss);pull(g,b);NOW=boss+(heroic?' 英雄':' 普通');
  for(let k=0;k<60&&!b.combat;k++){tickG(g);crewEvents(g);g.ev.length=0}
  let last='';const r=battle(g,b,{onTick:(g,b)=>{const c=b.bc||b.cast,n=(c&&(c.n||c.name))||'';if(n&&n!==last)add4('读条:'+n);last=n;const k=g.night?.cast?.kind;if(k&&k!==g._k4){add4('机制:'+k);g._k4=k}else if(!k)g._k4='';}});
  add4('场次'+(r.win?'赢':'输'));NOW=''}
for(const k in SEEN)out('## '+k+' | '+Object.entries(SEEN[k]).sort((a,b)=>b[1]-a[1]).map(([x,n])=>x+'×'+n).join(' '));
