// 每个副本从头打到尾，记下配乐选曲（khSceneKey）什么时候换成什么。ARG={kind:'five'|'ks'|'raid',dg}
loadGame();const AK=JSON.parse(ARG);
const nmK=k=>KH_TRACKS[k]?KH_TRACKS[k][0]:'没有这首';
function newHero(){const ch=makeChar('mage',{tree:0,gear:'T3'});SAVE.chars.length=0;addChar(ch);CH=ch;socWorld();CH.crewMem={};CH.khCrewGear={};CH.crew=[];CH.meetStone={};return ch}
function rec(){let last=null;const L=[];return {L,t(g){const k=khSceneKey();const b=g.boss;const s=k+'|'+(b&&b.combat&&b.alive?b.mob:'');if(s!==last){L.push([+g.t.toFixed(1),k,nmK(k),b&&b.combat&&b.alive?b.mob+' '+(MOB[b.mob]?.n||''):'路上']);last=s}}}}
function full(kind,dg){
  newHero();reseed(2041);const lv=8;
  const g=G=kind==='ks'?newDungeon(charStats(CH),dg,4242,{auto:true,ks:{lv,aff:['taotie']}}):newDungeon(charStats(CH),dg,4242,{auto:true});
  const R=rec();let guard=0;
  for(let k=0;k<30*2400&&!g.result&&g.state!=='done';k++){tickG(g);R.t(g);g.ev.length=0;if(g.state==='wipe'){if(++guard>5)break;retryStage(g);g.auto=true}
    for(const u of g.party)if(u.alive&&u.hp<u.hpMax*.6)u.hp=u.hpMax;}
  out(kind,dg,'结果',g.result||g.state,'秒',Math.round(g.t),'灭',guard);for(const l of R.L)out('  ',JSON.stringify(l))
}
if(AK.kind==='raid'){
  for(const boss of raidBosses(AK.dg)){
    try{team(AK.dg,{heroic:true,gear:'T3',crewGear:'T3',cls:'mage'});reseed(77);const g=startRaid(AK.dg,boss,45119,{heroic:!!AK.h,master:12}),b=toBoss(g,boss),R=rec();R.t(g);
      pull(g,b);for(let k=0;k<60&&!b.combat;k++){tickG(g);R.t(g);g.ev.length=0}
      let k=0;for(;k<30*420&&b.alive&&g.state==='play';k++){drivePlayer(g,b,{play:'bot'});tickG(g);R.t(g);g.ev.length=0;for(const u of g.party)if(u.alive&&u.hp<u.hpMax*.7)u.hp=u.hpMax}
      for(let j=0;j<90;j++){tickG(g);R.t(g);g.ev.length=0}
      out(AK.dg,boss,MOB[boss].n,'首领倒了',!b.alive,'秒',Math.round(k/30));for(const l of R.L)out('  ',JSON.stringify(l))
    }catch(e){out(AK.dg,boss,'出错',String(e.stack||e).slice(0,300))}
  }
}else full(AK.kind,AK.dg);
