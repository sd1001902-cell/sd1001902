  // 只在玩家主动补位时查一次世界。先按本职匹配，允许双修队友调剂，不抢已成队的居民。
  const visitorRanges={3:[50,54],4:[54,58],5:[57,59],6:[46,49]};
  const visitorPool=new Map();
  function travelerKit(m){
    const range=visitorRanges[m.raidTier];
    if(!range||m.id!==undefined||m.src!=='gen'||!CLS[m.c])return null;
    const R=mkRng(skHash('visitor|'+khCrewKey(m.n,m.c,m.r)+'|'+m.raidTier));
    const [low,high]=range,center=low+Math.floor((high-low+1)*R()),eq={},who={cls:m.c,lv:LV_CAP,eq};
    for(const slot of kitSlots){
      const s=khSlotBase(slot),key=m.c+'-'+s;
      if(!visitorPool.has(key))visitorPool.set(key,KS_DG.flatMap(d=>KS_BASE[d]).filter(id=>canUse(m.c,ITEM[id])&&khSlotBase(ITEM[id].slot)===s));
      const layer=bounded(center+Math.floor(R()*5)-2,low,high)-44;
      const valid=visitorPool.get(key).filter(id=>khCanSlot(who,ITEM[ksItemId(id,layer)],slot));
      if(!valid.length)return null;
      eq[slot]=ksItemId(socPick(valid,R),layer)
    }
    return eq
  }
 function fillSeats(need,people){
  const match=Array(need.length).fill(null)
  function add(p,seen){
   for(let j=0;j<4;j++)for(let i=0;i<need.length;i++){
    const job=need[i]
    if(((job===p.job?0:1)+(match[i]?2:0))!==j||seen.has(i)||!TREE[p.c].some(v=>(v.role||'dps')===job))continue
    seen.add(i)
    if(!match[i]||add(match[i],seen)){match[i]=p;return true}
   }
   return false
  }
  for(const p of people){add(p,new Set());if(match.every(Boolean))break}
  return match
 }

  // 名单只存预约。真进本时才把原班次整体前移，过时或已兑现的邀约不重复改作息。
  function arrive(team,raid){
    const w=SAVE.soc,t=socNow(),today=socDayN(t),hour=socHour(t);
    if(!w||!Array.isArray(team))return;
    for(const m of team){
      if(m?.src!=='world'||m.early?.[0]!==today)continue;
      const z=w.P[m.id],index=m.early[1];
      if(!z?.a||z.n!==m.n||z.c!==m.c||z.f!==CH.fac||z.khEarly?.[0]===today||socOnline(w,z,t))continue;
      const win=socWin(w,z,today)[index];
      if(!win)continue;
      const [s,e]=win,ms=Math.ceil((s-hour)*3600000);
      if(ms>0&&ms<=5400000&&(e-s)*60>=(raid?40:30)&&socR(w.seed,today,z.i,Math.round(s*60),82013)()<.75)
        z.khEarly=[today,index,ms]
    }
  }
  function instantParty(S,B,{raid='',heroic=false,layer=0}={}){
    const w=SAVE?.soc,t=socNow(),size=raid?10:5;
    if(!CH||CH.lv<LV_CAP||!Array.isArray(S)||S.length!==size||!Array.isArray(B)||B.length!==size||
       (raid?!DUNGEON[raid]?.raid:!int(layer,2,20)))return null;
    const tier=raid?(heroic?5:6):layer>=20?5:layer>=15?4:layer>=10?3:6;
    const limit=raid?(heroic?54:45):visitorRanges[tier][0],minutes=raid?40:30;
    const today=socDayN(t),wk=ksWeekN(t),need=[],seats=[];
    const names=new Set([CH.name]),busy=new Set(),live=[],later=[];
    for(let i=0;i<size;i++){
      if(B[i]){names.add(B[i].n);busy.add(B[i].id);continue}
      if(S[i].self||!['tank','heal','dps'].includes(S[i].r))return null;
      need.push(S[i].r);seats.push(i)
    }
    if(!need.length)return null;
    if(w?.P?.length){
      for(const g of ksGroups(t))for(const m of g.mem)busy.add(m.i);
      for(const z of w.P){
        if(z.khHost||z.f!==CH.fac||names.has(z.n)||busy.has(z.i)||CH.ksSoc?.kick?.[z.i]===wk||socLv(w,z,t)<LV_CAP)continue;
        const il=khGuildIl(socEq(z,LV_CAP));
        if(il<limit)continue;
        const p={id:z.i,c:z.c,r:z.r,n:z.n,x:socSkill(z),o:0,src:'world',job:ksRoleP(z),il};
        if(socOnline(w,z,t)){
          let free=true;
          for(let j=5;j<=minutes;j+=5)if(!socOnline(w,z,t+60000*j)){free=false;break}
          if(free)live.push(p);
          continue
        }
        if(!z.a||z.khEarly?.[0]===today)continue;
        // 只接受本来就排了班、能打完这一趟的提前邀请。战斗按原有 markCombat 去重。
        for(const [index,[s,e]] of socWin(w,z,today).entries()){
          const shift=Math.ceil((s-socHour(t))*60);
          if(shift<=0||shift>90||(e-s)*60<minutes)continue;
          if(socR(w.seed,today,z.i,Math.round(s*60),82013)()<.75)later.push({...p,shift,early:[today,index]});
          break
        }
      }
    }
    live.sort((a,b)=>b.il-a.il||a.id-b.id);
    later.sort((a,b)=>a.shift-b.shift||b.il-a.il||a.id-b.id);
    const matched=fillSeats(need,live.concat(later)),team=B.slice();
    for(const z of w?.P||[])names.add(z.n);
    let early=0,travel=0;
    for(let j=0;j<need.length;j++){
      const job=need[j],i=seats[j];
      let m=matched[j];
      if(!m){
        // 周内同一活动、职责和席位只生成同一身份，不能刷新重抽初装。
        const R=socR(w?.seed||0,wk,skHash([CH.fac,raid||'ks',tier,job,i].join('|')),22180);
        const c=socPick({tank:['warrior','paladin'],heal:['priest','paladin'],dps:['mage','rogue','hunter','warrior','priest','paladin']}[job],R);
        m={...crewPerson(crewName(R,names),c),raidTier:tier};
        travel++
      }else if(m.shift)early++;
      const sp=TREE[m.c].findIndex(x=>(x.role||'dps')===job);
      if(sp<0)return null;
      team[i]={...m,sp}
    }
    return {team,live:need.length-early-travel,early,travel}
  }
