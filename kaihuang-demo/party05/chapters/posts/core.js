/* 据点任务。四章共用一套，照着经典的走法：
   到据点找头顶「！」的人，这一轮的事一次接完；打怪为主，偶尔采集、探路；头顶变「？」就回去一次交完，再领着去下一个据点。
   据点做完约到本章经验的一半多，剩下的靠野外打怪和多打几趟副本。
   这里管进度、奖励、任务栏和窗口。摆人、摆怪、带路由各章自己做，见 chapters/posts/README.md。
   名册写在 chapters/posts/book-*.js，用 KhPosts.define 登记。存档只有 ch.posts[章]={i 第几个据点, w 第几轮, on 接了没, n 各项计数, at 正盯着哪项}。 */
const KhPosts=(()=>{
  const BOOK={},DEFAULT_X={kill:1.5,boss:3,pick:2,look:1.5,dungeon:0};
  const define=(chap,def)=>{BOOK[chap]=def};
  const book=chap=>BOOK[chap];
  // 按等级该在哪一章。满级停在最后一章。
  const chapOf=ch=>Object.keys(BOOK).find(k=>ch.lv<BOOK[k].to)||Object.keys(BOOK).at(-1);
  // 走完这章、等级也早过了下一章的，直接指去现在该去的那张图。
  const onward=(chap,ch)=>{const k=chapOf(ch);if(ch.lv>=LV_CAP)return {...BOOK[k].end,far:1};return k!==chap&&ch.lv>=BOOK[chap].to+10?{t:'去'+BOOK[k].n+'做任务',s:'点一下传过去',far:1}:ch.lv>=BOOK[chap].to&&/级开放/.test(BOOK[chap].end.s||'')?{...BOOK[chap].end,s:'点一下带你过去'}:BOOK[chap].end};
  function leap(ch){
    const k=chapOf(ch),id={south:'waste',qing:'marsh',youshan:'youshan',zhuolu:'zhuolu'}[k];
    if(view(k,ch).phase==='end')return ch.lv>=LV_CAP?enterCity():WorldAtlas.open();
    return Journey.warp(ch.khWayBack?.id===id&&Journey.previous()?'resume':id)
  }
  const chain=(chap,ch)=>{const p=BOOK[chap].posts;return Array.isArray(p)?p:p[ch.fac==='star'?'star':'seal']};
  const plain=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
  // 老角色按等级对号入座。已经过了本章的等级就算走完。
  function seat(chap,ch){
    const list=chain(chap,ch);
    if(!list.length||ch.lv>=BOOK[chap].to)return list.length;
    const k=list.findIndex(p=>ch.lv<p.lv[1]);
    return k<0?list.length-1:k
  }
  function state(chap,ch){
    const all=plain(ch.posts)?ch.posts:(ch.posts={v:1}),len=chain(chap,ch).length;
    let s=all[chap];
    if(!plain(s)||!Number.isInteger(s.i)||s.i<0||s.i>len)s=all[chap]={i:seat(chap,ch),w:0,on:0,n:{}};
    const waves=chain(chap,ch)[s.i]?.waves.length||0;
    if(!Number.isInteger(s.w)||s.w<0||s.w>=Math.max(1,waves)){s.w=0;s.on=0;s.n={}}
    if(!plain(s.n))s.n={};
    s.on=s.on?1:0;
    return s
  }
  const need=j=>j.k==='look'||j.k==='boss'?1:j.n;
  const worth=(chap,j,post)=>{const L=j.lv||post.lv[0];return Math.round(mobXp(L,L)*(j.x??DEFAULT_X[j.k])*(BOOK[chap].k||1))};
  /* 现在走到哪。phase：
     offer 有事可接（NPC 头顶！） work 正在做 turnin 做完了该交（头顶？） end 本章据点走完或等级已够 */
  // 副本还没到进门等级。同一轮有别的能做就先指别的。
  const gated=(ch,j)=>j.k==='dungeon'&&ch.lv<DUNGEON[j.dg].min?DUNGEON[j.dg].min:0;
  // 新版在原轮末尾补上沿途目标。已接任务的老存档仍以当时的委托结算。
  function currentJobs(s,wave){
    return s.on&&s.route!==1?wave.jobs.filter(j=>!j.route):wave.jobs
  }
  function view(chap,ch){
    const s=state(chap,ch),B=BOOK[chap],list=chain(chap,ch),post=list[s.i]||null,past=ch.lv>=B.to;
    // 老存档里据点和副本都交完了，等级还差一点的：指去门口再打一趟，升到了自然就走完。现在最后一轮交差会补到本章等级，见 rest。
    if(!post&&!past&&list.length){
      const last=list.at(-1),d=last.waves.flatMap(w=>w.jobs).filter(j=>j.k==='dungeon').sort((a,b)=>(b.lv||0)-(a.lv||0))[0];
      if(d){
        const j={...d,id:'again',n:1,x:0,t:'再打一趟'+DUNGEON[d.dg].n,have:0,need:1,ok:false,worth:0};
        return {chap,phase:'work',post:last,wave:{say:'',done:'',wait:'还没到 '+B.to+' 级，接着打。',jobs:[d]},jobs:[j],n:B.n,at:j,again:true}
      }
    }
    // 等级已经到顶：没接的不再催；接了副本任务却一趟没打的，也直接指去下一章。
    const wave=post?.waves[s.w],assigned=post&&currentJobs(s,wave);
    const gate=assigned&&assigned.every(j=>j.k==='dungeon');
    if(!post||past&&(s.on?gate&&!Object.values(s.n).some(n=>n>0):s.w===0||gate))return {chap,phase:'end',post:null,jobs:[],n:B.n,end:onward(chap,ch)};
    const jobs=assigned.map(j=>{
      const all=need(j),have=s.on?Math.min(all,s.n[j.id]|0):0;
      return {...j,have,need:all,ok:s.on===1&&(have>=all||j.k==='dungeon'&&have>0&&past),worth:worth(chap,j,post)}
    });
    const phase=!s.on?'offer':jobs.every(j=>j.ok)?'turnin':'work';
    return {chap,phase,post,wave,jobs,n:B.n,at:jobs.find(j=>j.id===s.at&&!j.ok)||jobs.find(j=>!j.ok&&!gated(ch,j))||jobs.find(j=>!j.ok)||null}
  }
  // 该往哪走：{who:NPC} 或 {job}
  function goal(v){return v.phase==='offer'||v.phase==='turnin'?{post:v.post,npc:v.post.npc,zone:v.post.zone,at:v.post.npc.at}:v.phase==='work'?{post:v.post,job:v.at,zone:v.at.zone||v.post.zone,at:v.at.at}:null}
  const mark=v=>v.phase==='offer'?'!':v.phase==='turnin'?'?':v.phase==='work'?'…':'';
  function accept(chap,ch){const s=state(chap,ch);if(s.on)return false;s.on=1;s.route=1;s.n={};delete s.at;return true}
  // 加计数。返回这一下有没有算上，刚好做满时 full 为真，整轮做满时 all 为真。
  function hit(chap,ch,id,n=1){
    const v=view(chap,ch),j=v.jobs.find(j=>j.id===id);
    if(!j||v.phase!=='work'||j.ok)return null;
    const s=state(chap,ch);
    s.n[id]=Math.min(j.need,(s.n[id]|0)+n);
    const all=view(chap,ch).phase==='turnin';
    return {job:j,have:s.n[id],need:j.need,full:s.n[id]>=j.need,all}
  }
  // 打死一只普通怪。精英（k:'boss'）不走这里，由各章认出是自己放的那只后调 hit(章,角色,任务编号)。
  // 带 trip 的只在特色地方算数：水下、井下、云上打的，或者化身打的。各章传进来现在在哪。
  function kill(chap,ch,mob,trip=''){
    const j=view(chap,ch).jobs.find(j=>j.k==='kill'&&!j.ok&&j.mobs.includes(mob)&&(j.trip||'')===trip)||trip&&view(chap,ch).jobs.find(j=>j.k==='kill'&&!j.ok&&!j.trip&&j.mobs.includes(mob));
    return j?hit(chap,ch,j.id):null
  }
  // 正在找的怪，给自动战斗挑目标用。没有打怪的事要做时返回 null。
  function prey(chap,ch){
    const v=view(chap,ch);if(v.phase!=='work')return null;
    // 特色地方的怪，人到了那里、变了身才算眼下要打的（host.trip(任务) 说了算）
    const h=HOSTS[chap],can=j=>j.k==='kill'&&!j.ok&&(!j.trip||!!h?.trip?.(j));
    const at=v.at&&can(v.at)?[v.at]:v.jobs.filter(can);
    return at.length?[...new Set(at.flatMap(j=>j.mobs))]:null
  }
  function gear(ch,gift,post){
    if(!gift?.gear)return '';
    if(ITEM[gift.gear])return gift.gear;
    if(gift.gear==='weapon'&&ch.lv<10&&ITEM['b_q5_'+CLS[ch.cls].wt])return 'b_q5_'+CLS[ch.cls].wt;
    const id=greenFor(ch.cls,gift.gear,gift.t??tierOf(post.lv[1]));
    return id&&ITEM[id]&&mayEquip(ch,ITEM[id])?id:''
  }
  // 本章最后一轮交差，经验至少补到本章的等级。章末副本打完说好的两趟就够，不用再刷。
  function rest(v,ch){
    const list=chain(v.chap,ch),last=list.at(-1),to=BOOK[v.chap].to;
    if(v.post!==last||v.wave!==last.waves.at(-1))return 0;
    let n=-ch.xp;for(let i=ch.lv;i<to;i++)n+=xpNeed(i);return n
  }
  function prize(v,ch){
    const g=v.wave.gift||{};
    return {xp:ch.lv>=LV_CAP?0:Math.max(rest(v,ch),v.jobs.reduce((n,j)=>n+j.worth,0)),gold:g.gold||0,pot:g.pot||0,item:gear(ch,g,v.post)}
  }
  function turnin(chap,ch){
    const v=view(chap,ch);if(v.phase!=='turnin')return null;
    const s=state(chap,ch),r=prize(v,ch);
    s.on=0;s.n={};delete s.at;delete s.route;
    if(s.w+1<v.post.waves.length)s.w++;else{s.w=0;s.i++;r.left=v.post}
    r.next=view(chap,ch);return r
  }
  // 副本打通。五人本普通、秘境都算。没来得及接的也自动补上，不白打。
  function clear(dg){
    if(!CH)return;
    for(const chap in BOOK){
      let v=view(chap,CH);
      const j=v.jobs.find(j=>j.k==='dungeon'&&j.dg===dg);
      if(!j||v.again)continue;
      if(v.phase==='offer')accept(chap,CH);
      const r=hit(chap,CH,j.id);
      if(r)feed(j.t+(r.all?'　打够了，回去找'+v.post.npc.name:r.full?'　打完了':'　还剩 '+(r.need-r.have)+' 趟'),'#ffd766')
    }
  }
  /* —— 任务栏 —— 每项一行，一眼看清要干什么。row.id 供点按时认是哪一项 */
  function lines(chap,ch,walking=''){
    const v=view(chap,ch),P=v.post;
    if(v.phase==='end')return [{txt:v.end?.t||'本章据点已走完',id:'end'},...(v.end?.s?[{txt:v.end.s,id:'end',dim:1}]:[])];
    const head={txt:(walking?'赶路 · ':'')+P.name,id:'head',head:1};
    if(v.phase==='offer')return [head,{txt:'！找'+P.npc.name+(state(chap,ch).w?'接任务':'，接任务'),id:'npc',mark:'!'}];
    if(v.phase==='turnin')return [head,{txt:'？回去找'+P.npc.name+'交任务',id:'npc',mark:'?',done:true}];
    return [head,...v.jobs.map(j=>({txt:j.t+(!j.ok&&gated(ch,j)?'　'+gated(ch,j)+' 级开放':j.ok?(j.need>1?'　'+j.have+' / '+j.need:'　已完成'):j.k==='dungeon'&&!v.again?'　还剩 '+(j.need-j.have)+' 趟':j.need>1?'　'+j.have+' / '+j.need:''),id:j.id,done:j.ok,on:v.at?.id===j.id}))]
  }
  function focus(chap,ch,id){const v=view(chap,ch),j=v.jobs.find(j=>j.id===id&&!j.ok);if(!j)return false;state(chap,ch).at=id;return true}
  /* —— 窗口 —— host 由各章给：
     {chap, go() 带去当前目标, save(), stop() 停下寻路, award?({xp,gold,item,pot,source}) 自己结算就给这个, after?() 关窗后刷新界面} */
  const face=id=>MOB[id]?'data-mob="'+id+'"':'data-ui="skull"';
  const JOB_ART={kill:j=>face(j.mobs[0]),boss:j=>face(j.mob),pick:j=>'data-ui="'+(j.icon||'herb')+'"',look:()=>'data-ui="map"',dungeon:()=>'data-ui="dg"'};
  const jobRow=j=>'<li class="kpJob'+(j.ok?' ok':'')+(j.k==='boss'?' elite':'')+'"><span class="kpFace">'+cvs(JOB_ART[j.k](j),36)+'</span><b>'+esc(j.t)+'</b>'+
    (j.ok?'<i class="kpTick" aria-label="做完了"></i>':'<i>'+(j.need>1?'<em>'+j.have+'</em> / '+j.need:'')+'</i>')+'</li>';
  function prizeHTML(r){
    const it=r.item&&ITEM[r.item],a=[];
    if(r.xp)a.push('<li>'+cvs('data-ui="xp"',22)+'<small>经验</small><b>'+num(r.xp)+'</b></li>');
    if(r.gold)a.push('<li>'+cvs('data-ui="gold"',22)+'<small>金币</small><b>'+r.gold+'</b></li>');
    if(r.pot)a.push('<li>'+cvs('data-ui="pot"',22)+'<small>药水</small><b>'+r.pot+'</b></li>');
    return '<div class="kpPrize">'+(it?'<div class="kpItem q'+it.q+'">'+cvs('data-it="'+r.item+'"',40)+'<span><b class="q'+it.q+'">'+esc(khLegendView(it,CH).n)+'</b><small>'+SLOT_N[it.slot]+'</small></span></div>':'')+
      (a.length?'<ul class="kpGain">'+a.join('')+'</ul>':'')+'</div>'
  }
  const npcLook=n=>n.cls+'|'+n.race+'|'+(FAC.star.races.includes(n.race)?'star':'seal');
  const SEAL={turnin:'交差',leave:'启程'};
  function show(v,html,btns){
    const n=v.post.npc;
    PAUSED=true;
    KhPlate.page(n.title?n.name+' · '+n.title:n.name,{bg:v.post.bg||'camp',look:npcLook(n),seal:SEAL[v.phase]||'任务',cap:v.post.name},html,btns,'kpPage kp-'+v.phase);
    KhPosts.dress($('#pbody'),v.chap,v.post);
    khKeepRolling(btns.close)
  }
  function shut(host,then){uiShow('');PAUSED=false;ACC=0;LAST=performance.now();host.after?.();then?.()}
  // 场上的主角自己带着药水数，不同步的话下一拍会把刚发的盖回去。
  const sip=ch=>{if(ch===CH&&G?.player&&ch.pot>G.player.pot)G.player.pot=ch.pot};
  // 任务给的装备去了哪，交差那行字里说清楚
  const PUT={worn:' · 已穿上',bag:' · 放进背包',full:' · 背包满了，在待领取'};
  function pay(host,ch,r){
    if(host.award){host.award(r);sip(ch);return}
    ch.gold+=r.gold;if(r.pot){ch.pot=Math.min(POT_MAX,ch.pot+r.pot);sip(ch)}
    const got=gainXp(ch,r.xp);
    const put=r.item?khQuestWear(ch,r.item,r.source):'';
    if(put==='worn'&&G)syncHero();
    if(got.up)onLevelUp();
    feed('任务完成'+(got.v?'　经验 +'+num(got.v):'')+(r.gold?'　金币 +'+r.gold:'')+(put?'　'+ITEM[r.item].n+PUT[put]:''),'#ffd766')
  }
  // 站在 NPC 面前时调用。该接就接，该交就交，交完有下一轮的顺手接上。
  function talk(host){
    const ch=CH,chap=host.chap,v=view(chap,ch);
    if(v.phase==='end')return false;
    host.stop?.();
    const close=()=>shut(host),btn=(t,fn,big)=>({t,big,fn});
    if(v.phase==='offer'){
      const b=[btn('接下',()=>{accept(chap,ch);host.save?.();sfx('quest');shut(host,()=>host.go?.())},true),btn('稍后',close)];b.close=close;
      show(v,'<p class="kpSay">'+esc(v.wave.say)+'</p><ul class="kpJobs">'+v.jobs.map(jobRow).join('')+'</ul>'+prizeHTML(prize(v,ch)),b)
    }else if(v.phase==='turnin'){
      const b=[btn('交任务',()=>{
        const r=turnin(chap,ch);if(!r)return close();
        pay(host,ch,{...r,source:v.post.name});host.save?.();sfx('quest');
        const x=r.next;
        if(x.phase==='offer'&&!r.left)return talk(host);
        if(r.left)return leave(host,v,x);
        close()
      },true)];b.close=close;
      show(v,'<p class="kpSay">'+esc(v.wave.done)+'</p><ul class="kpJobs">'+v.jobs.map(jobRow).join('')+'</ul>'+prizeHTML(prize(v,ch)),b)
    }else{
      const b=[btn('继续',()=>shut(host,()=>host.go?.()),true),btn('关闭',close)];b.close=close;
      show(v,'<p class="kpSay">'+esc(v.wave.wait||'还差一些，做完再来找我。')+'</p><ul class="kpJobs">'+v.jobs.map(jobRow).join('')+'</ul>',b)
    }
    return true
  }
  // 一张带实景的路牌：下一站是哪、找谁。本章走完就指下一章。
  function roadSign(chap,x){
    if(x.phase!=='end'){
      const p=x.post,n=p.npc;
      return '<div'+KhPosts.backdrop(chap,p,'kpNext')+'>'+cvs('data-look="'+npcLook(n)+'" data-bust="1"',74)+'<span><small>下一站</small><b>'+esc(p.name)+'</b><i>找'+esc(n.name)+(n.title?' · '+esc(n.title):'')+'</i></span></div>'
    }
    const to=KhPosts.CHAPS[KhPosts.CHAPS.indexOf(chap)+1],q=to&&BOOK[to]?.posts,p=(Array.isArray(q)?q:q?.seal)?.[0];
    return '<div'+KhPosts.backdrop(p?to:chap,p||{id:'end',bg:'gate'},'kpNext')+'>'+cvs('data-ui="map"',54)+'<span><small>'+esc(x.n)+'走完了</small><b>'+esc(x.end?.t||'去更远的地方')+'</b>'+(x.end?.s?'<i>'+esc(x.end.s)+'</i>':'')+'</span></div>'
  }
  // 一个据点做完，指下一站。
  function leave(host,v,x){
    const close=()=>shut(host),end=x.phase==='end';
    const b=[{t:end?'知道了':'出发',big:true,fn:()=>shut(host,()=>{if(!end)host.go?.()})}];b.close=close;
    show({...v,phase:'leave'},'<p class="kpSay">'+esc(v.post.next||'这边没事了。')+'</p>'+roadSign(host.chap,x),b)
  }
  /* —— 任务页 —— 菜单里的「任务」。各章把它塞进自己的任务页：html=KhPosts.pageHTML(章,CH)，画好后 KhPosts.bindPage(el,host,关菜单的函数)。
     上半是行军图：本章据点按先后连成一条路，走过的盖勾，正在的亮着，没到的淡着。下半是这一轮的事和奖励。 */
  function roadMap(chap,v,s,list){
    const n=list.length,end=v.phase==='end',B=BOOK[chap],at=end?n:Math.min(s.i,n-1),X=i=>(i+.5)/n*100,Y=i=>i%2?37:58;
    // 路是一条弯弯的线，走过的那段描实
    const line=k=>{let d='M'+X(0)+' '+Y(0);for(let i=1;i<=k;i++){const m=(X(i-1)+X(i))/2;d+='C'+m+' '+Y(i-1)+' '+m+' '+Y(i)+' '+X(i)+' '+Y(i)}return d};
    const spots=list.map((p,i)=>'<li class="'+(i<at?'done':i===at?'on':'')+'" style="left:'+X(i)+'%;top:'+Y(i)+'%"><span'+KhPosts.backdrop(chap,p,'kpSpot')+'></span><b>'+esc(p.name)+'</b><i>'+Math.floor(p.lv[0])+'–'+Math.floor(p.lv[1])+' 级</i></li>').join('');
    return '<header class="kpMap" style="background-image:url('+KhPosts.chart(chap)+')"><h3>'+esc(B.n)+'<small>'+B.from+'–'+B.to+' 级</small></h3>'+
      (n?'<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="'+line(n-1)+'"/>'+(at>0?'<path class="went" d="'+line(Math.min(at,n-1))+'"/>':'')+'</svg><ol class="kpRoad">'+spots+'</ol>':'')+'</header>'
  }
  function pageHTML(chap,ch){
    const v=view(chap,ch),s=state(chap,ch),list=chain(chap,ch),n=v.post?.npc,meet=v.phase==='offer'||v.phase==='turnin';
    const btn='<button class="ktRed kpGo" data-kp="go">'+(meet?'去找'+esc(n.name):v.phase==='work'?'带我去':'世界地图')+'</button>';
    return '<div class="kpBook ktFrame">'+roadMap(chap,v,s,list)+'<section class="kpNow ktLeaf">'+
      (v.phase==='end'?'<div class="kpOver">'+cvs('data-ui="map"',44)+'<span><b>'+esc(v.end?.t||v.n+'的据点走完了')+'</b>'+(v.end?.s?'<small>'+esc(v.end.s)+'</small>':'')+'</span></div>'+btn:
        '<div class="kpTodo"><h4>'+cvs('data-look="'+npcLook(n)+'" data-bust="1"',34)+'<span>'+esc(v.post.name)+'<small>'+esc(n.name)+(v.phase==='turnin'?' · 做完了，回去交':v.phase==='offer'?' · 有事找你':'')+'</small></span></h4><ul class="kpJobs">'+v.jobs.map(jobRow).join('')+'</ul></div>'+
        '<div class="kpPay">'+prizeHTML(prize(v,ch))+btn+'</div>')+'</section></div>'
  }
  function bindPage(el,host,shutMenu){
    const b=el.querySelector('[data-kp="go"]');if(b)b.onclick=()=>{sfx('click');shutMenu?.();host.go?.()}
  }
  /* —— 各章登记自己 —— attach(章,host)。here() 给出当前这张图归谁管，自动升级测试和副本回来都靠它。 */
  const HOSTS={};
  const attach=(chap,host)=>{
    const go=host.go;
    HOSTS[chap]=Object.assign(host,{chap,go(id){return onward(chap,CH)?.far&&view(chap,CH).phase==='end'?leap(CH):go.call(host,id)}})
  };
  const here=()=>Object.values(HOSTS).find(h=>h.on())||null;
  // 小地图上目标是人的时候画 ！ 或 ？，是别的就返回空，照旧画圈。
  // 自动战斗问：眼下任务要打哪几种怪。没有打怪任务就是 null。
  const hunt=()=>{const h=CH&&here();return h?prey(h.chap,CH):null};
  const badge=()=>{const h=CH&&here(),k=h?mark(view(h.chap,CH)):'';return k==='…'?'':k};
  // 存档校验用
  function check(p){
    if(p===undefined)return true;
    if(!plain(p))return false;
    return Object.entries(p).every(([k,s])=>k==='v'||plain(s)&&Number.isInteger(s.i)&&s.i>=0&&s.i<99&&Number.isInteger(s.w)&&s.w>=0&&s.w<99&&(s.on===0||s.on===1)&&(s.route===undefined||s.route===1)&&
      plain(s.n)&&Object.values(s.n).every(n=>Number.isInteger(n)&&n>=0&&n<1000)&&(s.at===undefined||typeof s.at==='string'))
  }
  return {define,book,chapOf,leap,chain,seat,state,view,goal,mark,accept,hit,kill,prey,prize,turnin,clear,lines,focus,talk,pageHTML,bindPage,attach,here,hunt,badge,check,worth,PUT}
})();
