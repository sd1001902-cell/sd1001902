const LOW={v:1};const minHp=g=>+LOW.v.toFixed(2);
// 新秘境整趟。ARG={runs:[{dg,lv,gear,cls,ti,wk,a,b,n,from}]}，接在 ks3.js 后面（用它的 clean、WK0）
function big(o,i){
  clean();const {dg,lv,gear='T2',cls='mage',ti=0}=o,wk=(o.wk??i)%8,a=o.a??[5,3,4][(i+wk)%3],b=o.b??((i+(i>>3)+wk)%2?9:10);
  reseed(2000+i*41+wk*7);const T0=gear==='T0';
  const ch=makeChar(cls,{tree:ti,gear});SAVE.chars.length=0;addChar(ch);CH=ch;socWorld();CH.crewMem={};CH.khCrewGear={};CH.crew=[];CH.meetStone={};
  if(!T0&&o.or!==0){const x=khOrangeId(cls,ti),y=khOrangeComId(cls);CH.khOrT={};ch.eq[ITEM[x].slot]=x;ch.khOrT[x]=o.or||1;if(gear!=='T1'&&gear!=='T2'){ch.eq[ITEM[y].slot]=y;ch.khOrT[y]=o.or||1}}
  const role=roleOfChar(CH),S=['tank','heal','dps','dps','dps'],mine=S.indexOf(role);
  const want=[role==='tank'?null:['warrior',0],role==='heal'?null:['priest',0],...(role==='dps'?['hunter','rogue']:['mage','hunter','rogue']).map(c=>[c,c==='mage'?0:1])].filter(Boolean),used=new Set([CH.name]),plan=[];
  S.forEach((r,j)=>{if(j===mine){plan.push(null);return}const [c,sp]=want.shift();let m;for(let k=0;k<40;k++){m=crewPerson(crewName(Math.random,used),c);if(m.x>=.45)break}m.sp=sp;plan.push(m);
    if(o.real)return;const k={eq:outfit(gear,c,sp).eq,lv:LV_CAP,log:[],seen:[]},pr=khBotProfile(CH,m.id,m.n,m.c,m.r,LV_CAP);if(pr.key)CH.khCrewGear[pr.key]=k;else pr.p.kit=k});
  const seed=51001+i*1777+wk*97,aff=o.aff||ksAffixes(lv,WK0+wk*6048e5),g=G=newDungeon(charStats(CH),dg,seed,{auto:true,ks:{lv,aff,trail:[a,b]}});
  if(!meetApply(g,plan))throw Error('没组上');
  for(const u of g.party)if(u.kind==='bot'){const m=crewMem(u.name).ksm={};for(const d of KS_DG)for(const x of Object.keys(KS_AFF))m[d+'_'+x]=o.mas??6;u.ksName=null}
  reseed(seed);const lim=ksLimit(dg,lv),W=[],D={},Z={},F={};let kill=0,still=0,maxStill=0,px=0,py=0,idle=0,maxIdle=0,fightT=0,bossT=0,off=0;
  for(let k=0;k<30*lim*3&&!g.result&&ksTime(g)<lim*2.2;k++){tickG(g);
    const z=g.tw?rooms[g.tw.where].zone:g.stageI;Z[z]=(Z[z]||0)+1/30;
    for(const e of g.ev)if(e.k==='die'){const u=g.byId[e.u];if(u?.team===0&&u.kind!=='pet'){D[z]=(D[z]||0)+1}else if(u?.team===1)kill++}
    g.ev.length=0;
    if(g.state==='wipe'){W.push(z);if(W.length>=8)break;retryStage(g);if(!g.auto)setAuto?.(true);g.auto=true;g.manual=false}
    const f=g.units.some(e=>e.team===1&&e.alive&&e.combat);if(f){fightT+=1/30;if(g.boss?.alive&&g.boss.combat){bossT+=1/30;}F[z]=(F[z]||0)+1/30;maxIdle=Math.max(maxIdle,idle);idle=0}else if(g.state==='play')idle+=1/30;
    if(k%30===0){const p=g.party.find(u=>u.alive)||g.player,mv=Math.abs(p.x-px)+Math.abs(p.y-py);if(mv<3&&!f&&g.state==='play'&&!g.cleared)still++;else still=0;maxStill=Math.max(maxStill,still);px=p.x;py=p.y;
      if(g.tw)for(const u of g.party)if(u.alive&&twFind(g,...plane(u))<0)off++}
    if(maxStill>60)break}
  const R=v=>Object.fromEntries(Object.entries(v).map(([k,x])=>[k,Math.round(x)])),dm=g.party.reduce((s,u)=>s+u.dmg,0);
  return {dg,lv,gear,cls,ti,wk,i,a:g.tw?a:0,b:g.tw?b:0,done:g.result==='win'?1:0,t:Math.round(ksTime(g)),lim:g.ks.limit,in:g.ks.res?.inTime?1:0,up:g.ks.res?.up??null,dead:g.ks.deaths,W,D,kill,still:maxStill,idle:Math.round(maxIdle),fight:Math.round(fightT),boss:Math.round(bossT),Z:R(Z),F:R(F),off,sup:g.ks.sup,me:+(g.player.dmg/dm).toFixed(3),tag2:o.mas??6,or:o.or??1,real:o.real||0,cil:+(g.party.filter(u=>u!==g.player).reduce((q,u)=>q+(u.il||0),0)/4).toFixed(1),low:minHp(g),tk:g.party.map(u=>Math.round((u.taken||0)/1000)),aff:aff.join('+'),st:g.state,ab:g.ks.affBy};
}
for(const o of A.runs)for(let i=o.from||0;i<(o.from||0)+(o.n||2);i++){try{out(JSON.stringify({tag:o.tag||'',...big(o,i)}))}catch(e){out(JSON.stringify({tag:o.tag||'',fail:1,...o,i,e:String(e.stack||e).slice(0,400)}))}}
