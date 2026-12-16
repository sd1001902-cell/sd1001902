// 故交私信沿用原有信箱和赴约流程。只在问候或主城轮询时看本人最近的事。
// 世界里发生的经历只能用「我」叙述。「我们」必须能在当前角色自己的经历里找到。
const KH_REUNION_THREADS={
  home:['当然记得','嗯。回来看看你。','真好，还是能在这里见到你。'],
  student:['做得好！','我继续练。','好嘞师父，等着听我下回的好消息！'],
  horse:['让我也瞧瞧','好，回城时给你看看。','等我挑个好地方，咱们骑一圈！'],
  teach:['传下去吧','嗯，我来带。','等带熟了路，我再带人一起出发。'],
  partner:['替我问好','好，我记下了。','行，碰面我就捎句话。'],
  rival:['下次再比','正有此意。','等下回碰面，我还有一招想试！'],
  study:['练得怎样？','慢慢来。','换个角度琢磨，倒有了新想法。'],
  retry:['别急，慢慢来','我再试试。','谢谢你，我再把那一招的时机捋一遍。'],
  guild:['恭喜立会','谢了。择日见。','等大伙练熟了，咱们约场切磋。'],
  recover:['辛苦了','这下放心了。','打完那一下，心里才总算踏实了。']
};
function khReunionReply(m,style){
  if(!Object.hasOwn(KH_REUNION_THREADS,m.topic))return null;
  const [label,short,regular]=KH_REUNION_THREADS[m.topic];
  return {label,answer:/[。？！]$/.test(label)?label:label+'。',x:style==='高冷'?short:regular};
}
function khReunionStory(W,p,r,style,now,direct=false){
  if(!W.life||W.P[p.i]!==p||p.f!==CH.fac||(!r&&!direct)||r?.t>now)return null;
  const day=socDayN(now),s=khJourneyLesson(CH,p),mail=khRel(CH)?.mail||[];
  const short=style==='高冷',eager=style==='好胜'||style==='暴躁',warm=style==='热心'||style==='义气';
  const last=mail.find(m=>m.i===p.i&&m.t<=now);
  const note=(x,topic,kind='journey',dg='')=>({p,x,topic,kind,dg});
  const fresh=t=>r&&t>=r.t&&t<=now&&now-t<=2*KH_MAIL_DAY&&(!last||last.t<t);
  // 若归来当天错过了私信，仍可在随后两天见面时提起那段记忆。
  if(r?.homeDay!=null&&day>=r.homeDay&&day-r.homeDay<=2&&
      (!last||socDayN(last.t)<r.homeDay)){
    return note(khJourneyReturn(CH,p),'home','return');
  }
  if(s?.teach&&!s.done){
    const lv=socLv(W,p,now),level=r.mem.find(m=>m.k==='mentor'&&fresh(m.t)&&m.x.startsWith('徒弟 '+p.n+' 已经 '));
    if(level&&lv>=s.tier*10&&lv<LV_CAP){
      const tip=s.classes?r.mem.find(m=>m.k==='mentor'&&m.t>=s.t&&m.t<=now&&m.x.startsWith('你传给 '+p.n+' 一招。')):null;
      return note('师父，我到 '+lv+' 级了！'+(tip?'你教的这句话我还记着：“'+tip.x.split('一招。').slice(1).join('一招。')+'”':
        eager?'下回我想试试更难的。':'下次见面，能再指点我一招吗？'),'student','apprentice');
    }
  }
  const actor=W.life.actors[p.i],rows=r?khSagaNews(W,CH,'person',p.i):[];
  // 不能把旁观者、同名人物或同队别人的坐骑，当成发信人自己的成就。
  for(const e of rows){
    if(e.i!==p.i||!fresh(e.t))continue;
    if(e.kind==='ride'){
      const mount=KH_MOUNT_IDS.find(k=>(k==='emberwing'?p.wing:actor?.m&khAimBit(k))&&e.text.includes(KH_MOUNTS[k].n));
      if(!mount)continue;
      const n=KH_MOUNTS[mount].n;
      return note(short?n+'，到手。':style==='佛系'?'有了'+n+'，山路上就有伴了。':
        '我有自己的'+n+'了！'+(warm?'等你有空，咱们并肩跑一趟。':'真想让你也看看它的模样。'),'horse','share');
    }
    if((e.kind==='loss'||e.kind==='goal')&&actor?.b&&e.text.includes(socBossName(actor.b))){
      const boss=actor.b,dg=socDgOfBoss(boss),n=socBossName(boss);
      const invite=!direct&&dg&&khLetterAllowed(dg,now,boss)&&khLetterPlan(p,dg,false,now);
      const x=short?n+'没过。':eager?'我还想再战'+n+'，这次绝不心急。':
        actor.re?'我还在琢磨，上回打'+n+'时该怎么走位。':'上回没打过'+n+'，我把难躲的几招重新捋了一遍。';
      return note(x+(invite?'一起去'+DUNGEON[dg].n+'试试？':''),'retry','help',invite?dg:'');
    }
    if(e.kind==='recover'&&actor?.revenge&&!actor.b&&e.text.includes(socBossName(actor.revenge))){
      const boss=socBossName(actor.revenge);
      return note(short?boss+'，这回过了。':'上次卡住我的'+boss+'，这回打过了！'+(eager?'我还想再练得漂亮些。':'终于能松口气了。'),'recover','share');
    }
    if(e.kind==='guild'){
      const g=khKinStandings(W,p.f).find(g=>g.i===p.i);
      if(g&&e.text.includes(g.n)&&e.text.includes('竖起')){
        const memory=r.mem.find(m=>m.k==='first'&&m.t<=e.t&&m.x.includes(' · '));
        const first=memory?.x.split(' · ').slice(1).join(' · ').replace(/。$/,'');
        return note('我建了「'+g.n+'」！'+(first?'还记得咱俩拿下'+first+'首杀的时候吗？这次换我带新人去。':'等大家把站位练好，我就试着带队。'),'guild','share');
      }
    }
    const q=W.P[e.j];
    if(q&&q.f===p.f&&q!==p&&['teach','meet','duel'].includes(e.kind)){
      const link=khKinLinks(W,p,now).find(a=>a.i===q.i),label=link?.label;
      if(label==='徒弟'){
        const lead=s?.teach?'师父，':'';
        const line=link.detail.includes('出师')?'我的徒弟 '+q.n+' 出师了，下回可以放心让人家带队了。':
          '我也有徒弟了，叫 '+q.n+'。'+(s?.teach&&s.classes?'你教我的那一招，我也想教给人家。':'我在琢磨怎么把走位讲得再简单些。');
        return note(lead+line,'teach');
      }
      if(label==='对手')return note('我跟 '+q.n+' 较上劲了。'+(eager?'下回我要抢先手。':'这人总能逼我想出新招。'),'rival');
      if(label==='固定搭档')return note('我跟 '+q.n+' 约好固定组队了。'+(short?'挺合拍。':'总算找到上线时间合得来的人了。'),'partner');
      if(label==='老友')return note('我和 '+q.n+(link.detail.includes('和好')?' 已经和好了。把话说开，心里舒坦多了。':' 又碰上了，下回我想约人家一起练练。'),'partner');
    }
    if(e.kind==='goal'&&!actor?.b){
      const goal=khAimProfile(W,p,now).goal;
      return note((short?'接下来，':eager?'我定了个新目标，':'最近打算')+goal+'。','study');
    }
  }
  // 主动打招呼时可以聊当下的目标，不凭空制造一条离线事件。偶尔留给原先的共同记忆。
  if(direct&&(r?.greetings||0)%3!==2){
    const a=khAimProfile(W,p,now);
    const x=short?'最近在忙这个。'+a.goal+'。':eager?'我给自己定了个目标，'+a.goal+'。':
      warm?'我正打算'+a.goal+'。你呢，有什么需要我帮忙的？':'我最近想'+a.goal+'。你在忙什么？';
    if(!mail.some(m=>m.i===p.i&&m.x===x&&now-m.t<KH_MAIL_DAY))return note(x,'study');
  }
  return null;
}
