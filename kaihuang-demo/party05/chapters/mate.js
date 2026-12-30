/* 野外 AI 的头像框。点一下人，屏幕顶部正中出他的头像和三个小按钮，点「查看」在下面摊开一小页，游戏照常进行。
   人物数据由各章递一张 card 进来，这里只管画和点。整局只有一个节点，每帧跟着 khFrame 走，不开定时器。样式在 mate.css。
   card：id 认人用；name cls lv fac 写在牌上，没有的留空；look() 装束；pos() 脚下的世界坐标；hp() 0–1，没有血量给 null；alive()；
   act() 一行现在在干什么；line 他的话；rows() 详情里的 [名目,值,占一整行]；gear() 身上装备编号；mate() 是否同行；why() 不能邀请的原因；
   label() 详情里邀请键的字；join() 邀请或离队；talk() 搭话，返回他说的那一句。 */
const MateCard=(()=>{
  const W=236,H=80,IW=352;
  const icon=d=>'<svg viewBox="0 0 16 16" aria-hidden="true"><path d="'+d+'"/></svg>';
  const IC={join:icon('M3.3 5a2.7 2.7 0 1 0 5.4 0a2.7 2.7 0 1 0-5.4 0M1.5 14q0-5 4.5-5t4.5 5M12.5 4v5M10 6.5h5'),
    part:icon('M3.3 5a2.7 2.7 0 1 0 5.4 0a2.7 2.7 0 1 0-5.4 0M1.5 14q0-5 4.5-5t4.5 5M10 6.5h5'),
    see:icon('M2.5 6.8a4.3 4.3 0 1 0 8.6 0a4.3 4.3 0 1 0-8.6 0M10 10l4.3 4.3'),
    talk:icon('M2 3h12v7.5H8L4.5 13.5v-3H2zM5 6.7h.1M8 6.7h.1M11 6.7h.1')};
  let who=null,game=null,node=null,at={},open=false,seen=false,born=true,due=0,low=0,picked=false,say=null,held=null,sig='',spot='';
  const set=(k,s)=>{const e=at[k];s=String(s??'');if(e&&e.textContent!==s)e.textContent=s};
  const show=(k,on)=>{const e=at[k];if(e&&e.hidden===!!on)e.hidden=!on};
  const visible=()=>!!who&&G===game&&SCREEN==='play'&&!HUD.mapBig&&!G?.pine?.ui?.open?.();

  // 画像会往全局的光效表里添东西，画完还回去，免得场景里多一团光。
  function portrait(cv,bust){
    if(!cv)return;
    const n=LIGHTS.length;
    try{paintLook(cv,who.look(),bust)}catch(e){}finally{LIGHTS.length=n}
  }
  function build(){
    const ui=typeof document==='undefined'?null:$('#ui');
    if(node||!ui?.appendChild)return;
    const el=document.createElement('div');
    const b=(k,name)=>'<button type="button" data-km="'+k+'"><i></i><span>'+name+'</span></button>';
    el.className='km';
    el.innerHTML='<div class="kmFrame"><button type="button" class="kmFace" data-km="see" aria-label="查看"><canvas width="174" height="174"></canvas></button><i class="kmLv"></i>'+
      '<div class="kmPlate"><p><b></b><em></em></p><div class="kmHp"><i></i></div><small></small></div><div class="kmAct">'+b('join','邀请')+b('see','查看')+b('talk','搭话')+'</div></div>'+
      '<section class="kmInfo" hidden><div class="kmWho"><canvas width="184" height="270"></canvas></div><div class="kmPage"><h3><span></span><small></small></h3><p class="kmSay"></p><div class="kmRows"></div><div class="kmGear"></div></div>'+
      '<div class="kmRow"><button type="button" data-km="join"></button><button type="button" data-km="talk">搭话</button><button type="button" data-km="fold">关闭</button></div></section>';
    const q=s=>el.querySelector?.(s)||null;
    at={frame:q('.kmFrame'),face:q('.kmFace canvas'),lv:q('.kmLv'),name:q('.kmPlate b'),job:q('.kmPlate em'),bar:q('.kmHp'),hp:q('.kmHp i'),act:q('.kmPlate small'),
      join:q('.kmAct [data-km=join]'),joinT:q('.kmAct [data-km=join] span'),joinI:q('.kmAct [data-km=join] i'),see:q('.kmAct [data-km=see] span'),seeI:q('.kmAct [data-km=see] i'),talkI:q('.kmAct [data-km=talk] i'),
      info:q('.kmInfo'),body:q('.kmWho canvas'),title:q('.kmPage h3 span'),sub:q('.kmPage h3 small'),say:q('.kmSay'),rows:q('.kmRows'),gear:q('.kmGear'),big:q('.kmRow [data-km=join]')};
    if(at.seeI)at.seeI.innerHTML=IC.see;
    if(at.talkI)at.talkI.innerHTML=IC.talk;
    // 一手推摇杆一手点按钮时手机不会补发 click，所以按下和抬起自己配对。都不传给画布和页面。
    const hit=e=>e.target?.closest?.('[data-km]');
    el.addEventListener?.('pointerdown',e=>{e.stopPropagation();const k=hit(e);held=k&&{k,id:e.pointerId};k?.classList.add('down')});
    const up=e=>{
      e.stopPropagation();
      const h=held;if(!h||h.id!==e.pointerId)return;
      held=null;h.k.classList.remove('down');
      const r=h.k.getBoundingClientRect();
      if(e.type==='pointerup'&&e.clientX>=r.left-8&&e.clientX<=r.right+8&&e.clientY>=r.top-8&&e.clientY<=r.bottom+8)act(h.k.dataset.km)
    };
    el.addEventListener?.('pointerup',up);el.addEventListener?.('pointercancel',up);
    el.addEventListener?.('click',e=>{e.stopPropagation();if(!e.detail){const k=hit(e);if(k)act(k.dataset.km)}});
    node=el;ui.appendChild(el)
  }
  // 顶部正中，跟敌人小血条同一处。有敌人时让到血条和它的状态行下面，主城让开顶栏和周目标。
  const foe=()=>{const t=G?.byId?.[G.player?.target];return !!(t&&t.alive&&t.team===1)&&!khTownField(G)};
  function place(){
    if(!node||!at.frame?.style)return;
    const town=khTownField(G),mark=foe(),week=town&&$('#khWeek'),end=week?.offsetWidth>0?week.offsetLeft+week.offsetWidth:0;
    const key=[LW,LH,SAFE.l,SAFE.r,SAFE.b,town,mark,end,open,HUD.vitals?.y,who.id].join();
    if(key===spot)return;
    spot=key;
    const x=Math.round(LW/2-W/2),y=town?end>x-8?76:40:mark?55:7;
    at.frame.style.left=x+'px';at.frame.style.top=y+'px';low=y+H;
    if(!open||!at.info?.style)return;
    // 左边让开战斗模式和自动拾取，右边让开任务文字和够得着的技能键。先往左挪，还放不下就整页缩小。
    const top=low+7,floor=(town?LH-82-(SAFE.b||0):(HUD.vitals?.y||LH-46)-24)-top;
    at.info.classList?.remove('tight');
    const lo=SAFE.l+154,room=()=>{
      const end=top+Math.min(at.info.offsetHeight||0,floor)+4,keys=town?[]:HUD.btn.filter(b=>b.y-b.r<end).map(b=>b.x-b.r-8);
      const hi=Math.min(LW-SAFE.r-178,...keys);
      return {hi,k:Math.min(1,(hi-lo)/IW)}
    };
    let {hi,k}=room();
    if(at.info.offsetHeight*k>floor){at.info.classList?.add('tight');({hi,k}=room())}
    const mid=clamp(LW/2,lo+IW*k/2,hi-IW*k/2);
    at.info.style.left=Math.round(mid-IW/2)+'px';at.info.style.top=top+'px';at.info.style.transform=k<1?'scale('+k.toFixed(3)+')':'';
    low=top+(at.info.offsetHeight||0)*k
  }
  // 半秒对一次，只改变了的字。换了装备才重画人像。
  function fill(){
    const no=who.mate()?'':who.why(),gear=who.gear?.()||[],look=[who.id,who.lv?.()||'',gear.join()].join();
    set('name',who.name);set('job',who.cls+' · AI');set('act',who.act());
    const lv=who.lv?.()||'';set('lv',lv);show('lv',!!lv);
    set('joinT',who.mate()?'离队':'邀请');
    if(at.joinI){const k=who.mate()?'part':'join';if(at.joinI.dataset.k!==k){at.joinI.dataset.k=k;at.joinI.innerHTML=IC[k]}}
    for(const k of ['join','big'])at[k]?.classList?.toggle('no',!!no);
    set('see',open?'收起':'查看');
    if(open){
      set('title',who.name);set('sub',(lv?lv+' 级 ':'')+[who.cls,who.fac,'AI'].filter(Boolean).join(' · '));
      const text=say&&say.t>G.t?say.s:who.line;
      set('say',text?'“'+text+'”':'');show('say',!!text);set('big',who.label());
      const rows=who.rows();
      if(at.rows){
        if(at.rows.childElementCount!==rows.length)at.rows.innerHTML=rows.map(r=>'<span'+(r[2]?' class="wide"':'')+'><i></i><b></b></span>').join('');
        rows.forEach(([k,v],i)=>{const e=at.rows.children?.[i];if(!e)return;for(const [q,s] of [[e.firstChild,k],[e.lastChild,v]])if(q.textContent!==String(s))q.textContent=s})
      }
    }
    if(look+open!==sig){
      if(!sig.startsWith(look))portrait(at.face,true);
      if(open){
        portrait(at.body,false);
        if(at.gear){at.gear.innerHTML=gear.filter(id=>ITEM[id]).slice(0,8).map(id=>'<canvas data-it="'+esc(id)+'" width="58" height="58"></canvas>').join('');paintIcons(at.gear)}
      }
      sig=look+open
    }
  }
  function pick(card,info=false){
    picked=true;
    if(who?.id!==card.id||game!==G){say=null;sig='';spot='';seen=false}
    if(who?.id!==card.id)open=false;
    who=card;game=G;open=open||info;born=card.alive();due=0;
    build();
    if(node){node.hidden=!visible();show('info',open);fill();place();life()}
  }
  function fold(){open=false;spot='';show('info',false);if(who){fill();place()}}
  function close(){who=null;game=null;open=false;say=null;held=null;sig=spot='';low=0;if(node)node.hidden=true}
  function leave(){close();node?.remove?.();node=null;at={}}
  function act(k){
    if(!visible())return;
    sfx('click',.6);
    if(k==='see'&&!open){open=true;spot='';show('info',true)}
    else if(k==='see'||k==='fold')return fold();
    else if(k==='join'){who.join();if(!who)return}
    else if(k==='talk'){const s=who.talk();if(s)say={s,t:G.t+4}}
    fill();place()
  }
  function life(){
    const hp=who.hp?.(),on=hp!=null;
    show('bar',on);
    if(on&&at.hp?.style){const w=Math.round(clamp(hp,0,1)*200)/2+'%';if(at.hp.style.width!==w)at.hp.style.width=w}
  }
  // 头像框自己出错只收起自己，不能把整局游戏停下来。
  function frame(now){try{follow(now)}catch(e){console.error(e);leave()}}
  function follow(now){
    if(!who)return node&&!G?leave():undefined;
    if(!G||G!==game)return leave();
    const on=visible();
    if(node&&node.hidden===on)node.hidden=!on;
    if(!on)return;
    if(born&&!who.alive())return close();
    // 从名单里点开的人可能还在远处，见过面以后走远才收。同行的人会自己赶来，不收。
    const [x,y]=W2S(...who.pos()),far=x<-150||x>LW+150||y<-120||y>LH+170;
    if(!far)seen=true;else if(seen&&!who.mate())return close();
    const tale=G.pine?.bubble;if(open&&tale&&tale.until>G.pine.t)fold();      // 剧情气泡在玩家头顶，详情让开
    life();place();
    if(now>=due||due-now>1000){due=now+500;fill()}
  }
  // 点地面、点景物都算点了别处。这一下里另选了人就不收。
  function tap(fn){picked=false;const r=fn();if(!picked&&who)close();return picked||r}
  function ring(c,z){
    if(!visible()||!who.alive())return;
    const [X,Y]=W2S(...who.pos()),r=23*z,col=who.mate()?'172,218,250':'255,246,224';
    c.save();c.beginPath();c.ellipse(X,Y,r,r*KY,0,0,TAU);
    c.fillStyle='rgba('+col+',.16)';c.fill();c.lineWidth=3.6;c.strokeStyle='rgba(20,16,12,.55)';c.stroke();
    c.lineWidth=1.8;c.strokeStyle='rgba('+col+',.96)';c.stroke();c.restore()
  }
  function speak(c){
    if(!say||!who||G!==game)return;
    if(say.t<=G.t){say=null;return}
    if(!visible())return;
    const [X,Y]=W2S(...who.pos()),z=VIEW.z,lines=say.s.match(/.{1,16}/gu)||[],h=lines.length*17+12;
    c.save();c.font='600 13px '+FONT;
    const w=Math.max(...lines.map(s=>c.measureText(s).width))+22;
    if(X<-w/2||X>LW+w/2||Y<0||Y>LH+90){c.restore();return}
    // 平时在头顶。头顶被头像框占着时挪到身侧，背向玩家的那一边。
    const top=Y-92*z-h,over=top>=low+6,[px]=W2S(G.player.x,G.player.y),right=px<=X?X+24*z+w<LW-SAFE.r-8:X-24*z-w<SAFE.l+8;
    if(open&&!over){c.restore();return}      // 详情里已经写着这一句
    const l=over?clamp(X-w/2,SAFE.l+8,LW-SAFE.r-w-8):right?X+24*z:X-24*z-w,t=over?top:Math.max(low+6,Y-44*z-h/2),tip=clamp(X,l+14,l+w-14),my=clamp(Y-40*z,t+12,t+h-12);
    rr(c,l,t,w,h,8);c.fillStyle='#102727ef';c.fill();c.lineWidth=1;c.strokeStyle='#ccb37a';c.stroke();
    c.beginPath();
    if(over){c.moveTo(tip-6,t+h-.5);c.lineTo(tip,t+h+7);c.lineTo(tip+6,t+h-.5)}
    else{const e=right?l+.5:l+w-.5,q=right?-7:7;c.moveTo(e,my-6);c.lineTo(e+q,my);c.lineTo(e,my+6)}
    c.fillStyle='#102727';c.fill();c.stroke();
    lines.forEach((s,i)=>txt(c,s,l+w/2,t+18+i*17,'600 13px '+FONT,'#fff1d0','center'));
    c.restore()
  }
  // 画布上居中的提示、横幅照旧画，被头像框挡住的往下让。
  const below=(y,pad=0)=>visible()&&node&&low?Math.max(y,low+pad):y;
  return {open:pick,close,leave,act,frame,tap,ring,speak,below,visible,get who(){return who},get info(){return !!who&&open},get node(){return node},get said(){return say?.s||''}}
})();
