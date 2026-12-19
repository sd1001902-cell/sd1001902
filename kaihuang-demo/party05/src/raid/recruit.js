/* 集合石。名册存角色本人，五人和十人分别有甲、乙两队。计算面板和画候选只发生在组队时。
   副本继续用原有的单位/位置、掉落、周进度和战斗 AI，队员的职业、天赋、装备和反应会真正带进场。
   编辑后返回和出发都会保存，野外同规模入口也沿用已排满的那套。 */
const MEET = (() => {
  const roles = ['tank','heal','dps'], gearSlots = ['weapon','head','shoulder','chest','hands','legs','feet','back'];
  const clr = {tank:'#94bbea',heal:'#93d6ab',dps:'#efa189'};
  const jobs = {tank:['warrior','paladin'], heal:['priest','paladin'], dps:['mage','hunter','rogue','warrior','priest','paladin']};
  const picks = {tank:['warrior','paladin'],heal:['priest','priest'],dps:['mage','hunter','rogue','mage','hunter','rogue']};
  let session=null, launch=null;
  const specRole = (c,i) => TREE[c][i].role || 'dps', role = m => m.self?roleOfChar(CH):specRole(m.c,m.sp);
  const specName = m => m.sp<0 ? '未专精' : TREE[m.c][m.sp].n;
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
  const manual = m => ({n:m.n,c:m.c,r:m.r,sp:m.sp,x:m.x,o:m.o,src:m.src,id:m.id,rep:m.rep,guild:m.guild,raidTier:m.raidTier});
  function clean(m) {
    if(!m || m.self || !CLS_LIST.includes(m.c) || typeof m.n!=='string' || !m.n || m.n===CH.name || !FAC[CH.fac].races.includes(m.r))return null;
    const t=manual(m);
    t.x=Number.isFinite(t.x)?clamp(t.x,0,1):.58;
    t.sp=Number.isInteger(t.sp)&&TREE[t.c][t.sp]?t.sp:defaultSpec(t.c,t.n);
    t.o=Number.isFinite(t.o)?clamp(Math.round(t.o),-4,4):0;
    if(!Number.isInteger(t.id))delete t.id;
    if(t.src!=='gen'||t.id!==undefined||![1,2].includes(t.raidTier))delete t.raidTier;
    if(t.rep && !Object.prototype.hasOwnProperty.call(CREW_REP_COL,t.rep))delete t.rep;
    return t;
  }
  function me() {
    let sp=-1,best=0;
    for(let t=0;t<3;t++){const n=talSpent(CH,t);if(n>best){sp=t;best=n}}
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
    const c=m.c, C=CLS[c], R=RACE[m.r]||{};
    // 沿用队友主副系加点。先用玩家的七格栏与天赋规则，避免旧补位队把输出和治疗的技能挤成嘲讽。
    const ch={cls:c,lv:L,tal:{},bar:C.sk.slice(),eq:{},race:m.r,fac:CH.fac,name:m.n,pot:0};
    while(ch.bar.length<SK_SLOTS)ch.bar.push('');
    const base=charStats(ch);
    for(const j of [m.sp,botSub(c,m.sp)])for(const t of TREE[c][j].t)
      for(let i=0;i<t.max;i++)if(!talAdd(ch,t.id))break;
    if(role(m)==='tank')tankTaunt(ch);
    // 保护职责技能；填空时优先留住群疗、净化、打断与输出战士的怒气技。
    const wanted=role(m)==='heal'?(c==='priest'?['p_purify','p_mend']:['pl_light','pl_dawn']):[];
    if(INTR_SK[c])wanted.push(INTR_SK[c]);
    if(c==='warrior'&&role(m)==='dps')wanted.push('w_rend');
    const known=knownSkills(ch);
    for(const id of wanted){
      if(!known.includes(id)||ch.bar.includes(id)||SK[id].lv>L)continue;
      let j=ch.bar.indexOf('');
      if(j<0)j=ch.bar.findIndex(s=>{const t=TAL_LEARN[c+':'+s];return t&&t.tree!==m.sp&&!wanted.includes(s)});
      if(j>=0)ch.bar[j]=id;
    }
    const T=charStats(ch);
    return {name:m.n,cls:c,race:m.r,fac:CH.fac,lv:L,tree:m.sp,role:role(m),skill:m.x,il,soc:m.id,
      hpMax:Math.round(C.hp*lvK(L)*(1+(R.sta||0))),pow:lvK(L)*(1+(R.pw||0)),
      armor:Math.min(.6,BOT_ARM[c]+T.armor-base.armor+(R.arm||0)/100),crit:.15+T.crit-base.crit+(R.crit||0)/100,
      gear:{eq,look:0},mods:T.mods,flags:T.flags,sk:T.sk,pet:T.pet,dmgP:T.dmgP,healP:T.healP,
      dmgK:T.dmgK,thrK:T.thrK,spdK:T.spdK,regenK:T.regenK,rageK:T.rageK};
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
    crewSet(g,u,s); khGuildBind(u);
    u.tree=m.sp;u.meetSpec=specName(m);u.rep=crewRep(m);
  }
  function apply(g) {
    if(!CH||!g||g.kind!=='dungeon'||!g.dg||!g.party)return false;
    const q=launch;launch=null;if(q&&(q.auto||q.who!==CH||q.id!==g.dgId))return false;
    const size=g.party.length, a=readPlans(), ix=q?q.ix:(a['pick'+size]||0), key=planKey(size,ix);
    const raw=q?q.B:a[key];if(!raw)return false;
    const S=slots(size), B=lineUp(size,raw);
    if(!enough(S,B)||!g.party.every((u,i)=>roleOf(u)===S[i].r&&(u===g.player)===S[i].self))return false;
    const social=[], sheets=B.map(m=>m.self?null:sheet(m,g.dg.lv));
    for(let i=0;i<B.length;i++) {
      const u=g.party[i], m=B[i];if(m.self)continue;
      const s=sheets[i];setMember(g,u,m,s);
      if(s.soc!==undefined)social.push(s.soc);
    }
    formation(g);
    if(typeof SOC!=='undefined'){
      SOC.run=social.length?{dg:g.dgId,ids:social,loot:{}}:null;
      if(social.length&&SOC.lfg&&(!SOC.lfg.dg||SOC.lfg.dg===g.dgId))SOC.lfg=null;
    }
    g.meetTeam={key};
    if(typeof crewRaidBind==='function')crewRaidBind(g);
    return true;
  }
  function replace(g,u,m){
    if(!g||!g.meetTeam||!CH)return;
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
    for(const c of CLS_LIST){
      let added=0;
      if(typeof socialRecruit==='function')for(const r of socialRecruit(c,L,4,[...ids])||[]){
        if(r.lv<(q.D.min||L)||r.fac!==CH.fac)continue;
        if(push({n:r.name,c:r.cls,r:r.race,x:r.skill,o:0,id:r.id,rep:r.rep,guild:r.guild||'',src:r.mine?'guild':'world'}))added++;
      }
      const R=Math.random;
      for(let j=0;j<24&&added<6;j++){
        // 每职业留一位高装等和一到两位中档旅人。世界招募最多四人，不动其原装。
        const tier=raid&&added>=3?(added===4?2:1):0;
        const used=new Set([...names,...taken]),name=crewName(R,used);
        const m=crewPerson(raid?raidName(name,c,tier,used):name,c);
        if(tier)m.raidTier=tier;
        if(push(m))added++;
      }
    }
    if(raid)for(const m of O)m.il=khGuildOutfit(m,L).il;
    q.pool=O;
  }
  function fill(q) {
    const B=q.B, S=q.S;
    for(let i=0;i<B.length;i++){
      if(B[i])continue;
      const r=S[i].r, target=picks[r][S[i].i], count=c=>B.filter(a=>a&&a.c===c).length;
      let best=null,rank=-1e9;
      const together=B.map(z=>z&&!z.self&&khGuildPerson(z.id,z.n,z.c)).filter(Boolean);
      for(const p of q.pool){
        if(B.some(m=>same(m,p))||!jobs[r].includes(p.c))continue;
        const m={...p};
        if(role(m)!==r)m.sp=TREE[m.c].findIndex(t=>(t.role||'dps')===r);
        const score=(m.c===target?2:0)+(CREW_ROLE[m.c]===r?1:0)+(khInviteMine(p)?.65:0)+Math.min(1,(career(p).n||0)*.15)+m.x*.55-count(m.c)*1.35+khLifeWeight(khGuildPerson(m.id,m.n,m.c),together,q.D.raid);
        if(score>rank){best=m;rank=score}
      }
      if(best)B[i]=best;
    }
  }
  const teamN = i=>i?'乙队':'甲队';
  const locked = (id,heroic=false) => dgWhy(id,heroic&&!!DUNGEON[id].raid)||(!dgOpen()?'先完成寻找遗迹入口的任务':'');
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
    session=null;q.el.onclick=null;q.el.replaceChildren();q.faces.clear();
  }
  function act(q,key,v) {
    if(session!==q||G||q.who!==CH)return;
    q.hint='';
    if(key.startsWith('ks')){if(q.kind!=='ks'||ksAct(q,key,v))return;render(q);return}
    switch(key){
      case 'back':save(q,false);close(q);if(q.back===openDgPick)q.back(q.heroic);else q.back();return;
      case 'kind':if(v===q.kind)return;if(q.kind!=='ks')save(q,false);setKind(q,v);break;
      case 'modal':q.modal=v;break;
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
        if(it){const note=q.el.querySelector('.ms-note');note.textContent=it.n+' · 装等 '+it.il;note.style.color=QCOL[it.q]}
        return;
      }
      case 'guild':khInviteMeet(q,()=>render(q));return;
      case 'invite':invite(q);break;
      case 'replace':page(q,0,true);break;
      case 'remove':{
        const i=q.slot,m=q.B[i];if(!m||m.self)return;
        q.B[i]=null;changed(q);selectRow(q,i);q.hint=m.n+' 已离队';break;
      }
      case 'fill':fill(q);changed(q);selectRow(q,q.S.findIndex(s=>!s.self));q.hint=q.D.raid?'':'已补齐空位，点队员可换人';break;
      case 'save':q.hint=save(q,true)?q.size+' 人'+teamN(q.ix)+'已保存':'存档空间不足，阵容仅本次有效';break;
      case 'go':run(q,false);return;
      case 'auto':run(q,true);return;
    }
    render(q);
  }
  const button = (cmd,val,html,cls='',disabled=false,title='') =>
    '<button data-ms-act="'+cmd+'" data-v="'+val+'" class="'+cls+'"'+(disabled?' disabled':'')+(title?' title="'+esc(title)+'"':'')+'>'+html+'</button>';
  const fcol = (r,s) => '<span style="color:'+clr[r]+'">'+s+'</span>';
  const face = (q,m,large=false) => {
    if(!m.self)Object.assign(m,khGuildOutfit(m,q.D.lv));
    const k=q.paint.push(m)-1;
    return cvs('data-ms-face="'+k+'"',large?99:36,large?107:36,large?'ms-hero':'ms-face');
  };
  function drawFaces(q) {
    for(const cv of q.el.querySelectorAll('canvas[data-ms-face]')){
      const m=q.paint[cv.dataset.msFace],key=m.n+'|'+m.c+'|'+cv.width;
      let f=q.faces.get(key);
      if(!f){
        f=document.createElement('canvas');f.width=cv.width;f.height=cv.height;
        paintLook(f,KH_FUSION.companion(WEAR.look(m.c,m.r,CH.fac,m.eq),m.n),f.height===f.width,undefined,true);
        if(q.faces.size>=64)q.faces.delete(q.faces.keys().next().value);
        q.faces.set(key,f);
      }
      cv.getContext('2d').drawImage(f,0,0);
    }
  }
  function memberRows(q) {
    const count=roles.map(r=>{
      const total=q.S.filter(s=>s.r===r).length,n=q.B.filter(m=>m&&role(m)===r).length;
      return fcol(r,ROLE_N[r]+' '+n+'/'+total);
    }).join('');
    const cards=q.S.map((s,i)=>{
      const m=q.B[i],mark=marker(s,q.size);
      const inner=m?face(q,m)+'<span><b>'+esc(m.n)+'</b><small>'+fcol(s.r,(m.self?'我 · ':'')+specName(m))+' '+classShort(m)+'</small></span>'+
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
      return button('pick',i,face(q,m)+'<span><b>'+esc(m.n)+'</b><small>'+fcol(r,specName(m))+' '+classShort(m)+' · '+RACE[m.r].n+'</small></span>'+
        '<em><b'+(m.il>=50?' style="color:#ffd272"':'')+'>'+m.il+'</b><small style="color:'+(CREW_REP_COL[p]||'#c5af86')+'">'+esc(p)+'</small></em>','ms-row'+(same(q.pick,m)?' ms-sel':''));
    }).join('');
    return '<section class="ms-recruit"><div class="ms-filter">'+filters+cls+'</div><div class="ms-list">'+(rows||'<div class="ms-none">暂无合适人选<br>可换一批再找</div>')+'</div><div class="ms-page">'+
      button('page',-1,'‹','',!q.page,'上一页')+'<span>'+(q.page+1)+' / '+q.pages+'</span>'+button('page',1,'›','',q.page+1===q.pages,'下一页')+button('refresh','','换一批','ms-refresh')+'</div></section>';
  }
  function dossier(q) {
    const i=q.slot,m=q.pick||q.B[i];
    if(!m)return '<section class="ms-none">点选一名候选人<br>可更换专精、查看装备</section>';
    const h=career(m),r=role(m),rep=m.self?'队长':crewRep(m);
    const next=q.D.raid&&!m.self?q.D.stages[raidFrom(CH,q.id,q.heroic)]?.boss:null;
    const prof=m.self?'由你亲自操作':next?raidCrewStyle(m.n,m.c,r)[0]:crewRaidProfile({...m,role:r});
    const exp=next?'熟练 '+crewMasterLabel(crewRaidXP(m,next))+' · '+crewBossName(next):'';
    const title='<div class="ms-title">'+face(q,m,true)+'<div><b>'+esc(m.n)+'</b><span>'+RACE[m.r].n+' · '+classShort(m)+'</span>'+
      '<span>'+fcol(r,ROLE_N[r])+' · 装等 '+m.il+'</span><span style="color:'+(CREW_REP_COL[rep]||'#d8b472')+'">'+(m.self?'队长':esc(from(m))+' · '+esc(rep))+'</span></div></div>';
    const gear=gearSlots.map((k,j)=>{
      const it=ITEM[m.eq[k]];
      return it?button('gear',j,'<span style="border-color:'+QCOL[it.q]+'">'+cvs('data-it="'+it.id+'"',25)+'</span>','',false,it.n+' · 装等 '+it.il):'<i></i>';
    }).join('');
    const specs=m.self?'<div class="ms-own">'+specName(m)+' · 队长专精请在天赋页调整</div>':
      TREE[m.c].map((t,j)=>button('spec',j,'<b>'+t.n+'</b>'+fcol(specRole(m.c,j),ROLE_N[specRole(m.c,j)]),m.sp===j?'ms-on':'',false,t.d)).join('');
    let action='';
    if(m.self)action='<span>队长占 1 个名额</span>';
    else if(!q.pick)action=button('remove','','移出队伍','btn')+button('replace','','换人','btn');
    else if(i<0)action='<span>'+ROLE_N[r]+'位由队长担任，另选专精</span>';
    else action=button('invite','',q.B[i]?'替换 '+esc(q.B[i].n):'邀请入队 · '+marker(q.S[i],q.size),'big');
    return '<section class="ms-info">'+title+
      '<div class="ms-record"><span class="ms-trait">'+(exp?'<b>'+esc(exp)+'</b>':'')+esc(prof)+'</span>'+khInviteMeetButton(m,h.n||0)+'</div>'+
      '<div class="ms-spec">'+specs+'</div><div class="ms-note">'+(m.sp<0?RACE[m.r].trait:TREE[m.c][m.sp].d.split(' · ').pop())+'</div>'+
      '<div class="ms-gear">'+gear+'</div><div class="ms-action">'+action+'</div></section>';
  }
  // 两个难度共用甲乙队，切换难度不换候选人，也不改角色存档。
  function difficulty(q){
    return '<div class="ms-mode" role="group" aria-label="十人团本难度">'+
      [false,true].map(h=>'<button data-ms-act="difficulty" data-v="'+(h?'heroic':'normal')+'" aria-pressed="'+(h===q.heroic)+'" class="'+(h===q.heroic?'ms-on':'')+'">'+(h?'英雄':'普通')+'</button>').join('')+'</div>';
  }
  /* ================= 秘境组队：集合石的第三类 =================
     左边是我的五人队（自己加上收下的申请人，空位出发时由系统队友补上），中间在「找队伍」（电脑开的车）和「来申请」（想上我车的人）之间切换，
     右边是选中的那辆车或那个人，底下用我的镇石出发。名单和规则在 social/keystone.js，开本和周宝箱在 ui/keystone.js。 */
  const ksOn = () => typeof KS_ON!=='undefined' && KS_ON;
  function kinds(q){
    const list=[['five','五人本'],['raid','团本'],...(ksOn()?[['ks','秘境']]:[])];
    return '<div class="ms-kind" role="group" aria-label="组队类别">'+list.map(([k,n])=>button('kind',k,n,q.kind===k?'ms-on':'')).join('')+'</div>';
  }
  function setKind(q,k){
    if(k==='ks'){if(!ksOn())return;if(ksOpen(CH)){ksSync(CH);if(ksGift())q.hint='送你一块 2 层镇石：可以直接开组，也可以申请低层的车'}q.kind='ks';q.ksTab=q.ksTab||'find';q.ksPage=0;q.ksSel=null;q.ksRole='';q.modal='';return}
    const ids=DG_LIST.filter(id=>!!DUNGEON[id].raid===(k==='raid')),last=readPlans().last;
    const id=ids.includes(last)?last:ids.filter(x=>!locked(x,q.heroic)).pop()||ids[0];
    q.kind=k;roster(q,id,readPlans()['pick'+sizeOf(id)]===1?1:0);
  }
  const ksWP = i => { const W=socWorld(); return W&&W.P[i] };
  const ksFace = (p,w) => socFaceCv(p.i,LV_CAP,w);
  const ksApps = () => CH.keystone ? ksApplicants() : [];
  function ksTeam(){
    const S=slots(5),apps=ksApps(),B=S.map(s=>s.self?{self:true}:null);
    for(const i of KS_SOC.pick){const a=apps.find(x=>x.i===i),p=ksWP(i);if(!a||!p)continue;const j=S.findIndex((s,k)=>!B[k]&&s.r===a.r);if(j>=0)B[j]={a,p}}
    return {S,B};
  }
  function ksList(q){
    if(q.ksTab==='apps')return ksApps().filter(a=>!q.ksRole||a.r===q.ksRole).map(a=>({a}));
    return ksGroups().map(gr=>({gr}));
  }
  function ksPicked(q){
    const s=q.ksSel;if(!s)return null;
    if(s==='self')return {self:true};
    if(s[0]==='c'){const gr=ksGroups().find(g=>'c'+g.id===s);return gr?{gr}:null}
    const a=ksApps().find(x=>'a'+x.i===s);return a?{a}:null;
  }
  function ksHead(){
    const k=ksOpen(CH)&&CH.keystone,wb=CH.ksWeekBest,chest=CH.ksChest;
    const key=k?'<span class="ms-dg ms-kskey"><b>'+esc(ksDgN(k.dg))+' '+k.lv+' 层</b><small>限时 '+ksMMSS(ksLimit(k.dg))+'</small>'+ksAffDots(ksAffixes(k.lv))+'</span>':
      '<span class="ms-dg ms-kskey"><small>'+(ksOpen(CH)?'还没有镇石':'40 级开放')+'</small></span>';
    return key+'<div class="ms-ksstat">'+(ksOpen(CH)?'<span>秘境分 <b>'+ksScore(CH)+'</b></span><span>本周最好 <b>'+(wb?wb.lv+' 层':'—')+'</b></span>'+
      (chest?button('kschest','','周宝箱','btn ms-ks',false,'上周最好 '+chest.lv+' 层，挑一个部位'):''):'')+'</div>';
  }
  function ksTeamCol(q){
    const {S,B}=ksTeam(),count=roles.map(r=>{const t=S.filter(s=>s.r===r).length,n=B.filter((m,j)=>m&&S[j].r===r).length;return fcol(r,ROLE_N[r]+' '+n+'/'+t)}).join('');
    const cards=S.map((s,j)=>{
      const m=B[j],mark=marker(s,5),bar='<i style="background:'+clr[s.r]+'"></i>';
      if(!m)return button('ksslot',s.r,bar+'<span class="ms-plus">＋</span><span>'+fcol(s.r,mark)+'<small>看谁来申请</small></span>','ms-row ms-free'+(q.ksTab==='apps'&&q.ksRole===s.r?' ms-sel':''),false,mark);
      if(m.self){const me0=me();return button('kssel','self',bar+face(q,me0)+'<span><b>'+esc(CH.name)+'</b><small>'+fcol(s.r,'我 · '+specName(me0))+' '+classShort(me0)+'</small></span><em>'+fcol(s.r,mark)+'</em>','ms-row'+(q.ksSel==='self'?' ms-sel':''))}
      return button('kssel','a'+m.a.i,bar+ksFace(m.p,32)+'<span><b>'+esc(m.p.n)+'</b><small>'+fcol(s.r,clsN(m.p.c,CH.fac))+' · 分 '+m.a.score+'</small></span><em>'+fcol(s.r,mark)+'</em>','ms-row'+(q.ksSel==='a'+m.a.i?' ms-sel':''));
    }).join('');
    return '<section class="ms-team"><div class="ms-count">'+count+'</div><div class="ms-slots">'+cards+'</div></section>';
  }
  function ksCarRow(q,gr){
    const L=ksWP(gr.lead),a=KS_SOC.apl[gr.id],mine=roleOfChar(CH);
    const st=a?'<small style="color:'+(a.ok?'#9fe0a0">收了你':'#f08a70">没收')+'</small>':'<small>'+(gr.req?'分 '+gr.req+'+':'不限分')+(gr.kick?' · 要打断':'')+'</small>';
    return button('kssel','c'+gr.id,ksFace(L,32)+'<span><b>'+gr.lv+' 层 · '+esc(ksDgN(gr.dg))+'</b><small>'+esc(L.n)+' · 分 '+gr.score+'</small></span><em><b>'+
      gr.miss.map(r=>ksRoleChip(r,'miss'+(r===mine?' me':''))).join('')+'</b>'+st+'</em>','ms-row'+(q.ksSel==='c'+gr.id?' ms-sel':''));
  }
  function ksAppRow(q,a){
    const p=ksWP(a.i),on=KS_SOC.pick.includes(a.i);
    return button('kssel','a'+a.i,ksFace(p,32)+'<span><b>'+esc(p.n)+' <span class="kstag '+a.tag+'">'+KS_APP_TAG[a.tag]+'</span></b><small>'+fcol(a.r,clsN(p.c,CH.fac))+' · 装等 '+a.il+'</small></span>'+
      '<em><b>分 '+a.score+'</b><small'+(on?' style="color:#9fe0a0">已收':'>'+esc(a.rep))+'</small></em>','ms-row'+(q.ksSel==='a'+a.i?' ms-sel':''));
  }
  function ksListCol(q){
    const cars=ksGroups(),apps=ksApps(),k=CH.keystone;
    const tabs=button('kstab','find','找队伍 · '+cars.length,q.ksTab==='find'?'ms-on':'')+
      button('kstab','apps','来申请 · '+(k?apps.length:'—'),q.ksTab==='apps'?'ms-on':'',!k,k?'想上你车的人':'有镇石才能开车')+
      (q.ksTab==='apps'&&q.ksRole?button('ksslot','',fcol(q.ksRole,'只看'+ROLE_N[q.ksRole])+' ✕','ms-on'):'');
    const list=ksList(q),pages=Math.max(1,Math.ceil(list.length/5));q.ksPage=clamp(q.ksPage||0,0,pages-1);
    const rows=list.slice(q.ksPage*5,q.ksPage*5+5).map(x=>x.gr?ksCarRow(q,x.gr):ksAppRow(q,x.a)).join('');
    const empty=q.ksTab==='find'?'现在没人开车<br>晚上车多，过十分钟再看看':'现在没人申请<br>晚上人多';
    return '<section class="ms-recruit"><div class="ms-filter">'+tabs+'</div><div class="ms-list">'+(rows||'<div class="ms-none">'+empty+'</div>')+'</div><div class="ms-page">'+
      button('kspage',-1,'‹','',!q.ksPage,'上一页')+'<span>'+(q.ksPage+1)+' / '+pages+'</span>'+button('kspage',1,'›','',q.ksPage+1>=pages,'下一页')+'<small>每十分钟换一批</small></div></section>';
  }
  function ksInfo(q){
    const x=ksPicked(q),k=CH.keystone,mine=roleOfChar(CH),sec=h=>'<section class="ms-info ms-ksinfo">'+h+'</section>';
    if(!x||x.self){
      const aff=ksAffixes(KS_TOP),on=ksAffixes(k?k.lv:KS_MIN);
      return sec('<div class="ms-kshead"><div><b>'+(x?'你开车':'本周词缀')+'</b><span>'+(k?'你的镇石 · '+esc(ksDgN(k.dg))+' '+k.lv+' 层 · 掉落装等 '+ksIl(ksLootLv(k.lv,false)):'满级打通任意五人本，会掉一块 2 层镇石')+'</span></div></div>'+
        '<div class="ksa">'+aff.map(a=>ksAffChip(a,on.includes(a))).join('')+'</div>'+
        '<div class="ms-note">'+(k?'进本时镇石先降一层；限时内打通按快慢升 1 到 3 层。':'没有镇石也可以在「找队伍」上别人的车。')+'</div>');
    }
    if(x.gr){
      const gr=x.gr,L=ksWP(gr.lead),a=KS_SOC.apl[gr.id],fit=gr.miss.includes(mine);
      const act=a?(a.ok?button('ksjoin','','进本 · '+gr.lv+' 层','big'):button('ksnone','','没收','btn',true)):fit?button('ksapply','','申请','big'):button('ksnone','','不缺'+ROLE_N[mine],'btn',true);
      return sec('<div class="ms-kshead">'+ksFace(L,44)+'<div><b>'+esc(L.n)+'</b><span>分 '+gr.score+' · 装等 '+gr.il+'</span><span>'+gr.lv+' 层 · '+esc(ksDgN(gr.dg))+' · 限时 '+ksMMSS(ksLimit(gr.dg))+'</span></div></div>'+
        '<div class="ksa">'+gr.aff.map(af=>ksAffChip(af,true)).join('')+'</div>'+
        '<div class="ms-ksrow">'+gr.mem.map(m=>ksRoleChip(m.r)).join('')+gr.miss.map(r=>ksRoleChip(r,'miss'+(r===mine?' me':''))).join('')+'<span>'+(gr.req?'分 '+gr.req+'+':'不限分')+(gr.kick?' · 要会打断':'')+' · 掉落装等 '+ksIl(ksLootLv(gr.lv,false))+'</span></div>'+
        (a?'<div class="ksq '+(a.ok?'ok':'no')+'">「'+esc(a.line)+'」</div>':'<div class="ms-note">用'+esc(L.n)+'的镇石，你的镇石不变；掉落和秘境分照常算你的。</div>')+
        '<div class="ms-action">'+act+'</div>');
    }
    const a=x.a,p=ksWP(a.i),on=KS_SOC.pick.includes(a.i);
    return sec('<div class="ms-kshead">'+ksFace(p,44)+'<div><b>'+esc(p.n)+' <span class="kstag '+a.tag+'">'+KS_APP_TAG[a.tag]+'</span></b><span>'+fcol(a.r,ROLE_N[a.r])+' · '+clsN(p.c,CH.fac)+'</span><span>分 '+a.score+' · 装等 '+a.il+' · '+esc(a.rep)+'</span></div></div>'+
      '<div class="ksq">「'+esc(a.line)+'」</div><div class="ms-note">'+(on?'已经在你的队伍里。':'收下坐进'+ROLE_N[a.r]+'位，同位置满了会顶掉先收的人。')+'</div>'+
      '<div class="ms-action">'+button('kspick',a.i,on?'移出队伍':'收进队伍',on?'btn':'big')+button('kskick',a.i,'踢','btn')+'</div>');
  }
  function ksFoot(q){
    const k=ksOpen(CH)&&CH.keystone,n=k?ksTeam().B.filter(Boolean).length:0;
    const lead=!ksOpen(CH)?'<strong>山海秘境 40 级开放</strong>':k?'用我的镇石 · '+esc(ksDgN(k.dg))+' '+k.lv+' 层 · 已集结 '+n+'/5':'还没有镇石 · 可以先找队伍';
    const hint=q.hint||(!ksOpen(CH)?'满级就送一块 2 层镇石':k?(n<5?'空位出发时由系统队友补上':'五人齐了，可以出发'):'满级打通任意五人本会掉一块 2 层镇石');
    return '<div>'+lead+'<small>'+esc(hint)+'</small></div>'+button('ksgo','',k?'开始 · '+k.lv+' 层':'开始','big',!k);
  }
  function renderKs(q){
    q.paint=[];ksCss();
    const body=ksOpen(CH)?ksTeamCol(q)+ksListCol(q)+ksInfo(q):'<section class="ms-none ms-kslock">山海秘境 40 级开放<br><small>满级就送一块 2 层镇石</small></section>';
    q.el.innerHTML='<div class="ms-frame"><header class="ms-bar"><b>'+cvs('data-ui="dg"',24)+'集合石</b>'+kinds(q)+ksHead()+button('back','','返回','btn')+'</header>'+
      '<div class="ms-body">'+body+'</div><footer class="ms-foot">'+ksFoot(q)+'</footer></div>';
    drawFaces(q);paintIcons(q.el);if(typeof paintFaces==='function')paintFaces(q.el);
  }
  // 秘境这一类的点击；返回 true 表示已经离开集合石
  function ksAct(q,key,v){
    switch(key){
      case 'kstab':q.ksTab=v;q.ksPage=0;q.ksSel=null;q.ksRole='';break;
      case 'ksslot':if(!CH.keystone){q.hint='有镇石才能开车，可以先找队伍';break}q.ksTab='apps';q.ksRole=q.ksRole===v?'':v;q.ksPage=0;q.ksSel=null;break;
      case 'kspage':q.ksPage=(q.ksPage||0)+(+v);break;
      case 'kssel':q.ksSel=q.ksSel===v?null:v;break;
      case 'ksapply':{const x=ksPicked(q);if(!x||!x.gr)break;const a=ksApplyTo(x.gr);if(!a.ok)sfx('fail');q.hint=a.ok?(a.fast?'秒收！':'收了你')+' · 点「进本」出发':'没收 · '+a.line;break}
      case 'ksjoin':{const x=ksPicked(q),a=x&&x.gr&&KS_SOC.apl[x.gr.id];if(!a||!a.ok)break;close(q);ksJoin(x.gr);return true}
      case 'kspick':{const p=ksWP(+v),was=KS_SOC.pick.includes(+v);if(p&&ksPickApp(+v))q.hint=p.n+(was?' 移出了队伍':' 加入了队伍');break}
      case 'kskick':{const p=ksWP(+v);if(p&&ksKickApp(+v)){saveGame();q.hint='踢掉了 '+p.n+'，这周他不会再来申请'}q.ksSel=null;break}
      case 'ksgo':if(!ksOpen(CH)||!CH.keystone)break;close(q);ksStart(KS_SOC.pick.slice());return true;
      case 'kschest':if(!CH.ksChest)break;close(q);ksChestPick(q.back);return true;
    }
    return false;
  }
  function overlay(q){
    if(!q.modal)return '';
    const dg=q.modal==='dg';
    const list=dg?DG_LIST.filter(id=>!!DUNGEON[id].raid===(q.kind==='raid')).map(id=>{
      const d=DUNGEON[id],why=locked(id,q.heroic);
      return button('target',id,'<b>'+d.n+'</b><span>'+d.lv+' 级 · '+sizeOf(id)+' 人</span><small'+(why?' style="color:#df9981"':'')+'>'+(why||(d.raid?raidTag(id,q.heroic):'可以进入'))+'</small>',id===q.id?'ms-on':'');
    }):['',...CLS_LIST].map(c=>button('class',c,'<b>'+(c?clsN(c,CH.fac):'全部职业')+'</b><span>'+(c?roles.filter(r=>jobs[r].includes(c)).map(r=>fcol(r,ROLE_N[r])).join(' · '):'显示所有职业')+'</span>',q.cls===c?'ms-on':''));
    return '<div class="ms-mask"><div><header><b>'+(dg?'选择副本':'筛选职业')+'</b>'+(dg?(q.kind==='raid'?'<span>十人团本</span>'+difficulty(q)+'<span>周进度独立</span>':'<span>五人副本</span>'):'<span>可在角色详情里调整专精</span>')+button('modal','','返回','btn')+'</header><div class="ms-grid">'+list.join('')+'</div></div></div>';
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
      (q.D.raid?(q.heroic?'英雄 · 躲开落雷红圈':'普通 · 手动走位与开怪'):'五人齐了，可以出发'):'还缺 '+need.join('、');
    let note=q.slot>=0&&q.B[q.slot]&&!q.pick?'点中间候选可直接换人':'点左侧位置选人 · 返回时保存';
    if(full&&q.D.raid){
      if(q.id==='youdu'&&!q.B.some(m=>m.self?CH.bar.includes('p_purify'):m.c==='priest'&&role(m)==='heal'))note='建议带一位能净化的'+clsN('priest',CH.fac);
      else if(!q.B.some(m=>role(m)==='dps'&&!CLS[m.c].auto?.melee))note='全近战输出，转火远处目标较难';
    }
    if(q.D.raid&&q.heroic){
      const next=q.D.stages[raidFrom(CH,q.id,true)]?.boss;
      const t=KH_HEROIC.enrage[next];
      note=t?'下个首领 '+Math.floor(t/60)+':'+String(t%60).padStart(2,'0')+' 狂暴 · '+KH_HEROIC.grace+' 秒后灭团':khHeroRaidHint();
    }
    const hint=esc(q.hint||note);
    q.el.innerHTML='<div class="ms-frame"><header class="ms-bar"><b>'+cvs('data-ui="dg"',24)+'集合石</b>'+kinds(q)+
      button('modal','dg',q.D.n+'<small>'+(q.D.raid?raidTag(q.id,q.heroic):q.D.lv+' 级 · '+size)+'</small> ▾','ms-dg')+
      (q.D.raid?difficulty(q):'')+
      '<div>'+[0,1].map(ix=>button('team',ix,teamN(ix),ix===q.ix?'ms-on':'')).join('')+'</div>'+
      button('back','','返回','btn')+'</header><div class="ms-body">'+memberRows(q)+recruit(q)+dossier(q)+'</div>'+
      '<footer class="ms-foot"><div>'+reminder+'<small>'+hint+'</small></div>'+
      button('save','','保存阵容','btn')+button('fill','','一键补齐','btn',full)+button('auto','','系统组队','btn',!!why,'沿用原组队规则直接进入')+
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
    if(letter&&!chat.ids.length)q.hint='赴约的队友已在阵中，确认阵容后出发';
    else if(chat){const i=khChatSeat(q,chat);if(i>=0){pool(q);selectRow(q,i)}}
    if(kind==='ks')setKind(q,'ks');
    e.onclick=ev=>{
      const b=ev.target.closest('[data-ms-act]');if(!b||b.disabled)return;
      sfx('click');act(q,b.dataset.msAct,b.dataset.v);
    };
    uiShow('meet');render(q);
  }
  const css=`
#s-meet{background:radial-gradient(ellipse at 50% 16%,#281e13bf,#060608eb);isolation:isolate}
.ms-frame{position:relative;container-type:inline-size;display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:48px minmax(0,1fr) 53px;margin:auto;width:100%;max-width:932px;height:calc(100% - 14px);max-height:480px;min-height:0;border:1px solid #96754a;border-radius:4px;background:linear-gradient(112deg,#231f1a,#12100f 54%,#211c16);box-shadow:0 9px 36px #000b,inset 0 0 0 3px #0c0b09,inset 0 0 0 4px #463822;font-size:13px;color:#d9cbb5}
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
.ms-row em .ksr{width:18px;height:18px;font-size:10px}
.ms-row .kstag{display:inline;font-size:10px}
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
.ms-body{display:grid;grid-template-columns:minmax(0,1.12fr) minmax(0,1fr) minmax(0,.98fr);gap:10px;padding:8px 13px;min-height:0}
.ms-body section{min-width:0;min-height:0}
.ms-team,.ms-recruit{display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:33px minmax(0,1fr);gap:4px}
.ms-count{background:#120f0d;border-block:1px solid #544531;justify-content:space-evenly;font-weight:600;font-size:12px;white-space:nowrap}
.ms-slots,.ms-list{display:grid;grid-template-rows:repeat(5,minmax(0,1fr));grid-template-columns:minmax(0,1fr);gap:4px}
.ms-ten{grid-template-columns:repeat(2,minmax(0,1fr))}
.ms-row{display:flex;position:relative;align-items:center;gap:5px;width:100%;height:100%;padding:2px 6px;border:1px solid #50412d;border-radius:2px;background:linear-gradient(98deg,#30271f,#1d1a17);box-shadow:inset 0 1px #ffffff08,0 1px #000b;text-align:left}
.ms-row i{position:absolute;top:3px;bottom:3px;left:1px;width:2px;opacity:.8}
.ms-row>span,.ms-title>div{display:block;min-width:0;flex:1}
.ms-row b,.ms-row small,.ms-title b,.ms-title span,.ms-foot small,.ms-note,.ms-record{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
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
.ms-list .ms-row:not(.ms-sel){border-color:#413729;background:linear-gradient(96deg,#221e1a,#181614)}
.ms-list .ms-row small{margin-top:1px}
.ms-page {justify-content:space-between;color:#c3b195}
.ms-page span{width:23%;text-align:center;font:12px var(--num)}
.ms-page button{height:30px;font:22px/1 var(--serif)}
.ms-page .ms-refresh{font:13px var(--serif);flex:1.95;color:#e0c996;margin-left:4px}
.ms-none{display:grid;place-content:center;text-align:center;color:#b5a285;grid-row:1/-1}
.ms-body .ms-info{display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(66px,1fr) 25px 38px 25px 33px 42px;gap:1px;position:relative;padding:0 7px 4px;background:radial-gradient(ellipse at 22% 4%,#47382488,transparent 45%),#15120fe0;border:1px solid #57482e;box-shadow:inset 0 0 5px #0007}
.ms-title{gap:4px;min-height:0}
.ms-hero{max-width:45%;max-height:100%;object-fit:contain}
.ms-title b{font-size:16px;margin-bottom:3px}
.ms-title span{font-size:12px;line-height:1.5}
.ms-record{display:flex;justify-content:space-between;gap:2px;font-size:12px;color:#c7af82;border-top:1px solid #4d412b}
.ms-record span{color:#b8ab97}
.ms-record .ms-trait,.ms-trait b{min-width:0;overflow:hidden;text-overflow:ellipsis}
.ms-trait:has(b){font-size:11px;line-height:12px}
.ms-trait b{display:block;color:#ebcf91;font-weight:500}
.ms-spec button{height:37px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px}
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
.ms-mask>div{width:min(94%,615px);padding:8px 12px 12px;border:1px solid #947341;background:linear-gradient(#30271e,#161411);box-shadow:0 8px 24px #000a}
.ms-mask header{margin-bottom:10px;gap:15px}
.ms-mask header span{color:#c2af8a;font-size:12px}
.ms-mask header button{margin-left:auto}
.ms-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px}
.ms-grid button{display:flex;flex-direction:column;justify-content:center;align-items:center;gap:3px;height:78px}
.ms-grid b{font-size:14px}
.ms-grid span{font-size:12px}
.ms-grid small{color:#8fc892;font-size:11px}
@container(max-width:765px){
  .ms-body{padding:6px 8px;gap:5px}
  .ms-bar,.ms-foot{gap:4px;margin:0 6px}
  .ms-row{gap:2px;padding:1px 4px}
  .ms-ten .ms-face{width:26px!important;height:26px!important}
  .ms-ten small{font-size:10.5px}
  .ms-row b{font-size:12px}
  .ms-filter button,.ms-count,.ms-record{font-size:11px}
  .ms-trait:has(b)+span{display:none}
  .ms-foot button{padding:8px}
  .ms-foot .big{padding:6px 18px}
  .ms-body .ms-info{padding:0 4px 4px}
  .ms-list .ms-face{width:30px!important;height:30px!important}
  .ms-list .ms-row small{font-size:10.5px}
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
  .ms-row small,.ms-ten small,.ms-list .ms-row small{font-size:10px}
  .ms-filter button{font-size:10px;padding:0 1px}
  .ms-gear{gap:1px}
  .ms-gear span{width:20px;height:20px}
  .ms-count,.ms-note,.ms-title span,.ms-foot small,.ms-grid small{font-size:10.5px}
  .ms-foot>div{font-size:11px}
  .ms-foot .big{padding:7px 9px;font-size:14px}
}
@container(max-width:585px){
  .ms-bar>b canvas{display:none}
  .ms-bar .ms-mode button{min-width:40px;padding:0 4px}
  .ms-mask header{gap:7px}
}
`;
  function chatSlots(id,requested){
    const n=sizeOf(id),a=readPlans(),ix=requested??(a['pick'+n]===1?1:0);
    return {ix,S:slots(n),B:lineUp(n,a[planKey(n,ix)])}
  }
  return {open,apply,replace,chatSlots};
})();
function khHeroRaidHint(){
  const {hp,pow}=KH_HEROIC.boss;
  const pct=k=>Math.round((k-1)*10000)/100;
  return '首领生命 +'+pct(hp)+'% · 攻强 +'+pct(pow)+'% · 装等 +'+KH_HERO_IL_BONUS;
}
function openMeetStone(id,back,heroic=false){MEET.open(id,back,null,heroic)}
// 集合石直接翻到「秘境」一类（主城秘境碑、副本页的山海秘境键）
function openMeetKs(back){MEET.open(null,back,null,false,'ks')}
function meetApply(g){return MEET.apply(g)}
function meetKick(g,u){MEET.replace(g,u,null)}
function meetJoin(g,u,m){MEET.replace(g,u,m)}

