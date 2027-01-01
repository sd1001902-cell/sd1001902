/* 集合石。名册存角色本人，五人和十人分别有甲、乙两队。计算面板和画候选只发生在组队时。
   副本继续用原有的单位/位置、掉落、周进度和战斗 AI，队员的职业、天赋、装备和反应会真正带进场。
   编辑后返回和出发都会保存，野外同规模入口也沿用已排满的那套。 */
const MEET = (() => {
  const roles = ['tank','heal','dps'], gearSlots = ['weapon','head','shoulder','chest','hands','legs','feet','back'];
  const clr = {tank:'#94bbea',heal:'#93d6ab',dps:'#efa189'};
  const jobs = {tank:['warrior','paladin'], heal:['priest','paladin'], dps:['mage','hunter','rogue','warrior','priest','paladin','warlock']};
  let session=null, launch=null;
  const specRole = (c,i) => TREE[c][i].role || 'dps', role = m => m.self?roleOfChar(CH):specRole(m.c,m.sp);
  const specName = m => m.sp<0 ? '未定主修' : TREE[m.c][m.sp].n;
  const defaultSpec = (c,n) => botTree(c,n);
  const sizeOf = id => DUNGEON[id].raid ? 10 : 5;
  const planKey = (size,p) => size+'_'+p;
  function slots(size) {
    const r=roleOfChar(CH), out=[];
    for(const k of roles)for(let i=0;i<(k==='dps'?3:1)*size/5;i++)out.push({r:k,self:k===r&&i===0,i});
    return out;
  }
  const marker = (s,size) => s.r==='dps'?'输出 '+(s.i+1):size===5 ? ROLE_N[s.r] : s.r==='tank'?(s.i?'副坦':'主坦'):(s.i?'团疗':'坦疗');
  const classShort = m => clsN(m.c,CH.fac);
  const same = (a,b) => !!a && !!b && (a.n===b.n || (a.id!==undefined && a.id===b.id));
  const career = m => CH.crewMem&&Object.prototype.hasOwnProperty.call(CH.crewMem,m.n)?CH.crewMem[m.n]:{};
  const readPlans = () => CH.meetStone || {};
  const manual = m => ({n:m.n,c:m.c,r:m.r,sp:m.sp,x:m.x,o:m.o,src:m.src,id:m.id,rep:m.rep,guild:m.guild,raidTier:m.raidTier,...(m.early?{early:m.early}:null)});
  function clean(m) {
    if(!m || m.self || !CLS_ALL.includes(m.c) || typeof m.n!=='string' || !m.n || m.n===CH.name || !FAC[CH.fac].races.includes(m.r))return null;
    const t=manual(m);
    t.x=Number.isFinite(t.x)?clamp(t.x,0,1):.58;
    t.sp=Number.isInteger(t.sp)&&TREE[t.c][t.sp]?t.sp:defaultSpec(t.c,t.n);
    t.o=Number.isFinite(t.o)?clamp(Math.round(t.o),-4,4):0;
    if(!Number.isInteger(t.id))delete t.id;
    if(t.src!=='world'||t.id===undefined||!Array.isArray(t.early)||t.early.length!==2||!t.early.every(Number.isSafeInteger))delete t.early;
    if(t.src!=='gen'||t.id!==undefined||![1,2,3,4,5,6].includes(t.raidTier))delete t.raidTier;
    if(t.rep && !Object.prototype.hasOwnProperty.call(CREW_REP_COL,t.rep))delete t.rep;
    return t;
  }
  function me() {
    let sp=-1,best=0;
    for(let t=0;t<TREE[CH.cls].length;t++){const n=talSpent(CH,t);if(n>best){sp=t;best=n}}
    sp=khSpec(CH)?.ti??sp;
    return {self:true,n:CH.name,c:CH.cls,r:CH.race,sp,eq:CH.eq,il:charStats(CH).il};
  }
  function lineUp(size,raw) {
    const S=slots(size), B=S.map(s=>s.self?me():null);
    if(Array.isArray(raw))raw.forEach((v,i)=>{
      const m=clean(v); if(!m||B.some(p=>same(m,p)))return;
      const j=S[i]&&!B[i]&&S[i].r===role(m)?i:S.findIndex((s,k)=>!B[k]&&s.r===role(m));if(j>=0)B[j]=m;
    });
    return B;
  }
  function enough(S,B) {
    return B.length===S.length&&S.every((s,i)=>B[i]&&!!B[i].self===s.self&&role(B[i])===s.r&&B.findIndex(p=>same(p,B[i]))===i);
  }
  function sheet(m,L) {
    const {eq,il}=khGuildOutfit(m,L);
    // 初次入队只登记原装，khGuildBind 再按本人进度穿橙装，不能将临时橙装写回仓库。
    const ch=khPartyChar({cls:m.c,lv:L,fac:CH.fac,race:m.r,name:m.n},m.sp,{eq});
    return {...charStats(ch),name:m.n,cls:m.c,race:m.r,fac:CH.fac,lv:L,tree:m.sp,role:role(m),
      skill:m.x,il,soc:m.id,gear:{eq,il,look:0}};
  }
  function storeTeam(size,ix,B,id){
    const a=CH.meetStone||(CH.meetStone={});
    a[planKey(size,ix)]=B.map(m=>m&&!m.self?manual(m):null);a['pick'+size]=ix;a.last=id;
  }
  function formation(g) {
    let range=0,melee=0,heal=0;
    for(const u of g.party){
      const r=roleOf(u), C=CLS[u.cls];
      if(r==='tank')u.ai.slot=0;
      else if(C.auto&&C.auto.melee)u.ai.slot=[.45,-.45,.89,-.89,1.29,-1.29][melee++%6];
      else u.ai.slot=RAID_SLOT.range[range++%RAID_SLOT.range.length];
      u.ai.heal=r==='heal'&&g.raid?(heal++?'raid':'tank'):null;
    }
  }
  function setMember(g,u,m,s) {
    const key=khNewRaidRecruit(m,s.lv);
    if(key)(CH.khCrewGear||={})[key]={lv:s.lv,eq:{...s.gear.eq},log:[],seen:[]};
    crewSet(g,u,s);u.tree=m.sp;khGuildBind(u);
    u.meetSpec=specName(m);u.rep=crewRep(m);
  }
  function apply(g,again) {
    if(!CH||!g||g.kind!=='dungeon'||!g.dg||!g.party)return false;
    const q=launch;launch=null;if(q&&(q.auto||q.who!==CH||q.id!==g.dgId))return false;
    const size=g.party.length, a=readPlans(), ix=q?q.ix:(a['pick'+size]||0);
    // 别人的车绝不借用自己的阵容，秘境自组也不从普通本暗中补位。
    if(g.ks&&!g.ks.own)return false;
    const key=g.ks?ksKey(a.pickKS===1?1:0):planKey(size,ix);
    const raw=again|| (q?q.B:a[key]);if(!raw)return false;
    const S=slots(size), B=lineUp(size,raw);
    if(!enough(S,B)||!g.party.every((u,i)=>roleOf(u)===S[i].r&&(u===g.player)===S[i].self))return false;
    const social=[], sheets=B.map(m=>m.self?null:sheet(m,g.dg.lv));
    for(let i=0;i<B.length;i++) {
      const u=g.party[i], m=B[i];if(m.self)continue;
      const s=sheets[i];setMember(g,u,m,s);
      if(s.soc!==undefined)social.push(s.soc);
    }
    formation(g);
    if(!again)khEco.get('market')?.arrive?.(B,size===10);
    if(typeof SOC!=='undefined'){
      SOC.run=social.length?{dg:g.dgId,ids:social,loot:{}}:null;
      if(social.length&&SOC.lfg&&(!SOC.lfg.dg||SOC.lfg.dg===g.dgId))SOC.lfg=null;
    }
    g.meetTeam={key};
    if(again){
      // 连战只复用实战名册。旅人补位和本趟换人都不写回甲乙队。
      g.meetTeam.temporary=true;
      for(const [i,u] of g.party.entries())if(Number.isFinite(again[i]?.slot))u.ai.slot=again[i].slot;
    }
    if(g.ks)g.ks.team=social.slice();
    if(typeof crewRaidBind==='function')crewRaidBind(g);
    return true;
  }
  function replace(g,u,m){
    if(!g||!g.meetTeam||g.meetTeam.temporary||!CH)return;
    const idx=g.party.indexOf(u), plan=readPlans()[g.meetTeam.key];
    if(idx<0||!plan||u===g.player)return;
    if(!m){plan[idx]=null;return}
    const fresh=clean(m);if(!fresh)return;
    fresh.sp=defaultSpec(fresh.c,fresh.n);plan[idx]=manual(fresh);
    // 副本内招募先走原来的入场流程，再补齐集合石配装；保留从入口跑进来的路线。
    const walkIn=u.ai.walkIn;
    setMember(g,u,fresh,sheet(fresh,g.dg.lv));u.ai.walkIn=walkIn;
    if(g.raid&&typeof crewRaidAttach==='function')crewRaidAttach(g,u);
    if(typeof SOC!=='undefined'&&fresh.id!==undefined){
      const run=SOC.run||(SOC.run={dg:g.dgId,ids:[],loot:{}});if(!run.ids.includes(fresh.id))run.ids.push(fresh.id);
    }
    formation(g);
  }
  // 没有招进过队的旅人也可能隔几批再次出现。同名同职业固定档次，无需逐人写档。
  function raidName(n,c,tier,used){
    const rng=mkRng(skHash('recruit|'+c+'|'+n));
    for(let i=0;i<96;i++){
      const roll=skHash('tier|'+c+'|'+n)%6;
      if((roll===0?2:roll<=2?1:0)===tier)break;
      n=crewName(rng,used);
    }
    return n;
  }
  /* 招募只查现有模拟世界，手动选择的固定队视为长期约好的伙伴。普通路人由现有的招人规则补齐。 */
  function pool(q,refresh) {
    const O=[], names=new Set([CH.name]),ids=new Set();
    function push(v){
      const m=clean(v);
      if(!m||names.has(m.n)||(m.id!==undefined&&ids.has(m.id)))return false;
      names.add(m.n);if(m.id!==undefined)ids.add(m.id);O.push(m);return true;
    }
    for(const m of q.B)push(m);
    for(const n of [5,10])for(const p of [0,1]){
      const old=q.drafts[planKey(n,p)]||readPlans()[planKey(n,p)];
      if(Array.isArray(old))for(const m of old){
        // 尚未进场的满级旅人不在练级本提前登记成低级角色。
        if(n===10&&q.D.lv<LV_CAP&&m?.raidTier&&khNewRaidRecruit(m,LV_CAP))continue;
        push(m);
      }
    }
    for(const m of CH.crew||[])push(m);
    const taken=new Set((SAVE.soc?.P||[]).map(p=>p.n));
    if(refresh&&q.pool)for(const m of q.pool)if(m.src==='gen')names.add(m.n);
    const L=q.D.lv,raid=q.D.raid&&L===LV_CAP&&CH.lv>=LV_CAP;
    if(raid){
      for(const n of Object.keys(CH.crewMem||{}))taken.add(n);
      for(const key of Object.keys(CH.khCrewGear||{}))taken.add(key.split('|').slice(2).join('|'));
    }
    // 术士排在最后，老六个职业的取名和抽取顺序不变。世界居民里没有术士，来的都是旅人。
    for(const c of CLS_ALL){
      let added=0;
      if(typeof socialRecruit==='function')for(const r of socialRecruit(c,L,raid?2:4,[...ids])||[]){
        if(r.lv<(q.D.min||L)||r.fac!==CH.fac)continue;
        if(push({n:r.name,c:r.cls,r:r.race,x:r.skill,o:0,id:r.id,rep:r.rep,guild:r.guild||'',src:r.mine?'guild':'world'}))added++;
      }
      const R=Math.random;
      for(let j=0;j<24&&added<6;j++){
        // 每职业留一位高装等和一到两位中档旅人。另留一位入门旅人；世界招募最多两人，不动其原装。
        const tier=raid&&added>=3?(added===4?2:1):0;
        const used=new Set([...names,...taken]),name=crewName(R,used);
        const m=crewPerson(raid?raidName(name,c,tier,used):name,c);
        if(tier)m.raidTier=tier;
        if(push(m))added++;
      }
    }
    if(raid)for(const m of O)m.il=khGuildOutfit(m,L,false,true).il;
    q.pool=O;
  }
  const teamN = i=>i?'乙队':'甲队';
  const locked = (id,heroic=false) => dgWhy(id,heroic&&!!DUNGEON[id].raid)||(!dgOpen()?'8 级开放':'');
  const from = m => m.self?'队长':khInviteMine(m)?'本会':m.src==='world'?'世界':career(m).n?'旧识':'旅人';
  const vacancy = (q,r) => q.S.findIndex((s,i)=>!q.B[i]&&(!r||s.r===r));
  function roster(q,id,ix) {
    const size=sizeOf(id),key=planKey(size,ix);
    q.id=id;q.ix=ix;q.size=size;q.D=DUNGEON[id];q.S=slots(size);q.key=key;
    q.B=lineUp(size,q.drafts[key]||readPlans()[key]);
    q.hint='';q.modal='';q.faces.clear();
    pool(q);
    const i=vacancy(q);selectRow(q,i<0?q.S.findIndex(s=>!s.self):i);
  }
  function instantFill(q,ks=false){
    const seat=ks?q.K:q;
    if(!seat||(!ks&&!q.D.raid)||ks&&(!CH.keystone||q.ksTab==='find'||q.ksSel?.startsWith('c')))return;
    const fill=khEco.get('market')?.instantParty?.(seat.S,seat.B,ks?{layer:CH.keystone.lv}:{raid:q.id,heroic:q.heroic});
    if(!fill){q.hint='队伍有变化，请重新查看';return}
    const team=fill.team.map((m,i)=>seat.B[i]||clean(m));
    if(!enough(seat.S,team)){q.hint='队伍有变化，请重新查看';return}
    seat.B=team;
    const note='补入 '+fill.live+' 在线 · '+fill.early+' 提前赴约 · '+fill.travel+' 旅人';
    if(ks){ksResetPick(q,'apps');ksStore(q,note)}
    else{changed(q);selectRow(q,q.S.findIndex(s=>!s.self));q.hint=note}
  }
  function changed(q) {
    q.drafts[q.key]=q.B.slice();q.preferred[q.size]=q.ix;
  }
  function save(q,explicit) {
    if(explicit)changed(q);
    const a=Object.keys(q.drafts);
    if(!a.length)return true;
    for(const k of a){
      const [size,ix]=k.split('_').map(Number);storeTeam(size,ix,q.drafts[k],q.id);
    }
    for(const size of Object.keys(q.preferred))CH.meetStone['pick'+size]=q.preferred[size];
    q.drafts={};
    return saveGame();
  }
  function candidates(q) {
    const group=q.filter, list=[];
    for(const p of q.pool) {
      if(q.cls&&p.c!==q.cls||q.B.some(m=>same(m,p)))continue;
      if(group&&!jobs[group].includes(p.c))continue;
      const m={...p};
      if(group&&role(m)!==group)m.sp=TREE[m.c].findIndex(t=>(t.role||'dps')===group);
      list.push(m);
    }
    // 同一页混排职业，候选不被排在最前的职业占满。
    const seen={};
    for(const p of list)p.rank=((seen[p.c]=(seen[p.c]||0)+1)*10)+(khInviteMine(p)?0:career(p).n?1:2);
    if(!q.D.raid||CH.lv<LV_CAP)return list.sort((a,b)=>a.rank-b.rank);
    // 按实际装等穿插展示，筛选职责或职业后也能在前五行见到不同档次。
    const bands=[[],[],[]],out=[],shown=new Set();
    for(const m of list)bands[m.il>=50?2:m.il>=44?1:0].push(m);
    for(const band of bands)band.sort((a,b)=>a.rank-b.rank||skHash(a.n)-skHash(b.n));
    while(out.length<list.length){
      for(const i of [0,2,1,0,1]){
        const band=bands[i];if(!band.length)continue;
        if(out.length%5===0)shown.clear();
        const j=band.findIndex(m=>!shown.has(m.c));
        const m=band.splice(Math.max(0,j),1)[0];
        shown.add(m.c);out.push(m);
      }
    }
    return out;
  }
  function page(q,idx,inspect) {
    const list=candidates(q);
    q.pages=Math.max(1,Math.ceil(list.length/5));q.page=clamp(idx,0,q.pages-1);
    q.rows=list.slice(5*q.page,5*q.page+5);
    if(inspect)choose(q,q.rows[0]);
  }
  function choose(q,m) {
    q.pick=m?{...m}:null;
    if(!m)return;
    const r=role(m);
    if(!q.S[q.slot]||q.S[q.slot].r!==r||q.S[q.slot].self){
      q.slot=vacancy(q,r);
      if(q.slot<0)q.slot=q.S.findIndex(s=>!s.self&&s.r===r);
    }
  }
  function selectRow(q,i) {
    q.slot=i;q.filter=q.S[i].r;q.cls='';q.pick=null;
    page(q,0,!q.B[i]);
  }
  function invite(q) {
    const i=q.slot,m=q.pick;
    if(!m||i<0||q.S[i].self||q.S[i].r!==role(m)||q.B.some(p=>same(p,m)))return;
    const old=q.B[i];q.B[i]={...m};changed(q);
    const j=vacancy(q,role(m)), next=j>=0?j:vacancy(q);
    selectRow(q,next<0?i:next);q.hint=m.n+(old?' 替下了 '+old.n:' 加入了队伍');
  }
  function switchSpec(q,i) {
    const m=q.pick||q.B[q.slot];if(!m||m.self||!TREE[m.c][i])return;
    const alt={...m,sp:i};
    if(q.pick){choose(q,alt);return}
    const j=role(alt)===role(m)?q.slot:vacancy(q,role(alt));
    if(j<0){q.hint='没有空余的'+ROLE_N[role(alt)]+'位，先移出一名队员';return}
    q.B[q.slot]=null;q.B[j]=alt;changed(q);selectRow(q,j);
  }
  function run(q,auto) {
    const heroic=q.heroic&&!!q.D.raid;
    if(G||locked(q.id,heroic)||(!auto&&!enough(q.S,q.B)))return;
    save(q,!auto);
    launch=auto?{who:CH,id:q.id,auto:true}:{who:CH,id:q.id,ix:q.ix,B:q.B};
    close(q);uiShow('');
    try{enterDungeon(q.id,heroic)}finally{launch=null}
  }
  function close(q) {
    session=null;q.el.onclick=null;q.el.textContent='';q.faces.clear();
  }
  function act(q,key,v) {
    if(session!==q||G||q.who!==CH)return;
    q.hint='';
    if(key.startsWith('ks')){if(q.kind!=='ks'||ksAct(q,key,v))return;render(q);return}
    switch(key){
      case 'back':save(q,false);close(q);if(q.back===openDgPick)q.back(q.heroic);else q.back();return;
      case 'kind':if(v===q.kind)return;if(q.kind!=='ks')save(q,false);setKind(q,v);break;
      case 'modal':q.modal=v;break;
      case 'marchPace':
        if(q.modal==='marchPace'&&khMarchSet(CH,q.id,v)){
          q.modal='';q.hint='已选'+KH_MARCH_ORDER[v][0]+' · '+KH_MARCH_ORDER[v][1].split('。')[0];
        }
        break;
      case 'courtPace':
        if(q.id==='night'&&q.modal==='courtPace'&&ntCourtSetPace(CH,v)){
          q.modal='';q.hint='已选'+NT_COURT_PACES[v][0]+' · '+NT_COURT_PACES[v][1].split('。')[0];
        }
        break;
      case 'difficulty':q.heroic=v==='heroic';break;
      case 'target':{
        const n=sizeOf(v);
        roster(q,v,n===q.size?q.ix:q.preferred[n]??readPlans()['pick'+n]??0);break;
      }
      case 'team':roster(q,q.id,+v);break;
      case 'filter':q.filter=v;q.cls='';page(q,0,true);break;
      case 'class':
        q.modal='';q.cls=v;
        if(v&&q.filter&&!jobs[q.filter].includes(v))q.filter='';
        page(q,0,true);break;
      case 'row':selectRow(q,+v);break;
      case 'pick':choose(q,q.rows[+v]);break;
      case 'spec':switchSpec(q,+v);break;
      case 'page':page(q,q.page+(+v),true);break;
      case 'refresh':q.faces.clear();pool(q,true);page(q,0,true);break;
      case 'gear':{
        const m=q.pick||q.B[q.slot],it=m&&ITEM[m.eq[gearSlots[+v]]];
        if(it){const note=q.el.querySelector('.ms-note .ms-desc');note.textContent=it.n+' · 装等 '+it.il;note.style.color=QCOL[it.q]}
        return;
      }
      case 'guild':khInviteMeet(q,()=>render(q));return;
      case 'invite':invite(q);break;
      case 'replace':page(q,0,true);break;
      case 'remove':{
        const i=q.slot,m=q.B[i];if(!m||m.self)return;
        q.B[i]=null;changed(q);selectRow(q,i);q.hint=m.n+' 已离队';break;
      }
      case 'quick':instantFill(q);break;
      case 'save':q.hint=save(q,true)?q.size+' 人'+teamN(q.ix)+'已保存':'存档空间不足，阵容仅本次有效';break;
      case 'go':run(q,false);return;
      case 'auto':if(!q.D.raid)run(q,true);return;
    }
    render(q);
  }
  const captions={invite:'char',refresh:'browse',ksrefresh:'browse',ksapply:'char',
    save:'book',kssave:'book',auto:'char',go:'mine',ksgo:'mine',ksjoin:'mine'};
  const button = (cmd,val,html,cls='',disabled=false,title='') =>
    '<button data-ms-act="'+cmd+'" data-v="'+val+'" class="'+cls+'"'+(disabled?' disabled':'')+
    (title?' title="'+esc(title)+'"':'')+'>'+(captions[cmd]?khMenuArt.icon(captions[cmd]):'')+html+'</button>';
  const offerView=id=>'ms-offer plPic pl-'+(id?'dg-'+id:KhPlate.side('stone'));
  const vista=id=>'<i class="ms-vista plPic pl-dg-'+id+'" aria-hidden="true"></i>';
  const emptyParty=text=>'<section class="ms-none ms-blank ktSilk"><i class="plPic pl-'+KhPlate.side('stone')+'"></i>'+text+'</section>';
  const roleIcon=r=>cvs('data-ui="'+({tank:'arm',heal:'hp',dps:'pow'})[r]+'" data-col="'+clr[r]+'"',17,17,'ms-icon');
  const fcol = (r,s) => '<span style="color:'+clr[r]+'">'+s+'</span>';
  const face = (q,m,large=false) => {
    if(!m.self)Object.assign(m,khGuildOutfit(m,q.kind==='ks'?LV_CAP:q.D.lv,q.kind==='ks',q.D.raid));
    const k=q.paint.push(m)-1;
    return cvs('data-ms-face="'+k+'"',large?99:36,large?107:36,large?'ms-hero':'ms-face');
  };
  function drawFaces(q) {
    for(const cv of q.el.querySelectorAll('canvas[data-ms-face]')){
      const m=q.paint[cv.dataset.msFace],key=(m.self?'me|'+CH.sex:m.n)+'|'+m.c+'|'+cv.width+'|'+Object.values(m.eq||{}).join(':');
      let f=q.faces.get(key);
      if(!f){
        f=document.createElement('canvas');f.width=cv.width;f.height=cv.height;
        paintLook(f,m.self?heroLook(CH):KH_FUSION.companion(WEAR.look(m.c,m.r,CH.fac,m.eq),m.n),f.height===f.width,undefined,true);
        if(q.faces.size>=64)q.faces.delete(q.faces.keys().next().value);
        q.faces.set(key,f);
      }
      cv.getContext('2d').drawImage(f,0,0);
    }
  }
  function memberRows(q) {
    const count=roles.map(r=>{
      const total=q.S.filter(s=>s.r===r).length,n=q.B.filter(m=>m&&role(m)===r).length;
      return fcol(r,roleIcon(r)+ROLE_N[r]+' '+n+'/'+total);
    }).join('');
    const cards=q.S.map((s,i)=>{
      const m=q.B[i],mark=marker(s,q.size);
      const inner=m?face(q,m)+'<span><b>'+(m.self?'我·':'')+esc(m.n)+'</b><small>'+fcol(s.r,m.self&&m.sp<0?'未定':specName(m))+' '+classShort(m)+'</small></span>'+
        (q.size===5?'<em>'+fcol(s.r,mark)+'</em>':''):'<span class="ms-plus">＋</span><span>'+fcol(s.r,mark)+'</span>';
      return button('row',i,'<i style="background:'+clr[s.r]+'"></i>'+inner,'ms-row'+(i===q.slot?' ms-sel':'')+(!m?' ms-free':''),false,mark);
    }).join('');
    return '<section class="ms-team"><div class="ms-count">'+count+'</div><div class="ms-slots'+(q.size===10?' ms-ten':'')+'">'+cards+'</div></section>';
  }
  function recruit(q) {
    const filters=['',...roles].map(k=>button('filter',k,k?ROLE_N[k]:'全部',q.filter===k?'ms-on':'')).join('');
    const cls=button('modal','class',(q.cls?clsN(q.cls,CH.fac):'职业')+' ▾','ms-class'+(q.cls?' ms-on':''));
    const rows=q.rows.map((m,i)=>{
      const r=role(m),p=crewRep(m);
      return button('pick',i,face(q,m)+'<span><b>'+esc(m.n)+'</b><small>'+fcol(r,specName(m))+' '+classShort(m)+'·'+RACE[m.r].n+'</small></span>'+
        '<em><b'+(m.il>=50?' style="color:#ffd272"':'')+'>'+m.il+'</b><small style="color:'+(CREW_REP_COL[p]||'#c5af86')+'">'+esc(p)+'</small></em>','ms-row'+(same(q.pick,m)?' ms-sel':''));
    }).join('');
    return '<section class="ms-recruit"><div class="ms-filter">'+filters+cls+'</div><div class="ms-list">'+(rows||'<div class="ms-none">暂无合适人选<br>可换一批再找</div>')+'</div><div class="ms-page">'+
      button('page',-1,'‹','',!q.page,'上一页')+'<span>'+(q.page+1)+' / '+q.pages+'</span>'+button('page',1,'›','',q.page+1===q.pages,'下一页')+button('refresh','','换一批','ms-refresh')+'</div></section>';
  }
  function journey(q,m,ks=false){
    const lv=ks?LV_CAP:q.D.lv,kit=khGuildOutfit(m,lv,ks,q.D.raid),a=kit.ranks;
    const p=khBotProfile(CH,m.id,m.n,m.c,m.r,lv),h=career(m);
    const profile=p?.kit,gear=khSuitCounts({cls:m.c,lv,eq:kit.eq});
    const recent=[...(profile?.log||[]),...(p?.p.train?.gear||[]).map(v=>({...v,by:'solo'}))]
      .filter(v=>ITEM[v.id]).sort((a,b)=>b.t-a.t).slice(0,4);
    const by={roll:'掷点',gift:'赠予',auto:'出团',ks:'秘境',solo:'训练',pity:'补缺'};
    const trail=recent.map(v=>'<li>'+cvs('data-it="'+v.id+'"',24)+'<em>'+ (Object.hasOwn(by,v.by)?by[v.by]:'换装')+'</em> <span>'+esc(ITEM[v.id].n)+(v.stored?'（备用）':'')+'</span> <b>'+ITEM[v.id].il+'</b></li>').join('');
    const counts=KH_CREW_RAIDS.map((dg,i)=>{
      const normal=khCrewCount(kit.path?.normal>>8*i&255),hero=khCrewCount(kit.path?.heroic>>8*i&255);
      const week=kit.path?.wk===weekKey(socNow()),gift=week&&!!(kit.path.gifts&1<<i);
      const n=week?khCrewCount(kit.path.kills>>8*i&255):0;
      const xp=socBosses(dg).map(id=>crewRaidXP(m,id));
      return '<tr><th><i class="plPic pl-dg-'+dg+'"></i>'+DUNGEON[dg].n+'</th><td>'+normal+'/8</td><td>'+hero+'/8</td><td>'+
        (xp.reduce((x,y)=>x+y,0)/xp.length).toFixed(1)+'/12</td><td>'+(gift?'已补':n>=4?'待缺件':n+'/4')+'</td></tr>';
    }).join('');
    const best=p&&!p.key&&!p.p.khHost&&ksOn()?ksPeep(SAVE.soc,p.p)?.best:0;
    return '<div class="ms-mask"><div class="ktFrame ms-story" role="dialog" aria-label="队友成长"><header><b>'+
      esc(m.n)+' · '+specName(m)+'</b><span>装等 '+kit.il+'　同行 '+(Number.isSafeInteger(h.n)&&h.n>0?h.n:0)+' 场</span>'+
      button(ks?'kscancel':'modal','','返回','btn')+'</header><div class="ms-ledger"><span class="ktPic plPic pl-'+KhPlate.side('hall')+'">'+face(q,m,true)+'</span><section class="ktSilk">'+
      '<b>当前配装</b><p>'+esc(khSuitActive(gear)||'散件')+'</p><p>橙装'+(khBotOrangeTag({...m,...kit},lv)||' · 未激活')+'</p>'+
      '<p>备装 '+(profile?.reserve?.length||0)+' 件　操作 '+Math.round((m.x??.58)*100)+'/100</p>'+
      '<p>满级五人通关 '+a.runs+' 次　秘境限时最高 '+(a.best?a.best+' 层':'暂无')+(best?'　世界记录 '+best+' 层':'')+'</p>'+
      '</section><section class="ktSilk"><b>近期收获</b><ul>'+(trail||'<li>尚无换装记录</li>')+'</ul></section></div>'+
      '<div class="ktSilk ms-raids"><table><thead><tr><th>团本</th><th>普通</th><th>英雄</th><th>同行熟练均值</th><th>本周补缺</th></tr></thead><tbody>'+counts+
      '</tbody></table></div><small>每周每个团本击败 4 位不同首领，可补 1 件已打过部位的普通套装。普通与英雄共用一次机会。</small>'+
      '<small>满级后累计通关 5 次五人本或秘境解锁核心橙。击败天倾墟八王升二阶，另需击败 4 位不同的英雄首领升三阶。</small>'+
      '<small>已有核心橙且击败永夜王庭八王解锁通用橙。限时 12 层或击败 8 位不同的英雄首领升二阶，限时 15 层并击败 8 位不同的英雄首领升三阶。</small>'+
      '<small>随队秘境独立掉落机会　超时 40% · 限时 75% · +2 为 85% · +3 必定。连续未提升 '+a.dry+'/3，满后下次有提升时必得。</small></div></div>';
  }
  // 三种名册共用整行展示橙装。每件的名字和阶位始终在一起。
  function meetOranges(m,lv){
    const tags=khBotOrangeTag(m,lv);
    return tags?'<div class="ms-oranges">'+tags.replace(/^ · /,'')+'</div>':'';
  }
  function dossier(q) {
    const i=q.slot,m=q.pick||q.B[i];
    if(!m)return emptyParty('点选一名候选人<br>可更换主修、查看装备');
    const h=career(m),r=role(m),rep=m.self?'队长':crewRep(m);
    const next=q.D.raid&&!m.self?q.D.stages[raidFrom(CH,q.id,q.heroic)]?.boss:null;
    const prof=m.self?'由你亲自操作':next?raidCrewStyle(m.n,m.c,r)[0]:crewRaidProfile({...m,role:r});
    const exp=next?'熟练 '+crewMasterLabel(crewRaidXP(m,next))+' · '+crewBossName(next):'';
    const title='<div class="ms-title '+offerView(q.id)+'">'+face(q,m,true)+'<div><b>'+esc(m.n)+'</b><span>'+(m.self?khSexLabel(CH):RACE[m.r].n)+' · '+classShort(m)+'</span>'+
      '<span>'+fcol(r,ROLE_N[r])+' · 装等 '+m.il+'</span><span style="color:'+(CREW_REP_COL[rep]||'#d8b472')+'">'+(m.self?'队长':esc(from(m))+' · '+esc(rep))+'</span></div></div>';
    const gear=gearSlots.map((k,j)=>{
      const it=ITEM[m.eq[k]];
      return it?button('gear',j,'<span style="border-color:'+QCOL[it.q]+'">'+cvs('data-it="'+it.id+'"',25)+'</span>','',false,it.n+' · 装等 '+it.il):'<i></i>';
    }).join('');
    const specs=m.self?'<div class="ms-own">'+specName(m)+' · 队长主修请在天赋页调整</div>':
      TREE[m.c].map((t,j)=>button('spec',j,'<b>'+t.n+'</b>'+fcol(specRole(m.c,j),ROLE_N[specRole(m.c,j)]),m.sp===j?'ms-on':'',false,t.d)).join('');
    let action='';
    if(m.self)action='<span>队长占 1 个名额</span>';
    else if(!q.pick)action=button('remove','','移出队伍','btn')+button('replace','','换人','btn');
    else if(i<0)action='<span>'+ROLE_N[r]+'位由队长担任，另选主修</span>';
    else action=button('invite','',q.B[i]?'替换 '+esc(q.B[i].n):'邀请入队 · '+marker(q.S[i],q.size),'big');
    const record=m.self?'':'<div class="ms-record">'+button('modal','journey','成长','ms-tale')+khInviteMeetButton(m,h.n||0)+'</div>';
    return '<section class="ms-info ms-member"><div class="ms-about scroll">'+title+
      '<div class="ms-trait">'+(exp?'<b>'+esc(exp)+'</b>':'')+'<span>'+esc(prof)+'</span></div>'+
      meetOranges(m,q.D.lv)+record+'</div>'+
      '<div class="ms-spec">'+specs+'</div><div class="ms-note"><span class="ms-desc">'+(m.sp<0?(m.self?CLS[m.c].roleN:RACE[m.r].trait):TREE[m.c][m.sp].d.split(' · ').pop())+'</span>'+'</div>'+
      '<div class="ms-gear">'+gear+'</div><div class="ms-action">'+action+'</div></section>';
  }
  // 两个难度共用甲乙队，切换难度不换候选人，也不改角色存档。
  function difficulty(q){
    return '<div class="ms-mode" role="group" aria-label="十人团本难度">'+
      [false,true].map(h=>'<button data-ms-act="difficulty" data-v="'+(h?'heroic':'normal')+'" aria-pressed="'+(h===q.heroic)+'" class="'+(h===q.heroic?'ms-on':'')+'">'+(h?'英雄':'普通')+'</button>').join('')+'</div>';
  }
/* @include raid/keystone-roster.js */
  // 三种推进各挂一枚图标，底下是这座团本的实景。
  const paceArt=(dg,key)=>'<i class="plPic pl-dg-'+dg+'">'+cvs('data-ui="'+({careful:'arm',bold:'pow'}[key]||'five')+'" data-col="#ffe2a0"',30)+'</i>';
  function overlay(q){
    if(!q.modal)return '';
    if(q.modal==='marchPace'&&KH_MARCH_ITEMS[q.id]){
      const pace=ntCourtPace(CH.khMarch?.[q.id]),s=raidWeek(CH,q.heroic).khMarch?.[q.id];
      const choices=Object.entries(KH_MARCH_ORDER).map(([key,[title,detail]])=>
        button('marchPace',key,paceArt(q.id,key)+'<b>'+(key===pace?'✓ ':'')+title+'</b><span>'+detail+'</span>',key===pace?'ms-on':'')).join('');
      return '<div class="ms-mask"><div class="ktFrame ms-story"><header><b>'+DUNGEON[q.id].n+' · 推进策略</b><span>'+
        (q.heroic?'英雄':'普通')+' · 清场 '+(s?.clear?.length||0)+' 组 · 具名精英 '+(s?.elite?.length||0)+'/6</span>'+
        button('modal','','返回','btn')+'</header><div class="ms-grid ms-court">'+choices+'</div>'+
        '<div class="ktSilk ms-notes"><small>清完一组补 22% 法力。六名具名精英每周最多出一件专属紫装，也可能不出。每 20 名普通守军掉一件蓝装。背包满时转待领。</small>'+
        (q.heroic?'<small>'+khMarchGuide(q.id)+'</small>':'')+
        '<small>普通与英雄分别记录，每周一重置。进本后可在脱战时切换。</small></div></div></div>';
    }
    if(q.modal==='courtPace'&&q.id==='night'){
      const pace=ntCourtPace(CH.ntCourtPace),s=raidWeek(CH,q.heroic).ntCourt;
      const choices=Object.entries(NT_COURT_PACES).map(([key,[title,detail]])=>
        button('courtPace',key,paceArt('night',key)+'<b>'+(key===pace?'✓ ':'')+title+'</b><span>'+detail+'</span>',key===pace?'ms-on':'')).join('');
      return '<div class="ms-mask"><div class="ktFrame ms-story"><header><b>王庭推进策略</b><span>'+
        (q.heroic?'英雄':'普通')+' · 已清 '+(Array.isArray(s?.clear)?s.clear.length:0)+' 组 · 具名精英 '+(Array.isArray(s?.elite)?s.elite.length:0)+'/6</span>'+
        button('modal','','返回','btn')+'</header><div class="ms-grid ms-court">'+choices+'</div>'+
        '<div class="ktSilk ms-notes"><small>主路清一组回复 22% 法力。普通守军每 6 名掉蓝装，具名精英各有一件紫装。满包转待领。</small>'+
        '<small>普通和英雄分别记录，每周一重置。进入王庭后可在设置中切换，门卫接战后锁定路线。</small></div></div></div>';
    }
    if(q.modal==='journey')return journey(q,q.pick||q.B[q.slot]);
    const dg=q.modal==='dg';
    const list=dg?DG_LIST.filter(id=>!!DUNGEON[id].raid===(q.kind==='raid')).map(id=>{
      const d=DUNGEON[id],why=locked(id,q.heroic);
      const boss=!d.raid&&d.stages.filter(s=>s.boss).pop()?.boss;
      return button('target',id,'<i class="plPic pl-dg-'+id+'">'+(boss?cvs('data-mob="'+boss+'"',104,92):'')+'</i><span class="ms-lines"><b>'+d.n+'</b><span>'+d.lv+' 级 · '+sizeOf(id)+' 人</span><small'+(why?' class="bad"':'')+'>'+(why||(d.raid?raidTag(id,q.heroic):'可以进入'))+'</small></span>',id===q.id?'ms-on':'');
    }):['',...CLS_ALL].map(c=>button('class',c,(c?cvs('data-look="'+c+'|'+khBodyRace(CH.fac)+'|'+CH.fac+'" data-bust="1"',56):'<i class="ms-all">'+cvs('data-ui="five"',34)+'</i>')+
      '<span class="ms-lines"><b>'+(c?clsN(c,CH.fac):'全部职业')+'</b><span>'+(c?roles.filter(r=>jobs[r].includes(c)).map(r=>fcol(r,ROLE_N[r])).join(' · '):'不限职业')+'</span></span>',q.cls===c?'ms-on':''));
    return '<div class="ms-mask"><div class="ktFrame"><header><b>'+(dg?'选择副本':'筛选职业')+'</b>'+(dg?(q.kind==='raid'?'<span>十人团本</span>'+difficulty(q)+'<span>周进度独立</span>':'<span>五人副本</span>'):'<span>可在角色详情里调整主修</span>')+button('modal','','返回','btn')+'</header><div class="ms-grid '+(dg?'ms-dgs':'ms-jobs')+'">'+list.join('')+'</div></div></div>';
  }
  function render(q) {
    if(q.kind==='ks'){renderKs(q);return}
    q.paint=[];
    const full=enough(q.S,q.B),why=locked(q.id,q.heroic);
    const size=q.size+' 人',need=roles.map(r=>{
      const n=q.S.filter((s,i)=>s.r===r&&!q.B[i]).length;
      return n?fcol(r,n+' '+ROLE_N[r]):'';
    }).filter(Boolean);
    const reminder=why?'<strong>'+esc(why)+'</strong> · 可提前配队':full?
      (q.id==='night'?(q.heroic?'英雄':'普通')+' · 手动开怪，逐组清路':
        q.D.raid?(q.heroic?'英雄 · 躲开落雷红圈':'普通 · 手动走位与开怪'):'五人齐了，可以出发'):'还缺 '+need.join('、');
    let note=q.slot>=0&&q.B[q.slot]&&!q.pick?'点中间候选可直接换人':'点左侧位置选人 · 返回时保存';
    if(full&&q.D.raid){
      // 疫潮靠治疗解：牧师用净化，圣骑士用圣疗。电脑治疗都会带上，只怕自己把那一招换下了。
      const cure=CH.cls==='priest'?'p_purify':'pl_light';
      if(q.id==='youdu'&&roleOfChar(CH)==='heal'&&!CH.bar.includes(cure))note='疫潮要你来解，先把「'+SK[cure].n+'」放进技能栏';
      else if(!q.B.some(m=>role(m)==='dps'&&!CLS[m.c].auto?.melee))note='全近战输出，转火远处目标较难';
    }
    if(q.D.raid&&(q.heroic||q.id==='night')){
      const next=q.D.stages[raidFrom(CH,q.id,q.heroic)]?.boss;
      const t=KH_HEROIC.enrage[next];
      if(next==='nt_dragon')note=q.heroic?'黑龙 · 阶段限时，龙心 23 秒':'黑龙 4 分 30 秒狂暴 · 直接灭团';
      else if(q.heroic)note=t?'下个首领 '+Math.floor(t/60)+':'+String(t%60).padStart(2,'0')+' 狂暴 · '+KH_HEROIC.grace+' 秒后灭团':'下个首领 · 无全程狂暴，留意机制';
    }
    const hint=esc(q.hint||note);
    q.el.innerHTML='<div class="ms-frame ktFrame"><header class="ms-bar"><b>'+cvs('data-ui="dg"',24)+'集合石</b>'+kinds(q)+
      button('modal','dg',vista(q.id)+q.D.n+'<small>'+(q.D.raid?raidTag(q.id,q.heroic):q.D.lv+' 级 · '+size)+'</small><i style="flex:none;font-style:normal">▾</i>','ms-dg')+
      (q.D.raid?difficulty(q):'')+
      '<div>'+[0,1].map(ix=>button('team',ix,teamN(ix),ix===q.ix?'ms-on':'')).join('')+'</div>'+
      button('back','','返回','btn')+'</header><div class="ms-body">'+memberRows(q)+recruit(q)+dossier(q)+'</div>'+
      '<footer class="ms-foot"><div>'+reminder+'<small>'+hint+'</small></div>'+
      (KH_MARCH_ITEMS[q.id]?button('modal','marchPace','策略 · '+KH_MARCH_ORDER[ntCourtPace(CH.khMarch?.[q.id])][0],'btn'):'')+
      (q.id==='night'?button('modal','courtPace','策略 · '+NT_COURT_PACES[ntCourtPace(CH.ntCourtPace)][0],'btn'):'')+
      button('save','','保存阵容','btn')+(q.D.raid&&CH.lv===LV_CAP&&!full?button('quick','','一键补齐','btn'):'')+(q.D.raid?'':button('auto','','系统组队','btn',!!why,'沿用原组队规则直接进入'))+
      button('go','','出发','big',!full||!!why)+'</footer>'+overlay(q)+'</div>';
    drawFaces(q);paintIcons(q.el);
  }
  function open(id,back,chat,heroic=false,kind='') {
    if(!CH||G)return;
    let e=$('#s-meet');
    if(!e){
      e=document.createElement('div');e.id='s-meet';e.className='scr';$('#ui').appendChild(e);
      document.head.insertAdjacentHTML('beforeend','<style>'+css+'</style>');
    }
    if(!DG_LIST.includes(id)){
      const ids=heroic?DG_LIST.filter(k=>DUNGEON[k].raid):DG_LIST;
      id=ids.includes(readPlans().last)?readPlans().last:ids.filter(k=>!locked(k,heroic)).pop()||ids[0];
    }
    const q=session={el:e,who:CH,heroic,back:back||openDgPick,drafts:{},preferred:{},faces:new Map(),kind:DUNGEON[id].raid?'raid':'five'};
    // 私信可预览有空位的另一支队。离开预览不改常用阵容，只有保存或出发会采用。
    const letter=chat?.letter && chat.owner===CH && chat.dg===id;
    roster(q,id,letter?chat.ix:(readPlans()['pick'+sizeOf(id)]===1?1:0));
    if(letter&&chat.swap>=0&&!q.S[chat.swap]?.self)q.B[chat.swap]=null;
    if(letter&&!chat.ids.length)q.hint='赴约的队友已在阵中，确认阵容后出发';
    else if(chat){const i=khChatSeat(q,chat);if(i>=0){pool(q);selectRow(q,i)}}
    if(letter&&chat.complete)q.hint=enough(q.S,q.B)?'队员已到齐，可以出发':'还有位置空着，再挑几位吧';
    if(kind==='ks'||kind==='ksFind'){setKind(q,'ks');if(kind==='ksFind')ksResetPick(q,'find')}
    e.onclick=ev=>{
      const b=ev.target.closest('[data-ms-act]');if(!b||b.disabled)return;
      sfx('click');act(q,b.dataset.msAct,b.dataset.v);
    };
    uiShow('meet');render(q);
  }
  const css=`
#s-meet{background:radial-gradient(ellipse at 50% 16%,#281e13bf,#060608eb);isolation:isolate}
.ms-frame{position:relative;container-type:inline-size;display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:46px minmax(0,1fr) 49px;margin:auto;width:100%;max-width:932px;height:calc(100% - 14px);max-height:480px;min-height:0;border:1px solid #b58c54;border-radius:7px;background:var(--kt-wood);box-shadow:var(--kt-rim);font-size:13px;color:#d9cbb5}
.ms-frame button{line-height:1.24;min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;touch-action:manipulation}
.ms-frame button:active{filter:brightness(1.4)}
.ms-frame button:disabled{opacity:.44;cursor:default}
.ms-frame button:focus-visible{outline:1px solid #f0c477;outline-offset:-2px}
.ms-frame header,.ms-foot,.ms-count,.ms-filter,.ms-page,.ms-title,.ms-record,.ms-spec,.ms-gear,.ms-action{display:flex;align-items:center}
.ms-bar,.ms-foot{margin:0 10px;gap:8px;padding:0 4px}
.ms-bar{border-bottom:1px solid #5a482e}
.ms-frame header>b,.ms-dg,.ms-grid b,.ms-title b{font:600 16px/1.25 var(--serif);letter-spacing:1px;color:#eed79b;text-shadow:0 2px 1px #070500}
.ms-bar>b,.ms-bar>div{display:flex;align-items:center;gap:4px}
.ms-bar>b{font-size:19px!important;letter-spacing:3px!important;margin-right:6px}
.ms-dg{display:flex;align-items:center;gap:10px;padding:5px 13px;border:1px solid #625238;border-radius:2px;box-shadow:inset 0 1px 6px #0009;background:#15120e}
.ms-dg small{font:12px var(--num);color:#c6ae81;letter-spacing:0}
.ms-bar>div{margin-left:auto}
.ms-bar .ms-ks{border-color:#4f8f8a;color:#bfeae4}
.ms-frame .ms-kind{display:flex;gap:3px;margin-left:0;flex-shrink:0}
.ms-frame .ms-bar .ms-kind button{border:1px solid #63503b;border-radius:3px;min-width:44px;height:32px;padding:0 9px;font-size:13px;background:#161310}
.ms-frame .ms-kind [data-v="ks"]{color:#bfeae4}
.ms-frame .ms-kind [data-v="ks"].ms-on{background:linear-gradient(#23423f,#152826)!important;border-color:#5fa69f!important;color:#d8fff8!important}
.ms-kskey{gap:7px!important;cursor:default;min-width:0;flex-shrink:1}
.ms-kskey b{font-size:15px!important;letter-spacing:1px}
.ms-kskey{overflow:hidden}.ms-kskey b,.ms-kskey small,.ms-ksstat span{white-space:nowrap}
.ms-ksstat{display:flex;align-items:center;gap:9px;font-size:12px;color:#c8b89a;white-space:nowrap}
.ms-ksstat b{color:#ffe2a0;font:600 13px var(--serif)}
.ms-row canvas[data-sf]{flex:none;border:1px solid #806844;border-radius:50%;background:radial-gradient(#655437,#241d13)}
.ms-row em .ksr{width:18px;height:18px;font-size:11px}
.ms-row .kstag{display:inline;font-size:11px}
.ms-page small{margin-left:auto;font-size:11px;color:#9a8e78}
.ms-body .ms-info.ms-ksinfo{display:flex;flex-direction:column;gap:6px;padding:6px 8px;overflow:auto}
.ms-ksinfo>*{flex:none}
.ms-kshead{display:flex;gap:8px;align-items:center;min-width:0}
.ms-kshead>div{display:flex;flex-direction:column;min-width:0}
.ms-kshead b{font:600 15px var(--serif);color:#eed79b}
.ms-kshead span{font-size:12px;color:#cfc3a8}
.ms-ksinfo .ksa{gap:4px}.ms-ksinfo .ksx{flex:1 1 100%;padding:2px 6px 2px 3px}.ms-ksinfo .ksx i{width:22px;height:22px;font-size:12px}
.ms-ksrow{display:flex;gap:4px;align-items:center;flex-wrap:wrap;font-size:12px;color:#cfc3a8}
.ms-ksinfo .ms-note{white-space:normal;font-size:11.5px;color:#b5a58a}
.ms-ksinfo .ms-action{margin-top:auto;display:flex}
.ms-body .ms-kslock{grid-column:1/-1;font-size:16px;line-height:2;color:#e8d4a5}
.ms-kslock small{font-size:12px;color:#b5a285}
.ms-bar>b,.ms-bar .ms-ks,.ms-bar>[data-ms-act=back]{flex-shrink:0}   /* 顶栏挤的时候让副本名缩，秘境和返回别被截成省略号 */
.ms-bar .ms-dg{min-width:0;flex-shrink:1}
.ms-bar>div button,.ms-filter button,.ms-spec button,.ms-page button,.ms-grid button{background:linear-gradient(#28231e,#1c1916);border:1px solid #4d4234;border-radius:2px;height:32px;padding:0 12px}
.ms-frame .ms-on{color:#ffe1a2!important;border-color:#a98450!important;box-shadow:inset 0 0 0 1px #49361c;background:linear-gradient(#5c4429,#392716)!important}
.ms-frame .ms-mode{display:flex;gap:3px;margin-left:0}
.ms-frame .ms-mode button{border:1px solid #63503b;border-radius:3px;min-width:46px;height:32px;padding:0 9px;font-size:13px;background:#161310}
.ms-frame .ms-mode [data-v="heroic"].ms-on{background:linear-gradient(#753526,#451d19)!important;border-color:#c27950!important;color:#ffcf90!important}
.ms-body{display:grid;grid-template-columns:minmax(0,1.12fr) minmax(0,1fr) minmax(0,.98fr);gap:10px;padding:6px 13px;min-height:0}
.ms-body section{min-width:0;min-height:0}
.ms-team,.ms-recruit{display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:33px minmax(0,1fr);gap:4px}
.ms-count{background:var(--kt-silk);border-block:1px solid #795938;justify-content:space-evenly;font-weight:600;font-size:12px;white-space:nowrap}
.ms-slots,.ms-list{display:grid;grid-template-rows:repeat(5,minmax(0,1fr));grid-template-columns:minmax(0,1fr);gap:4px}
.ms-ten{grid-template-columns:repeat(2,minmax(0,1fr))}
.ms-row{display:flex;position:relative;align-items:center;gap:5px;width:100%;height:100%;padding:2px 6px;border:1px solid #50412d;border-radius:2px;background:var(--kt-plank);box-shadow:inset 0 1px #ffffff08,0 1px #000b;text-align:left}
.ms-row>i{position:absolute;top:3px;bottom:3px;left:1px;width:2px;opacity:.8}
.ms-row>span,.ms-title>div{display:block;min-width:0;flex:1}
.ms-row b,.ms-row small,.ms-title b,.ms-title>div>span,.ms-foot small,.ms-note{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ms-row b{font-size:13px;color:#efe1c6}
.ms-row small,.ms-foot small{font-size:11px;color:#bcafa0;margin-top:2px}
.ms-row em{margin-left:auto;text-align:right;font:12px var(--num)}
.ms-row em b{color:#ecd094}
.ms-free{border-style:dashed;background:linear-gradient(90deg,#1e1a17,#151210)}
.ms-plus{font:22px var(--serif);text-align:center;max-width:35%;color:#9f8966}
.ms-frame .ms-sel{border:1px solid #dab66a;background:linear-gradient(108deg,#503920,#342518);box-shadow:inset 0 0 8px #98733b46,0 0 4px #bf88442b}
.ms-face{flex:none;max-height:100%;object-fit:contain}
.ms-recruit{grid-template-rows:33px minmax(0,1fr) 31px}
.ms-filter,.ms-page,.ms-spec{gap:3px}
.ms-filter button,.ms-page button,.ms-spec button{padding:0 3px;flex:1;font-size:12px}
.ms-filter .ms-class{flex:1.65;color:#d9bd81}
.ms-list{gap:2px}
.ms-list .ms-row{padding:1px 6px 1px 2px;background-color:#171410}
.ms-list .ms-row:not(.ms-sel){border-color:#413729;background:var(--kt-silk)}
.ms-list .ms-row small{margin-top:1px}
.ms-page {justify-content:space-between;color:#c3b195}
.ms-page span{width:23%;text-align:center;font:12px var(--num)}
.ms-page button{height:30px;font:22px/1 var(--serif)}
.ms-page .ms-refresh{font:13px var(--serif);flex:1.95;color:#e0c996;margin-left:4px}
.ms-none{display:grid;place-content:center;text-align:center;color:#b5a285}
.ms-list>.ms-none{grid-row:1/-1}
.ms-body .ms-info{display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr) 35px auto 28px 38px;gap:2px;position:relative;padding:0 7px 4px;background:var(--kt-silk);border:1px solid #7a5c38;border-radius:4px;box-shadow:inset 0 0 5px #0007}
.ms-member .ms-note{min-height:16px}
.ms-about{display:flex;flex-direction:column;min-height:0;overflow:auto;overscroll-behavior:contain;touch-action:pan-x pan-y}
.ms-about>*{flex:none}
.ms-about .ms-title{flex:1 0 67px}
.ms-title{gap:4px;min-height:0}
.ms-hero{max-width:45%;max-height:100%;object-fit:contain}
.ms-title b{font-size:16px;margin-bottom:3px}
.ms-title>div>span{font-size:12px;line-height:1.5}
.ms-record{justify-content:space-between;gap:4px;font-size:12px;color:#d6c49f;height:28px}
.ms-record>span{flex:1!important;text-align:center}
.ms-trait,.ms-oranges{text-align:center;font-size:12px;line-height:16px;color:#dbc8a9}
.ms-trait{display:flex;justify-content:center;flex-wrap:wrap;column-gap:8px}
.ms-trait b{color:#a9d8cb;font-weight:500}
.ms-trait:has(b){font-size:11px;line-height:14px}
.ms-oranges{color:#bd854a;background:linear-gradient(90deg,transparent,#974b1729,transparent)}
.ms-oranges span{white-space:nowrap}
.ms-spec button{height:34px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px}
.ms-spec b{color:#f4dfb2}
.ms-spec span,.ms-own{font-size:11px}
.ms-note,.ms-own{color:#c5b89e;text-align:center;font-size:11.5px}
.ms-gear{justify-content:space-evenly;gap:2px}
.ms-gear>*{flex:1}
.ms-gear span{display:block;margin:auto;width:24px;height:24px;border:1px solid;border-radius:3px;padding:1px;background:#0d0b09}
.ms-gear canvas{display:block;max-width:100%;max-height:100%}
.ms-action{gap:5px;justify-content:center;font-size:12px}
.ms-action button{width:100%;padding:7px 4px}
.ms-action .big{font-size:14px;letter-spacing:1px}
.ms-foot{border-top:1px solid #57462e}
.ms-foot>div{min-width:0;flex:1;line-height:1.25;color:#e8d4a5;font-size:12.5px}
.ms-foot strong{font-weight:500;color:#e69b84}
.ms-foot button{padding:8px 13px}
.ms-foot .big{padding:6px 25px 7px 28px}
.ms-mask{position:absolute;inset:1px;display:grid;place-items:center;background:#090807dd;z-index:1}
.ms-mask>div{box-sizing:border-box;width:min(94%,640px);padding:10px 14px 14px}
.ms-mask header{margin-bottom:10px;gap:15px}
.ms-mask header>b{font-size:18px!important;color:#ffdf9c!important}
.ms-mask header span{color:#d6c39b;font-size:13px}
.ms-mask header button{margin-left:auto}
.ms-frame .ms-mask header .btn{min-height:36px;padding:7px 14px;font-size:14px;color:#ebdab9;border-color:#796044;border-radius:4px;background:var(--kt-plank)}
.ms-frame .ms-mask .ms-mode button{height:36px;min-width:52px;border-radius:4px}
.ms-mask .plPic{background-size:cover;background-position:50% 12%}
.ms-frame .ms-tale{flex:none;height:25px;font-size:12px;border:1px solid #8a7046;padding:0 7px;color:#fbd184;background:#392c19;border-radius:3px}
.ms-frame .ms-story{max-height:96%;overflow:auto;overscroll-behavior:contain;touch-action:pan-x pan-y;text-align:left}
.ms-mask .ms-story:before{display:none}
.ms-story header{position:sticky;top:-10px;z-index:3;margin-inline:-4px;background:linear-gradient(#33271d,#2a2119);padding:6px 4px;border-bottom:1px solid #947349}
.ms-story header b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ms-story header button{flex:none}
.ms-ledger{display:grid;grid-template-columns:116px minmax(0,1.1fr) minmax(0,1fr);gap:10px}
.ms-ledger .ktPic{position:relative;inset:auto;width:auto;min-height:132px;display:flex;align-items:flex-end;justify-content:center;background-position:50% 70%}
.ms-ledger .ktPic canvas{position:relative;inset:auto;max-width:none;width:112px!important;height:121px!important;object-fit:contain;filter:drop-shadow(0 4px 5px #000a)}
.ms-ledger section{padding:9px 12px;min-width:0}
.ms-ledger b,.ms-story th{font:600 14px var(--serif);color:#f0cf95}
.ms-ledger ul,.ms-ledger p{margin:5px 0 0;padding:0;font:13px/1.45 var(--serif);color:#eadfc8}
.ms-ledger li{list-style:none;display:flex;align-items:center;gap:5px;min-height:27px;border-bottom:1px solid #6b53354d}
.ms-ledger li:last-child{border:0}
.ms-ledger li canvas{flex:none}
.ms-ledger li span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ms-ledger li b{margin-left:auto}
.ms-ledger em{flex:none;color:#94d0ae;font-style:normal}
.ms-raids{margin:10px 0 4px;padding:2px 10px}
.ms-story table{width:100%;border-collapse:collapse;color:#f1e3ca;font:13px var(--num)}
.ms-story :is(td,th){padding:5px 2px;text-align:center;border-bottom:1px solid #594a36}
.ms-story tr:last-child :is(td,th){border-bottom:0}
.ms-story thead th{color:#c9b083;font-size:13px}
.ms-story :is(th):first-child{text-align:left}
.ms-story th i{display:inline-block;vertical-align:middle;width:52px;height:26px;margin-right:9px;border:1px solid #8a6236;border-radius:3px}
.ms-story small{display:block;font:13px/1.55 var(--serif);color:#d2c4a8;margin-top:4px}
.ms-notes{margin-top:9px;padding:5px 12px 9px}

.ms-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px}
.ms-grid button{display:flex;flex-direction:column;justify-content:center;align-items:center;gap:3px;height:78px}
.ms-grid b{font-size:14px}
.ms-grid span{font-size:12px}
.ms-grid small{color:#8fc892;font-size:11px}
.ms-mask .ms-grid button{border:1px solid #7a5c38;border-radius:5px;background:var(--kt-silk);box-shadow:0 2px 5px #0007}
.ms-mask .ms-grid .ms-on{border-color:#ffd27c!important;box-shadow:0 0 0 1px #ffd27c,0 0 12px #e0a04a66!important;background:linear-gradient(#5c4429,#2c2015)!important}
.ms-grid.ms-court{gap:10px}
.ms-court button{height:auto;min-height:84px;justify-content:flex-start;white-space:normal;padding:0 0 10px}
.ms-court button>i{display:grid;place-items:center;width:100%;height:46px;border-bottom:1px solid #8a6236;box-shadow:inset 0 0 0 40px #120a0657}
.ms-court i canvas{border-radius:50%;background:#1a110bd9;box-shadow:0 0 0 1px #c99a57,0 2px 6px #000;padding:5px}
.ms-court b{margin-top:5px;font-size:16px}
.ms-court span{padding:0 10px;font-size:13px;line-height:1.5;color:#e2d5ba}
/* 副本卡：实景铺满，字压在下边 */
.ms-dgs button{position:relative;height:118px;padding:0;overflow:hidden}
.ms-dgs button:first-child:nth-last-child(3),.ms-dgs button:first-child:nth-last-child(3)~button{height:168px}
.ms-dgs button>i{position:absolute;inset:0}
.ms-dgs i canvas{position:absolute;right:0;bottom:22px;filter:drop-shadow(0 3px 4px #000)}
.ms-dgs .ms-lines{position:absolute;left:0;right:0;bottom:0;box-sizing:border-box;padding:20px 8px 7px 11px;display:grid;justify-items:start;gap:1px;text-align:left;text-shadow:0 1px 2px #000;background:linear-gradient(transparent,#120a06d9 38%,#120a06f0)}
.ms-dgs b{font-size:16px}
.ms-dgs .ms-lines span,.ms-dgs small{font-size:13px;white-space:normal;color:#eadfc8}
.ms-dgs small{color:#a6dba6}.ms-dgs small.bad{color:#ffab92}
.ms-grid.ms-jobs{grid-template-columns:repeat(4,minmax(0,1fr));gap:7px}
.ms-jobs button{flex-direction:row;justify-content:flex-start;gap:7px;height:88px;padding:0 6px}
.ms-jobs button>:is(canvas,.ms-all){flex:none;width:52px!important;height:52px!important;border:1px solid #8a6236;border-radius:4px;background:radial-gradient(#5f4c33,#1d1610)}
.ms-jobs .ms-all{display:grid;place-items:center}
.ms-jobs .ms-lines{min-width:0;display:grid;gap:3px;text-align:left;white-space:normal;line-height:1.35}
.ms-jobs .ms-lines span{font-size:13px}
.ms-jobs b{font-size:15px;letter-spacing:0}
.ms-frame .ms-mask .ms-grid small{font-size:13px}
.ks-pick button{height:104px;gap:5px}
.ks-pick:has(>button:nth-child(2):last-child){grid-template-columns:repeat(2,minmax(0,1fr))}
.ks-pick:has(>button:only-child){grid-template-columns:minmax(0,1fr)}
.ks-pick b{font-size:16px}.ks-pick small{font-size:13px}
.ks-faces{display:flex;gap:3px;justify-content:center}
.ks-faces canvas{width:40px!important;height:40px!important;border:1px solid #8a6236;border-radius:50%;background:radial-gradient(#655437,#241d13)}
#ui .ks-kick>.ktRow>.ktPlank{flex:1 1 0}
.ks-kick .ms-hero{max-width:none;width:140px!important;height:152px!important}
.ks-tabs button:last-child{flex:1.64}
.ks-frame .ms-kshead>div>span span{display:inline}
.ks-frame .ms-body .ms-info.ks-bio{gap:3px;padding:3px 6px 4px}
.ks-frame .ks-bio>:not(.ks-read){flex:none}
.ks-frame .ks-bio .ms-gear{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:2px}
.ks-frame .ks-bio .ms-gear button{padding:0}
.ks-frame .ks-bio .ms-gear span{width:21px;height:21px}
.ks-frame .ks-bio .ms-spec button{min-width:0;height:33px}
.ks-frame .ks-bio .ms-action button{min-width:0;padding-inline:2px}
.ks-frame .ms-list .ms-row em{flex-shrink:0}
.ks-frame .ms-kshead>div{min-width:0}
.ks-frame .ms-kshead>div>*{overflow:hidden;text-overflow:ellipsis}
.ks-frame .ms-bar .ms-kskey{flex:0 1 auto}
.ks-frame .ms-action .big{font-size:13px}
.ks-frame .ms-foot .big{padding-inline:15px}
.ks-frame .ks-tabs button{min-width:0}

.ks-frame .ms-ksinfo .ms-note{white-space:normal}
.ks-frame .ks-xp{color:#a1e0d2;font-size:12px;line-height:1.4;border-block:1px solid #3d544e;padding:4px 0}
.ks-frame .ms-kshead .ms-face{flex:none;object-fit:contain;height:38px;width:38px}
.ks-frame .ms-page small{font-size:11px;white-space:nowrap;color:#b8aa91}
.ks-frame .ms-page .ms-refresh{flex:2.6}
.ks-frame .ms-bar .ms-kskey b{overflow:hidden;text-overflow:ellipsis}
@container(max-width:765px){
  .ks-frame .ms-bar .ms-kskey small{display:none}
  .ks-frame .ks-xp{font-size:11px}
  .ks-frame .ms-page small{font-size:11px}
  .ks-frame .ms-ksinfo .ms-gear span{width:19px;height:19px}
  .ks-frame .ms-ksinfo .ms-gear{gap:0}
  .ks-frame .ms-foot button{padding-inline:6px}
  .ks-frame .ms-bar>b{display:none}

  .ms-body{padding:6px 8px;gap:5px}
  .ms-bar,.ms-foot{gap:4px;margin:0 6px}
  .ms-row{gap:2px;padding:1px 4px}
  .ms-ten .ms-face{width:26px!important;height:26px!important}
  .ms-ten small{font-size:11px}
  .ms-row b{font-size:12px}
  .ms-filter button,.ms-count,.ms-record{font-size:11px}
  .ms-foot button{padding:8px}
  .ms-foot .big{padding:6px 18px}
  .ms-body .ms-info{padding:0 4px 4px}
  .ms-list .ms-face{width:30px!important;height:30px!important}
  .ms-list .ms-row small{font-size:11px}
  .ms-ksstat{display:grid;grid-auto-flow:column;grid-template-rows:auto auto;column-gap:6px;row-gap:0;font-size:11px;line-height:1.25}
  .ms-ksstat button{grid-row:1/3}
  .ms-ksstat b{font-size:12px}
  .ms-bar .ms-kskey{gap:5px!important;padding:4px 7px}
  .ms-kskey b{font-size:14px!important}
}
@container(max-width:650px){
  .ms-body{grid-template-columns:minmax(0,1.07fr) minmax(0,1.04fr) minmax(0,1fr)}
  .ms-body button,.ms-bar button,.ms-foot button{letter-spacing:0}
  .ms-bar>div button,.ms-frame .btn{padding:7px 5px;font-size:12px}
  .ms-bar>b{font-size:16px!important;letter-spacing:1px!important}
  .ms-bar .ms-dg{font-size:14px;gap:5px;padding:5px}
  .ms-list .ms-face{width:25px!important;height:25px!important}
  .ms-row small,.ms-ten small,.ms-list .ms-row small{font-size:11px}
  .ms-jobs button{gap:5px;padding:0 4px}
  .ms-jobs button>:is(canvas,.ms-all){width:42px!important;height:42px!important}
  .ms-filter button{font-size:11px;padding:0 1px}
  .ms-gear{gap:1px}
  .ms-gear span{width:20px;height:20px}
  .ms-count,.ms-note,.ms-title>div>span,.ms-foot small,.ms-grid small{font-size:11px}
  .ms-foot>div{font-size:11px}
  .ms-foot .big{padding:7px 9px;font-size:14px}
}
@container(max-width:585px){
  .ms-bar>b canvas{display:none}
  .ms-bar .ms-mode button{min-width:40px;padding:0 4px}
  .ms-mask header{gap:7px}
}
/* 集合石的主窗与弹出的行记共用乌木、暗绢和铜角。紧凑布局保留点击区。 */
.ms-frame .ms-kind button,.ms-frame .ms-mode button,.ms-frame .ms-filter button,
.ms-frame .ms-page button,.ms-frame .ms-bar .btn,.ms-frame .ms-spec button,
.ms-frame .ms-action .btn,.ms-frame .ms-foot .btn,.ms-frame .ms-bar>div:not(.ms-kind,.ms-mode) button{
  background:var(--kt-plank);border-color:#806044;border-radius:4px;text-shadow:0 1px 2px #120d09
}
.ms-frame .ms-kind button,.ms-frame .ms-mode button,.ms-frame .ms-filter button,.ms-frame .ms-spec button{font-family:var(--serif)}
.ms-frame .big{background:var(--kt-lacquer);color:#ffeac0;border:1px solid #d9a45a;border-radius:4px;text-shadow:0 1px 2px #2a0a04;box-shadow:0 2px 0 #1a0a08,inset 0 1px #ffe0a04d,inset 0 0 0 2px #5b1d1166}
.ms-frame button>.kaGlyph,.ms-frame .ms-icon{display:inline-block;vertical-align:middle;margin:-3px 4px 0 0;width:18px;height:18px;filter:drop-shadow(0 1px 1px #1a0b06)}
.ms-frame .ms-icon{margin-right:3px}
.ms-frame .ms-list .ms-row em{flex:none}
.ms-frame .ms-face{border-radius:50%;background:radial-gradient(#766043,#18100c);box-shadow:0 0 0 1px #986e42}
.ms-frame .ms-offer{position:relative;min-width:0;isolation:isolate;overflow:hidden;background-position:50% 36%;background-size:cover;
  border-radius:3px;border:1px solid #936b3c;color:#f1ddbb;text-shadow:0 1px 2px #000,0 0 4px #130b07}
.ms-frame .ms-offer:before{position:absolute;z-index:-1;inset:0;content:"";background:linear-gradient(93deg,#150f0b27,#130d09b5 43%,#130e0bd9),linear-gradient(transparent,#10090550)}
.ms-frame .ms-offer canvas{filter:drop-shadow(0 3px 3px #0c0906a8)}
.ms-frame .ms-offer>div{padding-right:4px}
.ms-frame .ms-title{margin:2px 0 1px}
.ms-frame .ms-title .ms-hero{flex:none;width:40%!important;height:100%!important;object-position:center bottom}
.ms-frame .ms-title>div>span{line-height:1.25}
.ms-frame .ms-title b,.ms-frame .ms-kshead b{font-size:16px;color:#ffe2a9}
#s-meet .ms-record .kh-ms-join,.ms-frame .ms-tale{min-height:26px;background:var(--kt-plank);color:#ffe0a4;border-color:#8d6a41}
.ms-frame .ms-gear button{height:100%;min-width:0}
.ms-member .ms-gear span{max-width:100%;height:auto;aspect-ratio:1}
.ms-member .ms-gear canvas{width:100%;height:100%}
.ms-frame .ms-gear span{box-shadow:inset 0 0 8px #c2985736,0 1px 1px #080503}
.ms-frame .ms-gear button:is(:hover,:focus-visible) span{outline:1px solid #efc174}
.ms-frame .ms-action{min-width:0;line-height:1.3}
.ms-frame .ms-action button{min-height:34px}
.ms-frame .ms-action button.big{min-height:37px}
.ms-frame .ms-note{line-height:1.2;align-content:center}
.ms-frame .ms-note:has(.ms-desc){overflow:visible;white-space:normal;display:grid;place-content:center}
.ms-frame .ms-desc{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}
.ms-frame .ms-blank{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;line-height:1.7;font:14px/1.6 var(--serif);color:#ebd4aa}
.ms-frame .ms-blank>i{width:min(180px,88%);height:122px;display:grid;place-items:center;border-radius:3px;border:1px solid #8e6b42;background-size:cover;background-position:50% 54%;box-shadow:inset 0 0 25px #100b06ad,0 2px 6px #0b0705}
.ms-frame .ms-kshead.ms-offer{padding:4px 6px;min-height:64px}
.ms-frame .ms-kshead.ms-offer:before{background:linear-gradient(110deg,#1b1008a6,#0d0906c2)}
.ms-frame .ms-kshead.ms-offer span{color:#f1e2c7;line-height:1.4}
.ms-frame .ms-kshead .ms-hero{width:32%!important;height:69px!important;flex:none}
.ks-frame .ms-kshead>div>*{white-space:normal;overflow-wrap:anywhere}
.ks-frame .ms-ksinfo{overscroll-behavior:contain;touch-action:pan-x pan-y}
.ks-frame .ms-ksinfo:has(>.ks-read){overflow:hidden}
.ks-frame .ms-ksinfo .ks-read{display:flex;flex:1 1 auto;flex-direction:column;gap:5px;min-height:0;overflow:auto;touch-action:pan-x pan-y;overscroll-behavior:contain}
.ks-frame .ms-ksinfo .ks-read>*{flex:none}
.ks-frame .ms-ksinfo .ms-action{padding-top:4px;box-shadow:0 -1px #765434}
.ks-frame .ms-ksinfo .ksq{white-space:normal;overflow-wrap:anywhere;line-height:1.45;font-size:12px}
.ks-frame .ks-bio .ms-gear{grid-auto-rows:25px}
.ks-frame .ks-bio .ks-read{gap:2px}
.ks-frame .ks-bio .ms-kshead.ms-offer{flex:1 0 auto;min-height:65px;padding:2px 4px}
.ks-frame .ks-bio .ms-kshead.ms-offer span{line-height:1.22}
.ks-frame .ks-bio .ms-kshead .ms-hero{height:64px!important}
.ks-frame .ks-bio .ms-kshead b{font-size:14px;line-height:1.2}
.ks-frame .ks-bio .ks-xp{display:flex;gap:3px;align-items:center;justify-content:space-between;flex-wrap:wrap;padding:1px 0;line-height:1.2}
.ks-frame .ks-bio .ks-xp span{white-space:nowrap}
.ks-frame .ks-bio .ks-xp span:first-of-type{color:#b9a98c}
.ks-frame .ks-bio .ksq{font-size:11.5px;line-height:1.3;text-align:center;color:#d6c6ac}
.ks-frame .ks-bio .ms-action{padding-top:3px}
.ks-frame .ms-bar .ms-ksstat .ks-record-btn{width:144px;padding-inline:5px}
.ks-frame .ms-ksinfo .ms-ksrow{line-height:1.45}
.ms-frame .ms-dg>i.ms-vista{display:block;height:25px;width:46px;border-radius:3px;border:1px solid #997244;background-size:cover;background-position:center;flex:none}
/* 窄屏优先留全镇石名称与层数，周宝箱占位时收起缩略图和装饰标题。 */
@container(max-width:960px){
 .ks-frame .ms-bar .ms-kskey>i.ms-vista{display:none}
 .ks-frame .ms-bar .ms-kskey{padding-inline:7px;gap:5px!important}
 .ks-frame .ms-bar:has([data-ms-act=kschest])>b,
 .ks-frame .ms-bar:has([data-ms-act=kschest]) .ms-kskey small{display:none}
}
@container(max-width:890px){
 .ms-frame .ms-bar .ms-dg{gap:5px;padding-inline:7px}
}
@container(max-width:820px){
 .ms-frame .ms-dg>i.ms-vista{display:none}
 .ms-frame .ms-bar .ms-kind button{padding-inline:6px}
 .ms-frame .ms-foot button>.kaGlyph,.ms-frame .ms-foot .ms-icon{display:none}
 .ms-frame .ms-title .ms-hero{width:36%!important}
 .ms-frame .ms-title b,.ms-frame .ms-kshead b{font-size:14px}
 .ms-frame .ms-title>div>span{font-size:11.5px}
 .ms-frame .ms-action button>.kaGlyph,.ms-frame .ms-action button>.ms-icon{display:none}
 .ms-frame .ms-kshead{gap:4px}
 .ks-frame .ks-bio .ks-xp{font-size:11px}
 .ms-frame .ms-spec b{font-size:12px}
}
@container(max-width:765px){
 .ms-frame .ms-bar>b{display:none}
 .ks-frame .ms-ksstat>span{display:none}
 .ks-frame .ms-bar .ms-ksstat .ks-record-btn{font-size:11px}
 .ks-frame .ks-bio .ms-kshead.ms-offer span{font-size:11px}
 .ks-frame .ks-bio .ms-kshead>div{padding-right:0}
 .ks-frame .ks-bio .ms-tale{padding-inline:4px}
 .ks-frame .ms-body .ms-info.ks-bio{padding-inline:4px}
}
@container(max-width:710px){
 .ms-frame .ms-dg small{display:none}
 .ms-frame .ms-filter .ms-class{font-size:11px}
 .ms-frame .ms-trait,.ms-frame .ms-oranges{font-size:11px}
 .ms-frame .ms-record .ms-tale{padding-inline:4px}
 .ms-frame .ms-ksstat button{padding:3px 5px}
 .ms-frame .ms-page .ms-refresh svg{display:none}
}

`;
  function chatSlots(id,requested){
    const n=sizeOf(id),a=readPlans(),ix=requested??(a['pick'+n]===1?1:0);
    return {ix,S:slots(n),B:lineUp(n,a[planKey(n,ix)])}
  }
  return {open,apply,replace,chatSlots};
})();
function khHeroRaidHint(id){
  const raids=DG_LIST.filter(dg=>DUNGEON[dg].raid&&(!id||id==='all'||id===dg));
  const bosses=raids.flatMap(dg=>raidBosses(dg));
  const range=values=>{
    const a=Math.min(...values),b=Math.max(...values);
    return (a>=0?'+':'')+a+'%'+(a===b?'':'～'+b+'%');
  };
  // 对比同一首领的普通与英雄模板。龙甲、龙心等阶段减伤另看手记。
  const hp=bosses.map(m=>Math.round(100*(KH_HEROIC.boss.hp*khRaidBossHpK(m,true)/khRaidBossHpK(m,false)-1)));
  const hits=bosses.map(m=>{
    const pow=KH_HEROIC.boss.pow*(m.startsWith('nt_')?KH_NIGHT_POW.heroic/KH_NIGHT_POW.normal:1);
    return Math.round(100*(pow*khRaidBalance(m,true)[1]/khRaidBalance(m,false)[1]-1));
  });
  return (hp.length?'首领生命 '+range(hp)+' · 普攻 '+range(hits):'首领逐王调整')+' · 装等 +'+KH_HERO_IL_BONUS;
}
function openMeetStone(id,back,heroic=false){MEET.open(id,back,null,heroic)}
// 集合石直接翻到「秘境」一类（主城秘境碑、副本页的山海秘境键）
function openMeetKs(back,find=false){MEET.open(null,back,null,false,find?'ksFind':'ks')}
function meetApply(g,again){return MEET.apply(g,again)}
function meetKick(g,u){MEET.replace(g,u,null)}
function meetJoin(g,u,m){MEET.replace(g,u,m)}

