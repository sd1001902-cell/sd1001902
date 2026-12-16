// 故交录只在查看时生成。右页显示一条记录，左页至多绘制 12 张小头像。
function khBondsOpen(i=null, tab='', back=null) {
  if(!CH||!SAVE.soc)return;
  const W=SAVE.soc, ch=CH, from=SCREEN, scope=()=>CH===ch && SAVE.soc===W;
  const pageSize=12, mailNames={return:'重逢',apprentice:'师徒',journey:'远行',invite:'邀约',raid:'复战',help:'求助',wish:'心愿',share:'近况',hello:'问候',chat:'私聊'};
  const actor=id=>Number.isInteger(id)&&id>=0?W.P[id]:null;
  const person=actor(i);
  socCss();
  $('#soc-card')?.classList.remove('on');
  const old=$('#s-bonds');
  if(from==='bonds' && old?.khSelect){old.khSelect(i,tab||'people');return}
  old?.remove();
  const el=document.createElement('section');
  el.id='s-bonds';el.className='scr';el.setAttribute('aria-label','故交录');
  $('#ui').appendChild(el);
  let view='',selected='',now=0,items=[],actions=[],base=0;
  const glyph=(k,n=20)=>cvs('data-ui="'+k+'"',n);
  const face=(p,n)=>socFaceCv(p.i,socLv(W,p,now),n);
  const online=p=>socOnline(W,p,now);
  const friend=p=>khRelProfile(p,ch);
  const clock=t=>t?socClock(t):'';
  const run=fn=>actions.push(fn)-1;
  const button=(title,fn,main=false)=>'<button class="btn kb-act'+(main?' kb-go':'')+'" data-kb="'+run(fn)+'">'+esc(title)+'</button>';
  const openPerson=p=>jump(p.i,'people');
  const stamp=x=>'<span class="kb-stamp">'+esc(x)+'</span>';
  const note=x=>'<div class="kb-note" role="status">'+esc(x)+'</div>';
  const who=p=>'<div class="kb-who"><strong>'+esc(p.n)+'</strong>'+stamp(friend(p).stage)+'</div>';
  const bio=p=>'<div class="kb-sub">'+esc(clsN(p.c,p.f))+' · '+socLv(W,p,now)+' 级　<span class="'+(online(p)?'kb-on':'')+'">'+esc(socStatus(W,p,now)[0])+'</span></div>';
  function exit(){
    el.remove();
    if(!scope())return;
    if(back){back();return}
    if(from==='soc' && $('#s-soc')){
      uiShow('soc');
      if(!$('#sin')?.value)buildSoc();
      return;
    }
    if(G){closeSoc();return}
    buildCity();uiShow('city');
  }
  function rows(){
    if(view==='people'){
      const people=khRelList().slice();
      const target=actor(+selected);
      if(selected!==''&&target&&!people.some(p=>p.i===target.i))people.unshift(target);
      return people.map(p=>({p,key:String(p.i)}));
    }
    if(view==='mail')return (khRel(ch)?.mail||[]).map(m=>({p:actor(m.i),m,key:m.i+'/'+m.t})).filter(o=>o.p);
    const cards=khAffCards().map(a=>({key:'a'+a.id,p:actor(a.i),a,t:a.t,urgent:!!a.actions?.length}));
    const news=(khRel(ch)?.news||[]).map((m,n)=>({key:'n'+m.i+'/'+m.t+'/'+n,p:actor(m.i),m,t:m.t}));
    return cards.concat(news).sort((a,b)=>Number(b.urgent||0)-Number(a.urgent||0)||(b.t||0)-(a.t||0));
  }
  function row(o){
    const {p,m,a}=o;
    let title=p?.n||'公会',desc='',mark='';
    if(view==='people'){
      desc=clsN(p.c,p.f)+' · '+friend(p).stage;
      mark=online(p)?'<em class="kb-light" aria-label="在线"></em>':'';
    }else{
      if(view==='news')title=a?.title||(m&&actor(m.j)?p?.n+'、'+actor(m.j).n:title);
      desc=(a||m).x;
      mark='<em class="'+(o.urgent?'kb-urgent':'')+'">'+(o.urgent?'待议':clock((a||m).t))+'</em>';
    }
    return '<button class="kb-row" aria-pressed="'+(o.key===selected)+'" data-kb="'+run(()=>pick(o))+'">'+
      (p?face(p,31):glyph('quest',31))+'<span><span class="kb-tag"><b>'+esc(title)+'</b>'+mark+'</span><small>'+esc(desc)+'</small></span></button>';
  }
  function album(p){
    const book=el.firstElementChild;
    if(!book||el.khCloseAlbum)return;
    const close=()=>{
      el.querySelector('.ka-book')?.remove();
      book.style.display='';
      delete el.khCloseAlbum
    };
    el.khCloseAlbum=close;
    book.style.display='none';
    khAlbumPage(el,ch,W,p,close);
  }
  // 同一层界面内翻书，保留来信、人物和相册原来的位置。
  function journal(p,direct=false){
    const book=el.firstElementChild;
    if(book)book.style.display='none';
    const close=(replacing=false)=>{
      el.querySelector('.kj-book')?.remove();
      delete el.khSaga;
      if(book)book.style.display='';
      if(direct&&!replacing)exit();
    };
    el.khSaga=khChroniclePage(el,ch,W,p,close);
    uiShow('bonds');
  }
  function jump(id,tab){
    el.khCloseAlbum?.();
    // 见闻内点开资料卡再看生平，返回时仍是原先选中的那页。
    if(tab==='saga'&&el.khSaga&&actor(id)){el.khSaga.open(actor(id));return}
    el.khSaga?.close(true);
    if(tab==='saga'){journal(actor(id),!view);return}
    if(tab==='album'){if(!view)jump(id,'people');album(actor(id));return}
    view=tab;selected='';
    if(view==='people'&&actor(id))selected=String(id);
    if(view==='mail'){
      const match=actor(id)&&(khRel(ch)?.mail||[]).find(m=>m.i===id);
      if(match)selected=match.i+'/'+match.t;
      khLettersRead();
    }
    render();
  }
  function render(keep=false){
    if(!scope()||!el.isConnected)return;
    const top=keep?el.querySelector('.kb-list')?.scrollTop:0;
    actions=[];now=socNow();items=rows();
    const index=Math.max(0,items.findIndex(o=>o.key===selected));
    selected=items[index]?.key||'';
    const page=Math.floor(index/pageSize),pages=Math.ceil(items.length/pageSize);
    const pagesLink=(k,word)=>'<button data-kb="'+run(()=>{selected=items[k*pageSize].key;render()})+'"'+(k<0||k>=pages?' disabled':'')+'>'+word+'</button>';
    const tabs=[['mail','来信','quest'],['people','故交','five'],['news','江湖见闻','zone']];
    const unread=(khRel(ch)?.mail||[]).filter(m=>!m.read).length;
    const title='<header><strong>故交录</strong>'+tabs.map(([k,label,icon])=>
      '<button class="tab'+(k===view?' on':'')+'" aria-pressed="'+(k===view)+'" data-kb="'+run(()=>jump(null,k))+'">'+glyph(icon,18)+label+
      (k==='mail'&&unread?'<em>'+unread+'</em>':'')+'</button>').join('')+
      '<button class="tab" data-kb-saga data-kb="'+run(()=>journal(null))+'">山海见闻</button>'+
      '<button class="tab" data-kb-album data-kb="'+run(()=>album(null))+'">相册</button>'+
      '<button class="kb-back" data-kb="'+run(exit)+'">返回</button></header>';
    const list=items.slice(page*pageSize,page*pageSize+pageSize).map(row).join('');
    el.innerHTML='<div class="pop wide">'+title+'<div class="kb-split">'+
      (list?'<aside><div class="kb-list scroll">'+list+'</div>'+
      (pages>1?'<div class="kb-pages">'+pagesLink(page-1,'上一页')+'<span>'+(page+1)+' / '+pages+'</span>'+pagesLink(page+1,'下一页')+'</div>':'')+'</aside>':'')+
      '<div class="kb-detail" aria-live="polite"></div></div></div>';
    base=actions.length;
    paintFaces(el);paintIcons(el);uiShow('bonds');
    detail(items[index]);
    if(list){
      const left=el.querySelector('.kb-list');
      left.scrollTop=top||0;
      reveal(left);
    }
  }
  function reveal(left){
    const on=left.querySelector('[aria-pressed=true]');
    if(!on)return;
    if(on.offsetTop<left.scrollTop)left.scrollTop=on.offsetTop;
    else if(on.offsetTop+on.offsetHeight>left.scrollTop+left.clientHeight)left.scrollTop=on.offsetTop+on.offsetHeight-left.clientHeight;
  }
  function pick(o){
    selected=o.key;now=socNow();
    const left=el.querySelector('.kb-list');
    const offset=items.indexOf(o)%pageSize;
    [...left.children].forEach((b,n)=>b.setAttribute('aria-pressed',String(n===offset)));
    reveal(left);detail(o);
  }
  function detail(o){
    actions.length=base;
    const pane=el.querySelector('.kb-detail');
    let html='',links='';
    const buttons=(arr,act)=>(arr||[]).map(b=>button(b.label,()=>act(b.key,()=>render(true)),b.primary)).join('');
    if(!o){
      const empty={
        mail:['还没有来信','到故交里找位在线的伙伴，先打个招呼。','去认识伙伴',()=>jump(null,'people')],
        people:['还没有遇见伙伴','世界频道里有人在找队友，点开头像就能结识。','看看世界频道',()=>{el.remove();openSoc('w')}],
        news:['江湖暂时平静','伙伴的近况和公会里需要商量的事，会记在这里。','看看故交',()=>jump(null,'people')]
      }[view];
      html='<div class="kb-empty">'+glyph(view==='mail'?'quest':'five',48)+'<b>'+empty[0]+'</b>'+note(empty[1])+button(empty[2],empty[3],true)+'</div>';
    }else if(view==='people'){
      const p=o.p, {r,traits,desc}=friend(p), j=khJourneyCard(p);
      html='<div class="kb-id"><canvas data-kb-look width="144" height="208" aria-hidden="true"></canvas><div>'+who(p)+bio(p)+
        '<div class="kb-traits">'+traits.map(t=>esc(t)).join('　·　')+'</div><div class="kb-desc">'+esc(desc)+'</div></div></div>';
      if(j?.text||j?.label)html+='<div class="kb-path">'+esc([j.label,j.text].filter(Boolean).join(' · '))+'</div>';
      if(r){
        const stats=[['相识',Math.max(1,1+socDayN(now)-socDayN(r.t))+' 天'],['组队',r.teams],['击杀',r.wins],['团灭',r.wipes],['首杀',r.first],['赠礼',r.gifts]];
        html+='<div class="kb-stats">'+stats.map(([k,v])=>'<span>'+k+'<b>'+esc(v??0)+'</b></span>').join('')+'</div>';
      }
      html+='<h3>共同经历<button class="kb-link ka-link" data-kb-album="'+p.i+'" data-kb="'+run(()=>album(p))+'">双人相册 ›</button></h3>'+(r?.mem?.length?'<ol>'+r.mem.map(e=>'<li><time>'+clock(e.t)+'</time><span>'+esc(e.x)+'</span></li>').join('')+'</ol>':note('还没有共同经历。打个招呼，或下次一起进本吧。'));
      links=button('人生档案',()=>journal(p))+button('查看资料',()=>socCard(p.i));
      if((khRel(ch)?.mail||[]).some(m=>m.i===p.i))links+=button('看信',()=>jump(p.i,'mail'));
      links+=buttons(j?.actions,(key,done)=>khJourneyAct(p,key,done));
      if(p.f===ch.fac)links+=button('打招呼',()=>{
        if(khRelGreet(p)){jump(p.i,'mail');return}
        const tip=pane.querySelector('.kb-alert');
        tip.textContent=online(p)?'暂时没能送出，稍后再试。':'对方还没上线。';
      },true);
    }else if(view==='mail'){
      const {p,m}=o;
      html='<div class="kb-author">'+face(p,42)+'<div>'+who(p)+bio(p)+'</div><button class="kb-link" data-kb="'+run(()=>openPerson(p))+'">共同经历 ›</button></div>'+
        '<div class="kb-letter"><div class="kb-when">'+esc(mailNames[m.kind]||'来信')+'　'+clock(m.t)+'</div><p>'+esc(m.x)+'</p></div>'+
        (m.answer?'<div class="kb-answer"><small>你</small>'+esc(m.answer)+'</div>':'')+
        (m.reply?'<div class="kb-reply"><small>'+esc(p.n)+'</small>'+esc(m.reply)+'</div>':'');
      links=buttons(khLetterActions(m),(key,done)=>khLetterAct(m,key,done));
      if(!links)links=button('看看故交',()=>openPerson(p));
    }else{
      const {p,m,a}=o, second=actor(m?.j);
      html='<div class="kb-when">'+(a?'公会议事':'江湖见闻')+'　'+clock(o.t)+'</div><h4>'+esc(a?.title||'伙伴近况')+'</h4><p>'+esc((a||m).x)+'</p>'+
        [p,second].filter(Boolean).map(q=>'<button class="kb-author kb-about" data-kb="'+run(()=>openPerson(q))+'">'+face(q,32)+'<div>'+who(q)+bio(q)+'</div><span class="kb-link">共同经历 ›</span></button>').join('');
      if(a)links=buttons(a.actions,(key,done)=>khAffAct(a,key,done));
    }
    pane.innerHTML='<div class="kb-body scroll">'+html+'</div><div class="kb-alert" role="status"></div>'+(links?'<footer>'+links+'</footer>':'');
    paintFaces(pane);paintIcons(pane);
    const cv=pane.querySelector('[data-kb-look]');
    if(cv)paintPortrait(cv,socLook(o.p,socLv(W,o.p,now)));
  }
  el.khSelect=jump;
  el.onclick=e=>{
    if(!scope()||SCREEN!=='bonds')return;
    const b=e.target.closest('[data-kb]');
    if(!b||!el.contains(b)||b.disabled)return;
    // 其他页面的 toast 画在战斗画布上。这里把本次操作的回执放在按钮上方。
    const oldToast=FX.toast;
    sfx('click');actions[+b.dataset.kb]?.();
    if(SCREEN==='bonds' && FX.toast && FX.toast!==oldToast){
      const status=el.querySelector('.kb-alert');
      if(status)status.textContent=FX.toast.s;
      FX.toast=oldToast;
    }
  };
  el.khExit=exit;
  jump(person?.i,tab||(person?'people':(khRel(ch)?.mail?.length?'mail':'people')));
}
if(typeof window!=='undefined')window.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||SCREEN!=='bonds')return;
  e.stopImmediatePropagation();
  const card=$('#soc-card.on');
  if($('#kh-invite'))$('#kh-invite').remove();
  else if(card)card.classList.remove('on');
  else if($('#s-bonds')?.khSaga)$('#s-bonds').khSaga.back();
  else if($('#s-bonds')?.khCloseAlbum)$('#s-bonds').khCloseAlbum();
  else $('#s-bonds')?.khExit();
},true);
