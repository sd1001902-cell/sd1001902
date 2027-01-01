  // 本地试用。居民每五分钟至多看一次当前缺口，不回补离线轮次。
  let checkedWorld=null,nextVisit=0;
  function neighbors(W){
    const t=khEco.now();
    if(W!==SAVE.soc||checkedWorld===W&&t<nextVisit)return;
    checkedWorld=W;nextVisit=t+5*60000;
    if(remaining('peer',t))return;
    const now=socNow(),pairs=new Map(),avoid=new Set(),past=new Map(),accounts=new Map();
    const key=(i,j)=>Math.min(i,j)+'/'+Math.max(i,j);
    // 双向按同一对人查重，避免收到钱物后立刻反向回赠。
    for(const r of rows())if(r.k==='peer')past.set(key(r.i,r.j),r);
    function link(i,j,weight){
      if(i===j||!integer(i)||!integer(j)||W.P[i]?.i!==i||W.P[j]?.i!==j||W.P[i].f!==W.P[j].f)return;
      const k=key(i,j);
      if(!weight){avoid.add(k);return}
      if(!pairs.has(k)||pairs.get(k).weight<weight)pairs.set(k,{i,j,weight})
    }
    const kin=W.life?.kin;
    for(const e of kin?.edges||[])link(e.a,e.b,['rift','rival'].includes(e.k)?0:3);
    // 只用真实居民编号。固定队中尚未成为正式居民的随机伙伴没有钱包。
    function connect(ids,weight){
      const online=ids.filter(i=>integer(i)&&W.P[i]?.i===i&&socOnline(W,W.P[i],now)).slice(0,16);
      for(let a=1;a<online.length;a++)for(let b=0;b<a;b++)link(online[a],online[b],weight)
    }
    for(const g of kin?.groups||[])connect(g.ids,1);
    for(const ch of SAVE.chars){
      if(ch.guild?.mem)connect(ch.guild.mem.map(m=>m.i),1);
      if(ch.crew)connect(ch.crew.map(m=>m?.id),2)
    }
    function account(i){
      if(!accounts.has(i))accounts.set(i,socOnline(W,W.P[i],now)&&ledger(i));
      return accounts.get(i)
    }
    let best=null;
    function consider(i,j,weight,old){
      const a=account(i),b=account(j);
      if(!a||!b||a.gold<=reserve(a))return;
      const score=weight+(willing(W.P[i])?2:0)+(old?.j===i?1:0);
      if(score<3||best&&score<=best.score)return;
      const gap=Math.max(10,reserve(b))-b.gold,free=a.gold-reserve(a);
      if(gap>0&&free>=100){
        best={i,j,score,id:'gold',n:Math.min(maxGold,Math.floor(free/10),Math.ceil(gap))};
        return
      }
      const id=goods.find(k=>!spare(b,k)&&spare(a,k)>=4);
      if(id&&b.gold<=Math.max(50,reserve(b)*2))best={i,j,score,id,n:1}
    }
    for(const [k,{i,j,weight}] of pairs){
      const old=past.get(k);
      if(avoid.has(k)||old&&t-old.t<24*hour)continue;
      consider(i,j,weight,old);consider(j,i,weight,old)
    }
    if(!best)return;
    const {i,j,id,n}=best,delta=q=>id==='gold'?{gold:q}:{stock:{[id]:q}};
    commit(CH,{k:'peer',t,i,j,ch:'',id,n},(m,s)=>
      m.adjustResident(s,i,delta(-n))&&m.adjustResident(s,j,delta(n)),()=>true)
  }
