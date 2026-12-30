/* 据点任务。四章共用一套，照着经典的走法：
   到据点找头顶「！」的人，这一轮的事一次接完；打怪为主，偶尔采集、探路；头顶变「？」就回去一次交完，再领着去下一个据点。
   据点做完约到本章八成等级，最后两成靠打一两趟副本。
   这里管进度、奖励、任务栏和窗口。摆人、摆怪、带路由各章自己做，见 chapters/posts/README.md。
   名册写在 chapters/posts/book-*.js，用 KhPosts.define 登记。存档只有 ch.posts[章]={i 第几个据点, w 第几轮, on 接了没, n 各项计数, at 正盯着哪项}。 */
const KhPosts=(()=>{
  const BOOK={},DEFAULT_X={kill:1.5,boss:3,pick:2,look:1.5,dungeon:0};
  const define=(chap,def)=>{BOOK[chap]=def};
  const book=chap=>BOOK[chap];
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
  function view(chap,ch){
    const s=state(chap,ch),B=BOOK[chap],list=chain(chap,ch),post=list[s.i]||null,past=ch.lv>=B.to;
    if(!post||past&&!s.on&&s.i>=0&&(s.w===0||post.waves[s.w].jobs.every(j=>j.k==='dungeon')))return {chap,phase:'end',post:null,jobs:[],n:B.n,end:B.end};
    const wave=post.waves[s.w];
    const jobs=wave.jobs.map(j=>{
      const all=need(j),have=s.on?Math.min(all,s.n[j.id]|0):0;
      return {...j,have,need:all,ok:s.on===1&&(have>=all||j.k==='dungeon'&&have>0&&past),worth:worth(chap,j,post)}
    });
    const phase=!s.on?'offer':jobs.every(j=>j.ok)?'turnin':'work';
    return {chap,phase,post,wave,jobs,n:B.n,at:jobs.find(j=>j.id===s.at&&!j.ok)||jobs.find(j=>!j.ok)||null}
  }
  // 该往哪走：{who:NPC} 或 {job}
  function goal(v){return v.phase==='offer'||v.phase==='turnin'?{post:v.post,npc:v.post.npc,zone:v.post.zone,at:v.post.npc.at}:v.phase==='work'?{post:v.post,job:v.at,zone:v.at.zone||v.post.zone,at:v.at.at}:null}
  const mark=v=>v.phase==='offer'?'!':v.phase==='turnin'?'?':v.phase==='work'?'…':'';
  function accept(chap,ch){const s=state(chap,ch);if(s.on)return false;s.on=1;s.n={};delete s.at;return true}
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
  function kill(chap,ch,mob){
    const j=view(chap,ch).jobs.find(j=>j.k==='kill'&&!j.ok&&j.mobs.includes(mob));
    return j?hit(chap,ch,j.id):null
  }
  // 正在找的怪，给自动战斗挑目标用。没有打怪的事要做时返回 null。
  function prey(chap,ch){
    const v=view(chap,ch);if(v.phase!=='work')return null;
    const at=v.at?.k==='kill'?[v.at]:v.jobs.filter(j=>j.k==='kill'&&!j.ok);
    return at.length?[...new Set(at.flatMap(j=>j.mobs))]:null
  }
  function gear(ch,gift,post){
    if(!gift?.gear)return '';
    if(ITEM[gift.gear])return gift.gear;
    if(gift.gear==='weapon'&&ch.lv<10&&ITEM['b_q5_'+CLS[ch.cls].wt])return 'b_q5_'+CLS[ch.cls].wt;
    const id=greenFor(ch.cls,gift.gear,gift.t??tierOf(post.lv[1]));
    return id&&ITEM[id]&&mayEquip(ch,ITEM[id])?id:''
  }
  function prize(v,ch){
    const g=v.wave.gift||{};
    return {xp:ch.lv>=LV_CAP?0:v.jobs.reduce((n,j)=>n+j.worth,0),gold:g.gold||0,pot:g.pot||0,item:gear(ch,g,v.post)}
  }
  function turnin(chap,ch){
    const v=view(chap,ch);if(v.phase!=='turnin')return null;
    const s=state(chap,ch),r=prize(v,ch);
    s.on=0;s.n={};delete s.at;
    if(s.w+1<v.post.waves.length)s.w++;else{s.w=0;s.i++;r.left=v.post}
    r.next=view(chap,ch);return r
  }
  // 副本打通。五人本普通、秘境都算。没来得及接的也自动补上，不白打。
  function clear(dg){
    if(!CH)return;
    for(const chap in BOOK){
      let v=view(chap,CH);
      const j=v.jobs.find(j=>j.k==='dungeon'&&j.dg===dg);
      if(!j)continue;
      if(v.phase==='offer')accept(chap,CH);
      const r=hit(chap,CH,j.id);
      if(r)feed(j.t+'　'+r.have+' / '+r.need+(r.all?'　回去找'+v.post.npc.name:''),'#ffd766')
    }
  }
  /* —— 任务栏 —— 每项一行，一眼看清要干什么。row.id 供点按时认是哪一项 */
  function lines(chap,ch,walking=''){
    const v=view(chap,ch),P=v.post;
    if(v.phase==='end')return [{txt:v.end?.t||'本章据点已走完',id:'end'},...(v.end?.s?[{txt:v.end.s,id:'end',dim:1}]:[])];
    const head={txt:(walking?'赶路 · ':'')+P.name,id:'head',head:1};
    if(v.phase==='offer')return [head,{txt:'！找'+P.npc.name+(state(chap,ch).w?'接任务':'，接任务'),id:'npc',mark:'!'}];
    if(v.phase==='turnin')return [head,{txt:'？回去找'+P.npc.name+'交任务',id:'npc',mark:'?',done:true}];
    return [head,...v.jobs.map(j=>({txt:j.t+(j.need>1?'　'+j.have+' / '+j.need:j.ok?'　已完成':''),id:j.id,done:j.ok,on:v.at?.id===j.id}))]
  }
  function focus(chap,ch,id){const v=view(chap,ch),j=v.jobs.find(j=>j.id===id&&!j.ok);if(!j)return false;state(chap,ch).at=id;return true}
  /* —— 窗口 —— host 由各章给：
     {chap, go() 带去当前目标, save(), stop() 停下寻路, award?({xp,gold,item,pot,source}) 自己结算就给这个, after?() 关窗后刷新界面} */
  const JOB_ART={kill:j=>'data-mob="'+j.mobs[0]+'"',boss:j=>'data-mob="'+j.mob+'"',pick:j=>'data-ui="'+(j.icon||'leaf')+'"',look:()=>'data-ui="map"',dungeon:()=>'data-ui="dg"'};
  const jobRow=j=>'<li class="kpJob'+(j.ok?' ok':'')+'">'+cvs(JOB_ART[j.k](j),34)+'<b>'+esc(j.t)+'</b><i>'+(j.ok?'✓':j.need>1?j.have+' / '+j.need:'')+'</i></li>';
  function prizeHTML(r){
    const a=[];
    if(r.xp)a.push('经验 +'+num(r.xp));
    if(r.gold)a.push('金币 +'+r.gold);
    if(r.pot)a.push('药水 +'+r.pot);
    return '<p class="kpPrize">'+(r.item?cvs('data-it="'+r.item+'"',30)+'<b>'+esc(ITEM[r.item].n)+'</b>':'')+'<span>'+a.join('　')+'</span></p>'
  }
  const npcLook=n=>n.cls+'|'+n.race+'|'+(FAC.star.races.includes(n.race)?'star':'seal');
  function show(v,html,btns){
    const n=v.post.npc;
    PAUSED=true;
    KhPlate.page(n.title?n.name+' · '+n.title:n.name,{bg:v.post.bg||'forge',look:npcLook(n),seal:v.phase==='turnin'?'交差':'任务',cap:v.post.name},html,btns,'kpPage');
    khKeepRolling(btns.close)
  }
  function shut(host,then){uiShow('');PAUSED=false;ACC=0;LAST=performance.now();host.after?.();then?.()}
  function pay(host,ch,r){
    if(host.award)return host.award(r);
    ch.gold+=r.gold;if(r.pot)ch.pot=Math.min(POT_MAX,ch.pot+r.pot);
    const got=gainXp(ch,r.xp);
    if(r.item)khQuestStore(ch,r.item,r.source);
    if(got.up)onLevelUp();
    feed('任务完成'+(got.v?'　经验 +'+num(got.v):'')+(r.gold?'　金币 +'+r.gold:''),'#ffd766')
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
  // 一个据点做完，指下一站。
  function leave(host,v,x){
    const close=()=>shut(host),end=x.phase==='end';
    const b=[{t:end?'知道了':'出发',big:true,fn:()=>shut(host,()=>{if(!end)host.go?.()})}];b.close=close;
    show({...v,phase:'offer'},'<p class="kpSay">'+esc(v.post.next||'这边没事了。')+'</p>'+(end?'':'<p class="kpNext">下一站　<b>'+esc(x.post.name)+'</b>　找 '+esc(x.post.npc.name)+'</p>'),b)
  }
  /* —— 任务页 —— 菜单里的「任务」。各章把它塞进自己的任务页：html=KhPosts.pageHTML(章,CH)，画好后 KhPosts.bindPage(el,host,关菜单的函数)。 */
  function pageHTML(chap,ch){
    const v=view(chap,ch),s=state(chap,ch),list=chain(chap,ch);
    return '<div class="kpBook"><ol class="kpRoad">'+list.map((p,i)=>'<li class="'+(i<s.i||v.phase==='end'?'done':i===s.i?'on':'')+'"><b>'+esc(p.name)+'</b><i>'+p.lv.join('–')+' 级</i></li>').join('')+'</ol>'+
      (v.phase==='end'?'<p class="kpSay">'+esc(v.end?.t||'')+'</p>':'<ul class="kpJobs">'+v.jobs.map(jobRow).join('')+'</ul>'+prizeHTML(prize(v,ch)))+
      '<button class="btn" data-kp="go">'+(v.phase==='offer'||v.phase==='turnin'?'去找'+esc(v.post.npc.name):v.phase==='work'?'带我去':'世界地图')+'</button></div>'
  }
  function bindPage(el,host,shutMenu){
    const b=el.querySelector('[data-kp="go"]');if(b)b.onclick=()=>{sfx('click');shutMenu?.();host.go?.()}
  }
  /* —— 各章登记自己 —— attach(章,host)。here() 给出当前这张图归谁管，自动升级测试和副本回来都靠它。 */
  const HOSTS={};
  const attach=(chap,host)=>{HOSTS[chap]=Object.assign(host,{chap})};
  const here=()=>Object.values(HOSTS).find(h=>h.on())||null;
  // 存档校验用
  function check(p){
    if(p===undefined)return true;
    if(!plain(p))return false;
    return Object.entries(p).every(([k,s])=>k==='v'||plain(s)&&Number.isInteger(s.i)&&s.i>=0&&s.i<99&&Number.isInteger(s.w)&&s.w>=0&&s.w<99&&(s.on===0||s.on===1)&&
      plain(s.n)&&Object.values(s.n).every(n=>Number.isInteger(n)&&n>=0&&n<1000)&&(s.at===undefined||typeof s.at==='string'))
  }
  return {define,book,chain,seat,state,view,goal,mark,accept,hit,kill,prey,prize,turnin,clear,lines,focus,talk,pageHTML,bindPage,attach,here,check,worth}
})();
