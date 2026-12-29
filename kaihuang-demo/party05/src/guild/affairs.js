// 公会议事。真实分装、公会名册、当周其他公会的团长人选都是数据来源。
// 不改物品归属，不占用副本周进度；只有会长明确放行才改变成员归属。
function khAffState(g){
  return g.aff||(g.aff={rep:50,cases:[],seq:0});
}
function khAffValid(g,people){
  const a=g.aff,idx=i=>Number.isInteger(i)&&i>=0&&!!people[i];
  const nat=(x,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(x)&&x>=0&&x<=max;
  const time=t=>Number.isFinite(t)&&t>=0&&t<=8640000000000000;
  for(const m of g.mem){
    if(m.khDrill!==undefined&&(!Array.isArray(m.khDrill)||m.khDrill.length!==3||!m.khDrill.every(n=>nat(n,3))))return false;
    if(m.khWait!==undefined&&!nat(m.khWait))return false;
  }
  if(a===undefined)return true;
  if(!a||!nat(a.rep,100)||!nat(a.seq)||!Array.isArray(a.cases)||a.cases.length>4)return false;
  for(const k of ['day','lesson','praised','match'])if(a[k]!==undefined&&!nat(a[k]))return false;
  for(const r of a.cases){
    if(!r||!nat(r.key,a.seq)||!idx(r.i)||!time(r.t)||!(r.w===-1||idx(r.w))||
       !['wait','favor','choice'].includes(r.kind)||typeof r.item!=='string'||!Object.hasOwn(ITEM,r.item))return false;
  }
  const o=a.offer;
  return o===undefined||!!o&&idx(o.i)&&nat(o.u,9)&&time(o.t)&&nat(o.key,a.seq)&&typeof o.confirm==='boolean';
}
function khAffCase(g,p,it,kind,t,w=-1){
  const a=khAffState(g);
  if(a.cases.some(e=>e.i===p.i)||a.cases.length>=4)return;
  a.cases.unshift({key:++a.seq,i:p.i,item:it.id,kind,t,w});
  const msg=kind==='wait'?'几次没轮到我了，能一起看看分装记录吗？':
    kind==='favor'?'装备总给同一个人，我心里有点过不去。':'这件我换了也很合适，能讲讲为啥这么分吗？';
  khLifeLog(g,p.n+' 想谈谈【'+it.n+'】的分配。去「好友」查看私信。',[p.i],t);
  if(kind!=='wait')socGSay(g,p.i,msg,t);
}
// 双方都确实能穿、确实提升才比较。手动赠予和会长指定橙装才计入偏袒。
function khAffAward(ch,g,p,it,gain,others,t){
  const a=khAffState(g),d=socDayN(t);
  const alt=others.filter(u=>u.p!==p&&u.gain>0).sort((l,r)=>r.gain-l.gain)[0];
  if(!alt)return;
  const other=alt.p,m=khLifeMember(g,other);
  if(!m)return;
  const repeated=p.kit.log.filter(x=>x.t<=t&&x.t>=t-7*864e5&&(x.by==='gift'||x.chair)).length>=2;
  const style=khRelProfile(other,ch).style;
  const touchy=['暴躁','好胜','功利'].includes(style);
  const unfair=alt.gain>gain*(touchy?1.05:1.25);
  const loyal=khRelProfile(other,ch).r?.trust>=75;
  if(!unfair&&!(repeated&&(touchy||!loyal||alt.gain>=gain*.9))){
    if(a.praised!==d){
      a.praised=d;a.rep=Math.min(100,a.rep+2);
      khLifeLog(g,'【'+it.n+'】按提升分配，会员认可这次安排。',[p.i,other.i],t);
    }
    return;
  }
  if(a.cases.some(x=>x.i===other.i)||a.cases.length>=4)return;
  const loss=(touchy?5:3)+(repeated?2:0)-(loyal?1:0);
  a.rep=Math.max(0,a.rep-loss);
  const amount=Math.min(loss,khLifeTrust(m)-36);
  if(amount>0)khLifeChange(g,m,other,-amount,'分装有异议',t);
  khAffCase(g,other,it,repeated?'favor':'choice',t,p.i);
  khRelChange(ch,other,[0,-loss,-2],'dispute','你将【'+it.n+'】分给了'+p.n+'，我也想争取这件装备。',t);
  khRelNews(ch,other,'对【'+it.n+'】的分配有些疑问，希望听会长解释。',t,p.i);
}
function khAffGrant(ch,p,it,gift,gain,t){
  const g=ch.guild,rel=ch.khRel,aff=g.aff,mem=g.mem,log=g.log;
  // 与原装备事务同生共死。只对可能出现分歧的手动决策备份其他会员。
  // 只复制本次涉及的关系和记忆数组，不深拷贝所有伙伴、信件和师徒记录。
  if(rel){
    const people={...rel.people};
    const q=ch.khLoot?.[0],rolls=gift?q?.rolls?.[q.index]?.rolls||[]:[];
    for(const i of [p.i,...rolls.map(x=>x.guildId)]){
      const r=people[i];
      if(r)people[i]={...r,mem:r.mem.slice()};
    }
    ch.khRel={...rel,people,news:rel.news.slice()};
  }
  if(gift){
    if(aff)g.aff=JSON.parse(JSON.stringify(aff));
    g.mem=mem.map(m=>({...m}));g.log=log.slice();
    const q=ch.khLoot?.[0],r=q?.rolls?.[q.index];
    if(r?.id===it.id&&gain>0){
      const others=r.rolls.filter(x=>x.guildId!==p.i&&SAVE.soc.P[x.guildId]?.kit)
        .map(x=>khGuildUpgrade(ch,r,x)).filter(Boolean);
      khAffAward(ch,g,p,it,gain,others,t);
    }
  }
  const row=gift?khRelChange(ch,p,[5,6,2],'gift','你把【'+it.n+'】让给了我。',t):
    khRelChange(ch,p,[1,1,0],'loot','和你一起打本，掷点拿到了【'+it.n+'】。',t);
  if(gift&&row)row.gifts=(row.gifts||0)+1;
  return ()=>{
    if(rel)ch.khRel=rel;else delete ch.khRel;
    if(aff)g.aff=aff;else delete g.aff;
    g.mem=mem;g.log=log;
  };
}
function khAffTick(W,now){
  const g=CH?.guild,d=socDayN(now);
  if(!g?.mem.length||W!==SAVE.soc||g.aff?.day===d)return false;
  const a=khAffState(g);a.day=d;
  const active=r=>g.mem.some(m=>m.i===r.i&&(!m.t||m.t<=r.t));
  a.cases=a.cases.filter(active);
  if(a.offer&&(!active(a.offer)||now-a.offer.t>7*864e5))delete a.offer;
  return true;
}
function khAffCaptain(g){
  return ['captain','mentor','vice'].map(k=>g.mem.find(m=>m.office===k)).find(Boolean)||
    g.mem.reduce((best,m)=>!best||(m.autoLed||0)>(best.autoLed||0)?m:best,null);
}
// 每周按公会和世界种子轮换对手，参赛者均来自当前存档的真实名册。
function khAffRival(W,g,now){
  const pool=SOC_GUILDS[CH.fac],wk=weekKey(now),start=Math.floor(socR(W.seed,g.d0,wk,305)()*pool.length);
  let best=null,bucket=Infinity;
  for(const p of W.P){
    if(p.f!==CH.fac||p.j>W.d||!Number.isInteger(p.u)||p.u<0||p.u>=pool.length||pool[p.u]===g.n||socInMyGuilds(p.i))continue;
    const k=(p.u-start+pool.length)%pool.length;
    if(k<bucket||k===bucket&&p.L>best.L){best=p;bucket=k}
  }
  return best;
}
function khAffScore(W,p,m){
  const a=khAutoApt(W,p,m);
  return Math.round(.4*a.command+.4*a.tactics+.2*a.fair);
}
function khAffCards(){
  const g=CH?.guild,W=SAVE.soc,now=socNow();
  if(!g||!W)return [];
  if(!g.mem.length)return [{id:'empty',i:-1,t:now,title:'公会议事',x:'招收第一位会员后，能一起研究战术、与别家公会切磋。',actions:[]}];
  const a=g.aff,d=socDayN(now),wk=weekKey(now),out=[];
  const add=(id,i,t,title,x,...ops)=>out.push({id,i,t,title,x,actions:ops.map(([key,label],k)=>({key,label,primary:!k}))});
  for(const r of a?.cases||[]){
    const p=W.P[r.i],w=W.P[r.w];
    if(!p||!khLifeMember(g,p)||khLifeMember(g,p).t>r.t)continue;
    const msg=r.kind==='wait'?'这几回我都没分到想要的装备。会长，帮我看看出勤和分装吧。':
      '【'+ITEM[r.item].n+'】给了'+w?.n+'。'+(r.kind==='favor'?'最近好几件都给了同一个人，我也想要个说法。':'我换上也能提升，怎么定的人选？');
    add('case'+r.key,p.i,r.t,'分装异议 · 公会声望 '+a.rep,msg,['explain','一起复盘'],['wait','综合分配时优先照顾']);
  }
  const o=a?.offer;
  if(o&&khLifeMember(g,W.P[o.i])&&!(khLifeMember(g,W.P[o.i]).t>o.t)&&now-o.t<=7*864e5){
    const name=SOC_GUILDS[CH.fac][o.u];
    add('offer'+o.key,o.i,o.t,'别家邀约',o.confirm?'确认让'+W.P[o.i].n+'离开并加入「'+name+'」？已穿装备随他带走。':
      '「'+name+'」邀请我过去。想听听你的意见。七天内没答复，我就留下。',
      ['stay','留下来吧'],o.confirm?['leave','确认转会']:['review','考虑放行']);
  }
  const m=khAffCaptain(g),p=W.P[m.i];if(!p)return out;
  const at=m.t||socT(m.j,12),training=m.khDrill||[0,0,0],total=training.reduce((n,v)=>n+v,0);
  const ops=['指挥','战术','公正'].map((s,k)=>['study'+k,s+' '+training[k]+'/3']).filter((_,k)=>training[k]<3);
  const ready=a?.lesson!==d&&ops.length&&total<=(m.autoRuns||0);
  add('train'+d+'p'+p.i,p.i,at,'团长研习 · '+KH_AUTO_TITLES[m.office||'member'],
    ready?'每日一课。研习可提升自主带队和分装能力，任命团长后优先培养任职者。':
    !ops.length?'三门课程都已结业。':a?.lesson===d?'今日已研习，下次上场试试新办法。':'先参加一次公会自主出团，回来再复盘。',...(ready?ops:[]));
  if(a?.match!==wk){
    const q=khAffRival(W,g,now);
    if(q)add('duel'+wk+'p'+p.i+'q'+q.i+'g'+q.u,p.i,at,'公会切磋 · 声望 '+(a?.rep??50),
      '对阵「'+SOC_GUILDS[q.f][q.u]+'」的'+q.n+'。比指挥、战术、公正，每周一次。胜方获得声望与招募机会。',['duel','带队切磋']);
  }
  return out;
}
function khAffDuel(W,g,a,p,m,t){
  const q=khAffRival(W,g,t),wk=weekKey(t);
  if(!q||a.match===wk)return false;
  a.match=wk;
  const ours=khAffScore(W,p,m),them=khAffScore(W,q,null);
  const name=SOC_GUILDS[q.f][q.u];
  let note='与「'+name+'」的'+q.n+'切磋，'+ours+' 比 '+them+'。';
  if(ours>them){
    a.rep=Math.min(100,a.rep+5);
    note+='获胜，公会声望 '+a.rep+'。';
    khLifeChange(g,m,p,3,'带队切磋获胜',t);
    if(a.rep<40)note+='声望不足 40，对方暂不考虑入会。';
    else if(g.auto?.recruit!==false&&g.app?.d===socDayN(t)&&guildPool(W,g,CH.fac,g.app.d).includes(q)){
      g.app.list.unshift({i:q.i,m:'跟你们切磋后很佩服'+p.n+'，还能收人吗？'});
      note+=q.n+'递交了入会申请。';
    }
  }else if(ours<them){
    note+='惜败。';
    const ask=g.mem.filter(v=>v.office!=='captain'&&v.office!=='vice'&&v.office!=='mentor'&&
      !g.auto?.pending?.some(e=>e.ids.includes(v.i))&&khLifeTrust(v)<(a.rep>=70?55:a.rep<40?85:75)).sort((l,r)=>khLifeTrust(l)-khLifeTrust(r))[0];
    if(ask&&!a.offer){
      a.offer={key:++a.seq,i:ask.i,u:q.u,t,confirm:false};
      note+='对方有意邀请'+W.P[ask.i].n+'。';
    }
  }else note+='不分高下。';
  khLifeLog(g,note,[p.i],t);
  khRelChange(CH,p,[1,1,ours>them?3:1],'duel',note,t);
  khRelNews(CH,p,note,t,q.i);
  return true;
}
function khAffResolve(g,a,W,p,m,card,key,t){
  const d=socDayN(t);
  if(key==='duel')return khAffDuel(W,g,a,p,m,t);
  let note='',change;
  if(key.startsWith('study')){
    const k=Number(key.slice(5));
    const marks=m.khDrill||(m.khDrill=[0,0,0]);
    if(a.lesson===d||marks[k]>=3||marks.reduce((n,v)=>n+v,0)>(m.autoRuns||0))return false;
    marks[k]++;a.lesson=d;
    const apt=khAutoApt(W,p,m);
    note='练习了'+['临场指挥','首领战术','公正分配'][k]+'，'+['指挥','战术','公正'][k]+'达到 '+[apt.command,apt.tactics,apt.fair][k]+'。';
    change=[2,1,2];khLifeChange(g,m,p,2,'会长指导',t);
  }else if(key==='explain'||key==='wait'){
    const idx=a.cases.findIndex(e=>'case'+e.key===card.id&&e.i===p.i);
    if(idx<0)return false;
    const r=a.cases.splice(idx,1)[0],wait=key==='wait';
    if(wait)m.khWait=d+6;
    note=wait?'把我列入七天内下次综合分配的优先名单，仍需装备确有提升。':
      '一起复盘了【'+ITEM[r.item].n+'】的分配，装备归属不变。';
    a.rep=Math.min(100,a.rep+(wait?2:3));
    khLifeChange(g,m,p,wait?5:3,'回应分装意见',t);
    change=[1,wait?5:3,wait?1:2];
  }else if(a.offer?.i===p.i&&'offer'+a.offer.key===card.id){
    const o=a.offer;
    if(key==='review'){o.confirm=true;return true}
    if(key==='stay'){
      note='谢了会长，我决定留下。';change=[2,3,1];
      khLifeChange(g,m,p,5,'挽留会员',t);
    }else if(key==='leave'&&o.confirm){
      if(KH_LEGEND_ON&&g.auto?.pending?.some(e=>e.ids.includes(p.i))||CH.khLoot?.length){
        toast('请先完成战利品分配');return false;
      }
      g.mem=g.mem.filter(v=>v!==m);
      khBondClean(g);
      g.rej[p.i]=d;p.u=o.u;
      note='转会去了「'+SOC_GUILDS[p.f][o.u]+'」。下次见面，咱们还是朋友。';
      change=[0,1,1];
      socGSay(g,-2,p.n+' 已加入「'+SOC_GUILDS[p.f][o.u]+'」。',t);
    }else return false;
    delete a.offer;
  }else return false;
  khLifeLog(g,p.n+' · '+note,[p.i],t);
  khRelChange(CH,p,change,'guild',note,t);khRelNews(CH,p,note,t);
  return true;
}
function khAffAct(card,key,back,mail=null){
  const g=CH?.guild,W=SAVE.soc,t=socNow();
  const refresh=()=>{if(typeof back==='function')back()};
  if(G||!g||!W||KH_AUTO_BUSY||W.d!==socDayN(t)||khOtherSave()){
    toast('请回主城后再回复');refresh();return;
  }
  const current=khAffCards().find(c=>c.id===card.id&&c.i===card.i),p=W.P[card.i],m=khLifeMember(g,p);
  if(!current?.actions.some(a=>a.key===key)||!m||!khGuildOwn(CH,p)){toast('议事内容已更新');refresh();return}
  const old={...g},u=p.u;
  const ok=khRelTxn(()=>{
    Object.assign(g,JSON.parse(JSON.stringify(g)));
    if(!khAffResolve(g,khAffState(g),W,p,khLifeMember(g,p),current,key,t))return false;
    if(mail&&key!=='review'){
      mail.state='reply';mail.read=true;
      mail.answer=({wait:'下次优先',explain:'一起复盘',stay:'留下吧',leave:'好走'})[key];
      mail.reply=({wait:'多谢会长！',explain:'好，咱们一起看看',stay:'行，我留下',leave:'谢谢！以后有空一起玩'})[key];
    }
    return true;
  });
  if(!ok){
    for(const field of Object.keys(g))if(!(field in old))delete g[field];
    Object.assign(g,old);p.u=u;
  }else if(key!=='review')toast(key==='duel'?g.chronicle[0].x:'已记入公会日报');
  refresh();
}

// 主城每天处理一次既有课程、切磋和带新安排。转会及分装意见始终留给会长在私聊里回复。
function khPalGuildDaily(W,t){
  const g=CH?.guild,d=socDayN(t);
  if(!g?.mem.length||G&&khTownBusy(G)||KH_AUTO_BUSY||W!==SAVE.soc||W.d!==d||g.aff?.palDay===d||khOtherSave())return false;
  const a=khAffState(g);
  a.palDay=d;
  for(const card of khAffCards()){
    if(!/^(duel|train)/.test(card.id)||!card.actions.length)continue;
    const p=W.P[card.i],m=khLifeMember(g,p);
    khAffResolve(g,a,W,p,m,card,card.actions[0].key,t);
  }
  for(const {i} of khKinAgenda(W,CH)){
    const choice=khKinChoice(W,W.P[i],CH,true);
    const o=choice?.options.find(o=>['一起复盘','带新分团','结盟共建'].includes(o.label));
    if(o)o.act();
  }
  return true;
}
function khPalNewsText(x){
  return String(x).replace(/忠诚度回升到\s*\d+/g,'心情好多了').replace(/研习/g,'练习').replace(/出价\s*\d+\s*DKP/g,'出勤积分优先');
}
