// 五人本。ARG={runs:[{k:'f5',dg,cls,ti,lv,gear?,n,from}]}，自带底座
loadGame();const A=JSON.parse(ARG),DSK=[...disk.entries()];
const clean=()=>{disk.clear();for(const [k,v] of DSK)disk.set(k,v);reseed(4111);loadGame();G=null};
function hero(cls,ti,lv,name){
  const ch=newChar('seal','human',cls,name);ch.lv=lv;
  for(const j of botTrees(cls,ti))for(const t of TREE[cls][j].t)for(let n=0;n<t.max;n++)if(!talAdd(ch,t.id))break;
  khMainSet(ch,ti);lvLearn(ch);while(ch.bar.length<SK_SLOTS)ch.bar.push('');khMainBarRefresh(ch);
  ch.eq={...khBotStarter({c:cls,n:name,r:'human'},lv).eq};return ch;
}
function f5(o,i){
  clean();const {dg,cls,ti,lv}=o;reseed(2000+i*41);clock.now=new Date('2026-12-22T20:30').getTime();
  let ch=o.gear?outfit(o.gear,cls,ti):hero(cls,ti,lv,'检查员'+i);
  // 装备比平时差一档：每个部位换成低一档的绿装
  if(o.low){ch.lv=lv;for(const s of SLOTS){const id=greenFor(cls,s,Math.max(0,tierOf(lv)-1));if(ITEM[id]&&mayEquip(ch,ITEM[id]))ch.eq[s]=id;else if(o.low>1)ch.eq[s]=''}}
  SAVE.chars.length=0;addChar(ch);CH=ch;socWorld();CH.crewMem={};CH.khCrewGear={};CH.crew=[];CH.meetStone={};
  const q={drafts:{},preferred:{},faces:new Map(),heroic:false};MEET.roster(q,dg,0);if(o.plain)q.pool=q.pool.filter(m=>m.id===undefined);MEET.fill(q);
  if(q.B.some(m=>!m))throw Error('没组满');
  const seed=51001+i*1777,g=G=newDungeon(charStats(CH),dg,seed,{auto:true});g.bar=CH.bar;
  if(!meetApply(g,q.B))throw Error('没组上');reseed(seed);
  let still=0,mx=0,px=0,py=0,noD=0,mxNo=0,ld=0,fight=0,lag=0,mxLag=0,lagN='',off=0;const D={},DU={},W=[],T={},ST=[];let last=-1;
  for(let k=0;k<30*3000&&!g.result;k++){tickG(g);
    if(g.stageI!==last){last=g.stageI;ST.push([last,Math.round(g.t)])}
    for(const e of g.ev){if(e.k==='die'){const u=g.byId[e.u];if(u?.team===0&&u.kind!=='pet'&&g.party.includes(u)){D[g.stageI]=(D[g.stageI]||0)+1;const r=u===g.player?'me':roleOf(u);DU[r]=(DU[r]||0)+1}}}
    g.ev.length=0;
    if(g.state==='wipe'){W.push(g.stageI);if(W.length>=8)break;retryStage(g);g.auto=true;g.manual=false}
    const f=g.units.some(e=>e.team===1&&e.alive&&e.combat);if(f){fight+=1/30;T[g.stageI]=(T[g.stageI]||0)+1/30}
    if(k%30===0){const p=g.party.find(u=>u.alive)||g.player,mv=Math.abs(p.x-px)+Math.abs(p.y-py),d=g.party.reduce((s,u)=>s+u.dmg,0);
      if(mv<3&&!f&&g.state==='play')still++;else still=0;if(f&&d-ld<1)noD++;else noD=0;ld=d;px=p.x;py=p.y;mx=Math.max(mx,still);mxNo=Math.max(mxNo,noD);
      if(g.tw)for(const u of g.party)if(u.alive&&twFind(g,...plane(u))<0)off++;
      const al=g.party.filter(u=>u.alive),L=al.length>2&&al.find(u=>al.every(v=>v===u||dist(u,v)>750));if(L){lag++;if(lag>mxLag){mxLag=lag;lagN=L.cls+'@'+g.stageI}}else lag=0}
    if(mx>60||mxNo>90)break}
  const dm=g.party.reduce((s,u)=>s+u.dmg,0);
  return {dg,cls,ti,lv,i,win:g.result==='win'?1:0,t:Math.round(g.t),fight:Math.round(fight),W,D,DU,T:Object.fromEntries(Object.entries(T).map(([k,v])=>[k,Math.round(v)])),still:mx,noD:mxNo,lag:mxLag,lagN,off,me:+(g.player.dmg/dm).toFixed(3),hp:g.party.map(u=>u.hpMax),il:g.party.map(u=>+(u===g.player?khGuildIl(CH.eq):u.il||0).toFixed(1)),st:g.state,stage:g.stageI,bots:g.party.filter(u=>u!==g.player).map(u=>u.cls+(u.tree??''))};
}
for(const o of A.runs)for(let i=o.from||0;i<(o.from||0)+(o.n||1);i++){const t0=realNow();try{out(JSON.stringify({tag:o.tag||'',low:o.low||0,...f5(o,i),ms:realNow()-t0}))}catch(e){out(JSON.stringify({tag:o.tag||'',fail:1,...o,i,e:String(e.stack||e).slice(0,500)}))}}
