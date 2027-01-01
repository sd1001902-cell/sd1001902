/* @include social/aid/plate.js */
// 单页会话。名单来自好友编号，私信还可来自公会和临时伙伴，不把发信人自动算作好友。
function khBondsOpen(i=null,tab='',back=null){
  const ch=CH,W=socWorld(),from=SCREEN;
  if(!ch||!W||G)return;
  socCss();khPals();
  $('#soc-card')?.classList.remove('on');
  $('#s-bonds')?.remove();
  const root=document.createElement('section');
  root.id='s-bonds';root.className='scr';root.setAttribute('aria-label','好友');
  $('#ui').appendChild(root);
  let selected=i,mode='',query='',actions=[],at=0;
  // 记住当前会话和装备列表的位置。查看物品或互助后返回，不把刚翻到的旧信卷走。
  const positions=new Map();
  function remember(){
    for(const pane of root.querySelectorAll('[data-kp-scroll]')){
      if(!pane.clientHeight)continue;
      const bottom=pane.scrollHeight-pane.clientHeight-pane.scrollTop<3;
      positions.set(pane.dataset.kpScroll,bottom&&pane.classList.contains('kp-log')?Infinity:pane.scrollTop)
    }
  }
  const valid=()=>ch===CH&&SAVE.soc===W&&!G;
  const on=p=>socOnline(W,p,socNow()),lv=p=>socLv(W,p,socNow());
  const people=()=>khPals().map(id=>W.P[id]).filter(Boolean);
  const mail=()=>khRel(ch)?.mail||[];
  const close=()=>{
    root.remove();
    if(!valid())return;
    if(back)return back();
    if(from==='soc'){uiShow('soc');buildSoc();return}
    buildCity();uiShow('city');
  };
  const returnTo=()=>{if(valid()){uiShow('bonds');draw()}};
  const bind=fn=>' data-kp="'+(actions.push(fn)-1)+'"';
  const button=(text,fn,cls='',icon='',attr='')=>'<button type="button" class="kp-btn '+(cls==='kp-red'?'ktRed':'ktPlank')+' '+cls+'"'+bind(fn)+attr+'>'+
    (icon?khMenuArt.icon(icon):'')+esc(text)+'</button>';
  const avatar=(p,size=34,mark=false)=>'<span class="kp-avatar">'+socFaceCv(p?p.i:-1,p?lv(p):ch.lv,size)+
    (mark?'<i class="'+(on(p)?'kp-live':'')+'"></i>':'')+'</span>';
  const action=(m,key)=>()=>khLetterAct(m,key,returnTo);
  const info=(id,piece,owner)=>popup('装备详情',khPlateBeside({bg:'wear',it:id,cap:ITEM[id].n},khGearInfo(piece?owner:ch,ITEM[id],{piece,preview:true})),[{t:'返回',fn:returnTo}]);
  const clock=t=>{
    const minutes=Math.floor((socNow()-t)/60000);
    return minutes<=0?'刚刚':minutes<60?minutes+' 分钟前':socClock(t).replace('昨天 ','昨 ');
  };
  function add(p){
    if(khPalEdit(p)){
      mode='';query='';selected=p.i;khLettersRead(p.i);
    }
    draw();
  }
  function select(id){selected=id;mode='';khLettersRead(id);draw()}
  function contacts(){
    const ids=new Set([...khPals(),...mail().map(m=>m.i)]);
    if(selected!==null)ids.add(selected);
    return [...ids].map(id=>W.P[id]).filter(p=>p&&p.f===ch.fac&&p.n!==ch.name).map(p=>{
      const msgs=mail().filter(m=>m.i===p.i),latest=msgs[0],n=msgs.filter(m=>!m.read).length;
      return {p,msgs,t:latest?.t||0,online:on(p),n,text:latest?.reply||latest?.answer||latest?.x||socStatus(W,p,socNow())[0]};
    }).sort((a,b)=>!!b.n-!!a.n||b.online-a.online||b.t-a.t);
  }
  function row({p,t,n,text}){
    return '<button class="kp-row" data-pal="'+p.i+'" aria-pressed="'+(mode!=='find'&&selected===p.i)+'"'+bind(()=>select(p.i))+'>'+
      avatar(p,36,true)+'<span class="kp-preview"><b title="'+esc(p.n)+'">'+esc(p.n)+'</b><span>'+esc(text)+'</span></span>'+
      '<span class="kp-side">'+(t?'<time>'+clock(t)+'</time>':'')+(n?'<em aria-label="'+n+' 条未读">'+n+'</em>':'')+'</span></button>';
  }
  function bubble(p,text,m,time=''){
    if(!text)return '';
    const expired=m&&(m.state==='expired'||!m.state&&m.dg&&socNow()-m.t>=KH_MAIL_DAY||khLetterPact(m)&&m.until<socNow());
    const controls=m&&!expired?khLetterActions(m):[];
    let card='',line=esc(text);
    if(m?.dg&&DUNGEON[m.dg]&&!expired&&controls.some(a=>a.key==='go')){
      const dg=DUNGEON[m.dg],tag=m.ks?'秘境 · '+m.ks.lv+' 层':dg.raid?'团本邀请':'副本邀请';
      const boss=dg.stages.filter(s=>s.boss).at(-1)?.boss;
      const art=MOB[boss]?cvs('data-mob="'+boss+'"',54,43):'';
      line='<div class="kp-invite"><span class="kp-view plPic pl-dg-'+m.dg+'">'+art+'</span><span><strong>'+tag+
        '<time>'+socClock(m.t)+'</time></strong>'+line+'</span></div>';
      time=''
    }
    if(m?.item&&ITEM[m.item]){
      const it=ITEM[m.item];
      line='<button class="kp-item" style="--tone:'+QCOL[it.q]+'" title="查看装备属性"'+bind(()=>info(it.id))+'>'+cvs('data-it="'+it.id+'"',34)+
        '<span>'+line+'<b class="q'+it.q+'">'+esc(it.n)+' <small>装等 '+it.il+'</small></b></span><i>›</i></button>';
    }
    if(m?.issue&&!m.state&&!controls.length)card+='<small>已处理</small>';
    if(expired)card+='<small>已过期</small>';
    if(controls.length)card+='<div class="kp-actions">'+controls.map(a=>button(a.label,action(m,a.key),a.primary?'kp-red':'')).join('')+'</div>';
    return time+'<div class="kp-message'+(p?'':' kp-self')+'">'+avatar(p,30)+'<div class="kp-bubble'+(m?.item?' kp-share':'')+'">'+line+card+'</div></div>';
  }
  function group(p,msgs){
    const m=msgs.find(m=>m.dg&&(!m.state||khLetterPact(m))&&khLetterActions(m).some(a=>a.key==='go'));
    if(m)return khLetterAct(m,'go',returnTo);
    const dg=khLetterTarget(p);
    if(!dg){toast(on(p)?'暂时没有双方都能去的副本或合适位置':'等对方上线再约');return}
    const plan=khLetterPlan(p,dg,true);
    if(plan)MEET.open(dg,returnTo,plan);
  }
  function assistance(p,aid){
    if(!valid()||!ch.khPals?.includes(p.i))return returnTo();
    const o=aid.offer(ch,p),looking=aid.guiding(ch,p);
    const last=SAVE.khAid?.rows.findLast(r=>r.k==='item');
    const received=!o.items.length&&last?.i===p.i&&last.ch===ch.id&&khEco.now()-last.t<86400000;
    khAidPlate(p,lv(p),{...o,back:returnTo,last:received?last.id:'',
      confirm:id=>{
        if(!valid())return;
        const ok=aid.request(ch,p,id);
        assistance(p,aid);
        if(!ok)toast('补给未领取，请核对库存和约定后再试')
      },
      routeTitle:looking?'结束探路':'约采集探路',
      route:on(p)?()=>{
        if(!valid())return;
        const ok=aid.arrange(ch,p);
        if(ok)returnTo();
        toast(ok?looking?'已结束探路':'出城后我来报采集方向，持续 15 分钟':'先学采矿、采药、伐木或钓鱼，再约在线好友')
      }:null
    })
  }
  function portrait(p,bust=false){
    return cvs('data-look="'+(p?khLookOf(p,lv(p)):KhPlate.me())+'" data-glow="1"'+(bust?' data-bust="1"':''),bust?62:84,bust?62:102)
  }
  function blank(p,title){
    return '<div class="kp-empty"><div class="kp-post plPic pl-'+KhPlate.side('arch')+'">'+portrait(p)+'</div><b>'+esc(title)+'</b></div>'
  }
  function equipment(p,{kit,pieces}){
    const owner={cls:p.c,fac:p.f,race:p.r,lv:lv(p),eq:kit.eq};
    const slots=Object.entries(kit.eq).map(([s,id])=>{
      const it=ITEM[id];
      if(!it)return '';
      return '<button style="--tone:'+QCOL[it.q]+'"'+bind(()=>info(id,pieces[s]?.uid&&pieces[s].id===id?pieces[s]:null,owner))+'>'+cvs('data-it="'+id+'"',32)+
        '<span><small>'+esc(khFitLabel(s))+' · 装等 '+it.il+'</small><b class="q'+it.q+'">'+esc(it.n)+'</b></span></button>';
    });
    return '<div class="kp-gear scroll" data-kp-scroll="gear">'+slots.join('')+'</div>'
  }
  function thread({p,msgs,online}){
    const n=esc(p.n),pal=khPals().includes(p.i),aid=khEco.get('aid'),help=pal&&aid;
    const quick=k=>{const sent=khPalQuick(p,k);mode='';draw(sent)};
    const more=mode==='menu',outfit=khGuildDisplay(p,lv(p));
    const menu=more?'<div class="kp-menu ktFrame">'+(help?button('哈哈哈',()=>quick(3)):'')+(pal?button('删除好友',()=>{
      mode='';
      KhPlate.page('删除好友',{bg:'arch',look:khLookOf(p,lv(p)),cap:p.n,seal:'作别'},'确定移除 '+n+' 吗？你们的聊天记录会保留。',[
        {t:'删除好友',fn:()=>{if(khPalEdit(p,'remove'))selected=null;returnTo()}},{t:'取消',fn:returnTo}],'plEven');
    },'kp-delete'):button('＋加好友',()=>add(p)))+'</div>':'';
    const top='<div class="kp-head"><div class="kp-land plPic pl-'+(mode==='gear'?'wear':KhPlate.side('hall'))+'">'+portrait(p,true)+'</div>'+
      '<div class="kp-name"><b title="'+n+'">'+n+'</b><i class="'+(online?'kp-live':'')+'">'+(online?'在线':'离线')+'</i>'+
      '<span>'+esc(clsN(p.c,p.f))+' · '+lv(p)+' 级 · 装等 '+outfit.il+'</span></div>'+
      (mode==='gear'?button('返回聊天',()=>{mode='';draw()},'kp-look'):button('看装备',()=>{mode='gear';draw()},'kp-look','gear'))+
      button('一起打本',()=>group(p,msgs),'kp-red','skill')+
      button('···',()=>{mode=more?'':'menu';draw()},'kp-more','',' aria-label="更多操作" aria-expanded="'+more+'"')+menu+'</div>';
    if(mode==='gear')return top+equipment(p,outfit);
    const chats=msgs.slice().reverse().map((m,j,list)=>{
      const time=j&&m.t-list[j-1].t>=1800000?'<time class="kp-when">'+socClock(m.t)+'</time>':'';
      return bubble(null,m.sent)+bubble(p,m.x,m,time)+bubble(null,m.answer)+bubble(p,m.reply)
    }).join('');
    const replies=(help?['在吗','一起打本？','最近缺什么装备']:['在吗','一起打本？','最近缺什么装备','哈哈哈']).map((x,k)=>button(x,()=>quick(k))).join('');
    return top+'<div class="kp-log scroll" data-kp-scroll="chat" role="log" aria-label="和'+n+'的私信">'+
      (chats||blank(p,'和 '+p.n+' 打个招呼吧'))+'</div><footer>'+replies+(help?button('互助',()=>assistance(p,aid),'kp-help','stash'):'')+'</footer>';
  }
  function search(active){
    return '<div class="kp-search"><input type="search" placeholder="输入名字找同阵营伙伴" maxlength="30" aria-label="好友名字" value="'+esc(query)+'">'+
      (active?button('返回聊天',()=>{mode='';query='';draw()}):'')+'</div><div class="kp-results scroll"></div>';
  }
  function matches(limit=30){
    const omit=new Set(khPals());
    const options=W.P.filter(p=>p.f===ch.fac&&p.n!==ch.name&&!omit.has(p.i)&&p.n.toLowerCase().includes(query.toLowerCase()))
      .sort((a,b)=>on(b)-on(a)||(khRelPerson(ch,b)?.close||0)-(khRelPerson(ch,a)?.close||0));
    const panel=root.querySelector('.kp-results'),last=limit>30?panel.scrollTop:0;
    actions.length=at;
    panel.innerHTML=options.slice(0,limit).map(p=>'<div class="kp-match">'+avatar(p,32,true)+'<span><b>'+esc(p.n)+'</b>'+
      '<small>'+lv(p)+' 级 · '+esc(clsN(p.c,p.f))+' · '+(on(p)?'在线':'离线')+'</small></span>'+
      button('加好友',()=>add(p))+'</div>').join('')+(options.length>limit?button('更多伙伴',()=>matches(limit+30)):'')||
      blank(null,'没有匹配的伙伴');
    panel.scrollTop=last;paintFaces(panel);if(!options.length)paintIcons(panel)
  }
  let current=null;
  function draw(toBottom=false){
    if(!valid())return;
    remember();
    const last=root.querySelector('aside')?.scrollTop||0;
    actions=[];
    const pals=people(),list=contacts(),ask=ch.khPalAsk[0],request=ask&&W.P[ask.i];
    if(selected===null||!list.some(a=>a.p.i===selected))selected=list[0]?.p.i??null;
    const active=list.find(a=>a.p.i===selected);
    if(current!==selected){positions.clear();current=selected}
    const find=()=>{mode='find';draw();root.querySelector('input')?.focus?.()};
    const top='<header><b>'+khMenuArt.icon('book')+'好友</b><span>'+pals.length+' 位 · '+pals.filter(on).length+' 位在线</span>'+
      button('＋ 加好友',find,'kp-link')+button('×',close,'kp-close','',' aria-label="关闭好友"')+'</header>';
    const prompt=request?'<div class="kp-prompt">'+avatar(request,26)+'<b>'+esc(request.n)+' 想加你好友</b>'+
      button('同意',()=>add(request),'kp-red')+button('忽略',()=>{khPalEdit(request,'ignore');draw()})+'</div>':'';
    root.innerHTML='<div class="pop wide kp-box ktFrame">'+top+prompt+'<div class="kp-body ktSilk"><aside class="scroll">'+
      (list.map(row).join('')||blank(null,'还没有好友'))+'</aside><main>'+
      (mode==='find'||!active?search(active):thread(active))+'</main></div></div>';
    const aside=root.querySelector('aside');
    aside.scrollTop=last;
    for(const pane of root.querySelectorAll('[data-kp-scroll]')){
      const key=pane.dataset.kpScroll,offset=positions.get(key);
      pane.scrollTop=key==='chat'&&(toBottom||offset===undefined||offset===Infinity)?pane.scrollHeight:offset||0
    }
    paintFaces(root);paintIcons(root);
    const input=root.querySelector('input');
    if(input){at=actions.length;matches();input.oninput=()=>{query=input.value.trim();matches()}}
  }
  root.onclick=e=>{
    if(!valid()||SCREEN!=='bonds')return;
    const b=e.target.closest('button[data-kp]');
    if(!b||!root.contains(b)){
      if(mode==='menu'&&!e.target.closest('.kp-menu')){mode='';draw()}
      return
    }
    remember();
    sfx('click');actions[+b.dataset.kp]?.();
  };
  root.khExit=()=>{if(mode){mode='';draw()}else close()};
  mail().forEach(khPalRestore);
  khLetterExpire(mail(),socNow());
  if(i!==null)khLettersRead(i);
  uiShow('bonds');draw();
}
if(typeof window!=='undefined')window.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||SCREEN!=='bonds')return;
  e.stopImmediatePropagation();$('#s-bonds')?.khExit();
},true);
