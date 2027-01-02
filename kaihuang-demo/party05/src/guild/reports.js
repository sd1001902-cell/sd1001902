// 公会日报。面板只展示已结算的记录，查看战报、切页和预览阵容不会重掷结果。
const khAutoDesk=(()=>{
  const rules={fair:['提升优先','综合实际提升、出勤和掷点，也会照顾最近没拿到装备的成员。'],
    roll:['需求掷点','只有能穿且有提升的人才掷点，点数高的拿装备。'],
    dkp:['出勤积分','打倒五人本首领得 2 分，团本得 5 分。按积分出价，获胜者扣分。'],
    lead:['团长分配','团长根据提升幅度和个人判断分配，公正度会影响决定。']};
  const title=(i)=>KH_AUTO_TITLES[i]||KH_AUTO_TITLES.member;
  const button=g=>'<button id="gauto" class="btn">'+khMenuArt.icon('book')+'公会日报'+(khAutoUnread(g)?'<small style="margin-left:4px;color:#d9c08a">新</small>':'')+'</button>';
  const name=(W,i)=>esc(W.P[i]?.n||'原成员');
  const boss=b=>b==='tq_chen'?'沉渊三祝':esc(khTalkName(b));
  const face=(p,lv,n=28)=>p?socFaceCv(p.i,lv,n):'';
  const item=(id,n=27)=>ITEM[id]?'<span class="ao-item q'+ITEM[id].q+'">'+cvs('data-it="'+esc(id)+'"',n)+itName(id)+'</span>':'';
  // 小方图：副本配实景，别的配图标。
  const pic=(dg,ui='')=>'<i class="ao-pic plPic'+(dg?' pl-dg-'+dg:'')+'">'+(ui?cvs('data-ui="'+ui+'" data-col="#ffe2a0"',24):'')+'</i>';
  const banner=(dg,text)=>'<div class="ktPic plPic ao-view pl-dg-'+dg+'"><figcaption>'+text+'</figcaption></div>';
  const RULE_UI={fair:'arm',roll:'dice',dkp:'day',lead:'char'};
  const PAGE_ART={news:'book',staff:'char',policy:'quest',pending:'stash'};
  const POST_ART={vice:'mine',captain:'skill',mentor:'gear',recruit:'quest',elite:'tal',member:'char',trial:'book'};
  const date=t=>{
    const day=socDayN(socNow())-socDayN(t),d=new Date(t);
    return day===0?'今天':day===1?'昨天':(d.getMonth()+1)+' 月 '+d.getDate()+' 日';
  };
  const time=s=>Math.floor(s/60)+'分'+Math.floor(s%60)+'秒';
  const pct=n=>n>0&&n<.1?'＜0.1%':Number(n.toFixed(1))+'%';
  const act=(key,value='')=>'data-ao="'+key+'" data-v="'+esc(value)+'"';
  const btn=(key,v,text,cls='',off=false)=>'<button '+act(key,v)+' class="btn '+cls+'"'+(off?' disabled':'')+'>'+text+'</button>';
  const sub=(text,action='')=>'<div class="ao-title"><b>'+text+'</b>'+action+'</div>';
  const note=text=>'<div class="ao-note">'+text+'</div>';
  const grid=(aside,body)=>'<div class="ao-grid"><aside class="scroll">'+aside+'</aside><article class="scroll">'+body+'</article></div>';
  const selected=(k,v,a,text)=>'<button '+act(k,v)+' aria-pressed="'+(v===a)+'">'+text+'</button>';
  const applyLink=g=>{
    const n=g.app?.d===socDayN(socNow())?g.app.list.length:0;
    return n?btn('apply','',n+' 份入会申请') :btn('world','','去世界频道招人');
  };
  const insignia=(g,n)=>cvs('data-emb="'+g.e+'|'+g.c+'|'+guildLv(g)+'"',n);
  const chair=()=>KhPlate.pic({bg:'hall',look:KhPlate.me(),cap:'会长'});
  const top=(page,g,n,back)=>'<div class="gl-bar ao-bar">'+(back?btn('page','news','‹ 返回'):'<button class="btn" id="gback">返回</button>')+
    [['news','公会日报'],['staff','成员任命'],['policy','出团规则'],...(n?[['pending',(KH_LEGEND_ON?'橙装待分 ':'橙武封存 ')+n]]:[])].map(([k,text])=>
      '<button '+act('page',k)+' class="tab'+(page===k?' on':'')+'">'+khMenuArt.icon(PAGE_ART[k])+text+'</button>').join('')+
    '<span class="gl-sign">'+esc(g.n)+'</span></div>';
  function summary(r){
    const kills=r.fights.filter(f=>f.win).length,
      wipes=r.fights.reduce((n,f)=>n+f.tries.length-(f.win?1:0),0),
      got=r.fights.reduce((n,f)=>n+f.loot.filter(x=>x.i!=null).length,0);
    return kills+' 击杀　'+wipes+' 团灭　'+got+' 件收获';
  }
  const outcome=r=>esc((r.why||'').replace(/^击杀 \d+ 个首领，团灭 \d+ 次。/,''));
  function news(W,g,a){
    const {team,lead,dg,why,fallback,heroic}=khAutoPreview(W,g),ready=!!(dg&&lead&&!why);
    const active=a.five||a.raid,plan=[a.five?'五人本':'',a.raid?'团本':''].filter(Boolean).join('、');
    let aside='<div class="ao-mast">'+insignia(g,40)+'<div><b>'+(active?'每晚 21:30':'暂停自主出团')+'</b><small>'+(plan||'可在出团规则中开启')+'</small></div></div>';
    if(active)aside+=note((a.raid&&a.five?'优先组团本，22:00 仍缺人就改打五人本。':'没组齐就等到 22:00 再试。')+'每天限一场，离线补记近 14 天。');
    if(active)aside+='<div class="ao-now">'+(ready?
      banner(dg,(heroic?'英雄 · ':'')+esc(DUNGEON[dg].n))+'<small>'+name(W,lead.p.i)+' 可带 '+team.length+' 人队</small>'+(fallback?'<small>团本 · '+esc(fallback)+'</small>':''):
      esc(why||'人还没到齐'))+'</div>';
    if(ready)aside+=btn('preview',dg,'现在召集','ao-go');
    else if(!active)aside+=btn('page','policy','调整规则','ao-go');
    else if(a.day!==socDayN(socNow())&&!G)aside+=btn('page','news','刷新阵容');
    if(a.pending.length&&KH_LEGEND_ON)aside+=btn('page','pending','橙装待分 '+a.pending.length,'ao-warm');
    aside+='<div class="ao-recruit">'+applyLink(g)+'</div>';
    let body='';
    if(!a.reports.length){
      body='<div class="ao-start">'+chair()+'<div><b>等第一份战报</b>'+
        '<div>五人本　1 坦、1 治疗、3 输出</div><div>十人团　2 坦、2 治疗、6 输出</div>'+
        '<small>十人团可请 1～2 位满级外援。建议招满 25～30 位满级成员，更容易成团。</small>'+
        '<small>会长不用到场，个人进度和奖励独立结算。</small>'+
        (g.mem.length?btn('page','staff','挑选团长','ao-go'):'')+'</div></div>';
    }else{
      let day;
      for(const r of a.reports){
        const d=socDayN(r.t),D=DUNGEON[r.dg],last=r.fights.at(-1);
        if(d!==day){body+='<div class="ao-date">'+date(r.t)+'</div>';day=d}
        body+='<button '+act('report',r.t)+' class="ao-entry">'+
          '<time>'+khLifeClock(r.t)+'</time>'+pic(D?r.dg:'',D?'':'five')+'<span class="ao-expand"><b>'+(D?(r.heroic?'英雄 · ':'')+esc(D.n):'未能出发')+'</b>'+
          (last?'　'+summary(r):'')+'<small>'+outcome(r)+'</small></span>'+
          '<span class="ao-flag">'+(last?(last.win?'<span class="ao-ok">击败 '+boss(last.boss)+'</span>':'<em>'+boss(last.boss)+' 剩 '+pct(last.left)+'</em>'):'未成团')+
          '<small>'+(r.lead!=null?name(W,r.lead)+' · ':'')+(r.manual?'会长召集':'自主召集')+'</small></span><span>›</span></button>';
      }
    }
    const events=(g.chronicle||[]).slice(0,15),now=socNow();
    const portrait=(p,n)=>face(p,socLv(W,p,now),n);
    const pairs=new Map();
    for(const m of g.mem){
      const p=W.P[m.i],link=khBondList(g,p)[0];
      if(!link)continue;
      const q=link.p;
      pairs.set(khBondKey(p.i,q.i),'<div class="ao-duo"><span>'+portrait(p,28)+portrait(q,28)+'</span>'+
        '<span class="ao-expand">'+esc(p.n)+'、'+esc(q.n)+'</span><small>'+esc(link.label)+'</small></div>');
      if(pairs.size===6)break;
    }
    const notes=events.map(e=>{
      const p=W.P[e.ids?.[0]];
      return '<div class="ao-row"><time>'+khLifeClock(e.t)+'</time>'+(p&&khLifeMember(g,p)?portrait(p,25):insignia(g,25))+
        '<span class="ao-expand">'+esc(khPalNewsText(e.x))+'</span></div>';
    }).join('');
    const who=g.mem.filter(m=>W.P[m.i]).sort((a,b)=>(W.P[b.i].train?.t||0)-(W.P[a.i].train?.t||0)).slice(0,8);
    const updates=who.map(m=>{
      const p=W.P[m.i],lv=socLv(W,p,now);
      return '<button class="ao-row" '+act('card',p.i)+'>'+face(p,lv,32)+'<span class="ao-expand"><b>'+esc(p.n)+'</b>'+
        '<small>'+lv+' 级 '+clsN(p.c)+' · <span style="color:'+khLifeColor(m)+'">'+khLifeMood(m)+'</span></small></span></button>';
    }).join('');
    body+=sub('成员近况')+(updates?'<div class="ao-people">'+updates+'</div>':note('还没有成员。'))+
      (pairs.size?sub('熟人搭档')+'<div class="ao-pairs">'+[...pairs.values()].join('')+'</div>':'')+
      sub('公会日志')+(notes||note('还没有新消息'));
    return grid(aside,body);
  }
  const roster=q=>[q.dg,!!q.heroic,q.lead?.p.i,...q.team.map(u=>[u.p.i,u.tree,u.role])].join('|');
  function preview(W,g,a,u){
    const q=khAutoPreview(W,g),{team,lead,dg,why}=q;
    if(why||!dg||!lead||u.dg!==dg)return note(esc(why||'可用阵容已变，请回日报重新召集。'));
    const aside=banner(dg,(q.heroic?'英雄 · ':'')+esc(DUNGEON[dg].n))+note(name(W,lead.p.i)+' 带队 · '+rules[a.rule][0])+
      note('确认后立即模拟并结算，用掉今日唯一一次机会。会长进度不受影响。')+
      '<button class="btn ao-go" '+act('run',dg)+' data-roster="'+esc(roster(q))+'">确认出发</button>'+btn('page','news','再等等');
    return grid(aside,sub('出发名单　'+team.length+' 人')+team.map(({p,lv,role,tree,guest})=>
      '<button class="ao-row" '+act('card',p.i)+'>'+face(p,lv)+'<b class="ao-expand">'+esc(p.n)+(guest?' · 外援':p.i===lead.p.i?' · 团长':'')+'</b><small>'+lv+' 级 '+clsN(p.c)+' · '+esc(TREE[p.c][tree].n)+'</small><span class="role r-'+role+'">'+ROLE_N[role]+'</span></button>').join(''));
  }
  function chat(W,r){
    return r.chat.map(row=>{
      const p=row.s>=0&&W.P[row.s],lv=p&&r.team.find(m=>m.i===row.s)?.lv;
      return '<div class="ao-talk"><time>'+khLifeClock(row.t)+'</time>'+(p?face(p,lv||socLv(W,p,socNow()),26):'')+
        '<span class="ao-expand">'+(row.s>=0?'<b>'+name(W,row.s)+'</b>　':'')+esc(row.x)+'</span></div>';
    }).join('')||note('这次没有对话记录。');
  }
  function detail(W,r,u){
    const last=r.fights.at(-1);
    let aside='<div class="ao-date">'+date(r.t)+'　'+khLifeClock(r.t)+'</div>'+(DUNGEON[r.dg]?banner(r.dg,(r.heroic?'英雄 · ':'')+esc(DUNGEON[r.dg].n)):sub('未能出发'));
    if(last)aside+='<div>'+(r.lead!=null?name(W,r.lead)+' 带队':'')+' · '+(rules[r.rule]?.[0]||'')+'</div>'+note(summary(r));
    aside+=note(outcome(r));
    const highlights=(r.highlights||[]).map(x=>note(esc(x))).join('');
    if(!last)return grid(aside,sub('公会频道')+chat(W,r)+highlights);
    const sections=[['fight','战斗','pow'],['loot','掉落','bag'],['dmg','伤害','skill'],['heal','治疗','hp'],['chat','频道','chat']];
    aside+='<div class="ao-select ao-nav">'+sections.map(([k,t,ic])=>selected('section',k,u.section,
      cvs((k==='chat'?'data-soc':'data-ui')+'="'+ic+'" data-col="#ffe2a0"',20)+t)).join('')+'</div>';
    let body='';
    if(u.section==='chat')body=chat(W,r);
    else if(u.section==='loot'){
      for(const f of r.fights){
        if(!f.loot.length)continue;
        body+=sub(boss(f.boss));
        for(const x of f.loot){
          const got=x.i!=null;
          body+='<div class="ao-row"><span class="ao-expand">'+item(x.id)+'<small>'+esc(x.why)+'</small>'+
            (got&&ITEM[x.old]?'<small>替换 '+item(x.old,20)+'</small>':'')+'</span>'+
            (got?btn('card',x.i,name(W,x.i)):x.key&&CH.guild.auto.pending.some(e=>e.key===x.key)?khSealed(x.id)?'<small>封存中</small>':btn('page','pending','分配橙装','ao-warm'):'')+'</div>';
        }
      }
      if(!body)body=note('这趟没有掉落装备。');
    }else if(u.section==='dmg'||u.section==='heal'){
      const key=u.section,sorted=r.team.slice().sort((a,b)=>b[key]-a[key]),max=sorted[0]?.[key]||1;
      body+=sub(key==='dmg'?'总伤害':'总治疗','<small>含团灭场次</small>');
      for(const m of sorted){
        const p=W.P[m.i];
        body+='<button class="ao-row" '+act('card',m.i)+'>'+face(p,m.lv)+'<span class="ao-expand"><b>'+name(W,m.i)+(m.guest?' · 外援':'')+'</b>　'+ROLE_N[m.role]+
          '<small>'+esc(TREE[p?.c]?.[m.tree]?.n||'')+' · 装等 '+m.tier+' · 倒地 '+m.dead+' 次</small></span>'+
          '<span class="ao-value">'+num(m[key])+'<i style="width:'+Math.round(100*m[key]/max)+'%;background:'+(key==='heal'?'#80ba8b':'#cd7d5c')+'"></i></span></button>';
      }
    }else{
      for(const f of r.fights){
        body+='<section class="ao-boss">'+(MOB[f.boss]?cvs('data-mob="'+esc(f.boss)+'"',58,51):'')+
          '<div class="ao-expand">'+sub(boss(f.boss),f.win?'<span class="ao-ok">'+(f.first?'公会首杀':'击杀')+'</span>':'<em>最低剩余 '+pct(f.left)+'</em>')+
          f.tries.map((x,j)=>'<div class="ao-try"><time>第 '+(j+1)+' 次　'+time(x.seconds)+'</time><span>'+(x.left>0?'<em>剩 '+pct(x.left)+'</em>':'<span class="ao-ok">击杀</span>')+'　'+esc(x.why||'')+'</span></div>').join('')+'</div></section>';
      }
    }
    return grid(aside,body+(u.section==='fight'&&highlights?sub('公会近况')+highlights:''));
  }
  function staff(W,g,u){
    const members=g.mem.filter(m=>W.P[m.i]),now=socNow();
    if(!members.length)return grid('<div class="ao-hall">'+chair()+'</div>',
      '<div class="ao-empty">'+insignia(g,42)+'<b>还没有成员</b>先邀请伙伴入会，再挑人带团。'+applyLink(g)+'</div>');
    const sort=Object.keys(KH_AUTO_TITLES);
    members.sort((a,b)=>sort.indexOf(a.office||'member')-sort.indexOf(b.office||'member'));
    const m=members.find(m=>m.i===u.id)||members[0],p=W.P[m.i],lv=socLv(W,p,now),apt=khAutoApt(W,p,m);
    const aside=members.map(v=>{
      const q=W.P[v.i],lvl=socLv(W,q,now);
      return selected('person',v.i,m.i,face(q,lvl,26)+'<span class="ao-expand"><b>'+esc(q.n)+'</b><small>'+lvl+' 级 '+clsN(q.c)+'</small></span><small>'+esc(title(v.office))+'</small>');
    }).join('');
    const post=u.post||m.office||'member',before=['vice','captain','mentor','recruit'].includes(post)&&members.find(v=>v.office===post&&v!==m);
    const roles={vice:'团长缺席时优先代班',captain:'优先带十人团本',mentor:'优先带五人本',recruit:'协助物色新成员，入会仍由你批准',elite:'优先参加活动',member:'按天赋和队伍需要入选',trial:'老成员优先，空缺时补位'};
    const body='<div class="ao-row ao-who"><span class="ktPic plPic pl-'+KhPlate.side('hall')+'">'+cvs('data-look="'+khLookOf(p,lv)+'"',78,92)+'</span><span class="ao-expand"><b>'+esc(p.n)+' · '+title(m.office)+'</b><small>'+esc(SOC_PERS[p.p].n)+'　出勤 '+(m.autoRuns||0)+' 次 · 带团 '+(m.autoLed||0)+' 次</small></span>'+
      btn('card',m.i,'资料')+'</div><div class="ao-apt">'+
      [['领导',apt.command],['战术',apt.tactics],['公正',apt.fair],['责任',apt.duty],['人缘',apt.pop]].map(([key,n])=>'<span>'+key+'<b>'+n+'</b></span>').join('')+'</div>'+
      '<div class="ao-select ao-office">'+sort.map(k=>selected('post',k,post,khMenuArt.icon(POST_ART[k])+title(k))).join('')+'</div>'+
      '<div class="ao-row"><span class="ao-expand">'+roles[post]+(before?'<small>将接替 '+name(W,before.i)+'，原任回到会员。</small>':'')+'</span>'+
      btn('office',m.i,'确认任命','ao-warm',post===(m.office||'member'))+'</div>';
    return grid('<div class="ao-select ao-members">'+aside+'</div>',body);
  }
  function policy(g,a){
    const options=[
      ['five','五人本','关闭后暂停成员自行刷本掉装，野外练级照常。'],
      ['raid','十人团本','周一重置。普通、英雄分别记会员周锁，不占会长进度。每团本每周击败 4 位不同首领，可补 1 件已击败首领的普通套装。'],
      ['heroic','英雄出团','普通优先。开启十人团本并打完本团普通八王后，全员满级、平均装等达到 57 可挑战英雄。仍保留会长首杀设置。'],
      ['first','自主首杀','允许成员打尚未击败过的团本首领。首杀记在公会名下。'],
      ['legend','自动分橙装','关闭后新掉落的可用橙装交由会长分配。'],
      ['recruit','招募官推荐','招募官可推荐新成员，入会由你审批。']
    ];
    const aside=sub('装备分配')+'<div class="ao-select ao-rules">'+Object.keys(rules).map(k=>selected('rule',k,a.rule,cvs('data-ui="'+RULE_UI[k]+'" data-col="#ffe2a0"',20)+'<span>'+rules[k][0]+'</span>')).join('')+'</div>'+note(rules[a.rule][1])+
      sub('团本进度')+khAutoProgress(g).map(({dg,n,done,hero})=>'<div class="ao-prog">'+pic(dg)+'<span><b>'+esc(DUNGEON[dg].n)+'</b><small>普通 '+done+'/'+n+' · 英雄 '+hero+'/'+n+'</small></span></div>').join('');
    const art={five:['tiangui'],raid:['youdu'],heroic:['night'],first:['','skull'],legend:['','il'],recruit:['','char']};
    return grid(aside,options.filter(([k])=>KH_LEGEND_ON||k!=='legend').map(([k,t,s])=>'<button class="ao-row" '+act('toggle',k)+' role="switch" aria-checked="'+!!a[k]+'">'+pic(...art[k])+'<span class="ao-expand"><b>'+t+'</b><small>'+s+'</small></span>'+
      '<span class="ao-switch">'+(a[k]?'开启':'关闭')+'</span></button>').join(''));
  }
  function pending(W,g,a,u){
    const q=a.pending.find(x=>x.key===u.key)||a.pending[0],eligible=khAutoChoices(W,g,q.key);
    const aside='<div class="ao-select ao-members">'+a.pending.map(x=>selected('item',x.key,q.key,item(x.id)+'<small>'+date(x.t)+'</small>')).join('')+'</div>';
    let body=sub(item(q.id,32),'<small>'+boss(q.boss)+' · '+date(q.t)+' '+khLifeClock(q.t)+'</small>');
    if(khSealed(q.id))return grid(aside,body+note('橙色武器本赛季封存，暂不分配。装备和在场名单都留着，解封后再分。'));
    body+=note('仅列出当时在场、现在换装仍有提升的成员。');
    for(const x of eligible){
      const chosen=u.key===q.key&&u.id===x.i;
      body+='<div class="ao-row">'+face(W.P[x.i],x.lv)+'<span class="ao-expand"><b>'+name(W,x.i)+'</b><small>原装备　'+(ITEM[x.old]?item(x.old,22):'空位')+'</small></span>'+btn(chosen?'award':'choose',x.i,chosen?'确认分配':'选此人',chosen?'ao-warm':'')+'</div>';
    }
    if(!eligible.length)body+=note('没有可换装的出勤会员，可以结束分配。')+btn(u.close?'award':'close','',u.close?'确认结束':'结束分配');
    if(u.close||u.key===q.key&&u.id!=null)body+=btn('page','pending','取消选择');
    return grid(aside,body);
  }
  function html(W,g){
    const a=khAutoState(g),u=SOCU.ao||{},r=a.reports.find(r=>r.t===u.t);
    const page=u.page==='pending'&&!a.pending.length?'news':u.page||'news';
    const body=page==='staff'?staff(W,g,u):page==='policy'?policy(g,a):page==='pending'?pending(W,g,a,u):
      r?detail(W,r,u):u.dg?preview(W,g,a,u):news(W,g,a);
    return top(page,g,a.pending.length,r||u.dg)+body;
  }
  function wire(B){
    const open=(u={},keep=0)=>{
      const aside=B.querySelector?.('.ao-grid aside'),body=B.querySelector?.('.ao-grid article');
      const y=aside?.scrollTop||0,z=body?.scrollTop||0;
      SOCU.gv='auto';SOCU.ao=u;buildSoc();
      if(keep&&aside)B.querySelector('.ao-grid aside').scrollTop=y;
      if(keep===2&&body)B.querySelector('.ao-grid article').scrollTop=z;
    };
    const newsPage=()=>{if(khAutoUnread(CH.guild))khAutoAction('read');open()};
    for(const el of B.querySelectorAll('#gauto'))el.onclick=()=>{sfx('click');newsPage()};
    if(SOCU.gv!=='auto')return;
    const g=CH.guild,u=SOCU.ao||{},a=khAutoState(g);
    const held=a.pending.find(q=>q.key===u.key)||a.pending[0];
    for(const el of B.querySelectorAll('[data-ao]'))el.onclick=()=>{
      if(CH.guild!==g||SOCU.gv!=='auto'||SOCU.ao&&SOCU.ao!==u)return;
      const {ao:k,v}=el.dataset;
      sfx('click');
      if(k==='page'){if(v==='news')newsPage();else open({page:v})}
      if(k==='world'){SOCU.gv='';SOCU.tab='w';buildSoc()}
      if(k==='apply'){SOCU.gv='app';buildSoc()}
      if(k==='card')socCard(+v);
      if(k==='preview')open({dg:v});
      if(k==='run'){
        const q=khAutoPreview(SAVE.soc,g);
        if(q.why||roster(q)!==el.dataset.roster){toast('阵容有变，请重新召集');open();return}
        if(khAutoAction('run')){
          if(khAutoUnread(CH.guild))khAutoAction('read');
          open({t:CH.guild.auto.reports[0]?.t,section:'fight'});
        }else open();
      }
      if(k==='report')open({t:+v,section:'fight'});
      if(k==='section')open({...u,section:v},1);
      if(k==='toggle'||k==='rule'){
        if(khAutoAction('set',k==='rule'?'rule':v,k==='rule'?v:!a[v]))open(u,2);
      }
      if(k==='person')open({page:'staff',id:+v},1);
      if(k==='post')open({...u,post:v},2);
      if(k==='office'&&khAutoAction('office',+v,u.post))open({page:'staff',id:+v});
      if(k==='item')open({page:'pending',key:v},1);
      if(k==='choose'||k==='close')open({page:'pending',key:held.key,id:k==='close'?null:+v,close:k==='close'},2);
      if(k==='award'&&held?.key===u.key&&khAutoAction('award',u.key,v===''?null:+v))open({page:CH.guild.auto.pending.length?'pending':'news'});
    };
  }
  return {button,html,wire};
})();
const khAutoButton=khAutoDesk.button,khAutoHtml=khAutoDesk.html,khAutoWire=khAutoDesk.wire;
if(typeof document!=='undefined')document.head.insertAdjacentHTML('beforeend',`<style>
#sbody .ghead #gauto{display:flex;align-items:center;gap:4px;margin-left:0;white-space:nowrap;color:#f9d998;border-color:#897043;background:var(--kt-plank)}
#sbody .ghead>div:first-of-type{min-width:0}
#sbody .ghead h3{text-overflow:ellipsis;overflow:hidden}
#sbody .ghead #gapp{display:flex;align-items:center;gap:5px}
#sbody .ao-bar{padding-bottom:1px;gap:4px}
#sbody .ao-bar .btn{min-height:36px;font-size:13px;color:#ebdab9;border-color:#796044;border-radius:4px;background:var(--kt-plank)}
#sbody .ao-bar .tab{display:flex;align-items:center;gap:5px;padding:8px;white-space:nowrap}
#sbody :is(#gauto,.ao-bar,.ao-office) .kaGlyph{flex:none;width:20px;height:20px;pointer-events:none}
#sbody .ao-bar .gl-sign{min-width:0}
#sbody:has(>.ao-grid){padding:6px 10px 10px;background:var(--kt-wood)}
.ao-grid{display:grid;grid-template-columns:35% minmax(0,1fr);gap:8px;flex:1;min-height:0;margin-top:6px;color:#e4dac5;font-size:13px;line-height:1.5;font-variant-numeric:tabular-nums}
.ao-grid>aside,.ao-grid>article{min-width:0;overflow-x:hidden;overscroll-behavior:contain;overflow-wrap:anywhere;padding:8px 11px 12px;border:1px solid #7a5c38;border-radius:4px;background:var(--kt-silk);box-shadow:inset 0 0 14px #0009}
.ao-grid small,.ao-note{display:block;color:#cbbb9f;font-size:13px}
.ao-pic{flex:none;display:grid;place-items:center;width:46px;height:40px;border:1px solid #8a6236;border-radius:4px;background-color:#241a12;background-size:cover;background-position:50% 12%}
.ao-pic:not([class*=pl-dg]){background-image:radial-gradient(#5f4c33,#1d1610)}
.ao-view{position:relative;inset:auto;width:auto;height:92px;margin:2px 0 7px;background-position:50% 16%!important}
.ao-now .ao-view{height:64px}
.ao-who .ktPic{position:relative;inset:auto;flex:none;width:76px;height:78px;display:flex;align-items:flex-end;justify-content:center}
.ao-who .ktPic canvas{position:relative;inset:auto;width:64px!important;height:76px!important;object-fit:contain;filter:drop-shadow(0 3px 4px #000a)}
.ao-grid b,.ao-grid strong{color:#eed8a7;font:600 14px/1.4 var(--serif)}
.ao-grid em{color:#ee9d80;font-style:normal}
.ao-grid button{touch-action:pan-x pan-y}
.ao-grid button:active{filter:brightness(1.2);background-color:#674c3055}
.ao-grid .btn{font-size:13px;min-height:36px;padding:5px 11px;color:#ebdab9;border-color:#796044;border-radius:4px;background:var(--kt-plank)}
.ao-grid>aside>.btn{margin:2px 4px 3px 0}
.ao-grid .ao-go{color:#ffe9b8;background:var(--kt-lacquer);border-color:#d9a45a}
.ao-grid .ao-warm,.ao-select [aria-pressed=true]{background:linear-gradient(90deg,#5c4429,#2c2015);border-color:#ffd27c;color:#ffe7b8}
.ao-ok{color:#8bce96}
.ao-grid canvas{flex:none}
.ao-grid canvas[data-sf]{border:1px solid #806844;border-radius:50%;background:radial-gradient(#655437,#241d13)}
.ao-mast,.ao-row,.ao-title,.ao-entry,.ao-talk,.ao-try,.ao-boss,.ao-date,.ao-members button,.ao-prog{display:flex;align-items:center;gap:8px}
.ao-mast{padding:3px 0 6px;border-bottom:1px solid #80633d70}
.ao-mast b{font-size:16px;letter-spacing:1px}
.ao-note{margin:6px 0}
.ao-recruit{margin-top:6px;padding-top:8px;border-top:1px solid #6e553b65}
.ao-now{margin-bottom:6px;color:#ddcda9}
.ao-empty{min-height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:7px;text-align:center;line-height:1.75}
.ao-empty b{font-size:16px}
.ao-start{display:flex;align-items:center;gap:12px;padding:3px 0 8px}
.ao-start>div{flex:1;min-width:0}
.ao-start b{display:block;font-size:17px;margin-bottom:4px}
.ao-start small{margin-top:4px;line-height:1.4}
.ao-start .btn{margin-top:6px}
.ao-start .ktPic,.ao-hall .ktPic{position:relative;inset:auto;flex:none;width:31%;height:172px;max-width:160px}
.ao-hall .ktPic{width:100%;margin:auto;height:100%;min-height:140px;max-width:none}
.ao-hall{height:100%}
.ao-grid :is(.ao-hall,.ao-start) .plHero canvas{width:100%!important;height:100%!important;object-position:50% 100%}
.ao-people{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(143px,100%),1fr));column-gap:9px}
.ao-people button{min-width:0}
.ao-people b,.ao-members b{display:block;white-space:normal;overflow-wrap:anywhere;text-wrap:balance}
.ao-duo{display:flex;align-items:center;gap:8px;min-height:40px;padding:3px 2px;border-bottom:1px solid #62503b63}
.ao-duo>span:first-child{display:flex}
.ao-duo canvas+canvas{margin-left:-5px}
.ao-duo small{color:#d3ad6b}
.ao-item{display:inline-flex;max-width:100%;min-width:0;vertical-align:middle;align-items:center;gap:6px;text-align:left}
.ao-item canvas{border:1px solid currentColor;border-radius:4px;background:radial-gradient(#433426,#15110d)}
.ao-grid small .ao-item{margin-left:2px}
.ao-expand{flex:1;min-width:0}
.ao-title{justify-content:space-between;min-height:27px;padding:2px 0}
.ao-title>b{font-size:15px}
.ao-grid article>.ao-title{margin:6px 0 2px;gap:10px}
.ao-grid article>.ao-title:after{content:'';height:1px;flex:1;background:linear-gradient(90deg,#8c693d,transparent);order:1}
.ao-grid article>.ao-title>small{order:2}
.ao-row,.ao-entry,.ao-talk{width:100%;text-align:left;border-bottom:1px solid #62503b63;padding:6px 2px;min-height:43px}
.ao-date{color:#d5b36f;font:600 13px var(--serif);letter-spacing:1px;margin:6px 0 1px}
.ao-date:after{content:'';flex:1;height:1px;background:linear-gradient(90deg,#665131,transparent)}
.ao-date:before{content:'';width:5px;height:5px;background:#cfab60;transform:rotate(45deg);margin-left:3px}
.ao-grid time{flex:none;color:#d0b185;font-size:13px}
.ao-flag{text-align:right;max-width:34%}
.ao-select{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px}
.ao-select button{border:1px solid #55442f;min-height:36px;padding:4px 2px;border-radius:4px;color:#dccbae;background:#1b1814;font-size:13px}
.ao-rules button{display:flex;align-items:center;justify-content:center;gap:4px;min-height:40px}
.ao-members{grid-template-columns:minmax(0,1fr)}
.ao-members button{text-align:left;border-color:transparent;border-bottom-color:#53432e;background:none;gap:6px;padding:4px}
.ao-members button[aria-pressed=true]{box-shadow:inset 2px 0 #d5ac61}
.ao-members small{flex:none}
.ao-select.ao-office{grid-template-columns:repeat(4,minmax(0,1fr));margin:4px 0;gap:3px}
.ao-office button,.ao-nav button{display:flex;gap:4px;align-items:center;justify-content:center;background:none;border-color:transparent;border-bottom-color:#715735}
.ao-office button[aria-pressed=true],.ao-nav button[aria-pressed=true]{box-shadow:inset 0 -2px #e6bc77}
.ao-grid .btn:disabled{opacity:.54;filter:saturate(.4);box-shadow:none}
.ao-apt{display:flex;justify-content:space-between;padding:8px 5px;color:#cdbca0;font-size:13px;text-align:center}
.ao-apt b{display:block;letter-spacing:1px;color:#e8c681;font:600 15px var(--num)}
.ao-switch{border:1px solid #725b45;display:flex;gap:5px;align-items:center;flex:none;border-radius:20px;padding:3px 9px;color:#c7ae9c}
.ao-switch:before{content:'';width:8px;height:8px;border-radius:50%;background:currentColor}
.ao-row[aria-checked=true] .ao-switch{color:#9bd09f;border-color:#628257;background:#2c472931}
.ao-prog{border-top:1px solid #64543870;padding:5px 0}
.ao-prog b{font-size:14px}
.ao-boss,.ao-try,.ao-talk{align-items:flex-start}
.ao-boss{padding:6px 0;border-bottom:1px solid #594934}
.ao-boss canvas{background:radial-gradient(#58402c,#1a1410);border:1px solid #635036;border-radius:3px}
.ao-try{padding:2px 0}
.ao-talk{min-height:32px}
.ao-talk b{color:#9acf95}
.ao-value{min-width:27%;text-align:right;color:#edce96;font:600 13px var(--num)}
.ao-value i{display:block;margin:2px 0 0 auto;height:4px}
@media(max-width:720px),(max-height:410px){
  .ao-who .ktPic{width:60px;height:62px}
  .ao-who .ktPic canvas{width:51px!important;height:60px!important}
  .ao-apt{padding:4px 2px}
}
@media(max-width:670px){
  .ao-grid>aside,.ao-grid>article{padding:5px 6px 12px}
  .ao-row,.ao-entry,.ao-boss,.ao-try,.ao-members button{gap:5px}
  .ao-grid .btn{padding:5px 8px}
  #sbody .ao-bar .tab{gap:3px;font-size:13px;padding:8px 6px}
  #sbody :is(#gauto,.ao-bar,.ao-office) .kaGlyph{width:17px;height:17px}
  .ao-start{gap:8px;line-height:1.4}
  .ao-start .ktPic{width:29%;height:145px}
  .ao-start small,.ao-people small{font-size:12px}
  .ao-start b{font-size:15px}
  .ao-people{column-gap:6px}
  .ao-office button{gap:2px}
  .ao-members [data-ao=item]{flex-wrap:wrap}
  .ao-members [data-ao=item] small{margin-left:33px}
}
</style>`);

