// 主城的见闻入口和旧故交录共用页面。不要在战斗帧模拟社交或绘制档案。
function khGazetteCity(sc){
  let b=sc.querySelector('#khGazette');
  if(!b){
    b=document.createElement('button');
    b.id='khGazette';
    b.onclick=()=>{
      if(G||!CH||!SAVE.soc||SCREEN!=='city')return;
      sfx('click');khBondsOpen(null,'saga');
    };
    sc.appendChild(b);
  }
  const W=SAVE.soc;
  b.hidden=!W;
  if(!W)return;
  const pending=khKinAgenda(W,CH).length;
  b.textContent=pending?'山海见闻 · 有事待议':khSagaBrief(W,CH)||'山海见闻';
}

// 使用故交相册里的山水底画和当前装束。肖像只在玩家翻页时绘制，不写入存档。
function khJournalPortrait(cv,W,p,t,ride){
  const g=cv.getContext('2d'),L=socLook(p,socLv(W,p,t));
  g.save();khAlbumScene(cv,null,W,null);
  if(ride&&Object.hasOwn(KH_MOUNTS,ride)){
    khDrawRider(g,210,248,L,{dir:1,t:1.2,s:2,walk:1.2},ride);
  }else{
    const {s}=KH_FUSION.frame(L,236,224,false);
    FIG.draw(g,210,248,L,{t:1.2,s,dir:1,portrait:true});
  }
  g.restore();
}

function khChroniclePage(host,ch,W,target,close){
  const book=document.createElement('div');
  book.className='pop wide kj-book';host.appendChild(book);
  const valid=()=>CH===ch&&SAVE.soc===W&&book.isConnected&&SCREEN==='bonds';
  const actor=i=>Number.isInteger(i)&&W.P[i]?.f===ch.fac?W.P[i]:null;
  const agenda=()=>khKinAgenda(W,ch);
  const history=[],per=5;
  const names={goal:'立志',gear:'得宝',ride:'驯兽',meet:'往来',teach:'传艺',duel:'切磋',lead:'带队',guild:'公会',win:'破关',loss:'受挫',recover:'雪耻',return:'归来',cap:'满级',part:'暂别',leave:'暂别',mentor:'师徒',home:'重逢',memory:'旧事'};
  const labels={eve:'晚间',night:'入夜至凌晨',day:'白天',all:'从早到晚',lunch:'午间与晚间',morn:'清晨与晚间',wknd:'周末',owl:'深夜'};
  const sheet=(p,tab='bio')=>({p,tab,idx:0});
  let state=sheet(target,target?'bio':agenda().length?'guild':'all'),now,ops=[],read=false;
  const face=(p,n=34)=>socFaceCv(p.i,socLv(W,p,now),n);
  const who=p=>esc(p.n);
  const job=p=>esc(clsN(p.c,p.f))+' · '+socLv(W,p,now)+' 级';
  const art='<canvas data-kj-look width="840" height="560" aria-hidden="true"></canvas>';
  const note=x=>'<div class="kj-note">'+esc(x)+'</div>';
  const mark=(x,on=false)=>'<span class="kb-stamp'+(on?' kj-jade':'')+'">'+esc(x)+'</span>';
  const block=(label,x)=>x?'<div class="kj-line"><b>'+label+'</b><span>'+esc(x)+'</span></div>':'';
  const click=fn=>'data-kj="'+(ops.push(fn)-1)+'"';
  const link=(word,fn,main=false,attrs='')=>'<button class="btn kb-act'+(main?' kb-go':'')+'" '+attrs+' '+click(fn)+'>'+esc(word)+'</button>';
  const panel=(body,foot)=>'<div class="kb-detail"><div class="scroll kj-body">'+body+'</div><div class="kj-status" role="status"></div><footer>'+foot+'</footer></div>';
  function open(p,tab='bio'){
    if(state.p===p){choose(tab);return}
    history.push(state);if(history.length>12)history.shift();
    state=sheet(p,tab);render();
  }
  function back(){
    if(!history.length){close();return}
    state=history.pop();render();
  }
  function choose(tab){
    state.tab=tab;state.idx=0;render()
  }
  function contact(p){
    return link('查看资料',()=>socCard(p.i))+link('故交录',()=>host.khSelect(p.i,'people'),true);
  }
  function current(p){
    const active=socOnline(W,p,now);
    if(!active)return '上次上线 · '+socStatus(W,p,now)[0];
    return (typeof khStreetActivity==='function'&&khStreetActivity(p.i))||'在线';
  }
  function related(p,title,desc){
    return '<button class="kj-person" data-kj-id="'+p.i+'" '+click(()=>open(p))+'>'+face(p)+
      '<span><b>'+who(p)+'</b>　'+esc(title)+'<small>'+esc(desc)+'</small></span><i>›</i></button>';
  }
  function decision(p){
    const choice=khKinChoice(W,p,ch);
    if(!choice)return '';
    const buttons=choice.options.map(b=>link(b.label,()=>{
      const before=FX.toast,ok=b.act();
      const line=FX.toast&&FX.toast!==before?FX.toast.s:(ok?'已答复。':'未能答复，请稍后再试。');
      if(FX.toast!==before)FX.toast=before;
      if(!valid())return;
      render();book.querySelector('.kj-status').textContent=line;
    })).join('');
    return '<section class="kj-choice"><b>公会议事</b>　'+esc(choice.text)+'<div>'+buttons+'</div></section>';
  }
  function life(p){
    const a=khAimProfile(W,p,now),j=khRelProfile(p,ch);
    const left='<div class="kj-print">'+art+'<strong>'+who(p)+'</strong><div>'+job(p)+'　'+mark(a.title)+'</div>'+
      '<small>'+esc(current(p))+'</small></div>';
    let body='';
    if(state.tab==='bio'){
      body=decision(p)+
        '<div class="kj-dream"><b>夙愿</b><div>'+esc(a.dream)+'</div></div>'+
        block('眼下',a.goal)+block('进境',a.progress)+block('志趣',a.title+' · '+a.secondary)+
        block('性情',j.traits.join(' · '))+block('常来',labels[SOC_SCHED[p.s]?.k])+
        block('坐骑',KH_MOUNTS[a.ride]?.n)+block('心愿',KH_MOUNTS[a.wish]?.n)+
        block('失利',a.setback)+block('公会',khKinGuild(W,p,now)||socGuildOf(p)?.n);
    }else if(state.tab==='ties'){
      const links=khKinLinks(W,p,now).filter(o=>actor(o.i));
      body=block('公会',khKinGuild(W,p,now)||socGuildOf(p)?.n||'暂未入会')+block('与你',j.stage)+
        (links.length?links.map(o=>related(actor(o.i),o.label,o.detail)).join(''):note('还没有结伴或拜师的记载。'));
    }else{
      const events=khSagaNews(W,ch,'person',p.i);
      body=events.map(o=>{
        const q=actor(o.i===p.i?o.j:o.i);
        return '<div class="kj-story"><time>'+esc(socClock(o.t))+'</time>'+esc(o.text)+
          (q&&q!==p?'<button '+click(()=>open(q))+'>'+who(q)+' ›</button>':'')+'</div>';
      }).join('')||note('这册行记刚刚翻开，有了新经历就会记在这里。');
    }
    return left+panel(body,contact(p));
  }
  // 只展示真实发生的事件。世界还未留下记录时，先列出可查的当下行迹。
  function pool(){
    const tab=state.tab,out=[];
    if(tab==='guild'){
      for(const o of agenda())out.push({...o,title:'待议',urgent:true});
      for(const o of khKinStandings(W,ch.fac))out.push({i:o.i,title:o.n,text:o.detail,standing:true});
    }
    if(tab!=='people'){
      for(const o of khSagaNews(W,ch,tab))out.push({...o,title:names[o.kind]||'近况'});
    }
    if(tab==='people'||(tab==='all'&&!out.length)){
      const people=W.P.filter(p=>p.f===ch.fac&&p.j<=socDayN(now)).map(p=>({i:p.i,online:socOnline(W,p,now),live:true}));
      people.sort((a,b)=>Number(b.online)-Number(a.online)||a.i-b.i);
      return people
    }
    return out.filter(o=>actor(o.i));
  }
  function list(rows){
    const index=Math.min(state.idx,rows.length-1);state.idx=Math.max(0,index);
    const page=Math.floor(state.idx/per),pages=Math.ceil(rows.length/per);
    const pageBtn=(offset,label)=>'<button '+(page+offset<0||page+offset>=pages?'disabled ':'')+click(()=>{
      state.idx=(page+offset)*per;render();
    })+'>'+label+'</button>';
    const nav=pages>1?'<div class="kb-pages">'+pageBtn(-1,'上一页')+'<span>'+(page+1)+' / '+pages+'</span>'+pageBtn(1,'下一页')+'</div>':'';
    const entries=rows.slice(page*per,(page+1)*per).map((o,k)=>{
      const p=actor(o.i),idx=k+page*per;
      const name=o.standing?esc(o.title):who(p);
      const when=o.t?esc(socClock(o.t)):o.urgent?'待议':o.live&&o.online?'在线':'';
      const line=o.live?esc(khAimProfile(W,p,now).title)+' · '+job(p):esc(o.text);
      return '<button class="kb-row" data-kj-id="'+o.i+'" aria-pressed="'+(idx===index)+'" '+click(()=>{state.idx=idx;render()})+'>'+
        face(p,32)+'<span><span class="kb-tag"><b>'+name+'</b><em class="'+(o.urgent?'kb-urgent':'')+'">'+when+'</em></span>'+
        '<small>'+line+'</small></span></button>';
    }).join('');
    if(!entries){
      const msg=state.tab==='known'?'和伙伴组队或结识后，可以在这里回看他们的近况。':'等有人创办公会，或有新消息传来，再来翻阅。';
      return '<div class="kb-empty kj-empty">'+art+'<b>暂无新事</b>'+note(msg)+link('去寻人',()=>choose('people'),true)+'</div>';
    }
    const left='<aside><div class="kb-list scroll">'+entries+'</div>'+nav+'</aside>';
    const o=rows[index],p=actor(o.i),q=actor(o.j),a=khAimProfile(W,p,now);
    const badge=o.live?a.title:o.urgent?'公会议事':o.standing?'会首':o.title;
    const body='<div class="kj-author">'+art+'<div>'+mark(badge,o.live&&o.online)+'<h4>'+who(p)+'</h4><small>'+job(p)+'</small>'+
      '<small>'+esc(o.t?socClock(o.t):current(p))+'</small></div></div>'+
      (o.urgent?decision(p):o.live?block('眼下',a.goal)+block('夙愿',a.dream):
      (o.standing?block('公会',o.title):'')+'<div class="kj-report">'+esc(o.text)+'</div>')+
      (q&&q!==p?related(q,o.kind==='duel'?'对手':'相关人物',job(q)):'');
    return left+panel(body,link('查看资料',()=>socCard(p.i))+link('人生档案',()=>open(p),true,'data-kj-life'));
  }
  function render(){
    now=socNow();ops=[];
    const p=state.p,hasAgenda=agenda().length;
    const tabs=p?[['bio','生平'],['ties','人脉'],['history','往事']]:
      [['all','世界'],['known','故交'],['guild','公会'],['people','寻人']];
    const top='<header><strong>'+(p?'人生档案':'山海见闻')+'</strong>'+tabs.map(([k,label])=>
      '<button data-kj-tab="'+k+'" class="tab'+(k===state.tab?' on':'')+'" aria-pressed="'+(k===state.tab)+'" '+click(()=>choose(k))+'>'+label+
      (k==='guild'&&hasAgenda?'<em>待议</em>':'')+'</button>').join('')+
      '<button class="kb-back" data-kj-back '+click(back)+'>返回</button></header>';
    const rows=p?[]:pool();
    book.innerHTML=top+'<div class="kb-split">'+(p?life(p):list(rows))+'</div>';
    const cv=book.querySelector('canvas[data-kj-look]'),person=p||actor(rows[state.idx]?.i);
    if(person)khJournalPortrait(cv,W,person,now,khAimProfile(W,person,now).ride);
    else khAlbumScene(cv,null,W,null);
    paintFaces(book);
    if(!p&&!read&&state.tab==='all'){
      khSagaRead(W,ch);read=true;
    }
  }
  book.onclick=e=>{
    const b=e.target.closest('[data-kj]');
    if(!valid()||!b||b.disabled||!book.contains(b))return;
    e.stopPropagation();sfx('click');ops[+b.dataset.kj]?.()
  };
  render();
  return {open,back,close};
}

if(typeof document!=='undefined')document.head.insertAdjacentHTML('beforeend',`<style>
#khGazette{display:none}
#s-city.vista:not(.tour) #khGazette:not([hidden]){
  position:absolute;z-index:2;top:44px;left:calc(14px + var(--sl,0px));display:flex;gap:7px;align-items:center;
  background:linear-gradient(110deg,#391d14ef,#23180ee0);color:#ffe6b3;border:1px solid #ca995c;border-radius:3px;
  padding:0 9px;height:31px;font:600 13px var(--serif);letter-spacing:1px;box-shadow:inset 0 0 0 2px #2c170f,0 2px 3px #16090677}
#khGazette:before{content:'';width:10px;height:10px;transform:rotate(45deg);background:#a23b1e;border:1px solid #e4b567;box-shadow:inset 0 0 0 2px #562016}
#soc-card .pc #kh-personal-life{display:inline-block;padding:5px 9px;margin-left:6px;color:#ffe8b1;font:600 13px var(--serif);letter-spacing:1px;background:#572a1d;border:1px solid #b68648;border-radius:3px}
#s-bonds .pop{container-type:inline-size}
@container (max-width:650px){
  #s-bonds header .tab{padding-inline:7px}
  #s-bonds header>strong{padding-inline:5px 9px;font-size:16px}
  #s-bonds header .tab canvas{display:none}
  #s-bonds header .kb-back{padding-inline:5px}
}
@container (max-width:532px){
  #s-bonds header .tab{padding-inline:5px;letter-spacing:0}
  #s-bonds header>strong{letter-spacing:1px}
  #s-bonds header>strong:before{display:none}
}
#s-bonds .kj-book aside{width:33%;max-width:252px}
#s-bonds .kj-book .kb-row{min-height:53px;height:20%;padding:7px 11px}
#s-bonds .kj-book .kb-row b{font-size:15px}
#s-bonds .kj-book .kb-row small{font-size:12px}
.kj-book .kb-detail{background:linear-gradient(105deg,#1b1813,#2d261d 10%,#1d1915 76%,#211d17)}
.kj-body{padding:12px 16px 9px;flex:1;overflow-wrap:anywhere}
.kj-body [data-kj-look],.kj-print canvas,.kj-empty canvas{display:block;object-fit:cover;border:1px solid #c19454;outline:1px solid #6b5937;outline-offset:2px;box-shadow:0 4px 10px #0d0905ad}
.kj-author{display:flex;gap:17px;align-items:center;padding:3px 4px 13px;border-bottom:1px solid var(--kb-line);margin-bottom:8px}
.kj-author canvas{width:44%;max-width:188px;aspect-ratio:3/2}
.kj-author>div{min-width:0}
#s-bonds .kj-author h4,.kj-print strong{display:block;margin:4px 0;font:700 20px var(--serif);letter-spacing:2px;color:#ffe9b0}
.kj-author small,.kj-print small,.kj-note{display:block;font-size:13px;color:#c4b18f}
.kj-note{padding:12px 0}
#s-bonds .kj-jade{background:#294237;border-color:#7a9a7e;color:#c6e8c6}
.kj-report,.kj-line,.kj-story,.kj-choice{font-size:14px;line-height:1.55;color:#efdec0}
.kj-report{margin:10px 0;font:500 16px/1.65 var(--serif)}
.kj-line{display:flex;align-items:baseline;padding:5px 0;gap:13px;border-bottom:1px solid #69593945}
.kj-line b{flex:none;letter-spacing:1px;font:600 14px var(--serif);color:#c5a371}
.kj-print{width:34%;flex:none;padding:18px 16px;display:flex;align-items:center;justify-content:center;text-align:center;flex-direction:column;
  background:radial-gradient(ellipse at 50% 32%,#64482570,#100c08a0 76%);border-right:1px solid var(--kb-line)}
.kj-print canvas,.kj-empty canvas{width:100%;max-width:230px;aspect-ratio:3/2}
.kj-print strong{font-size:21px;margin:16px 0 6px;overflow-wrap:anywhere}
.kj-print small{margin-top:8px;font-size:12px}
#s-bonds .kj-empty{width:100%;padding:0 20px;gap:8px;text-align:center}
.kj-empty canvas{width:165px;margin-bottom:9px}
.kj-empty .kj-note{padding:0}
.kj-dream{margin:0 0 7px;padding:10px 12px;display:flex;align-items:center;gap:12px;color:#f6e2b4;font:600 16px/1.5 var(--serif);background:linear-gradient(103deg,#8240266b,#66402220);border-left:2px solid #cc9851}
.kj-dream b{font:600 13px/1.42 var(--serif);color:#ffcf9e;flex:none;width:20px;text-align:center;border:1px solid #c48161;background:#753122}
.kj-person{display:flex;align-items:center;text-align:left;width:100%;min-height:56px;gap:10px;padding:7px 2px;color:#c8ac7b;font-size:12px;border-bottom:1px solid var(--kb-line)}
.kj-person b{font:600 15px var(--serif);color:#f3dfb7}
.kj-person small{display:block;color:#d5c4a9;font-size:13px;margin-top:2px}
.kj-person i{margin-left:auto;font:22px var(--serif)}
.kj-story{padding:5px 3px;border-bottom:1px solid var(--kb-line)}
.kj-story time{padding-right:8px;font:13px var(--num);color:#c5a371}
.kj-story button{color:#ebbb75;padding:5px 10px}
.kj-choice{padding:8px 9px;background:#382418;border-left:2px solid #dd9c61;margin-bottom:6px}
.kj-choice b,.kj-status{color:#ffcb8b}
.kj-choice>div{display:flex;flex-wrap:wrap;gap:5px;margin-top:7px}
.kj-status:not(:empty){text-align:center;background:#38291d;padding:5px}
</style>`);
