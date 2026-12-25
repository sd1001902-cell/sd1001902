// 世交。相遇来自两个人的真实作息；每人每天至多一场。此处不修改公会名册、战斗、装备或副本进度。
const KH_KIN_NAMES={
  seal:['雁回社','追光旅团','鲸歌会','旅灯团','小满茶会','北风驿','星火同盟','双桅船'],
  star:['百川社','听潮阁','问月盟','云栖会','松间客','长风渡','归鹤堂','结庐山下']
};
const KH_KIN_PLANS={split:'新人成长团',ally:'两会联训',stay:'留队磨合'};
const KH_KIN_LIMIT=144;
const KH_KIN_SCHOOLS=['潮声别院','听松别院','星垂别院','晚照别院','长溪别院','风起别院','鹤归别院','霁月别院'];
function khKinOwner(W,z){
  return SAVE.chars.find(ch=>ch.id===z.ch&&ch.guild?.d0===z.g&&khGuildOwn(ch,W.P[z.i]));
}
function khKinSchool(W,i){
  return W?.life?.kin?.schools?.find(s=>(s.i===i||s.ids.includes(i))&&khKinOwner(W,s));
}
function khKinSheet(s){
  return (s.ally?'结盟分会 · 联训 '+s.joint+' 次':'独立分会 · 友谊赛 '+s.wins+' 胜 '+(s.joint-s.wins)+' 负')+' · 演练 '+s.score+' 分';
}
function khKinReady(z,d){
  return z?.k==='split'&&d>z.end&&z.runs>0;
}
function khKinGroup(W,i){
  return W?.life?.kin?.groups?.find(g=>g.ids.includes(i));
}
function khKinBanner(W,p){
  const s=khKinSchool(W,p.i);
  if(s&&s.i!==p.i)return {me:false,n:KH_KIN_SCHOOLS[s.name]};
  const g=khKinGroup(W,p.i);
  return g&&W.P[p.i]===p?{me:false,n:KH_KIN_NAMES[p.f][g.name]}:null;
}
function khKinActive(W,i){
  return W.P[i]?.u<0&&!socInMyGuilds(i)
}
function khKinTier(g){return g.score>=36?'名扬一方':g.score>=12?'站稳脚跟':'初竖旗帜'}
function khKinStandings(W,f){
  const list=[];
  for(const g of W?.life?.kin?.groups||[]){
    if(W.P[g.ids[0]]?.f!==f)continue;
    const ids=g.ids.filter(i=>khKinActive(W,i));
    if(!ids.length)continue;
    list.push({i:ids[0],n:KH_KIN_NAMES[f][g.name],score:g.score,
      detail:khKinTier(g)+' · '+ids.length+' 人 · 演练 '+g.score+' 分 · 切磋胜 '+g.wins+' 场'});
  }
  for(const s of W?.life?.kin?.schools||[]){
    if(W.P[s.i].f!==f||!khKinOwner(W,s))continue;
    list.push({i:s.i,n:KH_KIN_SCHOOLS[s.name],score:s.score,detail:khKinSheet(s)});
  }
  return list.sort((a,b)=>b.score-a.score||a.i-b.i);
}
function khKinGuild(W,p,t){
  if(!W?.life?.kin||!p)return '';
  const s=khKinSchool(W,p.i);
  if(s&&(s.i===p.i||khKinActive(W,p.i)))
    return (s.i===p.i?'主持':'成员')+'「'+KH_KIN_SCHOOLS[s.name]+'」 · '+khKinSheet(s);
  const plan=W.life.kin.plans?.find(z=>z.i===p.i && z.d<=socDayN(t)&&z.end>=socDayN(t)&&
    SAVE.chars.some(ch=>ch.id===z.ch&&ch.guild?.d0===z.g&&khGuildOwn(ch,p)));
  if(plan)return KH_KIN_PLANS[plan.k]+' · 已合练 '+plan.runs+' 次';
  if(!khKinActive(W,p.i))return '';
  const g=khKinGroup(W,p.i);
  if(!g)return '';
  const names=KH_KIN_NAMES[p.f],head=g.ids.find(i=>khKinActive(W,i));
  return '「'+names[g.name]+'」'+(head===p.i?'会长':'成员')+' · '+khKinTier(g)+' · 演练 '+g.score+' 分';
}
function khKinLinks(W,p,t){
  const K=W?.life?.kin,links=[];
  if(!K||!p)return links;
  for(const e of K.edges||[]){
    if(e.a!==p.i&&e.b!==p.i)continue;
    const first=e.a===p.i,i=first?e.b:e.a;
    let label='同伴',detail='同行 '+e.n+' 次';
    if(e.k==='school'){
      label=first?'徒弟':'师父';detail='传习 '+e.n+' 次 · '+['认路','走位','接应'][Math.min(2,e.n-1)]+'课';
    }else if(e.k==='grad'){
      label=first?'徒弟':'师父';detail='已经出师，仍会相约练习';
    }else if(e.k==='rival'){
      label='对手';detail='切磋 '+e.n+' 场 · 赢了 '+(first?e.win:e.n-e.win)+' 场';
    }else if(e.k==='rift'){
      label='闹别扭';detail=e.wait?'听了劝，下次碰面再谈':'两人的分装意见不同';
    }else if(e.k==='mend'){
      label='老友';detail='从前争过分装，已经和好';
    }else if(e.n>=5){
      label='固定搭档';detail+=' · 优先找对方组队';
    }else if(e.n>=2)label='老友';
    links.push({i,label,detail});
  }
  const g=khKinGroup(W,p.i);
  if(g&&khKinActive(W,p.i))for(const i of g.ids){
    if(links.length>=4)break;
    if(i!==p.i&&khKinActive(W,i)&&!links.some(x=>x.i===i))
      links.push({i,label:'同会',detail:KH_KIN_NAMES[p.f][g.name]+' · '+(i===g.ids[0]?'会长':'成员')});
  }
  const s=khKinSchool(W,p.i);
  if(s&&(s.i===p.i||khKinActive(W,p.i)))for(const i of [s.i,...s.ids]){
    if(i===p.i||i!==s.i&&!khKinActive(W,i)||links.some(x=>x.i===i))continue;
    links.push({i,label:'同会',detail:KH_KIN_SCHOOLS[s.name]+' · '+(i===s.i?'分会主持':'分会同伴')});
    if(links.length>=5)break;
  }
  return links;
}
// 同阵营的散人一起立会。入玩家公会和既有公会始终优先，离开时由仍在会内的老成员接旗。
function khKinClean(W,K,d){
  const player=new Set(SAVE.chars.flatMap(ch=>ch.guild?.mem.map(m=>m.i)||[]));
  K.groups=(K.groups||[]).filter(g=>{
    g.ids=g.ids.filter(i=>W.P[i].u<0&&!player.has(i));
    return g.ids.length>0;
  });
  K.edges=(K.edges||[]).filter(e=>d-e.d<=(e.k==='school'||e.k==='grad'?120:e.n>=3?45:16));
  K.plans=(K.plans||[]).filter(z=>(z.end>=d||khKinReady(z,d))&&khKinOwner(W,z));
  if(K.schools)K.schools=K.schools.filter(s=>{
    if(!khKinOwner(W,s))return false;
    s.ids=s.ids.filter(i=>W.P[i].u<0&&!player.has(i));
    for(const i of s.ids)player.add(i);
    return true;
  });
  return player;
}
// 个人研习会小幅影响切磋结果，不改副本中的技能与战斗数值。
function khKinScore(W,p,seed){
  return (p.skill??.5)+Math.min(.08,(W.life.actors[p.i]?.x||0)*.002)+seed();
}
function khKinPractice(W,e,t,types,seed,visit){
  const a=W.P[e.a],b=W.P[e.b];
  const say=(kind,x)=>khSagaEvent(W,a,t,kind,x,b.i);
  const n=e.n=Math.min(9999,e.n+1),A=a.n,B=b.n;
  if(e.k==='school'){
    if(n>=3&&socLv(W,b,t)>=Math.min(LV_CAP,e.start+2)){
      e.k='grad';
      say('teach',A+' 把最后一轮指挥交给了 '+B+'。从 '+e.start+' 级练到 '+socLv(W,b,t)+' 级，今天出师。');
      khAimObserve(W,a,'teach',t,'');
    }else if(n===1){
      const prev=W.life.kin.edges.find(r=>r.b===e.a&&r.k==='grad');
      if(prev)say('teach','当年 '+W.P[prev.a].n+' 教给 '+A+' 的认路诀窍，今天又传给了新徒弟 '+B+'。');
      else say('teach',B+' 拜了 '+A+' 为师。两人在城门认了路，约好下次学走位。');
    }else if(n===2){
      say('teach',B+' 已经能在预警亮起时自己选落点，师父 '+A+' 收起了地上的路标。');
    }
  }else if(e.k==='rival'){
    const win=khKinScore(W,a,seed)>khKinScore(W,b,seed);
    if(win)e.win=Math.min(e.n,e.win+1);
    if(n===1||n===3||n%10===0)say('duel',A+' 和 '+B+' 约了场切磋。'+(win?A:B)+' 抢到先手，赢下第 '+n+' 场。');
  }else if(e.k==='rift'){
    e.k='mend';
    say('meet',A+' 和 '+B+(e.wait?' 照建议重新过了遍分装规则':' 再次碰面，各自让了一步')+'，又能并肩练习了。');
    delete e.wait;delete e.advice;
  }else if(e.k==='friend'){
    const style=types(a)==='gear'||types(b)==='gear'||a.p===7||b.p===7;
    if(n>=2&&a.c===b.c&&seed()<(style?.28:.08)){
      e.k='rift';
      say('meet',A+' 与 '+B+' 演练分装时起了争执。一人主张按提升分，一人主张先照顾久未拿装的人。');
    }else if(n===2)say('meet',A+' 和 '+B+' 又在城门碰头，互相留了上线的时辰。');
    else if(n===5)say('meet',A+' 和 '+B+' 一起练了五回，决定以后固定搭档。');
    else if(n===1&&visit)say('meet',A+' 和 '+B+' 在城门交换了练级路线。');
    else if(n===1&&seed()<.22)say('meet',A+' 和 '+B+' 在城外试了一套交替接应的跑法。');
  }
}
function khKinBuild(W,K,e,t,free,types,seed){
  if(!free(e.a)||!free(e.b)||e.k==='rift'||e.k==='rival')return;
  const a=W.P[e.a],b=W.P[e.b],f=a.f,ga=khKinGroup(W,e.a),gb=khKinGroup(W,e.b);
  const name=g=>'「'+KH_KIN_NAMES[f][g.name]+'」';
  if(ga&&gb){
    if(ga===gb){
      const old=khKinTier(ga);ga.score+=2;
      if(khKinTier(ga)!==old)khSagaEvent(W,a,t,'guild',name(ga)+' 的成员反复合练，公会如今已'+khKinTier(ga)+'。',b.i);
    }
    return;
  }

  if(ga||gb){
    const g=ga||gb,p=ga?b:a,q=ga?a:b;
    if(g.ids.length<8&&e.n>=2&&types(p)!=='solo'){
      g.ids.push(p.i);g.score++;
      khSagaEvent(W,q,t,'guild',q.n+' 牵线，'+p.n+' 加入了'+name(g)+'。',p.i);
    }
    return;
  }
  const known=K.groups.filter(g=>W.P[g.ids[0]].f===f);
  if(known.length>=4||e.n<2||types(a)==='solo'||types(b)==='solo')return;
  const head=types(b)==='leader'||(types(a)!=='leader'&&b.L>a.L)?b:a,other=head===a?b:a;
  if(head.L<18||types(head)!=='leader'&&e.n<3)return;
  const idx=KH_KIN_NAMES[f].map((_,i)=>i).filter(i=>!known.some(g=>g.name===i)&&!SAVE.chars.some(ch=>ch.guild?.n===KH_KIN_NAMES[f][i]));
  if(!idx.length)return;
  const g={name:socPick(idx,seed),ids:[head.i,other.i],score:1,wins:0};
  K.groups.push(g);
  khSagaEvent(W,head,t,'guild',head.n+' 竖起了'+name(g)+'的旗。第一个签名入会的是老搭档 '+other.n+'。',other.i);
  khAimObserve(W,head,'lead',t,'');
}
// 仅在关系改变时失效。招募无需在候选人之间反复扫全城。
const KH_KIN_SCORES=new WeakMap();
function khKinAffinity(W,p,others){
  const K=W?.life?.kin;
  if(!K||!p||!others?.length)return 0;
  let scores=KH_KIN_SCORES.get(K);
  if(!scores){
    scores=new Map();
    const add=(i,j,v)=>{
      if(!scores.has(i))scores.set(i,new Map());
      scores.get(i).set(j,v);
    };
    for(const g of K.groups||[])for(const i of g.ids)for(const j of g.ids)if(i!==j)add(i,j,.08);
    for(const s of K.schools||[])for(const i of s.ids){add(s.i,i,.29);add(i,s.i,.29)}
    for(const e of K.edges||[]){
      const v=e.k==='rift'?-.45:e.k==='rival'?.05:e.k==='school'||e.k==='grad'?.36:e.n>=5?.42:e.n>=2?.24:.12;
      add(e.a,e.b,v);add(e.b,e.a,v);
    }
    KH_KIN_SCORES.set(K,scores);
  }
  const row=scores.get(p.i);
  if(!row)return 0;
  let best=0;
  for(const q of others)if(q&&q.f===p.f){
    const v=row.get(q.i)||0;
    if(v<0)return v;
    best=Math.max(best,v);
  }
  return best;
}
// 低频结算。优先兑现约定和固定搭档，再从同阵营至多十二名候选里挑新朋友。
function khKinMeet(W,d,t,visit){
  const K=W.life.kin,seed=socR(W.seed,d,visit?31521:31522);
  const player=khKinClean(W,K,d),free=i=>!player.has(i)&&W.P[i].u<0;
  const start=Math.max(W.life.start,socT(d,0)),end=Math.min(t,socT(d+1,0)-1);
  if(start>end)return false;
  const busy=new Set(),degree=new Map(),students=new Set(),byFac={seal:[],star:[]},windows=new Map(),aim=new Map();
  const types=p=>{
    if(!aim.has(p.i))aim.set(p.i,khAimProfile(W,p,t).type);
    return aim.get(p.i);
  };
  function mark(e){
    for(const i of [e.a,e.b])degree.set(i,(degree.get(i)||0)+1);
    if(e.k==='school'||e.k==='grad')students.add(e.b);
    if(e.d===d){busy.add(e.a);busy.add(e.b)}
  }
  for(const e of K.edges)mark(e);
  for(const p of W.P)if(p.a&&p.j<=d&&!busy.has(p.i)){
    if(visit&&!socOnline(W,p,t))continue;
    byFac[p.f].push(p);
  }
  const avail=p=>{
    if(!windows.has(p.i))windows.set(p.i,socWin(W,p,d).map(([a,b])=>[socT(d,a),socT(d,b)]));
    return windows.get(p.i);
  };
  function when(p,q,from=start){
    if(!p.a||!q.a||p.j>d||q.j>d||busy.has(p.i)||busy.has(q.i))return 0;
    for(const [a,b] of avail(p))for(const [u,v] of avail(q)){
      const left=Math.max(start,from,a,u),right=Math.min(end,b-1,v-1);
      if(right-left<(visit?15000:600000))continue;
      const at=Math.floor((left+right)/2);
      if(socOnline(W,p,at)&&socOnline(W,q,at))return at;
    }
    return 0;
  }
  let changed=false;
  function attach(p,q,at){
    const m=socLv(W,p,at),n=socLv(W,q,at),[a,b]=m>=n?[p,q]:[q,p],gap=Math.abs(m-n);
    const school=gap>=5&&!students.has(b.i)&&(types(a)==='mentor'||a.p===1||seed()<.26);
    const duel=!school&&gap<=4&&(types(a)==='arena'||types(b)==='arena'||a.c===b.c&&seed()<.3);
    const e={a:a.i,b:b.i,d,k:school?'school':duel?'rival':'friend',n:0};
    if(school)e.start=Math.min(m,n);
    if(duel)e.win=0;
    K.edges.push(e);mark(e);return e;
  }
  function practice(e,at){
    e.d=d;busy.add(e.a);busy.add(e.b);
    khKinPractice(W,e,at,types,seed,visit);
    khKinBuild(W,K,e,at,free,types,seed);
    changed=true;
  }
  if(!visit){
    // 全服逐渐满级后，仍可教同级但带团经验较少的伙伴。
    const lessExperienced=(p,q)=>q.L<p.L-3||
      q.L<=p.L&&(q.j>p.j||q.skill<p.skill||(W.life.actors[q.i]?.x||0)<(W.life.actors[p.i]?.x||0));
    for(const z of K.plans){
      const ch=SAVE.chars.find(c=>c.id===z.ch),p=W.P[z.i];
      if(z.d>d||z.end<d||!p.a)continue;
      const allowed=z.k==='ally'?K.groups.find(g=>g.name===z.group&&W.P[g.ids[0]].f===p.f)?.ids:
        z.k==='stay'?ch.guild.mem.map(m=>m.i):byFac[p.f].filter(q=>lessExperienced(p,q)).map(q=>q.i);
      for(const i of allowed||[]){
        if(i===p.i)continue;
        const q=W.P[i],at=when(p,q,z.t);
        if(!at)continue;
        busy.add(i);busy.add(p.i);z.runs++;
        if(z.k==='split'){
          const pupils=z.pupils||(z.pupils=[]);
          if(!pupils.includes(i))pupils.push(i);
        }
        const txt=z.k==='split'?p.n+' 带 '+q.n+' 练习站位，新人成长团完成第 '+z.runs+' 次带练。':
          z.k==='ally'?p.n+' 与「'+KH_KIN_NAMES[p.f][z.group]+'」的 '+q.n+' 对练，交换了两会的打法。':
          p.n+' 留在本队，和 '+q.n+' 一起把换位和接应练了一遍。';
        khSagaEvent(W,p,at,'guild',txt,i);
        khAimObserve(W,p,z.k==='split'?'teach':'lead',at,'');
        break;
      }
    }
    // 副手同时保留原职。分会只做联训和友谊赛，既不代打首领，也不替会长领装备。
    for(const s of K.schools||[]){
      const ch=khKinOwner(W,s),p=W.P[s.i];
      if(!ch||!p.a||busy.has(p.i)||s.d>d)continue;
      const guild=KH_KIN_SCHOOLS[s.name],home=ch.guild.mem.filter(m=>m.i!==p.i&&m.j<=d);
      const offset=Math.floor(seed()*home.length);
      for(let n=0;n<home.length;n++){
        const m=home[(offset+n)%home.length],q=W.P[m.i],at=when(p,q,Math.max(s.t,m.t||0));
        if(!at)continue;
        s.joint++;busy.add(p.i);busy.add(q.i);
        let line;
        if(s.ally){
          s.score+=2;
          line=p.n+' 代表「'+guild+'」和本会的 '+q.n+' 交换带新心得，完成第 '+s.joint+' 次联训。';
        }else{
          const win=khKinScore(W,p,seed)>khKinScore(W,q,seed);
          if(win)s.wins++;
          s.score+=win?3:1;
          line='「'+guild+'」主持 '+p.n+' 对阵本会的 '+q.n+'，'+(win?p.n:q.n)+' 拿下这场友谊赛。';
        }
        khSagaEvent(W,p,at,s.ally?'guild':'duel',line,q.i);
        break;
      }
      if(busy.has(p.i))continue;
      const pool=byFac[p.f];
      const at0=Math.floor(seed()*pool.length);
      const next=Array.from({length:Math.min(12,pool.length)},(_,k)=>pool[(at0+k)%pool.length].i);
      for(const i of s.ids.concat(next)){
        const q=W.P[i],member=s.ids.includes(i);
        if(!member&&(!free(i)||s.ids.length>=6||khKinGroup(W,i)||!lessExperienced(p,q)||types(q)==='solo'))continue;
        const at=when(p,q,s.t);
        if(!at)continue;
        if(!member){s.ids.push(i);player.add(i)}
        busy.add(i);busy.add(p.i);s.score++;
        khSagaEvent(W,p,at,'teach',member?p.n+' 带着 '+q.n+' 在「'+guild+'」练习接应。':
          q.n+' 跟 '+p.n+' 学会看预警，成了「'+guild+'」的新成员。',i);
        khAimObserve(W,p,'teach',at,'');
        break;
      }
    }
    for(const f of ['seal','star']){
      const groups=K.groups.filter(g=>W.P[g.ids[0]].f===f);
      if(groups.length<2||d%2)continue;
      // 只打一场友谊赛，胜方得到演练分，不触及任一玩家的首杀和周锁。
      const offset=Math.floor(seed()*groups.length),g=groups[offset],h=groups[(offset+1)%groups.length];
      challenge:for(const i of g.ids)for(const j of h.ids){
        const p=W.P[i],q=W.P[j],at=when(p,q);
        if(!at)continue;
        const first=khKinScore(W,p,seed)>khKinScore(W,q,seed),winner=first?g:h;
        winner.score+=3;winner.wins++;busy.add(i);busy.add(j);
        const names=KH_KIN_NAMES[f];
        khSagaEvent(W,p,at,'duel','「'+names[g.name]+'」的 '+p.n+' 约战「'+names[h.name]+'」的 '+q.n+'，'+(first?p:q).n+' 为公会拿下 3 分。',j);
        break challenge;
      }
    }
    const begin=Math.floor(seed()*K.edges.length);
    for(let k=0;k<K.edges.length;k++){
      const e=K.edges[(begin+k)%K.edges.length];
      if(e.wait>d||e.k==='rift'&&!e.wait&&d-e.d<2)continue;
      const at=when(W.P[e.a],W.P[e.b],e.advice||start);
      if(at)practice(e,at);
    }
    // 由当值成员在同一上线时段招募散人。候选最多试八位，避开独行偏好、玩家名册与别会成员。
    for(const g of K.groups){
      if(g.ids.length>=7||d%3!==g.name%3)continue;
      const roster=byFac[W.P[g.ids[0]].f];
      const begin=Math.floor(seed()*roster.length);
      recruiting:for(const i of g.ids){
        if(busy.has(i))continue;
        const p=W.P[i];
        for(let n=0;n<Math.min(8,roster.length);n++){
          const q=roster[(begin+n)%roster.length];
          if(!free(q.i)||busy.has(q.i)||khKinGroup(W,q.i)||types(q)==='solo'||q.L<3)continue;
          const at=when(p,q);
          if(!at||K.edges.some(e=>e.k==='rift'&&(e.a===i&&e.b===q.i||e.b===i&&e.a===q.i)))continue;
          g.ids.push(q.i);g.score++;
          busy.add(i);busy.add(q.i);
          const guild=KH_KIN_NAMES[p.f][g.name];
          khSagaEvent(W,p,at,'guild',p.n+' 在集合石旁等到 '+q.n+'，合练一轮后邀对方加入「'+guild+'」。',q.i);
          break recruiting;
        }
      }
    }
    if(K.edges.length>=KH_KIN_LIMIT){
      const old=K.edges.filter(e=>e.k==='friend'&&e.n===1&&d-e.d>=6).sort((a,b)=>a.d-b.d).slice(0,4);
      if(old.length)K.edges=K.edges.filter(e=>!old.includes(e));
    }
  }
  for(const f of ['seal','star']){
    // 保留一部分散人不强行配对，避免长期运行后人人都绑定关系、再无新人位置。
    // 已有关系仍照常练习，拜访事件也照常触发，不解散任何旧关系。
    const a=byFac[f].filter(p=>visit||p.i%9>=5),offset=Math.floor(seed()*a.length);
    let remaining=visit?1:5;
    for(let k=0;k<a.length&&remaining&&K.edges.length<KH_KIN_LIMIT;k++){
      const p=a[(offset+k)%a.length];
      if(busy.has(p.i)||degree.get(p.i)>=3||types(p)==='solo'&&seed()<.8)continue;
      let best=null;
      for(let j=0;j<Math.min(12,a.length);j++){
        const q=a[(offset+k+j+1)%a.length];
        if(p===q||busy.has(q.i)||degree.get(q.i)>=3)continue;
        const at=when(p,q);
        if(!at||K.edges.some(e=>e.a===p.i&&e.b===q.i||e.a===q.i&&e.b===p.i))continue;
        const gap=Math.abs(p.L-q.L),mentor=gap>=5&&types(p.L>q.L?p:q)==='mentor';
        const score=seed()+(mentor?.8:gap<=5?.36:0)+(p.s===q.s?.24:0)+(types(q)==='solo'?-.65:0);
        if(!best||score>best.score)best={q,at,score};
      }
      if(best){practice(attach(p,best.q,best.at),best.at);remaining--}
    }
  }
  KH_KIN_SCORES.delete(K);
  return changed;
}
function khKinVisit(W,now){
  const K=W.life?.kin,d=socDayN(now);
  if(!K||K.visit||W.d!==d||now-W.life.start<30000||now-W.life.start>900000)return false;
  if(!khKinMeet(W,d,now,true))return false;
  K.visit=1;
  return true;
}
function khKinDay(W,d,t){
  const K=W.life?.kin;
  if(!K||K.day>=d||t<W.life.start)return false;
  K.day=d;
  khKinMeet(W,d,t,false);
  return true;
}
// 议事只决定未来七天的练习安排。没人因玩家缺席、拒绝或保存失败而离开公会。
function khKinRequest(W,p,ch,t){
  const K=W?.life?.kin;
  if(!K||!ch||!p||p.f!==ch.fac||W.P[p.i]!==p)return null;
  const d=socDayN(t),g=ch.guild,m=khLifeMember(g,p);
  if(m||ch.khRel?.people?.[p.i]){
    const e=K.edges?.find(e=>e.k==='rift'&&!e.wait&&(e.a===p.i||e.b===p.i));
    if(e){
      const j=e.a===p.i?e.b:e.a;
      return {key:'talk'+j+'.'+e.d,j,text:p.n+' 和 '+W.P[j].n+' 还在为分装先后闹别扭。要帮忙吗？',
        choices:[['talk','一起复盘'],['pause','先缓两天']]};
    }
  }
  if(!m||m.j>d||K.schools?.some(s=>s.ch===ch.id&&s.g===g.d0&&khKinOwner(W,s)))return null;
  const plan=K.plans?.find(z=>z.ch===ch.id&&z.g===g.d0&&khKinOwner(W,z));
  if(khKinReady(plan,d)){
    if(plan.i!==p.i)return null;
    const name=KH_KIN_SCHOOLS.findIndex((n,i)=>!K.schools?.some(s=>s.name===i)&&!SAVE.chars.some(c=>c.guild?.n===n));
    if(name<0)return null;
    return {key:'open'+name+'.'+plan.t,name,text:p.n+' 带新 '+plan.runs+' 次，想自立「'+KH_KIN_SCHOOLS[name]+'」。独立后和本会切磋，结盟则一起训练；本人保留会籍。',
      choices:[['open','支持独立'],['join','结盟共建'],['keep','留队带人']]};
  }
  if(!['captain','mentor','vice'].includes(m.office)||
     !(m.autoLed>0||m.autoRuns>=2||d-m.j>=3)||plan?.end>=d)return null;
  const ally=khKinStandings(W,p.f)[0],group=ally?khKinGroup(W,ally.i).name:-1;
  const choices=[['split','带新分团']];
  if(ally)choices.push(['ally','结盟联训']);
  choices.push(['stay','留队磨合']);
  return {key:'lead'+m.j+'.'+group,group,text:p.n+' 想领团带新人'+(ally?'，也能与「'+ally.n+'」联训':'')+'。未来七天如何安排？成员仍留在公会。',choices};
}
function khKinAgenda(W,ch){
  if(!W?.life?.kin||!ch?.guild)return [];
  const out=[],seen=new Set(),t=socNow();
  for(const m of ch.guild.mem){
    const req=khKinRequest(W,W.P[m.i],ch,t);
    if(req&&!seen.has(m.i)){
      out.push({i:m.i,text:req.text});seen.add(m.i);seen.add(req.j);
      if(out.length===3)break;
    }
  }
  return out;
}
function khKinChoice(W,p,ch,auto=false){
  const req=khKinRequest(W,p,ch,socNow());
  if(!req)return null;
  const guild=ch.guild;
  function act(k){
    const t=socNow(),d=socDayN(t);
    if(G||CH!==ch||SAVE.soc!==W||!W.life?.kin||ch.guild!==guild||KH_AUTO_BUSY||W.d!==d||
       khOtherSave()||khKinRequest(W,p,ch,t)?.key!==req.key){
      toast('近况已变，请回主城再看看。');return false;
    }
    const prev=W.life;
    W.life=JSON.parse(JSON.stringify(prev));
    const K=W.life.kin;
    let ok=false;
    try{
      if(K.schools)K.schools=K.schools.filter(s=>khKinOwner(W,s));
      if(req.j!=null){
        const e=K.edges.find(e=>e.a===p.i&&e.b===req.j||e.b===p.i&&e.a===req.j);
        e.wait=d+(k==='talk'?0:2);e.advice=t;
        khSagaEvent(W,p,t,'meet',p.n+' 和 '+W.P[req.j].n+(k==='talk'?' 收到了一份重新复盘的建议。':' 收到了先各自练两天的建议。'),req.j);
      }else if(k==='open'||k==='join'){
        const plan=K.plans.find(z=>z.ch===ch.id&&z.i===p.i);
        const ids=(plan.pupils||[]).filter(i=>khKinActive(W,i)&&!khKinGroup(W,i)&&!khKinSchool(W,i)).slice(0,6);
        K.plans=K.plans.filter(z=>z!==plan);
        const schools=K.schools=(K.schools||[]).filter(s=>s.ch!==ch.id&&khKinOwner(W,s));
        schools.push({i:p.i,ch:ch.id,g:guild.d0,d,t,name:req.name,ids,score:plan.runs,joint:0,wins:0,ally:k==='join'});
        khSagaEvent(W,p,t,'guild',p.n+' 举起「'+KH_KIN_SCHOOLS[req.name]+'」的旗帜，'+(k==='open'?'和本会相约切磋。':'与本会结盟，约好联训。'));
        khAimObserve(W,p,'lead',t,'');
      }else{
        if(k==='keep')k='stay';
        const plans=K.plans=(K.plans||[]).filter(z=>z.ch!==ch.id&&khKinOwner(W,z));
        plans.push({i:p.i,ch:ch.id,g:guild.d0,k,group:k==='ally'?req.group:-1,d,t,end:d+6,runs:0});
        const line=k==='ally'?'与「'+KH_KIN_NAMES[p.f][req.group]+'」联训':k==='stay'?'留队，陪老队员磨合':'领一支新人成长团';
        khSagaEvent(W,p,t,'guild',p.n+' 收到会长的安排，接下来七天'+line+'。');
      }
      if(auto)khLifeLog(ch.guild,p.n+' · '+({talk:'已约好一起复盘',split:'开始带新人',join:'分团结盟，共同训练',stay:'留队磨合'})[k],[p.i],t);
      ok=auto||saveGame();
    }finally{if(!ok)W.life=prev}
    if(!auto)toast(ok?'已记下这次商议':'未能保存，已撤回这次商议');
    return !!ok;
  }
  return {text:req.text,options:req.choices.map(([k,label])=>({label,act:()=>act(k)}))};
}
function khKinValid(W){
  const K=W?.life?.kin,num=(n,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
  const person=i=>num(i)&&!!W.P[i],obj=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
  const list=(a,n)=>a===undefined||Array.isArray(a)&&a.length<=n;
  if(!obj(K)||K.visit!==undefined&&K.visit!==1||K.day!==undefined&&!num(K.day)||
    !list(K.edges,KH_KIN_LIMIT)||!list(K.groups,8)||!list(K.schools,KH_SAVED_CHAR_MAX)||!list(K.plans,KH_SAVED_CHAR_MAX))return false;
  const keys=new Set(),members=new Set(),degree=new Map(),faces={star:0,seal:0};
  for(const e of K.edges||[]){
    if(!obj(e)||!person(e.a)||!person(e.b)||e.a===e.b||W.P[e.a].f!==W.P[e.b].f||
       !num(e.d)||!num(e.n,9999)||!e.n||!['friend','rift','mend','school','grad','rival'].includes(e.k))return false;
    if((e.k==='school'||e.k==='grad')&&(!num(e.start,LV_CAP)||e.start<1)||
       e.k==='rival'&&!num(e.win,e.n)||e.wait!==undefined&&(!num(e.wait)||e.k!=='rift'||!num(e.advice,8640000000000000)))return false;
    const key=[Math.min(e.a,e.b),Math.max(e.a,e.b)].join('.');
    if(keys.has(key))return false;
    keys.add(key);
    for(const i of [e.a,e.b]){
      degree.set(i,(degree.get(i)||0)+1);
      if(degree.get(i)>3)return false;
    }
  }
  for(const g of K.groups||[]){
    if(!obj(g)||!Array.isArray(g.ids)||!g.ids.length||g.ids.length>8||!g.ids.every(person)||!num(g.name,7)||
       !num(g.score)||!num(g.wins))return false;
    const fac=W.P[g.ids[0]].f,key=fac+g.name;
    if(++faces[fac]>4||keys.has(key))return false;
    keys.add(key);
    for(const i of g.ids){
      if(W.P[i].f!==fac||members.has(i))return false;
      members.add(i);
    }
  }
  const leader=z=>obj(z)&&person(z.i)&&typeof z.ch==='string'&&/^[a-zA-Z0-9_-]{1,128}$/.test(z.ch)&&
    num(z.g)&&num(z.d)&&num(z.t,8640000000000000);
  const owners=new Set();
  for(const s of K.schools||[]){
    if(!leader(s)||owners.has(s.ch)||!num(s.name,7)||keys.has('branch'+s.name)||!Array.isArray(s.ids)||s.ids.length>6||
       typeof s.ally!=='boolean'||!num(s.joint)||!num(s.wins,s.joint)||!num(s.score))return false;
    keys.add('branch'+s.name);owners.add(s.ch);
    for(const i of s.ids){
      if(!person(i)||i===s.i||members.has(i)||W.P[i].f!==W.P[s.i].f)return false;
      members.add(i);
    }
  }
  for(const z of K.plans||[]){
    if(!leader(z)||owners.has(z.ch)||!list(z.pupils,7)||z.pupils?.some(i=>!person(i)||i===z.i||W.P[i].f!==W.P[z.i].f)||
      z.pupils&&new Set(z.pupils).size!==z.pupils.length)return false;
    owners.add(z.ch);
    if(!num(z.end)||z.end!==z.d+6||!num(z.runs,7)||(z.pupils?.length||0)>z.runs||
      typeof z.k!=='string'||!Object.hasOwn(KH_KIN_PLANS,z.k)||(z.k==='ally'?!num(z.group,7):z.group!==-1))return false;
  }
  return true;
}
