  // 组队只在集合石里编辑。候选人会轮换，甲乙两份名册与申请缓存、普通五人本完全独立。
  const ksOn = () => typeof KS_ON!=='undefined' && KS_ON;
  const ksWP = i => socWorld()?.P[i];
  const ksFace = (p,w) => socFaceCv(p.i,LV_CAP,w);
  const ksApps = () => CH.keystone ? ksApplicants() : [];
  const ksKey = ix=>'ks_'+ix;
  function kinds(q){
    const list=[['five','五人本'],['raid','团本'],...(ksOn()?[['ks','秘境']]:[])];
    return '<div class="ms-kind" role="group" aria-label="组队类别">'+list.map(([k,n])=>button('kind',k,n,q.kind===k?'ms-on':'')).join('')+'</div>';
  }
  function setKind(q,k){
    if(k==='ks'){
      if(!ksOn())return;
      q.kind=k;q.modal='';q.hint='';q.ksTab='apps';
      if(ksOpen(CH)){
        ksSync(CH);
        if(ksRivalSync(CH,socWorld()))saveGame();
        if(ksGift())q.hint='送你一块 2 层镇石，可以直接开组，也可以申请低层的车';
        ksRoster(q,readPlans().pickKS===1?1:0);
      }
      return;
    }
    const ids=DG_LIST.filter(id=>!!DUNGEON[id].raid===(k==='raid')),last=readPlans().last;
    const id=ids.includes(last)?last:ids.filter(x=>!locked(x,q.heroic)).pop()||ids[0];
    q.kind=k;roster(q,id,readPlans()['pick'+sizeOf(id)]===1?1:0);
  }
  function ksResetPick(q,tab){
    q.ksTab=tab;q.ksPage=0;q.ksSel=null;q.ksRole='';q.ksSwap=-1;q.ksPrompt=null;q.ksChoice=null;
  }
  function ksRoster(q,ix){
    ksResetPick(q,'apps');
    if(q.K)q.hint='';
    const raw=readPlans()[ksKey(ix)];
    q.K={ix,ksDraft:true,S:slots(5),B:lineUp(5,raw),D:{lv:LV_CAP,min:LV_CAP,raid:1},drafts:{}};
    if(Array.isArray(raw)&&raw.filter(Boolean).length>q.K.B.filter(m=>m&&!m.self).length)
      q.hint='职责有变，冲突的队友未上阵，原队保留到下次编辑';
  }
  function ksStore(q,hint){
    const K=q.K,a=CH.meetStone||(CH.meetStone={});
    a[ksKey(K.ix)]=K.B.map(m=>m&&!m.self?manual(m):null);
    a.pickKS=K.ix;
    const ok=saveGame();
    q.hint=ok?hint:'存档未写入，请检查存储空间再保存';
    return ok;
  }
  function ksMember(a){
    const p=ksWP(a.i);
    if(!p||p.f!==CH.fac)return null;
    const m={n:p.n,c:p.c,r:p.r,x:socSkill(p),o:0,id:p.i,rep:a.rep,sp:defaultSpec(p.c,p.n)};
    m.src=khInviteMine(m)?'guild':'world';return m;
  }
  function ksTravelers(q,refresh=false){
    const K=q.K;
    if(!K.visitors||refresh){
      pool(K,refresh);
      // 旅人按自己的初装参战。与模拟世界同名的角色由申请名单处理。
      K.visitors=K.pool.filter(m=>m.id===undefined&&!K.B.some(b=>same(m,b)))
        .sort((a,b)=>b.il-a.il);
    }
    return K.visitors;
  }
  function ksAdapt(m,r){
    if(!m||!r||role(m)===r)return m;
    const sp=TREE[m.c].findIndex((t,j)=>specRole(m.c,j)===r);
    return sp<0?null:{...m,sp};
  }
  function ksList(q){
    if(q.ksTab==='find')return ksGroups().map(gr=>({gr}));
    const list=q.ksTab==='apps'?ksApps().map(a=>({a,m:ksMember(a),key:'a'+a.i})):
      ksTravelers(q).map((m,i)=>({m,key:'v'+i}));
    return list.flatMap(x=>{
      const on=q.K.B.find(b=>!b?.self&&same(b,x.m)),m=on||ksAdapt(x.m,q.ksRole);
      return !m||q.ksRole&&role(m)!==q.ksRole?[]:[{...x,m,on:!!on}];
    });
  }
  function ksPicked(q){
    const s=q.ksSel;if(!s)return null;
    if(s==='self')return {self:true};
    if(s[0]==='c'){const gr=ksGroups().find(g=>'c'+g.id===s);return gr?{gr}:null}
    if(s[0]==='m'){
      const j=+s.slice(1),m=q.K.B[j];return m&&!m.self?{m,j}:null;
    }
    const x=ksList(q).find(a=>a.key===s);if(!x)return null;
    const j=q.K.B.findIndex(b=>!b?.self&&same(x.m,b));
    return {...x,j,m:j>=0?q.K.B[j]:q.ksChoice||x.m};
  }
  function ksSelect(q,v){
    q.ksPrompt=null;q.ksChoice=null;q.ksSel=v;
    if(v&&(v[0]==='m'||v==='self')){
      q.ksSwap=-1;q.ksRole='';
      if(q.ksTab==='find')q.ksTab='apps';
    }
  }
  function ksSeat(q,m){
    const K=q.K,r=role(m),j=q.ksSwap;
    return j>=0&&K.S[j].r===r&&!K.S[j].self?j:vacancy(K,r);
  }
  function ksAssign(q,x,j){
    const K=q.K,m=x.m,s=K.S[j];
    if(!s||s.self||!m||role(m)!==s.r||K.B.some(b=>same(b,m)))return;
    const old=K.B[j];K.B[j]=manual(m);ksSelect(q,'m'+j);
    ksStore(q,m.n+(old?' 替换了 '+old.n:' 已入队')+' · 已保存');
  }
  // 固定队和候选在换主修时都按当前职责显示。姓名、职业与进本时相同，不在旧档增加字段。
  function ksSpecLine(m,r){
    const style=r==='tank'&&!m.self?ksTankStyle(m)+'型·':'';
    return fcol(r,specName(m))+'·'+style+classShort(m);
  }
  function ksTeamCol(q){
    const {S,B,ix}=q.K;
    const head=[0,1].map(i=>button('ksteam',i,teamN(i),ix===i?'ms-on':'')).join('')+
      button('ksimport','','导入五人队','',false,'选普通五人本甲队或乙队，保留队员和主修');
    const cards=S.map((s,j)=>{
      const m=B[j],mark=marker(s,5),bar='<i style="background:'+clr[s.r]+'"></i>';
      const id=m?(m.self?'self':'m'+j):'';
      if(!m)return button('ksseat',j,bar+'<span class="ms-plus">＋</span><span>'+fcol(s.r,mark)+'<small>选人入队</small></span>','ms-row ms-free'+(q.ksSwap===j?' ms-sel':''),false,mark);
      const il=m.self?m.il:khGuildOutfit(m,LV_CAP,true).il;
      return button('kssel',id,bar+face(q,m)+'<span><b>'+esc(m.n)+(m.self?' · 我':'')+'</b><small>'+ksSpecLine(m,s.r)+'</small></span>'+
        '<em>'+fcol(s.r,mark)+'<small>装等 '+il+'</small></em>','ms-row'+(q.ksSel===id||q.ksSwap===j?' ms-sel':''));
    }).join('');
    return '<section class="ms-team"><div class="ms-filter ks-tabs">'+head+'</div><div class="ms-slots">'+cards+'</div></section>';
  }
  function ksAppRow(q,x){
    const {m,a,key,on}=x,r=role(m),il=khGuildOutfit(m,LV_CAP,true).il;
    const tag=a?'<span class="kstag '+a.tag+'">'+KS_APP_TAG[a.tag]+'</span>':'';
    return button('kssel',key,face(q,m)+'<span><b>'+esc(m.n)+' '+tag+'</b><small>'+ksSpecLine(m,r)+'</small></span>'+
      '<em><b'+(il>=50?' style="color:#ffd272"':'')+'>装等 '+il+'</b><small'+(on?' style="color:#9fe0a0">已收':'>'+(a?'分 '+a.score:esc(crewRep(m))))+'</small></em>','ms-row'+(q.ksSel===key?' ms-sel':''));
  }
  function ksListCol(q){
    const tabs=[['apps','来申请'],['visitors','旅人'],['find','找队伍']].map(([id,n])=>button('kstab',id,n,id===q.ksTab?'ms-on':'')).join('');
    const list=ksList(q),pages=Math.max(1,Math.ceil(list.length/5));q.ksPage=clamp(q.ksPage||0,0,pages-1);
    const rows=list.slice(q.ksPage*5,q.ksPage*5+5).map(x=>x.gr?ksCarRow(q,x.gr):ksAppRow(q,x)).join('');
    const other=q.ksTab==='find',empty=other?'暂无队伍，十分钟后再看':'暂无合适人选<br>可以看看旅人';
    const tail=q.ksRole?button('ksslot','',fcol(q.ksRole,'只看'+ROLE_N[q.ksRole])+' ×','ms-refresh'):
      q.ksTab==='visitors'?button('ksrefresh','','换一批','ms-refresh'):'<small>每十分钟换一批</small>';
    return '<section class="ms-recruit"><div class="ms-filter">'+tabs+'</div><div class="ms-list">'+(rows||'<div class="ms-none">'+empty+'</div>')+'</div><div class="ms-page">'+
      button('kspage',-1,'‹','',!q.ksPage,'上一页')+'<span>'+(q.ksPage+1)+' / '+pages+'</span>'+button('kspage',1,'›','',q.ksPage+1>=pages,'下一页')+tail+'</div></section>';
  }
  function ksDossier(q,x){
    const {m,j,a}=x,k=CH.keystone,r=role(m),on=j>=0,seat=ksSeat(q,m),old=q.K.B[seat];
    const p=khGuildPerson(m.id,m.n,m.c),score=p?ksPeep(socWorld(),p)?.score:null;
    const style=r==='tank'?' · 拉怪 · '+ksTankStyle(m)+'型':'';
    const rank=(score==null?'旅人':'秘境分 '+score)+' · '+esc(crewRep(m));
    const xp=career(m).ksm||{},aff=ksAffixes(k.lv).map(id=>'<span>'+KS_AFF[id].n+' '+khCrewLevel(xp[k.dg+'_'+id])+'/'+KH_MASTERY_CAP+'</span>').join('');
    const {il,eq,path}=khGuildOutfit(m,LV_CAP,true);
    const specs=TREE[m.c].map((t,i)=>button('ksspec',i,'<b>'+t.n+'</b>'+fcol(specRole(m.c,i),ROLE_N[specRole(m.c,i)]),m.sp===i?'ms-on':'',false,t.d)).join('');
    const gear=SLOTS.map((slot,i)=>{
      const it=ITEM[eq[slot]];return it?button('ksgear',i,'<span style="border-color:'+QCOL[it.q]+'">'+cvs('data-it="'+it.id+'"',24)+'</span>','',false,it.n+' · 装等 '+it.il):'<i></i>';
    }).join('');
    const available=q.K.S.some(s=>s.r===r&&!s.self);
    const info=on?'点装备查看详情，移出不影响交情':!available?'该位置由你担任，请换主修':seat<0?'位置已满，请指定要替换的队友':a?'「'+esc(a.line)+'」':'旅人按所选主修入场，临时补至装等 46';
    const action=on?button('ksreplace','','换人','btn')+button('kspick',m.id??'','移出','btn')+(p?button('kskick',m.id,'谢绝','btn',false,'确认后本周不再接收他的申请'):''):
      button('kspick',m.id??'',!available?'请换主修':seat<0?'指定替换':old?'替换 '+esc(old.n):'收进队伍 · '+marker(q.K.S[seat],5),'big',!available);
    return '<section class="ms-info ms-ksinfo ks-bio"><div class="ks-read scroll"><div class="ms-kshead '+offerView(k.dg)+'">'+face(q,m,true)+'<div><b>'+esc(m.n)+'</b><span>'+classShort(m)+' · 装等 '+il+'</span><span>'+fcol(r,ROLE_N[r]+style)+'</span><span>'+rank+'</span></div></div>'+
      meetOranges({...m,eq,path},LV_CAP)+'<div class="ks-xp">'+button('ksjourney','','成长','ms-tale')+'<span>熟练</span>'+aff+'</div></div>'+
      '<div class="ms-spec">'+specs+'</div><div class="ms-gear">'+gear+'</div>'+
      '<div class="ksq">'+info+'</div><div class="ms-action">'+action+'</div></section>';
  }
  function ksHead(){
    const k=ksOpen(CH)&&CH.keystone,wb=CH.ksWeekBest,chest=CH.ksChest;
    const key=k?'<span class="ms-dg ms-kskey">'+vista(k.dg)+'<b>'+esc(ksDgN(k.dg))+' '+k.lv+' 层</b><small>限时 '+ksMMSS(ksLimit(k.dg,k.lv))+'</small>'+ksAffDots(ksAffixes(k.lv))+'</span>':
      '<span class="ms-dg ms-kskey"><small>'+(ksOpen(CH)?'还没有镇石':'40 级开放')+'</small></span>';
    return key+'<div class="ms-ksstat">'+(ksOpen(CH)?ksMedalHeader(CH,button)+'<span>本周最好 <b>'+(wb?wb.lv+' 层':'—')+'</b></span>'+
      (chest?button('kschest','','周宝箱','btn ms-ks',false,'待领 '+ksChests(CH).length+' 箱 · '+chest.lv+' 层，挑一个部位'):''):'')+'</div>';
  }
  function ksCarRow(q,gr){
    const L=ksWP(gr.lead),a=KS_SOC.apl[gr.id],mine=roleOfChar(CH);
    const st=a?'<small style="color:'+(a.ok?'#9fe0a0">收了你':'#f08a70">没收')+'</small>':'<small>'+(gr.req?'分 '+gr.req+'+':'不限分')+(gr.kick?' · 要打断':'')+'</small>';
    return button('kssel','c'+gr.id,ksFace(L,32)+'<span><b>'+gr.lv+' 层 · '+esc(ksDgN(gr.dg))+'</b><small>'+esc(L.n)+' · 分 '+gr.score+'</small></span><em><b>'+
      gr.miss.map(r=>ksRoleChip(r,'miss'+(r===mine?' me':''))).join('')+'</b>'+st+'</em>','ms-row'+(q.ksSel==='c'+gr.id?' ms-sel':''));
  }
  const ksBossLine=k=>'<span>首领生命 · '+(k.lv===KS_MIN?'2 层基准':'约为 2 层的 '+ksBossHpRatio(k.dg,k.lv).toFixed(2)+' 倍')+'</span>';
  function ksInfo(q){
    const x=ksPicked(q),k=CH.keystone,mine=roleOfChar(CH),sec=h=>'<section class="ms-info ms-ksinfo">'+h+'</section>';
    if(!x&&q.ksTab==='find')return emptyParty('<b>加入别人的队伍</b>从中间选择队伍。<br>使用对方的镇石，你的镇石和固定队不变。');
    if(!x||x.self){
      const aff=ksAffixes(KS_TOP),on=ksAffixes(k?k.lv:KS_MIN),orange=x?khBotOrangeTag(x):'';
      return sec('<div class="ms-kshead '+offerView(k?.dg)+'">'+face(q,me(),true)+'<div><b>'+(x?'你开车':'本周词缀')+'</b><span>'+(k?'掉落装等 '+ksIl(ksLootLv(k.lv,false)):'满级打通任意五人本，会掉一块 2 层镇石')+'</span>'+(k?ksBossLine(k):'')+(orange?'<span>你的橙装'+orange+'</span>':'')+'</div></div>'+
        '<div class="ksa">'+aff.map(a=>ksAffChip(a,on.includes(a))).join('')+'</div>'+
        // 只说下一个奖励是什么，全部奖励在顶上的「秘境分」里
        '<div class="ms-note">'+(!k?'没有镇石也可以在「找队伍」上别人的车。':'限时过升 1 到 3 层，没过降 1 层<br>'+
        (k.lv<=10?'每周限时 8、10 层，各 1 枚碎片':k.lv<16?'16 层起，限时多得 1 枚碎片':CH.ksCrown?'每次限时多得 1 枚碎片':'20 层限时，得称号「'+KS_CROWN+'」'))+'</div>');
    }
    if(x.gr){
      const gr=x.gr,L=ksWP(gr.lead),a=KS_SOC.apl[gr.id],fit=gr.miss.includes(mine);
      const tank=gr.mem.find(m=>m.r==='tank'),p=tank&&ksWP(tank.i);
      const act=a?(a.ok?button('ksjoin','','进本 · '+gr.lv+' 层','big'):button('ksnone','','没收','btn',true)):fit?button('ksapply','','申请','big'):button('ksnone','','不缺'+ROLE_N[mine],'btn',true);
      return sec('<div class="ks-read scroll"><div class="ms-kshead '+offerView(gr.dg)+'">'+ksFace(L,44)+'<div><b>'+esc(L.n)+'</b><span>分 '+gr.score+' · 装等 '+gr.il+'</span><span>'+gr.lv+' 层 · '+esc(ksDgN(gr.dg))+' · 限时 '+ksMMSS(ksLimit(gr.dg,gr.lv))+'</span>'+ksBossLine(gr)+
        (p?'<span>'+fcol('tank','拉怪 · '+ksTankStyle(p)+'型')+'　'+esc(p.n)+'</span>':'')+'</div></div>'+
        '<div class="ksa">'+gr.aff.map(af=>ksAffChip(af,true)).join('')+'</div>'+
        '<div class="ms-ksrow">'+gr.mem.map(m=>ksRoleChip(m.r)).join('')+gr.miss.map(r=>ksRoleChip(r,'miss'+(r===mine?' me':''))).join('')+'<span>'+(gr.req?'分 '+gr.req+'+':'不限分')+(gr.kick?' · 要会打断':'')+' · 掉落装等 '+ksIl(ksLootLv(gr.lv,false))+'</span></div>'+
        (a?'<div class="ksq '+(a.ok?'ok':'no')+'">「'+esc(a.line)+'」</div>':'<div class="ms-note">用'+esc(L.n)+'的镇石，你的镇石不变；掉落和秘境分照常算你的。</div>')+
        '</div><div class="ms-action">'+act+'</div>');
    }
    return ksDossier(q,x);
  }
  function ksFoot(q){
    if(!ksOpen(CH))return '<div>山海秘境 40 级开放<small>满级就送一块 2 层镇石</small></div>';
    const k=CH.keystone,n=q.K.B.filter(Boolean).length;
    if(q.ksTab==='find'||q.ksSel?.startsWith('c')){
      const g=ksPicked(q)?.gr;
      return '<div>加入'+(g?esc(ksWP(g.lead).n)+'的':'其他')+'队伍 · 不消耗自己的镇石<small>'+esc(q.hint||'选择队伍，在右侧申请或进本')+'</small></div>'+button('kstab','apps','返回自组','btn');
    }
    const hint=q.hint||(n<5?'点空位选人，编辑自动保存':'点左侧队员改主修、换人');
    return '<div>我的镇石 · '+teamN(q.K.ix)+' · 已集结 '+n+'/5<small>'+esc(hint)+'</small></div>'+
      button('kssave','','保存阵容','btn')+(n<5&&k?button('ksquick','','一键补齐','btn'):'')+
      button('ksgo','',k?'开始 · '+k.lv+' 层':'无镇石','big',!k||!enough(q.K.S,q.K.B));
  }
  function ksPrompt(q){
    const kind=q.ksPrompt;if(!kind)return '';
    const K=q.K,x=ksPicked(q);
    let title='',list='';
    if(kind==='journey'&&x?.m)return journey(q,x.m,true);
    if(kind==='medals')return ksMedalPanel(CH,button);
    if(kind==='import'){
      title='复制到秘境'+teamN(K.ix)+' · 会替换当前阵容';
      for(const i of [0,1]){
        const mates=lineUp(5,readPlans()[planKey(5,i)]).filter(m=>m&&!m.self),n=mates.length;
        list+=button('kscopy',i,'<b>五人'+teamN(i)+'</b><span class="ks-faces">'+mates.map(m=>face(q,m)).join('')+'</span><small>'+n+' 位可用队友</small>','',!n);
      }
    }else if(kind==='kick'&&x?.j>=0){
      const p={bg:'hall',cap:x.m.n,seal:'谢绝'};
      return '<div class="ms-mask"><div class="ktBox ks-kick">'+KhPlate.pic(p).replace('<figcaption>','<span class="plOn plHero">'+face(q,x.m,true)+'</span><figcaption>')+KhPlate.seal(p.seal)+
        '<div class="ktTitle">移出并谢绝 '+esc(x.m.n)+'？</div><div class="ktBody"><div class="note">会影响交情，本周不再申请。</div></div>'+
        '<div class="ktRow">'+button('ksconfirm',x.m.id,'确认谢绝','ktPlank')+button('kscancel','','取消','ktPlank')+'</div></div></div>';
    }else if(kind==='swap'&&x?.m){
      title='让 '+esc(x.m.n)+' 替换哪位队友？';
      K.S.forEach((s,j)=>{
        if(!s.self&&s.r===role(x.m))list+=button('ksassign',j,(K.B[j]?'<span class="ks-faces">'+face(q,K.B[j])+'</span>':'')+'<b>'+esc(K.B[j]?.n||'空位')+'</b><small>'+marker(s,5)+'</small>');
      });
    }else return '';
    return '<div class="ms-mask"><div class="ktFrame"><header><b>'+title+'</b>'+button('kscancel','','取消','btn')+'</header><div class="ms-grid ks-pick">'+list+'</div></div></div>';
  }
  function renderKs(q){
    q.paint=[];ksCss();q.ksWeek=weekKey(Date.now());
    if(q.ksSel?.startsWith('c')&&!ksPicked(q)){ksResetPick(q,'find');q.hint='队伍已换批，请重新选择'}
    if(q.ksSel?.startsWith('a')&&!ksPicked(q)){ksSelect(q,null);q.hint='申请名单已刷新，请重新选择'}
    const body=ksOpen(CH)?ksTeamCol(q)+ksListCol(q)+ksInfo(q):emptyParty('山海秘境 40 级开放<br><small>满级就送一块 2 层镇石</small>').replace('ms-none','ms-none ms-kslock');
    q.el.innerHTML='<div class="ms-frame ks-frame ktFrame"><header class="ms-bar"><b>'+cvs('data-ui="dg"',24)+'集合石</b>'+kinds(q)+ksHead()+button('back','','返回','btn')+'</header>'+
      '<div class="ms-body">'+body+'</div><footer class="ms-foot">'+ksFoot(q)+'</footer>'+ksPrompt(q)+'</div>';
    drawFaces(q);paintIcons(q.el);if(typeof paintFaces==='function')paintFaces(q.el);
    if(q.ksPrompt==='medals')ksMedalPaint(q.el);
  }
  function ksAct(q,key,v){
    if(!ksOpen(CH)||!q.K)return false;
    const K=q.K;
    if(q.ksWeek!==weekKey(Date.now())){
      ksSync(CH);ksResetPick(q,q.ksTab);
      q.hint=saveGame()?'已跨周，请核对镇石、词缀和队伍后再操作':'存档未写入，请检查存储空间再保存';
      return false;
    }
    switch(key){
      case 'ksjourney':q.ksPrompt='journey';break;
      case 'ksmedals':q.ksPrompt='medals';break;
      case 'kswear':
        if(q.ksPrompt==='medals'){
          if(!ksWear(CH,v,saveGame))toast('未能保存外观，请检查存储空间');
          else {khMountSync(G,CH);sfx('loot')}
        }
        break;
      case 'ksteam':
        if(+v!==K.ix){ksRoster(q,+v);(CH.meetStone||={}).pickKS=+v;if(!saveGame())q.hint='切换未保存'}
        break;
      case 'kssave':ksStore(q,'秘境'+teamN(K.ix)+'已保存');break;
      case 'ksimport':q.ksPrompt='import';break;
      case 'kscancel':q.ksPrompt=null;break;
      case 'kscopy':{
        if(q.ksPrompt!=='import')break;
        const source=lineUp(5,readPlans()[planKey(5,+v)]);
        if(!source.some(m=>m&&!m.self))break;
        K.B=source;ksResetPick(q,'apps');ksStore(q,'已复制五人'+teamN(+v)+'，普通队不变');break;
      }
      case 'kstab':{
        const j=q.ksSwap;
        ksResetPick(q,v);
        if(j>=0&&v!=='find'){q.ksSwap=j;q.ksRole=K.S[j].r}
        break;
      }
      case 'ksseat':case 'ksreplace':{
        const j=key==='ksseat'?+v:ksPicked(q)?.j;
        if(!K.S[j]||K.S[j].self)break;
        ksResetPick(q,'apps');q.ksRole=K.S[j].r;q.ksSwap=j;
        q.hint=K.B[j]?'选择替换 '+K.B[j].n+' 的队友':'已筛选可担任'+ROLE_N[q.ksRole]+'的队友';break;
      }
      case 'ksslot':{
        const r=q.ksRole===v?'':v;
        ksResetPick(q,q.ksTab==='visitors'?'visitors':'apps');q.ksRole=r;break;
      }
      case 'ksrefresh':ksTravelers(q,true);ksSelect(q,null);q.ksPage=0;break;
      case 'kspage':q.ksPage+=+v;ksSelect(q,null);break;
      case 'kssel':
        if(v[0]==='c'&&q.ksTab!=='find')ksResetPick(q,'find');
        ksSelect(q,q.ksSel===v?null:v);break;
      case 'ksapply':{
        const gr=ksPicked(q)?.gr;if(!gr)break;
        const a=ksApplyTo(gr);if(!a.ok)sfx('fail');
        q.hint=a.ok?'已获准，点右侧「进本」':'没收 · '+a.line;break;
      }
      case 'ksjoin':{
        const gr=ksPicked(q)?.gr;
        if(!gr||!ksJoin(gr)){q.hint='无法进本，请核对队伍、职责和存档';break}
        close(q);return true;
      }
      case 'ksgear':{
        const m=ksPicked(q)?.m,it=m&&ITEM[khGuildOutfit(m,LV_CAP,true).eq[SLOTS[+v]]];
        if(it){
          const note=q.el.querySelector('.ks-bio .ksq');
          if(note){note.textContent=it.n+' · 装等 '+it.il;note.style.color=QCOL[it.q];return true}
        }
        break;
      }
      case 'ksspec':{
        const x=ksPicked(q);if(!x?.m||!TREE[x.m.c][+v])break;
        const m={...x.m,sp:+v},r=role(m);
        if(x.j<0){q.ksChoice=m;if(q.ksSwap>=0&&K.S[q.ksSwap].r!==r)q.ksSwap=-1;break}
        const j=role(x.m)===r?x.j:vacancy(K,r);
        if(j<0){q.hint=ROLE_N[r]+'位已满，请先腾出空位';break}
        K.B[x.j]=null;K.B[j]=manual(m);ksSelect(q,'m'+j);
        ksStore(q,m.n+' 已改为'+specName(m)+' · '+ROLE_N[r]);break;
      }
      case 'kspick':{
        const x=ksPicked(q);if(!x?.m)break;
        if(x.j>=0){
          K.B[x.j]=null;ksSelect(q,null);ksStore(q,x.m.n+' 已移出，不影响交情');break;
        }
        const j=ksSeat(q,x.m);
        if(j>=0)ksAssign(q,x,j);
        else if(K.S.some(s=>!s.self&&s.r===role(x.m)))q.ksPrompt='swap';
        else q.hint='该位置由你担任，请换主修';
        break;
      }
      case 'ksassign':{
        const x=ksPicked(q);
        if(q.ksPrompt==='swap'&&x?.m&&x.j<0)ksAssign(q,x,+v);break;
      }
      case 'kskick':case 'ksconfirm':{
        const x=ksPicked(q);if(!(x?.j>=0)||x.m.id!==+v||!khGuildPerson(x.m.id,x.m.n,x.m.c))break;
        if(key==='kskick'){q.ksPrompt='kick';break}
        if(q.ksPrompt!=='kick')break;
        if(ksKickApp(+v,socNow(),K.B.filter(m=>m&&!m.self))){
          K.B[x.j]=null;ksSelect(q,null);ksStore(q,'已谢绝 '+x.m.n+' 本周的申请');
        }else{q.ksPrompt=null;q.hint='本周已经谢绝过，可直接移出'}break;
      }
      case 'ksquick':instantFill(q,true);break;
      case 'ksgo':{
        if(q.ksTab==='find'||q.ksSel?.startsWith('c')||!CH.keystone)break;
        if(!enough(K.S,K.B)){q.hint='先选满五人再开始';break}
        if(!ksStore(q,''))break;
        if(!ksStart()){q.hint='镇石未写入，请检查存储空间';break}
        close(q);return true;
      }
      case 'kschest':if(!CH.ksChest)break;close(q);ksChestPick(q.back);return true;
    }
    return false;
  }
