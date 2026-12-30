'use strict';
// node tests/posts-budget.cjs [index.html] [south|qing|youshan|zhuolu]
// 只算账，不打怪：按名册把要打的怪和任务奖励加起来，看每个据点做完大概几级。目标是全部据点做完约到本章八成经验。
// 野外击杀按游戏里的 fieldKillXp 算：khFieldRate 打折（9 级前三成，9 级四成，10–20 级七成，20 级后四成上下），精英四倍，人的等级随累计经验走。
// 路上顺手打的、被围上来的怪没算，实际会比这里再高一点。顺带检查名册有没有写错。
const {run}=require('./posts-lib.cjs')(process.argv[2]);
const only=process.argv[3];
const bad=run((only)=>{
  const out=[],errs=[];
  for(const chap of ['south','qing','youshan','zhuolu']){
    if(only&&only!==chap)continue;
    const B=KhPosts.book(chap),need=[];for(let l=B.from;l<B.to;l++)need.push(xpNeed(l));
    const total=need.reduce((a,b)=>a+b,0),ids=new Set();
    for(const fac of Array.isArray(B.posts)?['seal']:['seal','star']){
      const ch=newChar(fac,FAC[fac].races[0],'warrior','甲');ch.lv=B.from;
      let sum=0;const rows=[];
      const lvOf=x=>{let l=0;while(l<need.length&&x>=need[l])x-=need[l++];return l>=need.length?B.to:Math.round((B.from+l+x/need[l])*100)/100};
      for(const p of KhPosts.chain(chap,ch)){
        let kills=0,kx=0,qx=0;const from=lvOf(sum),pics=[];
        if(!p.npc?.name||!p.npc.at||!p.zone||!p.waves?.length||!p.next)errs.push(p.id+' 少了 npc / zone / waves / next');
        if(!CLS[p.npc.cls]||!RACE[p.npc.race])errs.push(p.id+' NPC 职业或种族不认识');
        for(const w of p.waves){
          for(const k of ['say','done'])if(!w[k]||w[k].length>48)errs.push(p.id+' '+k+' 没写或超过 48 字：'+w[k]);
          for(const j of w.jobs){
            const key=fac+j.id;if(ids.has(key))errs.push('编号重复 '+j.id);ids.add(key);
            if(!j.t||j.t.length>12)errs.push(j.id+' 任务名要在 12 字以内：'+j.t);
            for(const m of j.k==='kill'?j.mobs:j.k==='boss'?[j.mob]:[])if(!MOB[m])errs.push(j.id+' 没有这种怪 '+m);
            const n=j.trip&&j.k!=='kill'?0:j.k==='kill'?j.n:j.k==='boss'?1:0;kills+=n;      // 水下、井下的首领不给击杀经验，只有任务经验
            // 一只一只加，边打边升级
            for(let i=0;i<n;i++)kx+=fieldKillXp({lv:j.lv||p.lv[0],elite:j.k==='boss'},lvOf(sum+kx+qx)|0);
          }
          // 任务经验一轮交一次
          for(const j of w.jobs){
            qx+=KhPosts.worth(chap,j,p)
          }
          if(w.gift?.gear){const it=greenFor('warrior',w.gift.gear,w.gift.t??tierOf(p.lv[1]));if(!ITEM[w.gift.gear]&&w.gift.gear!=='weapon'&&!ITEM[it])errs.push(p.id+' 奖励装备不认识 '+w.gift.gear)}
        }
        sum+=kx+qx;
        rows.push({据点:p.name,进:from,出:lvOf(sum),占本章:Math.round(sum/total*100)+'%',打怪数:kills,打怪经验:kx,任务经验:qx,等级段:p.lv.join('–')})
      }
      out.push([B.n+' '+fac,rows])
    }
  }
  for(const [t,r]of out){console.log(t);console.table(r)}
  return errs
},only);
if(bad.length){console.log('名册有问题：\n'+bad.join('\n'));process.exitCode=1}else console.log('名册检查通过');
