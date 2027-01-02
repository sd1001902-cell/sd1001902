/* 配装。「换上更好的」、绿箭头、试穿估值、队友换装都走这一份，玩家和队友同一套算法。
   套装的六个部位放在一起算：单件分加套装效果，哪种搭配总分高就穿哪种。其余部位逐件比，见 khSingleUp。 */
const KH_CREW_PIECES=['hands','feet','shoulder','legs','head','chest'];
/* 每个主修穿满 2、4、6 件各自多打百分之几，三行是 T1、T2、T3。
   输出主修是木桩实测：同一身装备，套装效果逐档开关，180 秒单体。没单独写的取 _，坦克和治疗都取 _。
   改了 KH_SUIT_K 或套装效果，这张表要跟着重测。 */
const KH_SUIT_WORTH={
  _:[[2.5,3.6,4.1],[4.1,5.9,5.7],[5.9,8.6,8.7]],
  warrior1:[[0,6.1,6.1],[1.6,3.9,4.3],[6.7,4.6,7.3]], warrior2:[[4.4,1.8,4.4],[.2,3.7,8.6],[4,9.6,9]],
  paladin2:[[.3,1.6,12],[4.8,3.2,4.3],[4.8,10,11]],
  hunter0:[[3.7,4.3,4.2],[2.3,7.5,7.4],[8.8,9.1,10.2]], hunter1:[[3.2,5,7],[4.7,1.6,9.2],[7,5.5,10.4]], hunter2:[[4.6,3.6,3.1],[2.3,4.7,7.4],[3.1,12.2,9.6]],
  rogue0:[[2,3.4,5.1],[10.8,2.2,6.2],[18,1.5,10.8]], rogue1:[[4,.8,6.6],[7.6,3.2,3],[7.5,8.2,6.9]], rogue2:[[3.2,3.7,2.6],[5.9,4.1,5.2],[6.7,10.9,8.3]],
  priest2:[[.4,2.1,2.8],[5,1.2,4],[5.9,14,10.1]],
  mage0:[[2.8,2.7,5.6],[7.9,2.6,7.3],[7.6,10.4,6.9]], mage1:[[3.4,5.2,1.2],[6,3.4,5],[7.6,6.7,8.9]], mage2:[[1.4,7.9,6.1],[3.7,3.6,25],[5.1,32.1,6.2]],
  warlock0:[[.3,2.9,3.1],[7,1.6,3.9],[9.6,6.2,5.4]], warlock1:[[2.9,6.8,.9],[2.9,4.9,6],[8,7.2,6.8]]
};
const KH_SUIT_PT=7;      // 总伤害 1% 顶几分单件分。510 件散件换上打木桩量的
// 各阶件数能多打百分之几。counts 下标 1、2、3 是 T1、T2、T3
function khSuitWorth(key,counts){
  const w=KH_SUIT_WORTH[key]||KH_SUIT_WORTH._;let n=0;
  for(let t=1;t<4;t++)for(let i=0;i<(counts[t]||0)>>1;i++)n+=w[t-1][i];
  return n
}
// 同类的新件要高出这么多分才换。绿字权重是平均值，差两三分分不出好坏。低等级的装备分数小，按百分之四算
const khGearEdge=v=>Math.min(3,Math.max(0,v)*.04);
/* 身上的套装什么时候可以拆：新套装里 T3 到了四件，或者新的一阶六件齐了。
   两三件新套装先攒着。木桩上 T1、T2 混搭有几个主修反而变弱，最多少 6%。
   圣疗骑的 T2 六件救急快，英雄祝融各打 160 场，T2 六件赢七成一，T2 两件加 T3 四件只赢五成三，所以 T3 也要六件齐了才换。 */
const khSuitNeed=key=>key==='paladin1'?6:4;
function khSuitSwap(key,now,next){
  const more=[1,2,3].filter(t=>next[t]>>1>now[t]>>1),less=[1,2,3].some(t=>next[t]>>1<now[t]>>1);
  return !less||!more.length||next[3]>=khSuitNeed(key)||more.some(t=>next[t]===6)
}
/* 六个部位各挑一件。rows[i] 是第 i 个部位能穿的：{v 单件分, t 套装几阶，散件是 0}，第一件是身上这件。
   每种件数组合只留单件总分最高的一套，三个 3 位计数记 0 到 6 件。 */
function khSuitBest(key,rows){
  const now=[0,0,0,0];
  let states=new Map([[0,{v:0,pick:[]}]]);
  for(const row of rows){
    const next=new Map(),live=row[0];if(live.t)now[live.t]++;
    row.forEach((x,i)=>{
      const v=x.v-(i&&live.v>0&&x.t===live.t?khGearEdge(live.v):0),bit=x.t?1<<(x.t-1)*3:0;
      for(const [mask,s] of states){
        const n=mask+bit,sum=s.v+v;
        if(!next.has(n)||next.get(n).v<sum)next.set(n,{v:sum,pick:[...s.pick,x]})
      }
    });
    states=next
  }
  // 先拿身上这套当底。哪一格换了阶，总分也要高出一截才动，免得两件装备来回倒
  const live=rows.map(r=>r[0]),sum=live.reduce((n,x)=>n+x.v,0),two=c=>[1,2,3].filter(t=>c[t]>1).length>1?1:0,had=khSuitWorth(key,now)-two(now);
  let best={pick:live,counts:now,now},top=sum+KH_SUIT_PT*had+.001;
  for(const [m,s] of states){
    const c=[0,m&7,m>>3&7,m>>6&7];if(!khSuitSwap(key,now,c))continue;
    // 两种情况要多赚 1% 才算数：为散件拆掉已经激活的效果，两阶套装混着穿。差不多的时候六件齐的优先
    const loose=[1,2,3].some(t=>c[t]>>1<now[t]>>1)&&![1,2,3].some(t=>c[t]>>1>now[t]>>1);
    const v=s.v+KH_SUIT_PT*(khSuitWorth(key,c)-Math.max(two(c),+loose))-(s.pick.some((x,i)=>x.t!==live[i].t)?khGearEdge(sum):0);
    if(v>top){top=v;best={pick:s.pick,counts:c,now}}
  }
  return best
}
/* —— 玩家 —— 背包和待领取里能穿的都算上。extra 是还没到手的一件，掷点时用来问「拿到它会不会换上」。
   返回 {pick:[{slot,id,bi 背包第几格,row 待领取那一行}]，counts 换完以后各阶几件}，只算不换。 */
function khOutfit(ch,{extra='',stash=true}={}){
  const pool=[];
  ch.bag.forEach((id,bi)=>{if(KH_CREW_PIECES.includes(ITEM[id]?.slot)&&!ch.khGear?.bag?.[bi]?.pending)pool.push({id,bi,it:khBagItem(ch,bi)})});
  if(stash)for(const row of ch.khStash||[])if(KH_CREW_PIECES.includes(ITEM[row.id]?.slot))pool.push({id:row.id,row,it:khGearView(ITEM[row.id],ch)});
  if(KH_CREW_PIECES.includes(ITEM[extra]?.slot))pool.push({id:extra,it:khGearView(ITEM[extra],ch)});
  const rows=KH_CREW_PIECES.map(slot=>{
    const live=khWornItem(ch,slot),row=[{slot,v:live?itemScore(live,ch):0,t:live?.setTier||0}];
    if(ch.khGear?.eq?.[slot]?.pending||live&&khGearKept(live))return row;
    const top=[];      // 每一阶只留最好的一件
    for(const x of pool){
      if(x.it.slot!==slot||live?.khRare&&!khRareOld(live,x.it)||!khCanSlot(ch,x.it,slot))continue;
      const t=x.it.setTier||0,v=itemScore(x.it,ch);
      if(!top[t]||v>top[t].v)top[t]={slot,t,v,id:x.id,bi:x.bi,row:x.row}
    }
    return row.concat(top.filter(Boolean))
  });
  const best=khSuitBest(ch.cls+khSpec(ch)?.ti,rows);
  return {pick:best.pick.filter((x,i)=>x!==rows[i][0]),counts:best.counts,now:best.now}
}
// 绿箭头问的就是它：按下「换上更好的」，背包第几格、待领取哪一行会上身。界面每帧都问，没变化就用上次的结果
const khUpsMemo=new WeakMap();
function khUps(ch){
  const g=ch.khGear,p=x=>x?x.roll+(x.pending?'!':''):'';
  const key=[ch.cls,ch.lv,khSpec(ch)?.ti,...SLOTS.map(s=>(ch.eq[s]||'')+p(g?.eq?.[s])),'|',...ch.bag.map((id,i)=>id+p(g?.bag?.[i])),'|',...(ch.khStash||[]).map(r=>r.id)].join();
  const last=khUpsMemo.get(ch);if(last?.key===key)return last;
  const out={key,bag:new Set(),stash:new Set()},one=id=>!KH_CREW_PIECES.includes(ITEM[id]?.slot);
  ch.bag.forEach((id,i)=>{if(one(id)&&!g?.bag?.[i]?.pending&&khSingleUp(ch,id,i))out.bag.add(i)});
  for(const r of ch.khStash||[])if(one(r.id)&&khSingleUp(ch,r.id))out.stash.add(r);
  for(const x of khOutfit(ch).pick)if(x.row)out.stash.add(x.row);else out.bag.add(x.bi);
  khUpsMemo.set(ch,out);return out
}
const khAnyUp=ch=>{const u=khUps(ch);return u.bag.size+u.stash.size>0};
// 这件套装件一上身，就能多激活一档效果：返回换完以后这一阶有几件，没有就是 0
function khSetUp(ch,id){
  const t=ITEM[id]?.setTier;if(!t||ch.lv<LV_CAP)return 0;
  const own=ch.bag.includes(id)||ch.khStash?.some(r=>r.id===id),p=khOutfit(ch,own?{}:{extra:id});
  return p.pick.some(x=>x.id===id)&&p.counts[t]>>1>p.now[t]>>1?p.counts[t]:0
}
// 攒着的新套装还差几件才会换。已经会换、或者没必要攒的返回 0
function khSetWait(ch,it){
  const t=it?.setTier;if(!t||ch.lv<LV_CAP||it.setCls!==ch.cls||khSetUp(ch,it.id))return 0;
  const now=khSuitCounts(ch),at=khSuitNeed(ch.cls+khSpec(ch)?.ti),need=t===3&&now[3]<at?at:6;if(![1,2].some(k=>k<t&&now[k]>1))return 0;
  const have=KH_CREW_PIECES.filter(s=>[ch.eq[s],...ch.bag,...(ch.khStash||[]).map(r=>r.id)].some(id=>ITEM[id]?.setTier===t&&ITEM[id].slot===s&&ITEM[id].setCls===ch.cls)).length;
  return Math.max(0,need-have)
}
/* 换上更好的。待领取里的也会领出来穿；背包满了就卖一件最便宜的杂物腾一格，卖了几件、多少金记在 log 里。
   只有玩家点了按钮才会走到这里，别处不许顺手调用。返回换了几个部位。 */
function equipBest(ch,log={}){
  if(khGearLocked(ch))return 0;
  Object.assign(log,{sold:0,gold:0,left:0});
  const done=new Set();
  const picks=stash=>{
    const out=khOutfit(ch,{stash}).pick.map(x=>({...x,suit:1})),top={};
    const look=(id,bi,row)=>{
      const s=khSlotBase(ITEM[id]?.slot||'');if(!s||KH_CREW_PIECES.includes(s)||!khSingleUp(ch,id,bi))return;
      const v=itemScore(bi==null?ITEM[id]:khBagItem(ch,bi),ch);if(!top[s]||v>top[s].v)top[s]={id,bi,row,v}
    };
    ch.bag.forEach((id,i)=>{if(!ch.khGear?.bag?.[i]?.pending)look(id,i)});
    if(stash)for(const r of ch.khStash||[])look(r.id,undefined,r);
    return out.concat(Object.values(top))
  };
  for(let turn=0;turn<400;turn++){
    // 先把要穿的领出来。绿字领到手才知道高低，领完重新配一遍
    let got=0;
    for(const {row} of picks(true)){
      if(!row)continue;
      if(ch.bag.length>=khBagCap(ch)){const g=sellOneJunk(ch);if(!g)break;log.sold++;log.gold+=g}
      if(khStashTake(ch,row))got++
    }
    if(got)continue;
    const list=picks(false),suit=list.filter(x=>x.suit);if(!list.length)break;
    if(suit.length){
      // 套装六个部位一起换，有一件换不了就整套不动
      const next=khGearDraft(ch),uid=suit.map(x=>next.khGear.bag[x.bi].uid);
      if(!suit.every((x,i)=>khGearSwap(next,next.khGear.bag.findIndex(p=>p.uid===uid[i]),x.slot)))break;
      khGearAdopt(ch,next);for(const x of suit)done.add(x.slot)
    }else{
      // 换一件，背包格就变了，重新看一遍
      const x=list[0],slot=khEquipSlot(ch,ITEM[x.id]);
      if(!equip(ch,x.bi))break;
      done.add(slot)
    }
  }
  log.left=khUps(ch).stash.size;
  return done.size
}
