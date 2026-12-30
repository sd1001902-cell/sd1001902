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
  const button=(text,fn,cls='')=>'<button class="kp-btn '+cls+'"'+bind(fn)+'>'+esc(text)+'</button>';
  const avatar=(p,size=34,mark=false)=>'<span class="kp-avatar">'+socFaceCv(p?p.i:-1,p?lv(p):ch.lv,size)+
    (mark?'<i class="'+(on(p)?'kp-live':'')+'"></i>':'')+'</span>';
  const action=(m,key)=>()=>khLetterAct(m,key,returnTo);
  const info=id=>popup('装备详情',khGearInfo(ch,ITEM[id]),[{t:'返回',fn:returnTo}]);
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
    return '<button class="kp-row" data-pal="'+p.i+'" aria-pressed="'+(selected===p.i)+'"'+bind(()=>select(p.i))+'>'+
      avatar(p,36,true)+'<span class="kp-preview"><b>'+esc(p.n)+'</b><span>'+esc(text)+'</span></span>'+
      '<span class="kp-side"><time>'+(t?clock(t):'')+'</time>'+(n?'<em>'+n+'</em>':'')+'</span></button>';
  }
  function bubble(p,text,m){
    if(!text)return '';
    const expired=m&&(m.state==='expired'||!m.state&&m.dg&&socNow()-m.t>=KH_MAIL_DAY);
    const controls=m&&!expired?khLetterActions(m):[];
    let card='';
    if(m?.item&&ITEM[m.item]){
      const it=ITEM[m.item];
      card='<button class="kp-item" style="--tone:'+QCOL[it.q]+'"'+bind(()=>info(it.id))+'>'+cvs('data-it="'+it.id+'"',34)+
        '<span>【'+esc(it.n)+'】 装等 '+it.il+'<small>点开看属性</small></span></button>';
    }
    if(m?.issue&&!m.state&&!controls.length)card+='<small>已处理</small>';
    if(expired)card+='<small>已过期</small>';
    if(controls.length)card+='<div class="kp-actions">'+controls.map(a=>button(a.label,action(m,a.key),a.primary?'kp-red':'')).join('')+'</div>';
    return '<div class="kp-message'+(p?'':' kp-self')+'">'+avatar(p,30)+'<div class="kp-bubble">'+esc(text)+card+'</div></div>';
  }
  function group(p,msgs){
    const m=msgs.find(m=>m.dg&&(!m.state||khLetterPact(m))&&khLetterActions(m).some(a=>a.key==='go'));
    if(m)return khLetterAct(m,'go',returnTo);
    const dg=khLetterTarget(p);
    if(!dg){toast(on(p)?'暂时没有双方都能去的副本或合适位置':'等对方上线再约');return}
    const plan=khLetterPlan(p,dg,true);
    if(plan)MEET.open(dg,returnTo,plan);
  }
  function thread({p,msgs,online}){
    const n=esc(p.n),pal=khPals().includes(p.i);
    const top='<div class="kp-head"><div class="kp-name"><b>'+n+'</b><span>'+esc(clsN(p.c,p.f))+' · '+lv(p)+' 级 · 装等 '+socIl(p,lv(p))+
      '　<i class="'+(online?'kp-live':'')+'">'+(online?'在线':'离线')+'</i></span></div>'+
      button('看装备',()=>{mode='gear';draw()})+button('一起打本',()=>group(p,msgs),'kp-red')+button('···',()=>{mode=mode==='menu'?'':'menu';draw()},'kp-more')+'</div>';
    if(mode==='gear')return top+'<div class="kp-gear scroll">'+button('‹ 返回聊天',()=>{mode='';draw()})+
      Object.entries(socEq(p,lv(p))).map(([s,id])=>ITEM[id]?'<button'+bind(()=>info(id))+'>'+cvs('data-it="'+id+'"',30)+
      '<span>'+esc(khFitLabel(s))+' · '+ITEM[id].il+'<br><b style="color:'+QCOL[ITEM[id].q]+'">'+esc(ITEM[id].n)+'</b></span></button>':'').join('')+'</div>';
    const menu=mode==='menu'?'<div class="kp-menu">'+(pal?button('删除好友',()=>{
      KhPlate.page('删除好友',{bg:'arch',look:khLookOf(p,lv(p)),cap:p.n,seal:'作别'},'确定移除 '+n+' 吗？你们的聊天记录会保留。',[
        {t:'删除好友',fn:()=>{if(khPalEdit(p,'remove')){selected=null;mode=''}returnTo()}},{t:'取消',fn:returnTo}],'plEven');
    }):button('＋加好友',()=>add(p)))+'</div>':'';
    const chats=msgs.slice().reverse().map(m=>bubble(null,m.sent)+bubble(p,m.x,m)+bubble(null,m.answer)+bubble(p,m.reply)).join('');
    const quick=['在吗','一起打本？','最近缺什么装备','哈哈哈'].map((x,k)=>button(x,()=>{khPalQuick(p,k);draw()})).join('');
    return top+menu+'<div class="kp-log scroll">'+(chats||'<div class="kp-empty">和 '+n+' 打个招呼吧</div>')+'</div><footer>'+quick+'</footer>';
  }
  function search(){
    return '<div class="kp-search"><input placeholder="输入名字找同阵营伙伴" maxlength="30" aria-label="好友名字" value="'+esc(query)+'">'+
      button('返回聊天',()=>{mode='';query='';draw()})+'</div><div class="kp-results scroll"></div>';
  }
  function matches(){
    const omit=new Set(khPals());
    const options=W.P.filter(p=>p.f===ch.fac&&p.n!==ch.name&&!omit.has(p.i)&&p.n.toLowerCase().includes(query.toLowerCase()))
      .sort((a,b)=>on(b)-on(a)||(khRelPerson(ch,b)?.close||0)-(khRelPerson(ch,a)?.close||0));
    root.querySelector('.kp-results').innerHTML=options.slice(0,30).map(p=>'<div>'+avatar(p,30,true)+'<span><b>'+esc(p.n)+'</b> · '+lv(p)+' 级 '+clsN(p.c,p.f)+'</span>'+
      button('加好友',()=>add(p))+'</div>').join('')||'<div class="kp-empty">没有匹配的伙伴</div>';
    paintFaces(root.querySelector('.kp-results'));
  }
  function draw(){
    if(!valid())return;
    const last=root.querySelector('aside')?.scrollTop||0;
    actions=[];
    const pals=people(),list=contacts(),ask=ch.khPalAsk[0],request=ask&&W.P[ask.i];
    if(selected===null||!list.some(a=>a.p.i===selected))selected=list[0]?.p.i??null;
    const active=list.find(a=>a.p.i===selected);
    const find=()=>{mode='find';draw()};
    const top='<header><b>好友</b><span>'+pals.length+' 位 · '+pals.filter(on).length+' 位在线</span>'+
      button('＋ 加好友',find,'kp-link')+button('×',close,'kp-close')+'</header>';
    const prompt=request?'<div class="kp-prompt">'+avatar(request,26)+'<b>'+esc(request.n)+' 想加你好友</b>'+
      button('同意',()=>add(request),'kp-red')+button('忽略',()=>{khPalEdit(request,'ignore');draw()})+'</div>':'';
    root.innerHTML='<div class="pop wide kp-box">'+top+prompt+'<div class="kp-body"><aside class="scroll">'+
      (list.map(row).join('')||'<div class="kp-empty">还没有好友</div>')+'</aside><main>'+
      (mode==='find'||!active?search():thread(active))+'</main></div></div>';
    const aside=root.querySelector('aside'),log=root.querySelector('.kp-log');
    aside.scrollTop=last;
    if(log)log.scrollTop=log.scrollHeight;
    paintFaces(root);paintIcons(root);
    const input=root.querySelector('input');
    if(input){at=actions.length;matches();input.oninput=()=>{actions.length=at;query=input.value.trim();matches()}}
  }
  root.onclick=e=>{
    const b=e.target.closest('button[data-kp]');
    if(!b||!root.contains(b)||!valid()||SCREEN!=='bonds')return;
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
