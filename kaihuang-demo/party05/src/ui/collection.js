/* 山海志 · 首领、藏品、心愿和首获记录共用同一份索引。只在打开时建立，退出弹窗即可释放。
   背包、开荒册和副本选关都可传入返回回调，原先的战斗暂停状态由调用方保存。 */
function khLegendBook(back) {
  if(!CH)return;
  const first=Object.keys(CH.khFinds||{}).filter(id=>ITEM[id]?.legend)
    .sort((a,b)=>CH.khFinds[b].at-CH.khFinds[a].at)[0];
  khCollectionPage(back,'legend',ITEM[CH.eq.weapon]?.legend?CH.eq.weapon:KH_LEGEND_ON?first||KH_LEGEND[CH.cls]:'');
}
function khCollectionPage(back,section='boss',pick='',heroic=!!G?.heroic) {
  if(!CH)return;
  if(typeof back!=='function')back=()=>{buildCity();uiShow('city')};
  if(section==='dress')return khDressScreen(back,true,+pick);
  const ch=CH, portraits=new Map(), indexes={};
  // 只建立正在看的难度索引。切换书页保留难度，心愿和首获可直达任一版本。
  const index=hero=>indexes[+hero]??=khJournalIndex(ch,G,hero);
  let {places,byBoss,sources}=index(ITEM[pick]?!!ITEM[pick].heroic:heroic), thisWeek;
  const sections={boss:'首领',item:'散件',rare:'稀有',set:'套装',legend:'橙装',mount:'坐骑',dress:'时装',wish:'心愿',found:'首获'};
  const finds={...ch.khFinds};
  for(const id of KH_MOUNT_IDS){
    const m=khMountRecord(SAVE,id);
    if(m)finds[id]={...m,at:m.time}
  }
  const all=Object.values(ITEM), seen=id=>!!finds[id], wanted=id=>khWished(ch,id);
  const owned=id=>khHeldState(ch,id), slotName=s=>({ring:'戒指',trinket:'饰品'})[s]||SLOT_N[s];
  const usable=id=>!!khCatalogMount(id)||canUse(ch.cls,ITEM[id]);
  const kunSource=boss=>KH_KUN_BOSSES.includes(boss);
  const pursuingKun=()=>wanted('jukun')&&!seen('jukun')&&!khKunReady(ch);
  const chasing=foe=>kunSource(foe.boss)&&pursuingKun()||foe.rows.some(r=>wanted(r.id)&&!seen(r.id));
  const tabOf=id=>khCatalogMount(id)?'mount':ITEM[id]?.setTier?'set':ITEM[id]?.legend||ITEM[id]?.khOrange?'legend':ITEM[id]?.khRare?'rare':'item';
  const tierOrder={legends:0,mounts:1,rares:2,sets:3,base:4}, size=15;
  const icon=(id,n)=>khCatalogMount(id)?cvs('data-jride="'+id+'"',n,n):cvs('data-it="'+id+'"',n);
  const tag=id=>'<b class="q'+khCatalogItem(id).q+'">'+esc(khLegendView(khCatalogItem(id),ch).n)+'</b>';
  const mark=id=>wanted(id)?'<i class="jStar">★</i>':'';
  const heading=label=>'<div class="jLabel">'+label+'</div>';
  const hold=id=>'<small class="'+(owned(id)?'jHave':'')+'">'+(owned(id)||'未获得')+'</small>';
  const pad=n=>String(n).padStart(2,'0');
  const time=at=>{const d=new Date(at);return d.getFullYear()+'.'+pad(d.getMonth()+1)+'.'+pad(d.getDate())+' '+pad(d.getHours())+':'+pad(d.getMinutes())};
  function firstFind(id) {
    const r=finds[id];if(!r)return '';
    if(id==='starstag')return '<div class="jFirst ktLeaf">本存档已达成 1200 秘境分，所有角色均可骑乘。</div>';
    if(!r.at)return '<div class="jFirst ktLeaf">旧存档已收录，首获时间不详。</div>';
    const fo=byBoss[r.boss], origin=fo?(ITEM[id]?.heroic?'英雄 · ':'')+fo.place.n+' · '+fo.n:
      MOB[r.boss]?.n||String(r.source||'').replace(/体验装备/g,'兑换装备');
    const dice=r.dice?.length>1?'同点加掷 '+r.dice.join(' → '):(r.choice==='greed'?'贪婪':r.choice==='need'?'需求':'掷出')+' '+r.roll;
    return '<div class="jFirst ktLeaf"><i class="ktSeal">首\n获</i><div><b>首次获得</b>　'+time(r.at)+'</div>'+
      (origin?esc(origin)+(r.kills?' · 第 '+r.kills+' 次击杀':''):'')+
      (r.roll?'<div>'+(r.partySize?r.partySize+' 人队 · ':'')+esc(dice)+' 点'+
        (r.contestants!=null?' · 同档对手 '+r.contestants+' 人':'')+'</div>':'')+'</div>';
  }
  function sourceRows(id) {
    if(id==='jukun')return heading('神话坐骑 · 获得途径')+khKunRoute(ch)+
      KH_KUN_BOSSES.map(k=>'<button class="jRoute jFoeCard" data-jtarget="'+k+'"><canvas data-jface="'+k+'" width="92" height="72" style="width:46px;height:36px"></canvas><span>天倾墟 · '+esc(byBoss[k].n)+'</span><em>查看首领 ›</em></button>').join('');
    const src=sources[id];
    if(!src?.length) {
      const it=khCatalogMount(id), origin=it?.source||khJournalOrigin(ch,id);
      return origin?heading('获得途径')+'<div class="jNote">'+esc(origin)+'</div>':'';
    }
    const split=src.some(x=>x.row.pool),face=foe=>'<canvas data-jface="'+foe.boss+'" width="92" height="72" style="width:46px;height:36px"></canvas>';
    const list=src.slice().sort((a,b)=>(b.row.pool||b.row.p)-(a.row.pool||a.row.p));
    return heading('掉落首领　<small>每次有效击杀</small>')+
      (split?'<div class="jNote">只掉队内职业的装备。套装平分职业概率，'+(KH_LEGEND_ON?'传说按首获规则分配，':'')+'仍须掷点。</div>':'')+
      list.map(({foe,row})=>'<button class="jRoute jFoeCard" data-jtarget="'+foe.boss+'">'+face(foe)+'<span>'+(state.heroic&&foe.place.raid?'英雄 · ':'')+esc(foe.place.n+' · '+foe.n)+
      '<small>'+(thisWeek.includes(foe.boss)?'本周已击杀':'总击杀 '+khFindKills(ch,foe.boss))+'</small></span><em>'+khJournalRate(row)+' ›</em></button>').join('');
  }
  function ascendDetail(it){
    if(!it.legend||it.setCls!==ch.cls)return '';
    if(khSealed(it))return heading('封存中')+'<div class="jNote">封存期间不掉落、不升阶。团本尾王计数 '+(ch.khLegPity||0)+'/40 原样保留，解封后接着算。</div>';
    const step=KH_ASCEND[it.id],have=ch.khShards||0;
    const status=!step?'已升至最高阶':ch.eq.weapon!==it.id?'穿上此武器后可升阶':khGearLocked(ch)?'脱战后可升阶':
      have<step.cost?'还差 '+(step.cost-have)+' 枚晨星碎片':'<button data-jgo="ascend" class="btn sm">消耗 '+step.cost+' 枚，升至 '+ITEM[step.next].il+' 级</button>';
    return '<div class="jNote">未持有本职业传说时，若掉传说且队伍有其他职业，60% 为本职业。连续 '+(ch.khLegPity||0)+'/40 次团本尾王未掉本职业传说，满 40 后下一次团本尾王必掉。掉落仍需掷点。</div>'+heading('晨星升阶 · '+have+' 枚晨星碎片')+'<div class="jNote">'+status+
      '<br>每种难度每周首次击败唱诗女妖、窃星伪王、永夜黑龙，分别获得 1、1、2 枚。每周首次限时达秘境 8、10 层各得 1 枚。'+
      (it.heroic?'英雄装等 57 → 59 → 61':'普通装等 53 → 55 → 57')+'，两次升阶各需 4 枚、8 枚，保留原特效。</div>';
  }
  function itemDetail(id) {
    const m=khCatalogMount(id),it=khCatalogItem(id);
    const action=m?'<button data-jgo="stable">去驿站 ›</button>':
      it.setTier?'<button data-jgo="suit">整套试穿 ›</button>':'';
    const wish=khSealed(it)&&!wanted(id)?'':'<button class="jWish" data-jwish="'+id+'" aria-pressed="'+wanted(id)+'">'+(wanted(id)?'★ 移出心愿':'☆ 加入心愿')+'</button>';
    let body;
    if(m) {
      body='<div class="jAnimal"><figure class="ktPic plPic pl-'+(id==='jukun'||id==='kunpeng'?'clouds':KhPlate.side('arch'))+'"><span class="plOn">'+cvs('data-jride="'+id+'"',160,120)+'</span></figure><div>'+tag(id)+'<p>'+esc(m.d)+(m.team?' 全团掉落一只，需掷点。':'')+'</p></div></div>';
    }else{
      const can=usable(id);
      const view=can?ch:{...ch,cls:it.setCls||CLS_ALL.find(c=>canUse(c,it))||ch.cls,tal:{}};
      const forms=it.setTier||it.legend&&KH_LEGEND_FORMS[it.setCls];
      const ti=forms?(state.formCls===it.setCls?state.formTi:it.setTier?khSuitTree(ch,it.setCls):ch.cls===it.setCls?(khSpec(ch)?.ti??0):0):null;
      const tabs=forms?'<div class="jForms"><small>'+(it.setTier?'绿字预览':'形态预览')+'</small>'+TREE[it.setCls].map((t,i)=>
        '<button data-jform="'+i+'" aria-pressed="'+(ti===i)+'">'+t.n+'</button>').join('')+'</div>':'';
      const onBody=can&&!['neck','wrist','ring','trinket'].includes(it.slot),n=onBody?40:84;
      const thing=forms?cvs('data-it="'+id+'" data-form-ti="'+ti+'"',n):icon(id,n);
      const picture='<figure class="ktPic plPic pl-'+(it.q>=4?'altar':onBody?KhPlate.side('stage'):'bench')+'" style="--tone:'+QCOL[it.q]+'">'+
        (onBody?'<span class="plOn plHero">'+cvs('data-wear="'+id+'"',116,128)+'</span><i>'+thing+'</i>':'<span class="plOn plOne" style="--glow:'+QCOL[it.q]+'">'+thing+'</span>')+'</figure>';
      body=tabs+'<div class="jProp">'+picture+'<div class="ktSilk">'+khGearInfo(view,it,{allSet:true,formTi:ti,ranks:false})+'</div></div>';
    }
    return '<div class="jActions">'+hold(id)+(!usable(id)?'<small>职业不符</small>':'')+'<i></i>'+action+wish+'</div>'+
      (it?.khOrange?orangeRanks(it):'')+firstFind(id)+body+ascendDetail(it)+orangeDetail(it)+(it?.khOrange?'':sourceRows(id));
  }
  // 橙装的升阶一栏：三阶各写各的效果和条件，两件分别升。别的职业的只看说明
  function orangeRanks(it){
    const id=it.id,rows=KH_ORANGE_UP[id],mine=it.setCls===ch.cls,common=!!it.khOrange.common;
    const got=mine&&khOrangeHave(ch,id),n=got?khOrTier(ch,id):0,next=rows[n],have=ch.khShards||0,tr=mine?ch.khOrTry?.[id]:null;
    const status=!mine?clsN(it.setCls)+'可用':!got?'还没拿到':!next?'已升至三阶':khOrActive(ch,common)!==id?(common?'穿上后可升阶':'穿上并'+khOrangeUser(it)+'后可升阶'):
      khGearLocked(ch)?'脱战后可升阶':!khOrPassed(ch,id,next)?'等待试炼完成':have<next.cost?'还差 '+(next.cost-have)+' 枚晨星碎片':
      '<button data-jgo="orangeUp" class="btn sm">升到'+KH_ORANGE_STEP[n]+' · '+next.n+'</button>';
    const week=ch.khOrWeek&&!khWeekChanged(ch.khOrWeek.wk,weekKey(Date.now()))?ch.khOrWeek.n:0;
    return '<section class="jOr"><div class="jOrTitle">'+icon(id,40)+'<div><b class="q4">'+it.n+(n?' · '+KH_ORANGE_STEP[n-1]:'')+'</b><br>'+khOrangeKind(it)+' · '+khOrangeUser(it)+(mine?'　晨星碎片 '+have:'')+'</div><span>'+status+'</span></div>'+
      rows.map((r,i)=>{
        const on=i<n, req=on||!i?'':'<div class="jOrReq">'+
          [(mine?'晨星碎片 '+have+'/':'晨星碎片 ')+r.cost,'限时 '+r.lv+' 层'+(tr?.lv>=r.lv?' ✓':''),...(r.boss?['英雄尾王'+(tr?.boss?' ✓':'')]:[])].join('　')+'</div>';
        return '<div class="jOrRow'+(on?' on':'')+'"><i>'+'一二三'[i]+'</i><b class="'+(on?'ok':'gold')+'">'+KH_ORANGE_STEP[i]+(i?' · '+r.n:'')+(on?' ✓':'')+'</b><div>'+r.d+req+'</div></div>'
      }).join('')+(mine?'<div class="jNote">'+(common?'全程穿着':'全程穿着、'+khOrangeUser(it))+'才算，坐别人的车也算。英雄尾王任选一个。<br>本周碎片　秘境 '+week+'/2　王庭普通、英雄各 4 枚。带碎片找主城军需官升英雄 T3</div>':'')+'</section>';
  }
  function upgradeOrange(){
    const id=state.id,it=ITEM[id],n=khOrTier(ch,id),next=KH_ORANGE_UP[id]?.[n];
    if(!next||khOrActive(ch,!!it.khOrange.common)!==id)return;
    let closed=false;
    KhPlate.page(khOrangeKind(it)+'升阶',{bg:'altar',it:id,cap:'晨星入炉',seal:'升阶'},'<div class="note"><b class="q4">'+it.n+' · '+next.n+'</b><br>'+next.d+'<small>装等和属性保持不变。</small></div><div class="plLine">消耗<em>'+next.cost+' 枚晨星碎片</em></div>',[
      {t:'确认升阶',big:1,fn:()=>{
        if(closed||ch!==CH)return;closed=true;
        if(!khOrAscend(ch,id,n,saveGame)){draw();toast('升阶未完成，晨星碎片已保留');return}
        khChime('relic',4);if(G)syncHero();
        const at=n+1,spark=Array.from({length:14},(_,i)=>'<s style="--x:'+Math.round(Math.cos(i*2.4)*(70+i*9))+'px;--y:'+Math.round(-60-(i*37%90))+'px;--d:'+(i*.13%1.6).toFixed(2)+'s"></s>').join('');
        popup('升阶完成','<div class="jOrRise"><div class="jOrGem"><i class="jOrRays"></i><i class="jOrFlash"></i><i class="jOrRing"></i>'+spark+icon(id,84)+'</div>'+
          '<b><span>'+it.n+' · '+next.n+'</span></b><div class="jOrPips">'+KH_ORANGE_STEP.map((t,i)=>'<span class="'+(i<at?'on':'')+(i===at-1?' now':'')+'">'+t+'</span>').join('')+'</div>'+
          '<p class="ktLeaf">'+next.d+'</p></div>',[{t:'返回山海志',big:1,fn:()=>draw()}],'win');
        if(SAVE.soc&&SOC.rnd&&!(SOC.orNext>socNow())){
          SOC.orNext=socNow()+30000;
          socFollow(SAVE.soc,ch.fac,'w',['恭喜{me}，这件【{item}】升阶了！'],{me:ch.name,item:it.n+' · '+next.n},1,-1);
        }
      }},
      {t:'取消',fn:()=>{closed=true;draw()}}
    ]);
  }
  // 怎么拿。核心靠首领掉落，通用跟着核心自动给
  function orangeDetail(it){
    if(!it?.khOrange)return '';
    const both='核心、通用可以各穿一件。竞技场和战场里只有属性。';
    if(it.khOrange.common)return heading('怎么拿')+'<div class="jNote">满级后，拿到'+clsN(it.setCls)+'任意一件核心橙装，它就自动进背包，背包满了进待领取。每个角色一件，不能卖也不能分解。<br>'+both+'</div>';
    const left=KH_ORANGE_PITY+1-(ch.khOrPity||0);
    return heading('怎么拿')+'<div class="jNote">满级打北极天柜、山海秘境和三个团本的首领，每次有 '+Math.round(KH_ORANGE_RATE*100)+'% 几率掉当前主修那件，只归你，不用掷点。'+
      '连续 '+KH_ORANGE_PITY+' 次没出，下一次必出'+(ch.lv>=40?'（还差 '+left+' 次必出）':'')+'。主修那件有了就掉'+(TREE[it.setCls].length>2?'另外两系':'另一系')+'，'+khTreesN(it.setCls)+'件都有了给 '+KH_ORANGE_SHARDS+' 枚晨星碎片。<br>'+both+'</div>';
  }
  function bossDetail(foe) {
    const {boss,n,place,rows,info}=foe, mob=MOB[boss];
    const guide=khDutyNotes(boss,state.heroic)?.[({tank:0,heal:1,dps:2})[roleOfChar(ch)]];
    const skills=(mob.abil||[]).flatMap(a=>a.n).filter(Boolean).slice(0,5);
    const preview=place.foes.map(f=>'<button data-jboss="'+f.boss+'" aria-pressed="'+(boss===f.boss)+'">'+esc(f.n)+(chasing(f)?'<i class="jStar"> ★</i>':'')+'</button>').join('');
    const who=place.raid?(state.heroic?'英雄':'普通')+'十人团本':place.field?'野外精英':'五人副本';
    const tip=guide?ROLE_N[roleOfChar(ch)]+' · '+guide:KH_FIVE_TIPS[boss]?'打法 · '+KH_FIVE_TIPS[boss]:skills.join('　');
    const ride=info.mount===1?'坐骑必给':KH_MOUNTS[khMountDrop(boss)]?.team?'全团掷点':'个人掉落';
    const rates=[['rare','稀有'],['legend','传说'],['mount',ride]].filter(([k])=>info[k])
      .map(([k,label])=>'<span>'+label+' <b class="'+(k==='legend'?'q4':'')+'">'+khJournalRate({p:info[k]})+'</b></span>').join('')+
      (KH_ORANGE_PLACES.includes(place.id)?'<span>核心橙装 <b class="q4">'+khJournalRate({p:KH_ORANGE_RATE})+'</b></span>':'');      // gear/orange.js，秘境里五人本首领也算
    const list=rows.filter(x=>!state.mine||usable(x.id)).sort((a,b)=>+(b.id===state.focus)-+(a.id===state.focus)||+wanted(b.id)-+wanted(a.id)||tierOrder[a.kind]-tierOrder[b.kind]);
    const cards=list.map(r=>{
      const item=khCatalogItem(r.id), rate=khJournalRate(r);
      const label=khCatalogMount(r.id)?ride:item.setCls?clsN(item.setCls,ch.fac):slotName(item.slot);
      return '<button class="jDrop'+(r.id===state.focus?' jMark':'')+'" data-jdrop="'+r.id+'">'+icon(r.id,33)+'<span>'+tag(r.id)+
       '<small>'+esc(label)+(place.raid&&item.il?' · 装等 '+item.il:'')+' · '+rate+'</small></span>'+mark(r.id)+(seen(r.id)?'<i class="jHave">✓</i>':'')+'</button>';
    }).join('');
    return '<div class="jFoes'+(place.foes.length>4?' jRaid':'')+'">'+preview+'</div>'+
      '<div class="jFace">'+cvs('data-mob="'+boss+'"',88,72)+'<div><small>'+who+' · '+esc(place.n)+' · '+foe.lv+' 级</small>'+
      '<div><b>'+esc(n)+'</b><span>总击杀 '+khFindKills(ch,boss)+' 次'+(thisWeek.includes(boss)?' · 本周已结算':'')+'</span></div><div class="jTip">'+esc(tip)+'</div></div></div>'+
      '<div class="jRates">'+rates+(KH_SHARDS[boss]?'<span class="gold">周首杀 · 晨星碎片 ×'+KH_SHARDS[boss]+'</span>':'')+'</div>'+
      (place.id==='night'?ntRelicList(ch):'')+
      (kunSource(boss)&&!khMountOwned(ch,'jukun')?'<button class="jRoute" data-jdrop="jukun"><span class="q5">巨鲲碎片 '+esc(ch.khKunScales||0)+' / '+KH_KUN_COST+mark('jukun')+'</span><em>'+
        (khKunReady(ch)?'已集齐':thisWeek.includes(boss)?'本周已结算':boss==='tq_kunpeng'?'周首杀 +1 · 挑战 +1':'周首杀 +1')+' ›</em></button>':'')+
      '<div class="jToolbar"><b>掉落一览</b><small>'+(!place.field?'团队出现率，装备另掷点':'个人掉落')+'</small>'+mineButton()+'</div>'+
      '<div class="jDrops">'+cards+'</div>'+
      '<div class="jNote">'+(place.field?'蓝装已有时改掉绿装，稀有装备和坐骑单独判定。':
      (rows.some(r=>r.pool)?'职业数指队中不同职业的数量。组队后只掉队内职业的'+(KH_LEGEND_ON?'传说和':'')+'套装。':'')+
      '额外掉落单独判定。'+(place.raid?'普通和英雄每周独立结算。英雄同款装备装等 +'+KH_HERO_IL_BONUS+'，T1 至 T3 可跨阶混穿。':''))+'</div>';
  }
  function mineButton() {
    return '<button data-jgo="mine" aria-pressed="'+state.mine+'">'+(state.mine?'本职业':'全职业')+' ▾</button>';
  }
  function initial(tab,id,hero) {
    if(!Object.hasOwn(sections,tab))tab='boss';
    if(tab==='item'&&khCatalogItem(id))tab=tabOf(id);
    if(ITEM[id])hero=!!ITEM[id].heroic;
    if(tab==='boss') {
      const place=places.find(p=>p.id===id);
      const current=places.find(p=>p.id===G?.dgId);
      if((byBoss[id]?.place||place)?.raid===false)hero=false;
      id=byBoss[id]?.boss||place?.foes[0].boss||byBoss[G?.boss?.mob]?.boss||current?.foes[0].boss||places[0].foes[0].boss;
      if(hero&&!byBoss[id].place.raid)id=places.find(p=>p.raid).foes[0].boss;
    }
    if(tab==='legend'&&!id){
      const own=ITEM[ch.eq.weapon];
      id=!KH_LEGEND_ON?khOrangeId(ch.cls,khSpec(ch)?.ti??0):own?.legend&&!!own.heroic===hero?own.id:hero?khHeroItemId(KH_LEGEND[ch.cls]):KH_LEGEND[ch.cls];
    }
    if(tab==='mount'&&!id)id=khSelectedRide(ch)||'horse';
    return {tab,id,heroic:hero,slot:'',mine:tab==='boss'||!id||!khCatalogItem(id)||usable(id),page:0};
  }
  function items() {
    const {tab,mine,slot}=state;
    if(tab==='wish')return (ch.khWish||[]).filter(khCatalogItem).reverse().concat(wanted('starstag')?['starstag']:[]);
    if(tab==='found')return Object.keys(finds).filter(khCatalogItem).sort((a,b)=>finds[b].at-finds[a].at);
    if(tab==='mount')return KH_MOUNT_IDS;
    if(tab==='legend'){
      // 未获得的两阶也要能从图鉴、首获和心愿列表直接定位到详情。
      return [ch.cls,...CLS_ALL.filter(c=>c!==ch.cls)].flatMap(c=>{
        const ids=[...TREE[c].keys(),'C'].map(k=>khOrangeId(c,k));      // 三件核心加一件通用（gear/orange.js）没有英雄版，两种难度都列
        for(let id=state.heroic?khHeroItemId(KH_LEGEND[c]):KH_LEGEND[c];id;id=KH_ASCEND[id]?.next)ids.push(id);
        return ids.filter(Boolean).sort((a,b)=>khSealed(a)-khSealed(b));      // 封存的武器排到本职业最后
      });
    }
    const ids=all.filter(it=>!it.ks&&!!it.heroic===state.heroic&&tabOf(it.id)===tab&&(!slot||it.slot===slot)&&(!mine||usable(it.id))).map(it=>it.id);
    if(tab==='item')ids.sort((a,b)=>ITEM[b].il-ITEM[a].il||ITEM[b].q-ITEM[a].q);
    return ids;
  }
  function options() {
    const {tab,slot}=state;
    if(tab==='set')return '<div class="jToolbar"><b>职业套装</b>'+mineButton()+'</div>';
    if(tab!=='item')return '';
    return '<div class="jToolbar"><button id="jSelect" data-jgo="slots" aria-haspopup="dialog" aria-expanded="false" aria-controls="jSlots">'+
      '<svg width="15" height="15" viewBox="0 0 16 16" aria-hidden="true"><path d="M1 3h14l-5.5 6v4l-3 1V9z" fill="currentColor"/></svg>'+
      (slot?slotName(slot):'全部部位')+' <span>▾</span></button>'+mineButton()+'</div>';
  }
  function slotSheet(){
    if(state.tab!=='item')return '';
    const tile=id=>'<button data-jslot="'+id+'" aria-pressed="'+(state.slot===id)+'">'+(id?slotName(id):'全部部位')+'</button>';
    return '<div id="jSlots" role="dialog" aria-modal="true" aria-label="筛选装备部位" hidden><div class="jSlotPanel">'+
      '<div class="jSlotHead"><b>装备部位</b><button data-jgo="closeSlots">取消</button></div>'+
      '<div class="jSlotGrid">'+tile('')+SLOTS.filter(s=>!s.endsWith('2')).map(tile).join('')+'</div></div></div>';
  }
  function inventory() {
    const ids=items(), total=ids.length, pages=Math.max(1,Math.ceil(total/size));
    if(ids.includes(state.id))state.page=Math.floor(ids.indexOf(state.id)/size);
    state.page=Math.min(pages-1,Math.max(0,state.page));
    const start=state.page*size;
    const visible=ids.slice(start,start+size);
    if(!visible.includes(state.id))state.id=visible[0]||'';
    if((state.tab==='wish'||state.tab==='found')&&ITEM[state.id])useMode(!!ITEM[state.id].heroic);
    const picks=visible.map(id=>{
      const it=khCatalogItem(id);
      const info=it.setTier?'T'+it.setTier+' · '+it.source:it.khOrange?(it.khOrange.common?clsN(it.setCls)+'通用':'核心 · '+TREE[it.khOrange.cls][it.khOrange.ti].n)+' · '+slotName(it.slot):it.legend?clsN(it.setCls,ch.fac)+' · '+it.il+(khSealed(it)?' · 封存中':''):it.khRare?byBoss[it.from]?.n:it.il?slotName(it.slot)+' · '+it.il:'坐骑';
      return '<button class="jEntry" data-jitem="'+id+'" aria-pressed="'+(state.id===id)+'">'+icon(id,33)+
       '<span>'+tag(id)+'<small>'+esc(info)+'　'+(owned(id)||'')+'</small></span>'+mark(id)+'</button>';
    }).join('');
    const prev=pages>1?'<button aria-label="上一页" data-jgo="prev"'+(start?'':' disabled')+'>‹</button>':'';
    const next=pages>1?'<button aria-label="下一页" data-jgo="next"'+(start+size<total?'':' disabled')+'>›</button>':'';
    const summary=['found','wish'].includes(state.tab)?'共 '+total+' 件':'已收 '+ids.filter(seen).length+' / '+total;
    const pager='<div class="jPager">'+prev+'<span>'+summary+(pages>1?'　'+(state.page+1)+'/'+pages:'')+'</span>'+next+'</div>';
    const empty=state.tab==='wish'?'心愿簿还是空的。<br>点选装备或坐骑，按「加入心愿」就能追踪掉落。':'尚未收录藏品。';
    const nav=options()+'<div class="jList scroll">'+picks+'</div>'+pager;
    return columns(nav,state.id?itemDetail(state.id):'<div class="jEmpty"><figure class="ktPic plPic pl-scroll"></figure><p>'+empty+'</p></div>');
  }
  function bosses() {
    const foe=byBoss[state.id], selected=foe.place;
    const nav=places.filter(p=>!state.heroic||p.raid).map(p=>{
      const last=p.foes[p.foes.length-1],target=selected===p?foe:p.foes.find(chasing)||p.foes[0];
      const wish=p.foes.some(chasing);
      return '<button class="jEntry" data-jplace="'+target.boss+'" aria-pressed="'+(selected===p)+'">'+
        cvs('data-jface="'+last.boss+'"',43,38)+'<span><b>'+esc(p.n)+'</b><small>'+
        (p.field?'野外':p.raid?'十人':'五人')+' · '+(p.field?p.lv.join('–'):p.lv)+' 级</small></span>'+(wish?'<i class="jStar">★</i>':'')+'</button>';
    }).join('');
    return columns('<div class="jList scroll">'+nav+'</div>',bossDetail(foe));
  }
  function columns(nav,article) {
    const modes=['wish','mount','found'].includes(state.tab)?'':
      '<div class="jToolbar jModes"><button data-jmode="normal" aria-pressed="'+!state.heroic+'">普通</button>'+
      '<button data-jmode="heroic" aria-pressed="'+state.heroic+'">英雄</button></div>';
    return '<div class="jColumns"><nav>'+modes+nav+'</nav><article class="scroll">'+article+'</article></div>';
  }
  let state=initial(section,pick,heroic), prior=null;
  function useMode(hero){
    state.heroic=hero;
    ({places,byBoss,sources}=index(hero));
    const progress=hero?ch.khHeroWeek:ch.raid;
    thisWeek=progress?.wk===weekKey(Date.now())&&Array.isArray(progress.done)?progress.done:[];
  }
  const draw=(keep=false)=>{
    if(ch!==CH)return;
    useMode(state.heroic);
    const pos=keep?$('#pbody .jList')?.scrollTop||0:0;
    const tabs=Object.entries(sections).map(([key,label])=>'<button data-jtab="'+key+'" aria-pressed="'+(key===state.tab)+'">'+label+'</button>').join('');
    const body=state.tab==='boss'?bosses():inventory();
    popup('', '<section class="khJ"><header><strong>山海志</strong>'+tabs+'<button data-jgo="leave">'+(prior?'上页':'返回')+'</button></header>'+body+slotSheet()+'</section>',[]);
    const root=$('#pbody .khJ'), list=root.querySelector('.jList'), focus=list.querySelector('[aria-pressed="true"]');
    list.scrollTop=pos;
    if(focus&&(focus.offsetTop<pos||focus.offsetTop+focus.offsetHeight>pos+list.clientHeight))list.scrollTop=focus.offsetTop-list.clientHeight*.4;
    // 导航中的地图缩略图相同，切首领只重画右侧的大像。缓存跟随本次打开的书页一起释放。
    for(const cv of root.querySelectorAll('canvas[data-jface]')) {
      const boss=cv.dataset.jface,id=boss+cv.width;
      if(!portraits.has(id)) {
        const thumb=document.createElement('canvas');
        thumb.width=cv.width;thumb.height=cv.height;
        paintMob(thumb,boss);portraits.set(id,thumb);
      }
      cv.getContext('2d').drawImage(portraits.get(id),0,0);
    }
    for(const cv of root.querySelectorAll('canvas[data-jride]')) {
      if(typeof khMountPortrait==='function')khMountPortrait(cv.getContext('2d'),cv.dataset.jride,cv.width*.5,cv.height*.50,cv.width*.92,1);
    }
    const select=root.querySelector('#jSelect'),sheet=state.tab==='item'?root.querySelector('#jSlots'):null;
    function showSlots(on){
      sheet.hidden=!on;select.setAttribute('aria-expanded',String(on));
      for(const el of root.children)if(el!==sheet)el.inert=on;
      const focus=on?sheet.querySelector('[aria-pressed="true"]'):select;
      focus?.focus({preventScroll:true})
    }
    root.onkeydown=e=>{
      if(e.key==='Escape'&&sheet&&!sheet.hidden){e.stopPropagation();showSlots(false)}
    };
    root.onclick=e=>{
      if(!root.isConnected||ch!==CH)return;
      if(sheet&&!sheet.hidden){
        if(e.target===sheet||e.target.closest('[data-jgo="closeSlots"]')){showSlots(false);return}
        const choice=e.target.closest('[data-jslot]');
        if(!choice||!sheet.contains(choice))return;
        sfx('click');
        if(choice.dataset.jslot===state.slot){showSlots(false);return}
        state.slot=choice.dataset.jslot;state.page=0;state.id='';draw();
        $('#jSelect')?.focus?.({preventScroll:true});return
      }
      const b=e.target.closest('button');
      if(!b||b.disabled)return;
      const d=b.dataset, go=d.jgo;
      sfx('click');
      if(go==='slots'){showSlots(true);return}
      if(d.jform!==undefined&&(ITEM[state.id]?.legend||ITEM[state.id]?.setTier)&&[0,1,2].includes(+d.jform)){
        state.formTi=+d.jform;state.formCls=ITEM[state.id].setCls;draw(true);return
      }
      if(d.jtab==='dress')return khDressScreen(()=>draw(true),true);
      if(d.jtab) {state=initial(d.jtab,'',state.heroic);prior=null}
      else if(d.jmode){
        const hero=d.jmode==='heroic';
        if(hero===state.heroic)return;
        if(state.tab==='boss'){
          const id=byBoss[state.id].place.raid?state.id:places.find(p=>p.raid).foes[0].boss;
          state=initial('boss',id,hero);
        }else{
          const it=ITEM[state.id], id=hero?khHeroItemId(state.id):it?.baseId;
          state={...state,id:id&&!!ITEM[id]?.heroic===hero?id:'',page:0,heroic:hero};
        }
      }
      else if(d.jplace||d.jboss||d.jitem) {state.id=d.jplace||d.jboss||d.jitem;draw(true);return}
      else if(d.jdrop||d.jtarget){
        prior={...state};
        state=d.jtarget?initial('boss',d.jtarget,state.heroic):initial(tabOf(d.jdrop),d.jdrop,state.heroic);
        if(d.jtarget){state.focus=prior.id;state.mine=usable(prior.id)}
      }
      else if(d.jwish) {khWishToggle(ch,d.jwish);saveGame();draw(true);return}
      else if(go==='mine'){state.mine=!state.mine;if(state.tab!=='boss'){state.id='';state.page=0}}
      else if(go==='prev'||go==='next'){state.page+=go==='prev'?-1:1;state.id=''}
      else if(go==='leave'){if(!prior){root.onclick=null;root.onkeydown=null;portraits.clear();back();return}state=prior;prior=null}
      else if(go==='orangeUp'){upgradeOrange();return}
      else if(go==='ascend'){
        const id=state.id,it=ITEM[id],step=KH_ASCEND[id];
        if(!step||ch.eq.weapon!==id)return;
        KhPlate.page('晨星升阶',{bg:'altar',it:id,cap:'晨星入炉',seal:'升阶'},'<div class="note">'+itName(id)+' 保留原特效，同时更新换装方案。</div>'+
          '<div class="plLine">装等<em>'+it.il+' → '+ITEM[step.next].il+'</em></div><div class="plLine">消耗<em>'+step.cost+' 枚晨星碎片</em></div>',
          [{t:'确认升阶',big:1,fn:()=>{
            if(ch!==CH)return;
            const next=khAscend(ch,id,saveGame);
            if(next){state=initial('legend',next,state.heroic);khChime('relic',4);if(G)syncHero()}
            else toast('升阶失败，晨星碎片已保留');
            draw();
          }},{t:'取消',fn:draw}]);
        return;
      }
      else if(go==='suit'){const it=ITEM[state.id];khSetsPage(draw,it.setTier,it.setCls,it.slot,!!it.heroic,state.formCls===it.setCls?state.formTi:undefined);return}
      else if(go==='stable'){khMountPage(draw,state.id);return}
      else return;
      draw();
    };
  };
  draw();
}
if(typeof document!=='undefined')document.head.insertAdjacentHTML('beforeend',`<style>
#s-pop .pop:has(.khJ){width:100%;max-width:748px;height:calc(100% - 16px);max-height:452px;padding:11px 13px 12px}
#s-pop #pbody:has(.khJ){flex:1;overflow:hidden}
#s-pop #pbody:has(.khJ)+#pbtns{display:none}
.khJ{position:relative;width:100%;height:100%;display:flex;flex-direction:column;font-size:13px;line-height:1.4;color:#dccdb0;letter-spacing:0;font-variant-numeric:tabular-nums}
.khJ .q5{color:#86f4e5}.khJ .q1{color:#70cf7f}.khJ .q2{color:#80b7ff}.khJ .q3{color:#d4a1fa}.khJ .q4{color:#ffad56}
.khJ button{touch-action:pan-x pan-y}
.khJ button:active{filter:brightness(1.3)}
.khJ header,.jToolbar,.jLabel,.jPager,.jActions,.jRoute,.jEntry,.jDrop,.jFace,.jAnimal,.jRates{display:flex;align-items:center;gap:6px}
.khJ header{border-bottom:1px solid #8a673c;gap:4px;padding:0 0 7px}
.khJ header strong{font:700 19px var(--serif);color:#ffdf9c;letter-spacing:3px;margin:0 8px 0 3px}
#ui .khJ :is(header,.jFoes,.jActions,.jToolbar,.jForms,.jSlotPanel) button{min-height:34px;padding:0 6px;border:1px solid #796044;border-radius:4px;background:var(--kt-plank);color:#ebdab9;font:600 14px/1.2 var(--serif);white-space:nowrap}
#ui .khJ header button{flex:1;padding:0 2px}
.khJ header button:last-child{margin-left:5px}
#ui .khJ :is(header,.jFoes,.jToolbar,.jForms,.jSlotPanel) button[aria-pressed=true]{color:#ffe7af;border-color:#dea85b;background:var(--kt-lacquer)}
.khJ canvas{flex:none;display:block}
.khJ small{font:12px/1.4 var(--serif);color:#c3b08a}
.khJ .jStar{color:#ffd66d;font:13px system-ui}
.khJ .jHave{color:#9dd6a1;font-style:normal}
.jColumns{display:grid;grid-template-columns:minmax(142px,28%) minmax(0,1fr);min-height:0;flex:1;padding-top:8px;gap:10px}
.jColumns nav{display:flex;flex-direction:column;min-height:0}
.jColumns article,.jColumns .jList{min-height:0;overflow-wrap:anywhere;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:#8a673c #1a1712}
.jColumns .jList{position:relative;flex:1;border:1px solid #7a5c38;border-radius:4px;background:var(--kt-silk)}
.jEntry,.jDrop{width:100%;text-align:left;padding:4px 5px;min-height:46px}
.jEntry{border-bottom:1px solid #5b452c80}
.jEntry span,.jDrop span,.jFace>div,.jAnimal>div{flex:1;min-width:0}
.jEntry b,.jDrop b{display:block;font:600 14px/1.4 var(--serif);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.jEntry small,.jDrop small{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.khJ .jEntry[aria-pressed=true]{background:linear-gradient(90deg,#6a3a1d,#3a221566);box-shadow:inset 3px 0 #f0cc82}
.jEntry canvas,.jDrop canvas{border-radius:3px;background:#120d0a;box-shadow:inset 0 0 0 1px #8967417a}
.jPager{justify-content:space-between;color:#cdb98f;min-height:34px;font-size:13px;line-height:1.2;gap:0}
.jPager span{flex:1;text-align:center}
.jPager button{font:24px/1 var(--serif);color:#e4c692;width:28px;height:34px}
.jPager button:disabled{opacity:.35}
.jFoes{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px}
.jFoes.jRaid{grid-template-columns:repeat(4,minmax(0,1fr))}
#ui .khJ .jFoes button{font-size:13px;overflow:hidden;text-overflow:ellipsis}
.jFace{gap:12px;padding:5px 8px 5px 3px;margin-top:6px;border:1px solid #7a5c38;border-radius:4px 4px 0 0;background:var(--kt-silk)}
.jFace b,.jAnimal b{font:700 18px var(--serif);color:#ffe2a4;letter-spacing:2px}
.jFace span{margin-left:14px;color:#cdbda4}
.jFace .jTip{margin-top:3px}
.jRates{justify-content:space-around;min-height:27px;flex-wrap:wrap;gap:3px 8px;color:#d2c19f;background:#120d0a;border:1px solid #7a5c38;border-top:0;border-radius:0 0 4px 4px}
.jRates b{font-size:14px;color:#ebd199}
.jToolbar,.jActions{justify-content:space-between;min-height:40px}
.jModes button{flex:1}
#ui .khJ .jToolbar #jSelect{min-width:0;flex:1;display:flex;align-items:center;justify-content:center;gap:6px;border-color:#b58c54;color:#ffdf9c}
.jToolbar #jSelect span{color:#c8ac73}
#jSlots:not([hidden]){position:absolute;inset:0;z-index:8;background:#070605b8;display:grid;place-items:center}
.jSlotPanel{width:min(420px,94%);padding:12px 15px 15px;border:1px solid #b58c54;border-radius:7px;background:var(--kt-wood);box-shadow:var(--kt-rim)}
.jSlotHead{display:flex;align-items:center;justify-content:space-between;margin-bottom:9px}
.jSlotHead b{color:#ffdfa1;font:700 18px var(--serif);letter-spacing:2px}
.jSlotGrid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}
#ui .khJ .jSlotPanel button{min-height:40px}
#ui .khJ .jSlotHead button{min-height:36px;padding:0 14px}
.jSlotGrid [data-jslot=""]{grid-column:1/-1}
.jSlotGrid [aria-pressed=true]::before{content:'✓';margin-right:5px}
.jToolbar b,.jLabel{font:600 14px var(--serif);color:#ecd29a}
.jDrops{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px}
.jDrop{border:1px solid #7a5c38;border-radius:4px;background:var(--kt-silk)}
.jDrop.jMark{border-color:#f0cc82;background:linear-gradient(100deg,#5e371e,#2c1d14)}
.jActions i{flex:1}
#ui .khJ .jActions .jWish{color:#ffdf9c;min-width:100px}
.jActions>small{font-size:13px}
.jOr{padding:7px 10px 4px;border:1px solid #a8763a;border-radius:5px;background:linear-gradient(120deg,#5a3a1d99,#1b140f66),var(--kt-silk)}
.jOrTitle{display:flex;align-items:center;gap:9px;font-size:13px}
.jOrTitle canvas{border:1px solid #e09a4a;border-radius:4px;background:radial-gradient(#6b3d18,#1a100a);box-shadow:0 0 9px #e08a3155}
.jOrTitle b{font:700 16px var(--serif);color:#fac176}
.jOrTitle span{margin-left:auto;color:#f1dba5;text-align:right;max-width:44%}
#ui .jOrTitle .btn,#ui .khJ .jNote .btn{min-height:36px;padding:4px 12px;font:600 14px/1.25 var(--serif);letter-spacing:0;color:#ffe9b8;border:1px solid #d9a45a;border-radius:4px;background:var(--kt-lacquer);box-shadow:0 2px 0 #1a0a08,inset 0 1px #ffe0a04d}
.jOrRow{margin-top:6px;padding-top:6px;border-top:1px solid #7a5c3880;display:grid;grid-template-columns:26px 5.4em 1fr;gap:0 8px;line-height:1.5}
.jOrRow>i{width:24px;height:24px;display:grid;place-items:center;border-radius:50%;font:700 13px var(--serif);color:#a08c66;border:1px solid #6d5333;background:#17100c}
.jOrRow.on>i{color:#3a1c08;border-color:#ffe2a0;background:radial-gradient(circle at 40% 32%,#fff0bd,#e0a63c 60%,#a8691f);box-shadow:0 0 8px #e0a63c88}
.jOrRow>b{font:600 14px/1.7 var(--serif)}
.jOrReq{color:#e8c48b;margin-top:2px}
.jOr .jNote{margin-top:5px;border-top:1px solid #7a5c3880;padding:5px 0 3px;color:#cbb993}
/* 升阶完成：整扇窗就是祭坛，光从物件背后散开，到边上之前已经淡尽，不会被切出直边 */
#s-pop .pop:has(.jOrRise){width:min(620px,100%);max-width:620px;padding:14px 20px 16px}
#s-pop #pbody:has(.jOrRise){overflow:visible}
#s-pop .pop:has(.jOrRise) #pbtns .big{min-width:220px}
.jOrRise{position:relative;display:grid;justify-items:center;text-align:center}
.jOrGem{position:relative;display:grid;place-items:center;width:96px;height:96px;margin:14px 0 20px}
.jOrGem canvas{position:relative;border:2px solid #ffe2a0;border-radius:10px;background:radial-gradient(#8a4f1a,#1c0f08 78%);box-shadow:0 0 0 1px #6b3d10,0 0 26px #ffb84ccc;animation:khOrBloom 1.5s cubic-bezier(.2,.9,.3,1.1) both}
.jOrGem>i{position:absolute;left:50%;top:50%;border-radius:50%;pointer-events:none}
.jOrRays{width:400px;height:400px;margin:-200px 0 0 -200px;background:repeating-conic-gradient(#ffdf9566 0 5deg,transparent 9deg 15deg,#ffc96a3d 18deg 20deg,transparent 24deg 30deg);-webkit-mask:radial-gradient(circle closest-side,#000 14%,#0009 40%,transparent 74%);mask:radial-gradient(circle closest-side,#000 14%,#0009 40%,transparent 74%);animation:khOrIn .9s .45s both,khOrTurn 40s linear infinite}
.jOrFlash{width:420px;height:420px;margin:-210px 0 0 -210px;background:radial-gradient(circle closest-side,#fffbe6 0,#ffe39acc 22%,#ffb84c55 52%,transparent 92%);animation:khOrFlash 1.6s ease-out both}
.jOrRing{width:150px;height:150px;margin:-75px 0 0 -75px;box-sizing:border-box;border:2px solid #ffe9b0;box-shadow:0 0 16px #ffd27a,inset 0 0 16px #ffd27a;animation:khOrRing 1.3s .35s ease-out both}
.jOrGem s{position:absolute;left:50%;top:50%;width:5px;height:5px;margin:-2px;border-radius:50%;background:#fff2c4;box-shadow:0 0 8px 2px #ffcf6e;opacity:0;animation:khOrSpark 2.4s calc(.5s + var(--d)) ease-out infinite}
.jOrRise>b{position:relative;display:block;padding:7px 46px 8px;font:700 22px/1.3 var(--serif);letter-spacing:3px;color:#ffe9b0;text-shadow:0 2px 3px #3a0d04;background:var(--kt-lacquer);box-shadow:0 5px 14px #0009;clip-path:polygon(0 0,100% 0,calc(100% - 16px) 50%,100% 100%,0 100%,16px 50%);animation:khOrName .7s .7s cubic-bezier(.2,.9,.3,1) both}
.jOrPips{position:relative;display:flex;gap:30px;margin:11px 0 9px;font:600 13px/1.3 var(--serif);color:#bba981;text-shadow:0 1px 2px #000}
.jOrPips span{position:relative;display:flex;align-items:center;gap:7px}
.jOrPips span:before{content:"";width:12px;height:12px;border-radius:50%;background:#241810;box-shadow:0 0 0 1.5px #8a673c}
.jOrPips span+span:after{content:"";position:absolute;right:calc(100% + 6px);top:50%;width:18px;height:1.5px;background:#8a673c}
.jOrPips .on{color:#ffe2a4}.jOrPips .on:before{background:radial-gradient(circle at 40% 32%,#fff4cc,#e6a83a 62%,#a8691f);box-shadow:0 0 0 1.5px #ffe2a0,0 0 9px #ffc65a}
.jOrPips .now{color:#fff3cf;font-size:15px}
.jOrRise>p{position:relative;margin:0;padding:8px 20px 9px;font:600 15px/1.6 var(--serif);animation:khOrIn .6s 1s both}
@keyframes khOrBloom{0%{transform:scale(.4);filter:brightness(3)}45%{transform:scale(1.2);filter:brightness(2.2)}100%{transform:scale(1);filter:brightness(1)}}
@keyframes khOrIn{0%{opacity:0}100%{opacity:1}}
@keyframes khOrTurn{100%{rotate:360deg}}
@keyframes khOrFlash{0%{opacity:0;transform:scale(.15)}26%{opacity:1;transform:scale(1)}100%{opacity:.34;transform:scale(.92)}}
@keyframes khOrRing{0%{opacity:0;transform:scale(.4)}18%{opacity:1}100%{opacity:0;transform:scale(2.5)}}
@keyframes khOrSpark{0%{opacity:0;transform:translate(0,0) scale(.5)}14%{opacity:1}100%{opacity:0;transform:translate(var(--x),var(--y)) scale(1)}}
@keyframes khOrName{0%{opacity:0;transform:scaleX(.3)}100%{opacity:1;transform:none}}
@media(prefers-reduced-motion:reduce){.jOrGem :is(canvas,i),.jOrRise>:is(b,p){animation:none}.jOrGem s,.jOrRing{display:none}.jOrFlash{opacity:.34}}
.jForms{display:flex;align-items:center;gap:5px;margin:2px 0 6px;color:#cdb98f}
.jForms small{font-size:13px}
.jForms button{flex:1}
.jProp{display:flex;align-items:stretch;gap:9px;margin:0 0 2px}
.jProp>.ktPic{position:relative;inset:auto;flex:none;align-self:flex-start;width:126px;height:156px;border-color:color-mix(in srgb,var(--tone) 62%,#8a673c)}
.jProp .plOn{padding-bottom:12px}.jProp .plHero{padding-bottom:4px}
.jProp>.ktPic>i{position:absolute;left:5px;top:5px;z-index:1;border:1px solid var(--tone);border-radius:4px;background:#17100cd9;box-shadow:0 2px 6px #000a}
.jProp>.ktPic>i canvas{position:static;width:40px!important;height:40px!important}
.jProp>.ktSilk{flex:1;min-width:0;padding:8px 11px}
.jProp :is(.khFType,.khFSource,.khFLore,.khFSet){font-size:13px}
.jProp .khFSource{display:none}
.jAnimal{gap:14px;align-items:stretch}
.jAnimal>.ktPic{position:relative;inset:auto;flex:none;width:196px;height:166px}
.jAnimal .plOn{align-items:flex-end;padding:0 8px 4px}.jAnimal .pl-clouds .plOn{align-items:center;padding-top:30px}
.jAnimal>div{display:grid;align-content:center}
.jAnimal p{margin:6px 0;font:600 14px/1.6 var(--serif)}
.jFirst{position:relative;margin:0 0 8px;padding:8px 64px 9px 14px;font:600 13px/1.6 var(--serif)}
.jFirst b{font:700 14px var(--serif);color:var(--kt-title)}
.jFirst .ktSeal{right:14px;top:9px}
.jLabel{padding:9px 1px 5px}
.jLabel small{font-size:13px}
.jNote{color:#cbb993;font-size:13px;line-height:1.55;padding:2px 1px 6px}
.jRoute{width:100%;min-height:38px;border-bottom:1px solid #5b452c80;text-align:left}
.jRoute span{flex:1}
.jRoute em{color:#f0cc82;font-style:normal;white-space:nowrap}
.jFoeCard{gap:10px;min-height:48px;margin-bottom:5px;padding:4px 10px 4px 5px;border:1px solid #7a5c38;border-radius:4px;background:var(--kt-silk);font:600 14px/1.35 var(--serif);color:#f3dcae}
.jFoeCard canvas{border-radius:3px;background:#120d0a;box-shadow:inset 0 0 0 1px #8967417a}
.jFoeCard small{display:block}
.jEmpty{display:grid;place-items:center;align-content:center;gap:12px;height:100%;text-align:center;font:600 15px/1.8 var(--serif);color:#dfcda4}
.jEmpty .ktPic{position:relative;inset:auto;width:150px;height:120px}
.jEmpty p{margin:0}
</style>`);

/* 仅作用于角色、行囊与换装页。画面沿用游戏的乌木底色与金线，网格随逻辑视口缩放。 */
if(typeof document!=='undefined')document.head.insertAdjacentHTML('beforeend',`<style>
.q4{color:#ffa147}
.khFTop{font-size:12px;line-height:1.5}
.khFTop,.khFTop *,.khFPlan{min-width:0}
.khFTop{flex:1;min-height:0;display:grid;grid-template-columns:minmax(0,1.5fr) minmax(226px,1fr);gap:9px}
.khFDoll{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.32fr) minmax(0,1fr);min-height:0;gap:5px}
.khFRack{display:grid;grid-template-rows:repeat(7,minmax(0,1fr));gap:3px;min-height:0}
.khFSocket,.khFItem,.khFPortrait,.khFSide{background:#13110f;border:1px solid #44392c;border-radius:3px}
.khFSocket{display:flex;align-items:center;gap:6px;padding:0 4px;text-align:left;line-height:1.24;min-height:0;background:linear-gradient(115deg,#251f1b,#13110f)}
.khFSocket.empty{justify-content:center;background:#151310;border-style:dashed}
.khFSocket i{font:12px var(--serif);letter-spacing:2px;color:#9b8a6f}
.khFIcon{display:grid;place-items:center;border:1px solid;border-radius:2px;box-shadow:0 0 4px #0007;background:#0d0c0b;flex:0 1 34px;aspect-ratio:1;max-height:94%;max-width:32%}
.khFIcon canvas{width:100%!important;height:auto!important}
.khFSlotName{flex:1;container-type:inline-size}
.khFSlotName small,.khFSlotName b,.khFActions .btn{display:block;text-overflow:ellipsis;overflow:hidden;white-space:nowrap}
.khFSlotName small{display:flex;align-items:baseline;justify-content:space-between;gap:2px;font-size:10.5px;color:#ad9f87}
.khFIl{flex:none;font:600 12px/1 var(--num);font-variant-numeric:tabular-nums;color:#f4d18b}
@container (min-width:78px){.khFIl::before{content:"装等 ";font:10px var(--serif);color:#ad9f87}}
.khFSlotName b{font:600 12px var(--serif);margin-top:1px}
.khFSlotName .q3,.khFCompare .q3,.khFSaved .q3{color:#cd95f9}
.khFSlotName .q2,.khFCompare .q2,.khFSaved .q2{color:#81b9ff}
.khFSlotName .q1{color:#84d77c}
.khFSocket.active,.khFItem.active{border-color:#ffd48d!important;box-shadow:inset 0 0 0 1px #ab7b46,inset 0 0 15px #97602066;background:#34281b}
.khFPortrait{position:relative;isolation:isolate;background:radial-gradient(ellipse 68% 65% at 50% 52%,#5e4f3e 0,#2a231c 55%,#161310);overflow:hidden;border-color:#5b4934}
.khFPortrait:before{content:'';position:absolute;left:50%;top:41%;transform:translate(-50%,-50%);width:85%;aspect-ratio:1;border:1px solid #dfb47130;box-shadow:0 0 0 5px #231b161e,0 0 0 6px #dfb47125,inset 0 0 18px #c4844233;border-radius:50%}
.khFPortrait:after{content:'';position:absolute;bottom:14%;left:0;right:0;height:11%;background:radial-gradient(ellipse closest-side,#100d0b88,#100d0b00);z-index:-1}
.khFPortrait canvas{position:absolute;left:0;top:0;width:100%;height:85%;object-fit:contain}
.khFPlate{position:absolute;bottom:0;left:0;right:0;min-height:15%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:5px 2px;background:linear-gradient(#281d1566,#0c0a09);border-top:1px solid #b3955f55}
.khFPlate b{font:700 16px var(--serif);letter-spacing:2px;color:#f5dfab}
.khFPlate span{color:#c6b596;font-size:11px}
.khFSide{display:flex;flex-direction:column;min-height:0;background:linear-gradient(#231e19,#151310 70%);border-color:#514533}
.khFSide>.scroll{flex:1;padding:7px 9px;overscroll-behavior:contain}
.khFBar,.khFHeading,.khFStat,.khFActions,.khFBTop,.khFToggle{display:flex;align-items:center}
.khFBar,.khFHeading{gap:8px;padding-bottom:5px;margin-bottom:6px;border-bottom:1px solid #51412d;color:#cab994}
.khFBar b,.khFHeading b,.khFEmptyBag>b{font:700 16px var(--serif);color:#f0d7a4;letter-spacing:1px}
.khFBar strong{font:600 15px var(--num)}
.khFBar button,.khFHeading small{margin-left:auto}
.khFBar button{color:#e6c780;font-size:12px;padding:3px 0}
.khFHeading small{font:12px var(--num);white-space:nowrap}
.khFStats{display:grid;grid-template-columns:1fr 1fr;gap:3px 5px}
.khFStat{justify-content:space-between;padding:3px 6px;gap:3px;background:#100f0dd6;border:1px solid #393025;border-radius:2px}
.khFStat span{font-size:11.5px;color:#c7b798;white-space:nowrap}
.khFStat b{font:600 13px var(--num);font-variant-numeric:tabular-nums;white-space:nowrap}
.khFStat b.ok,.khFDesc .ok{color:#93de87}
.khFMaster,.khFStatus,.khFSource,.khFLore,.khFType,.khFActive,.khFSeal{font-size:11.5px;line-height:1.52;color:#beaf95}
.khFMaster,.khFStatus,.khFActive,.khFSeal{margin-top:6px}
.khFMaster b,.khFSeal{color:#debb74}
.khFActive .khSetLink{display:block;padding:3px 0}.khFActive .khSetLink+.khSetLink{padding-top:2px}
.khFType{margin-bottom:6px}
.khFMain{color:#f0eae0;line-height:1.6}
.khFEff,.khFSource,.khFSet,.khFCompare{margin-top:6px}
.khFEff{color:#f3c476}.khFEff b{color:#ffb75e}.khFEff.off,.khFEff.off b{color:#a4957f}
.khFSet,.khFCompare{border-top:1px solid #524431;padding-top:6px;line-height:1.58}
.khFSet .dim,.khFLore{color:#a4957f}
.khSuitRow{display:flex;align-items:center;gap:3px;width:100%;min-height:40px;padding:2px 0;color:inherit;font:inherit;text-align:left}
.khSuitRow b{margin-right:4px}.khSuitRow span{margin-left:auto;color:#eac770;white-space:nowrap}
.khSuitRow i{display:grid;place-items:center;width:27px;height:27px;border:1px solid #4b3d2a;border-radius:3px;background:#120f0d}
.khSuitRow i:not(.on) canvas{opacity:.3;filter:grayscale(1)}.khSuitRow i.on{border-color:#8a6b3f}.khSuitRow i.me{border-color:#ffd766;box-shadow:0 0 5px #ffd76655}
.khFCompare .bad{color:#f08071}
.khFCompare>span,.khFPreview span{white-space:nowrap}
.khFPreview{border-top:1px solid #4d4030;padding-top:6px;margin-top:6px;font-size:11.5px}
.khFPreview>b{color:#e8c279}
.khFCompare{background:#0d0c0980;border:1px solid #4d4030;border-radius:2px;padding:5px 6px}
.khFMain>span.ok{display:block}
.khFMain>span:first-child{white-space:normal}
.khFCompare div:first-child{margin-bottom:3px}
.khFToggle{gap:4px}
.khFToggle button{flex:1;padding:4px;color:#b6a587;background:#181410;border:1px solid #544534;border-radius:3px}
.khFToggle button.on{background:#382a1c;color:#f9d186;border-color:#c49456}
.khFActions{flex:0 0 auto;gap:4px;padding:6px;border-top:1px solid #4f412e;background:#1d1915}
.khFActions .btn{flex:1 1 auto;min-height:30px;padding:4px 6px;letter-spacing:0}
.khFActions .btn[data-khf=fits]{max-width:38%}
.khFActions [data-khf=wear]:enabled,.khFBTop [data-khf=best]:enabled,.khFBTop [data-khf=stash]{color:#ffe7b9;border-color:#b18c50;background:linear-gradient(#734323,#462818)}
.khFBTop{flex-wrap:wrap;gap:5px;margin-bottom:7px;font-size:12px;color:#cfbfa0;line-height:1.2}
.khFBTop i{flex:1}
.khFBTop .btn{padding:5px 7px;letter-spacing:0;min-height:29px}
.khFGrid{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));grid-template-rows:repeat(6,minmax(36px,1fr));gap:4px;position:relative;align-content:start}
.khFItem{position:relative;display:grid;place-items:center;min-height:0;background:radial-gradient(ellipse at center,#2d251c,#13110f 80%);overflow:hidden}
.khFItem.e{border-style:dashed;background:#12100e;border-color:#372e24}
.khFItem canvas{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:auto!important;height:92%!important;max-width:95%;object-fit:contain}
.khFItem u,.khFItem em,.khFItem span{position:absolute;padding:0 2px;line-height:1.1;text-shadow:0 0 3px #000,1px 1px 2px #000,-1px -1px 2px #000}
.khFItem em{bottom:0;left:0;font:600 10px var(--num);color:#e8dcc3;background:#15120cbf;border-radius:0 3px 0 0}
.khFItem u{right:0;top:0;font:700 14px var(--num);color:#a2ff99;text-decoration:none}
.khFItem span{left:0;top:1px;color:#e8bf69;font:600 11px var(--serif)}
.khFEmptyBag p{color:#cbbda6;line-height:1.72;margin:8px 0}
.khFTry{position:relative;padding:9px 11px;font-size:13px}
.khFTry :is(.khFDesc,.khFPreview,.khFType,.khFSource,.khFLore,.khFHeading small){font-size:13px}
.khFTry .khFHeading{padding-left:54px;min-height:28px}.khFTry .khFType{padding-left:54px;margin-top:-4px}
.khFTryIt{position:absolute;left:9px;top:9px;display:grid;place-items:center;width:46px;height:46px;border:1px solid var(--tone);border-radius:4px;background:radial-gradient(color-mix(in srgb,var(--tone) 34%,#17110d),#120d0a)}
.khFTry .dim{margin-top:6px}
#s-pop .pop:has(.khFPlans){width:100%;max-width:660px}
.khFPlans{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;text-align:center}
.khFPlan{position:relative;display:flex;flex-direction:column;gap:5px;padding:6px 6px 7px;border:1px solid #7a5c38;border-radius:5px;background:var(--kt-silk)}
.khFPlan.current{border-color:#f0cc82;box-shadow:0 0 0 1px #a8763a,inset 0 0 20px #c98a3a44}
.khFPlan>.ktPic{position:relative;inset:auto;width:auto;height:128px;background-position:50% 3%}
.khFPlan>.ktPic i{position:absolute;inset:0;display:grid;place-items:center;font:44px/1 var(--serif);color:#ffe2a4;text-shadow:0 2px 6px #000;background:#0f0a0766}
.khFPlan>.ktSeal{right:11px;top:11px}
.khFPlanText{display:grid;gap:1px;flex:1;align-content:center;font-size:13px;line-height:1.4;color:#d6c6a6}
.khFPlanText b{font:700 16px/1.3 var(--serif);color:#ffdf9c;letter-spacing:1px}
.khFPlanText .bad{color:#f0907c}
.khFPlanDo{display:flex;gap:6px}
#ui .khFPlanDo button{flex:1;min-height:36px;padding:4px 6px;font-size:14px;letter-spacing:1px}
#ui .khFPlanDo button:disabled{opacity:.5}
.khFPlanNote{margin:8px 2px 0;font-size:13px;line-height:1.5;color:#d2c19f;text-align:center}
.plMain>.khFPlanNote{margin:7px 2px;text-align:left}
.khFName{display:flex;align-items:center;gap:10px;font:600 15px var(--serif);color:#ffdf9c}
.khFName input{flex:1;min-width:0;height:38px;padding:0 12px;box-sizing:border-box;font:600 16px var(--serif);color:var(--kt-ink);background:var(--kt-paper);border:1px solid #a87c48;border-radius:3px;box-shadow:inset 0 2px 5px #7a4e1f66}
.khFSaved{padding:5px 9px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:2px 10px;font-size:13px;line-height:1.35}
.khFSaved>span{display:flex;align-items:center;gap:8px;min-width:0}
.khFSaved canvas{flex:none;border:1px solid var(--tone);border-radius:3px;background:#140f0b}
#mbody.khFitMenu{container:khMenu / inline-size}
@container khMenu (max-width:710px){
 .khFDoll{grid-template-columns:minmax(0,1fr) minmax(0,1.16fr) minmax(0,1fr);gap:3px}
 .khFTop{gap:6px}
 .khFSocket{gap:3px;padding:0 2px}
 .khFSlotName b{font-size:11px}
 .khFIcon{max-width:29%}
 .khFSide>.scroll{padding:6px}
 .khFStat{padding:3px}
 .khFActions{padding:5px 4px;gap:3px}
 .khFActions .btn{padding:4px 3px}
 .khFBTop{gap:6px}
 .khFBTop .btn{padding:4px 7px}
 .khFGrid{gap:3px}
}
@container khMenu (max-width:555px){
 .khFDoll{grid-template-columns:minmax(0,1fr) minmax(0,2.1fr) minmax(0,1fr)}
 .khFSocket{justify-content:center}
 .khFSlotName{flex:0 0 17px}
 .khFSlotName b,.khFSlotName small>span:first-child{display:none}
 .khFIcon{max-width:58%}
 .khFBTop{gap:4px}
 .khFBTop .btn{padding:4px}
}
</style>`);

