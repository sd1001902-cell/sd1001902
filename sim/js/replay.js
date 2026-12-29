// 拿“真实家底”反复打：camp.js 留下的快照，换不同数值再打。要和 raid.js、camp.js 的代打一起用（camp.js 不给 worlds 就只借它的代打）。
// ARG={data:快照文件,idx:[第几份…],set:{tianqing:[…],nt_king:[…]…},tag,rep}
const RP=JSON.parse(ARG),SNAP=JSON.parse(fs.readFileSync(RP.data,'utf8')),DSKR=[...disk.entries()];
for(const [k,v] of Object.entries(RP.set||{})){
  const nh=/^([NH])_(.+)$/.exec(k);if(nh){for(const d of ['youdu','tianqing','night'])if(raidBosses(d).includes(nh[2])){const R=KH_RAID_BALANCE[d],i=nh[1]==='H'?1:0;if(Array.isArray(R[i]))R[i]={_:R[i]};R[i][nh[2]]=v}continue}
  if(k==='youdu'||k==='tianqing'||k==='night')KH_RAID_BALANCE[k][0]=v;            // 普通难度整本
  else if(k.endsWith('_h')){const R=KH_RAID_BALANCE[k.slice(0,-2)];if(Array.isArray(R[1]))R[1]=v;else R[1]._=v}      // 英雄难度整本底数
  else for(const d of ['youdu','tianqing','night']){const t=KH_RAID_BALANCE[d]?.[1];if(t&&!Array.isArray(t)&&raidBosses(d).includes(k))t[k]=v}
}
for(const i of RP.idx)for(let r=0;r<(RP.rep||1);r++){try{
  const o=SNAP[i];disk.clear();for(const [k,v] of DSKR)disk.set(k,v);reseed(4111);loadGame();G=null;SAVE.chars.length=0;
  const ch=outfit('T0',o.cls,o.ti);ch.name='检查员';ch.lv=LV_CAP;ch.qd.q11=1;ch.eq={...o.eq};addChar(ch);CH=ch;socWorld();
  CH.khOrT=o.orT||{};CH.khCrewGear={};for(const [k,v] of Object.entries(o.gear))CH.khCrewGear[k]={log:[],seen:[],...v};
  CH.crewMem={};for(const [n,m] of Object.entries(o.mem))crewMem(n).master={...m};CH.meetStone={'10_0':o.team,pick10:0};
  const seed=61001+i*1777+r*977;reseed(seed);const g=startRaid(o.dg,o.b,seed,{heroic:!!o.h}),b=toBoss(g,o.b);pull(g,b);
  for(let k=0;k<60&&!b.combat;k++){tickG(g);crewEvents(g);g.ev.length=0}
  const bots=g.party.filter(u=>u!==g.player),d0=g.party.reduce((s,u)=>s+u.dmg,0),R=battle(g,b,{});
  out(JSON.stringify({v:RP.tag||'',i,r,w:o.w,wk:o.wk,k:o.cls+o.ti,dg:o.dg,h:o.h,b:o.b,win:R.win?1:0,t:R.t,hp:R.hp,dead:R.deaths,why:R.reason,pil:charStats(CH).il,cil:+avg(bots.map(u=>u.il||u.gear?.il||0)).toFixed(1),team:Math.round((g.party.reduce((s,u)=>s+u.dmg,0)-d0)/Math.max(1,R.t)),dps:Math.round(g.player.dmg/Math.max(1,R.pdead||R.t)),err:R.err||undefined}));
}catch(e){out(JSON.stringify({v:RP.tag||'',i,fail:String(e.stack||e).slice(0,300)}))}}
