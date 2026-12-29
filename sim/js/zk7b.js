// 秘境整趟（第七版）。接在 ks3.js 后面。ARG={big:1,runs:[{dg,lv,gear,cls,ti,wk,pilot,real,mas,roster,ign,n,from}]}
// gear: T0..T3 普通无橙；加 c=一件核心一阶橙；H3c 英雄一橙；H3x 英雄双橙三阶
function kitK(gear,cls,ti){
  const m=/^K(\d+)([cdx]?)$/.exec(gear),il=44+ +m[1],ch=outfit('T1',cls,ti);
  for(const s of SLOTS){let best=null;for(const id in ITEM){const it=ITEM[id];if(!it.ks||it.il!==il||!khCanSlot(ch,it,s))continue;if(s.endsWith('2')&&ch.eq[s.slice(0,-1)]===id)continue;const v=itemScore(it,ch);if(!best||v>best[1])best=[id,v]}if(best)ch.eq[s]=best[0]}
  ch.khOrT={};const o=m[2],or=o==='c'?[1,0]:o==='x'?[3,3]:[0,0];
  if(or[0]){const x=khOrangeId(cls,ti);ch.eq[ITEM[x].slot]=x;ch.khOrT[x]=or[0]}
  if(or[1]){const y=khOrangeComId(cls);ch.eq[ITEM[y].slot]=y;ch.khOrT[y]=or[1]}
  return ch;
}
function kit7(gear,cls,ti){
  if(gear[0]==='K')return kitK(gear,cls,ti);
  const ch=outfit('T'+gear[1],cls,ti);
  if(gear[1]==='3'){const w='set3_'+cls+'_weapon';if(ITEM[w])ch.eq.weapon=w}
  if(gear[0]==='H')for(const s of SLOTS){const id=khHeroItemId(ch.eq[s]);if(id&&ITEM[id])ch.eq[s]=id}
  const o=gear[2],or=o==='c'?[1,0]:o==='x'?[3,3]:o==='d'?[1,1]:[0,0];ch.khOrT={};
  if(or[0]){const x=khOrangeId(cls,ti);ch.eq[ITEM[x].slot]=x;ch.khOrT[x]=or[0]}
  if(or[1]){const y=khOrangeComId(cls);ch.eq[ITEM[y].slot]=y;ch.khOrT[y]=or[1]}
  return ch;
}
const DG5=['ruins','xiong','xuangong','liubo','tiangui'];
function trip7(o,i){
  clean();const cls=o.cls||'mage',ti=o.ti||0,gear=o.gear||'T2',lv=o.lv,dg=o.dg||DG5[i%5],wk=(o.wk??Math.floor(i/5))%8,a=o.a??[5,3,4][(i+wk)%3],b=o.b??((i+(i>>3)+wk)%2?9:10);
  clock.now=WK0+wk*6048e5+2*864e5;
  reseed(2000+i*41+wk*7);
  const ch=kit7(gear,cls,ti);ch.name='检查员';ch.lv=LV_CAP;SAVE.chars.length=0;addChar(ch);CH=ch;try{lvLearn(CH)}catch(e){}khMainBarRefresh(CH);CH.pot=3;socWorld();CH.crewMem={};CH.khCrewGear={};CH.crew=[];CH.meetStone={};
  const role=roleOfChar(CH),S=['tank','heal','dps','dps','dps'],mine=S.indexOf(role);let plan=[];
  if(o.roster){const q={drafts:{},preferred:{},faces:new Map(),heroic:false};MEET.roster(q,'ks_'+dg,0);MEET.fill(q);plan=q.B}
  else{const want=o.team?o.team.map(x=>x.slice()):[role==='tank'?null:['warrior',0],role==='heal'?null:['priest',0],...(role==='dps'?['hunter','rogue']:['mage','hunter','rogue']).map(c=>[c,c==='mage'?0:1])].filter(Boolean),used=new Set([CH.name]);
    S.forEach((r,j)=>{if(j===mine){plan.push(null);return}const [c,sp]=want.shift();let m;for(let k=0;k<40;k++){m=crewPerson(crewName(Math.random,used),c);if(m.x>=.45)break}m.sp=sp;plan.push(m);
      if(o.real)return;const K7=kit7(o.bg||gear,c,sp),k={eq:K7.eq,path:{core:/x$/.test(gear)?3:/[cd]$/.test(gear)?1:0,common:/x$/.test(gear)?3:/d$/.test(gear)?1:0},khOrT:K7.khOrT,lv:LV_CAP,log:[],seen:[]},pr=khBotProfile(CH,m.id,m.n,m.c,m.r,LV_CAP);if(pr.key)CH.khCrewGear[pr.key]=k;else pr.p.kit=k})}
  const seed=51001+i*1777+wk*97,aff=o.aff||ksAffixes(lv,WK0+wk*6048e5),pil=!!o.pilot;
  const g=G=newDungeon(charStats(CH),dg,seed,{auto:!pil,ks:{lv,aff,trail:[a,b]}});g.bar=CH.bar;if(pil)g.khBasic=false;
  if(!meetApply(g,plan))throw Error('没组上');
  if(!o.keep)for(const u of g.party)if(u.kind==='bot'){const m=crewMem(u.name).ksm={};for(const d of KS_DG)for(const x of Object.keys(KS_AFF))m[d+'_'+x]=o.mas??6;u.ksName=null}
  reseed(seed);const lim=ksLimit(dg,lv),W=[],D={},Z={};let still=0,maxStill=0,px=0,py=0,fightT=0,bossT=0,off=0,lag=0,maxLag=0,lagN='',kb=[],noD=0,maxNo=0,ld=0,mobHp=0,seen=new Set(),mis=0;
  const rp={};let P=null;if(pil)P=ksPilot(g,rp);
  for(let k=0;k<30*lim*3&&!g.result&&ksTime(g)<lim*2.2;k++){if(P)P.act();tickG(g);
    const z=g.tw?rooms[g.tw.where].zone:g.stageI;Z[z]=(Z[z]||0)+1/30;
    for(const e of g.ev){if(P)P.event(e);if(e.k==='die'){const u=g.byId[e.u];if(u?.team===0&&u.kind!=='pet'){D[z]=(D[z]||0)+1}}if(e.k==='kill'&&e.boss&&!e.sum)kb.push(e.mob+':'+Math.round(ksTime(g)))}
    g.ev.length=0;
    if(k%30===0)for(const u of g.units)if(u.team===1&&u.kind!=='boss'&&u.ksKey&&!seen.has(u.ksKey)){seen.add(u.ksKey);mobHp+=u.hpMax}
    if(g.state==='wipe'){W.push(z+(g.boss?.mob?':'+g.boss.mob:''));if(W.length>=8)break;retryStage(g);if(!pil){g.auto=true;g.manual=false}}
    const f=g.units.some(e=>e.team===1&&e.alive&&e.combat);if(f){fightT+=1/30;if(g.boss?.alive&&g.boss.combat)bossT+=1/30}
    if(k%30===0){const p=g.party.find(u=>u.alive)||g.player,mv=Math.abs(p.x-px)+Math.abs(p.y-py),dd=g.party.reduce((s,u)=>s+u.dmg,0);if(mv<3&&!f&&g.state==='play'&&!g.cleared)still++;else still=0;if(f&&dd-ld<1)noD++;else noD=0;ld=dd;maxNo=Math.max(maxNo,noD);maxStill=Math.max(maxStill,still);px=p.x;py=p.y;
      if(g.tw)for(const u of g.party)if(u.alive&&twFind(g,...plane(u))<0)off++;
      const al=g.party.filter(u=>u.alive),L=al.length>2&&al.find(u=>al.every(v=>v===u||dist(u,v)>750));if(L){lag++;if(lag>maxLag){maxLag=lag;lagN=(L===g.player?'我':L.cls+roleOf(L))+'@'+z}}else lag=0}
    if(maxStill>60||maxNo>90)break}
  const R=v=>Object.fromEntries(Object.entries(v).map(([k,x])=>[k,Math.round(x)])),dm=g.party.reduce((s,u)=>s+u.dmg,0);
  return {dg,lv,gear,cls,ti,wk,i,p:pil?1:0,a,b,aff:aff.join('+'),done:g.result==='win'?1:0,t:Math.round(ksTime(g)),in:g.ks.res?.inTime?1:0,up:g.ks.res?.up??null,dead:g.ks.deaths,W,D,still:maxStill,noD:maxNo,lag:maxLag,lagN,off,fight:Math.round(fightT),boss:Math.round(bossT),Z:R(Z),sup:g.ks.sup,kb,me:+(g.player.dmg/dm).toFixed(3),il:g.party.map(u=>+(u===g.player?khCharIl?.(CH)??0:u.il||0).toFixed(1)),hp:g.party.map(u=>u.hpMax),mob:Math.round(mobHp/1000),st:g.state,where:g.tw?.where};
}
var khCharIl=typeof khGuildIl==='function'?c=>khGuildIl(c.eq):null;
if(A.k7)for(const o of A.runs)for(let i=o.from||0;i<(o.from||0)+(o.n||1);i++){const t0=realNow();try{out(JSON.stringify({tag:o.tag||'',...trip7(o,i),ms:realNow()-t0}))}catch(e){out(JSON.stringify({tag:o.tag||'',fail:1,...o,i,e:String(e.stack||e).slice(0,500)}))}}
