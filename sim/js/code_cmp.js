// 同一种子新旧两版逐项比较。ARG={cells:[{m:'raid'|'arena'|'bg'|'field',...}]}，每格输出一行，带每秒一个校验值
const LST=ARGS.cells||[],DSKX=[...disk.entries()];
const cleanX=()=>{disk.clear();for(const [k,v] of DSKX)disk.set(k,v);reseed(4111);loadGame();G=null};
const FH=new Float64Array(1),UH=new Uint32Array(FH.buffer);
function mixer(){let h=2166136261>>>0;return {n(v){FH[0]=+v||0;h=Math.imul(h^UH[0],16777619)>>>0;h=Math.imul(h^UH[1],16777619)>>>0},s(t){for(let i=0;i<t.length;i++)h=Math.imul(h^t.charCodeAt(i),16777619)>>>0},get:()=>h}}
function runX(g,sec,drive,stop){
  const M=mixer(),rows=[];let err='',nev=0;const kinds={};
  for(let k=0;k<30*sec;k++){
    try{if(drive)drive(g,k);tickG(g)}catch(e){err=String(e.stack||e).split('\n').slice(0,5).join(' | ');break}
    for(const e of g.ev){nev++;kinds[e.k]=(kinds[e.k]||0)+1;M.s(String(e.k)+(e.id??'')+(e.n??''));M.n(e.v);M.n(e.s??e.u);M.n(e.t)}
    g.ev.length=0;
    if(k%30===29){for(const u of g.units){M.n(u.hp);M.n(u.x);M.n(u.y);M.n(u.res);M.n(u.shield)}rows.push(M.get().toString(36))}
    if(stop&&stop(g))break;
  }
  for(const u of g.units){M.n(u.hp);M.n(u.dmg);M.n(u.heal)}
  return {h:M.get().toString(36),rows,err,nev,t:+g.t.toFixed(2),st:g.state,res:g.result||'',kinds};
}
// 手动按键：把会的技能挨个按，模拟玩家自己打
const press=(g,k)=>{const p=g.player;if(!p?.alive)return;if(k%8===0){const n=p.sk.length;const i=(k/8|0)%n;if(p.sk[i])g.input.press.push(i)}};
const pick=u=>({n:u.name,c:u.cls+(u.flags.khBranch||0),d:Math.round(u.dmg),h:Math.round(u.heal),tk:Math.round(u.taken||0),hp:Math.round(u.hpMax),pow:+u.pow.toFixed(2)});
function cellX(o){
  cleanX();const s=o.s||0;
  if(o.m==='raid'){
    reseed(1000+s*37);team(o.dg,{heroic:!!o.h,gear:o.gear,crewGear:o.gear,cls:o.cls,ti:o.ti});CH.crewMem={};delete CH.khReview;
    const a=khOrangeId(o.cls,o.ti);CH.khOrT={};if(o.gear!=='T1'){CH.eq[ITEM[a].slot]=a;CH.khOrT[a]=1}
    const seed=45119+s*1911;reseed(seed);const g=startRaid(o.dg,o.boss,seed,{heroic:!!o.h,master:6}),b=toBoss(g,o.boss);pull(g,b);
    for(let k=0;k<60&&!b.combat;k++){tickG(g);crewEvents(g);g.ev.length=0}
    const r=runX(g,300,o.drive==='press'?press:(g,k)=>{drivePlayer(g,b,{play:'bot'})},g=>g.state!=='play'||!b.alive);
    return {...r,win:!b.alive,bhp:+(b.hp/b.hpMax).toFixed(3),party:g.party.map(pick)};
  }
  const ch=makeChar(o.cls,{tree:o.ti,gear:o.gear||'T2',lv:o.lv||LV_CAP});SAVE.chars.length=0;addChar(ch);CH=ch;
  if(o.or){const a=khOrangeId(o.cls,o.ti),b=khOrangeComId(o.cls);ch.khOrT={[a]:1,[b]:1};ch.eq[ITEM[a].slot]=a;ch.eq[ITEM[b].slot]=b}
  if(o.m==='arena'){
    const g=G=newArena(arenaStats(ch),arenaFoe(ch,mkRng(9+s),{cls:o.fc,tree:o.ft,tier:3}).ps,33+s,{lvl:3,lvlP:1});if(o.drive!=='press')g.auto=true;
    const r=runX(g,120,o.drive==='press'?press:null,g=>g.state==='done'||!!g.result);return {...r,party:[g.arena.a,g.arena.b].map(pick)};
  }
  if(o.m==='bg'){
    const T=bgTeams(ch,mkRng(8+s)),g=G=newBg(T.a,T.b,71+s,{});if(o.drive!=='press')g.auto=true;
    const r=runX(g,150,o.drive==='press'?press:null,g=>g.state==='done');return {...r,party:g.bg.sides.flat().map(pick)};
  }
  if(o.m==='field'){
    const z=o.zone,g=G=newField(charStats(ch),ch.fac,345+s,{auto:o.drive!=='press',zone:z});
    // 挪到第一群怪旁边
    const sp=g.spawns[(s*7+3)%g.spawns.length];g.player.x=g.player.px=sp.x+90;g.player.y=g.player.py=sp.y+60;
    if(o.drive==='press')g.player.target=g.units.find(e=>e.team===1)?.id||0;
    const r=runX(g,120,o.drive==='press'?press:null,null);return {...r,party:g.party.map(pick)};
  }
}
for(const c of LST){let r;try{r=cellX(c)}catch(e){r={err:'外层 '+String(e.stack||e).split('\n').slice(0,4).join(' | ')}}out(JSON.stringify({c,...r}))}
