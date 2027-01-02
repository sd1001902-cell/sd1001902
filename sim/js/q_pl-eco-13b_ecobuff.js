// 放在 raid.js 和 rv.js 之间：按格子里的 eco 给玩家（或全队）上制品
let ECO=null,BASE_NOW=0,ACTLOG={};
function ecoBook(e){
  const t=clock.now,stock={};for(const k of ['heal1','wake2','pot4','dawn4','membrane4','bolt4','guard4','aid4','banquet4','soup4','sashimi2','cold4','roast3'])stock[k]=50;
  const w={xp:{},stock,buffs:{},orders:{},bag:0,seq:0,at:t};
  for(const id of e.buffs||[])w.buffs[khEco.get('craft').recipes[id].slot]={id,start:t};
  const kit={};if(e.case3){kit.case3=1;kit.hp=40;kit.mp=40}if(e.drum){kit.drum4=1;kit.faces=2}
  if(Object.keys(kit).length)w.kit=kit;
  CH.khEco={v:1,mats:{},market:{},gather:{work:w}};
}
function ecoAct(id){const c=khEco.get('craft'),w=CH.khEco.gather.work,q=c.inspect(CH,id),ok=q.canUse&&c.act(CH,{kind:'use',id,seq:w.seq,replace:q.replace});ACTLOG[id]=(ACTLOG[id]||0)+(ok?1:0);if(!ok)ACTLOG[id+'_x']=q.useReason||'act失败'}
function PRE3(A){
  const f=one3;one3=function(o){ECO=o.eco||null;ACTLOG={};const r=f(o);r.eco=o.etag||'none';r.hps=Math.round(G.player.heal/Math.max(1,r.t));r.thps=Math.round(G.party.reduce((s,u)=>s+u.heal,0)/Math.max(1,r.t));if(Object.keys(ACTLOG).length)r.act=ACTLOG;return r};
  const t0=tickG;tickG=function(g){if(ECO){clock.now=BASE_NOW+Math.round(g.t*1000)}return t0(g)};
  const p0=pull;pull=function(g,b){
    if(ECO){BASE_NOW=clock.now-Math.round(g.t*1000);ecoBook(ECO);
      if(ECO.pot)ecoAct('pot4');
      for(const id of ECO.act||[])ecoAct(id);
      if(ECO.drum){const c=khEco.get('craft'),ok=c.configure(CH,CH.khEco.gather.work.seq,'beat');ACTLOG.beat=ok?1:0}
    }
    return p0(g,b)};
  // 假想：队友也吃自己的那份（职业各吃各的），战斗里每 90 秒能喝一次破晓药水
  const k0=khCraftBonus;khCraftBonus=function(g,u,k){
    let v=k0(g,u,k);if(!ECO||g!==G||!u||u.team!==0)return v;
    const me=u===g.player;
    if(ECO.combatDawn&&me&&k==='haste'){const s=g.boss?.combatT??g.bossU?.find(x=>x.combat)?.combatT;if(s!=null&&(g.t-s)%90<15)v=Math.max(v,.10)}
    if(ECO.crew&&!me){
      if(k==='crit')v+=.02;if(k==='execute')v+=.07;if(k==='dot')v+=.08;
      if(k==='haste'&&ECO.crewDawn){const s=g.bossU?.find(x=>x.combat)?.combatT;if(s!=null&&(g.t-s)%90<15)v+=.10}
    }
    return v};
  const b0=battle;battle=function(g,b,o){const r=b0(g,b,o);return r};
}
