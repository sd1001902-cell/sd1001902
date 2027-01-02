// 战利品只在击杀时生成。角色保存尚未交付的凭据，位置、点击与短时残影只属于本场。
// 首领仍由 khLoot 分装，秘境、行军和王庭仍用各自的结算锁。
khEco.add('loot',(()=>{
  const LIMIT=48, RANGE=180, LIFE=75, FADE=3.2;
  const scenes=new WeakMap(), seen=new WeakSet();
  const beasts=new Set(('wolf juru bibi huashe xingxing d_shuima boar zhuru cboar greymane huier leisi '+
    'fuzhu lushu xianyang lei zhujian youyan jufu shuima changshe feiyi xuanshe '+
    'ershu xuanhu huan chishu xuanbao wulie kuju yejuru toujufu jiaxing chebing haozhu silou jiajiao e_mafu').split(' '));
  const plain=v=>v&&typeof v==='object'&&!Array.isArray(v);
  const keys=(o,list)=>Object.keys(o).every(k=>list.includes(k));
  const int=(n,max)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
  // 原整数金币 × 9/20。余数随击杀归属者保存，首笔补半金，实现累计四舍五入。
  // 只在签发或直接入账前调用，已签发的尸体（包括旧档）按票面领取，不再动余数。
  function killGold(raw,ch){
    const carry=int(ch?.khKillCarry,19)?ch.khKillCarry:10;
    const units=raw*9+carry;
    if(ch)ch.khKillCarry=units%20;
    return Math.floor(units/20)
  }
  const coord=e=>Number.isFinite(e?.x)&&Number.isFinite(e?.y);
  const current=ch=>ch&&ch===CH&&SAVE.chars.includes(ch);
  const title=mob=>khFieldNames[mob]||MOB[mob]?.n?.split(' · ').pop()||'猎物';
  const props=['n','mob','gold','items','kills','ride','plan'];
  // 图纸独立取样。野外凭据与首领分装箱各保存一个编号，读档、查看和重试不再抽取。
  const randomPlan=mkRng(Date.now());
  function planItem(id){
    const catalog=khEco.get('plans')?.catalog;
    return typeof id==='string'&&catalog&&Object.hasOwn(catalog,id)?catalog[id]:null
  }
  // 旧凭据按原图号兑现。新掉落不再签发旧图，即使目录仍含该编号。
  const planLabel=item=>(item.legacy?'旧 · ':'')+item.name;
  function planTotal(ch,id){
    const p=khEco.get('plans');
    return p.count(khEco.read(ch),id)+p.pending(ch,id)
  }
  // 先校验两种队列各自的结构和来源，再按被导入者的库存核对同种图纸总量。
  function validPlanTotals(ch){
    const ids=new Set();
    for(const list of [ch.khCorpses?.rows,ch.khLoot])if(list)for(const row of list)if(row.plan)ids.add(row.plan);
    for(const id of ids)if(planTotal(ch,id)>khEco.get('plans').stockMax)return false;
    return true
  }
  function rollPlan(ch,source){
    const p=khEco.get('plans');
    if(!p?.roll)return '';
    const tier=source==='normal'||source==='elite'?3:4;
    const id=p.roll(tier,randomPlan(),source,ch),item=planItem(id);
    if(item?.tier!==tier||item.legacy)return '';
    if(planTotal(ch,id)>=p.stockMax){
      toast(item.name+'已达持有上限');
      return ''
    }
    return id
  }
  // 雷兕会在 onKill 中映射成旧装备表的 e_mafu，在映射前核对本场死亡单位。
  function worldKill(g,e){
    const u=g.ridge&&g.byId?.[e.ridgeVictim];
    if(!u||u.mob!=='leisi'||u.zoneId!=='g17'||u.team!==1||u.alive!==false||u.hp!==0||
       u.journeyActor||u.retreating||u.sumBy||seen.has(u))return false;
    seen.add(u);
    return true
  }
  // 只允许生成新箱时调用。重新关联首领尸体、查看旧箱不发放图纸。
  function bossDrop(g,q){
    if(!g||g!==G||g.ks||g.rideDemo||!current(CH)||seen.has(q))return '';
    seen.add(q);
    return rollPlan(CH,q.heroic?'heroic':g.raid?'raid':'normal')
  }
  function validBossPlan(q){
    return !!KH_LOOT_RULE[q.boss]&&!!DROP[q.boss]?.length&&planItem(q.plan)?.tier===(DROP_N[q.boss]?4:3)
  }
  function planInfo(ch,item){
    const q=khEco.get('craft').inspect(ch,item.recipe);
    return '<div class="khFHeading"><b class="q'+(item.tier-1)+'">'+esc(planLabel(item))+'</b></div>'+
      '<div class="khFMain">'+esc(item.detail)+'</div><div class="khFSource">图纸持有 '+q.planCount+
      ' 张 · '+(q.learnedPlan?'已学会':'未学习')+'</div><div class="khFLore">背包 → 图纸·配方，学习或在拍卖行交易。</div>'
  }
  function bossPlan(q){
    if(!validBossPlan(q))return '';
    const item=planItem(q.plan);
    return '<details class="khl-plan"><summary class="q'+(item.tier-1)+'">'+item.icon()+
      esc(planLabel(item))+' ×1　<small>个人掉落 · '+(q.index===q.rolls.length?'点「继续」领取':'随分配领取')+' ›</small></summary>'+planInfo(CH,item)+'</details>'
  }
  function valid(data){
    if(data===undefined)return true;
    if(!plain(data))return false;
    if(!Object.keys(data).length)return true;
    if(!keys(data,['v','seq','rows','auto'])||data.v!==1||!int(data.seq,Number.MAX_SAFE_INTEGER)||
       (Object.hasOwn(data,'auto')&&typeof data.auto!=='boolean')||
       !Array.isArray(data.rows)||data.rows.length>LIMIT)return false;
    let prev=0,mount=false;
    for(const r of data.rows){
      if(!plain(r)||!keys(r,props)||!int(r.n,data.seq)||r.n<=prev||
        typeof r.mob!=='string'||r.mob.length>64||!Object.hasOwn(MOB,r.mob)||MOB[r.mob].boss||
        !int(r.gold,1000)||!int(r.kills,Number.MAX_SAFE_INTEGER)||
        !Array.isArray(r.items)||r.items.length>(r.kills?3:1)||
        !(r.gold||r.items.length||r.ride||r.plan))return false;
      prev=r.n;
      const elite=!!MOB[r.mob].elite;
      if(r.kills&&!elite)return false;
      if(r.plan!==undefined){
        const tier=planItem(r.plan)?.tier;
        if(!r.kills||!(tier===3||tier===4&&r.mob===khFieldSource.leisi))return false
      }
      if(r.ride!==undefined){
        if(mount||!r.kills||r.ride!=='wolf'||khMountDrop(r.mob)!==r.ride)return false;
        mount=true
      }
      for(const id of r.items){
        if(typeof id!=='string'||id.length>80||!Object.hasOwn(ITEM,id))return false;
        if(id.startsWith('g_'))continue;
        if(!r.kills||id!==(ELITE_DROP[r.mob]||MOB[r.mob].drop)&&id!==KH_RARE_BY_BOSS[r.mob]&&
           !CLS_LIST.some(cls=>khFieldPrize(r.mob,cls)===id))return false
      }
    }
    return true
  }
  function zone(g){
    if(g.pine)return g.pine.zone;
    if(g.ql)return g.ql.sub?'sub':'marsh';
    return g.kind==='field'?g.zone?.id:g.dgId
  }
  function scene(g){
    let s=scenes.get(g);
    if(!s||s.owner!==CH){
      s={owner:CH,bodies:[],t:0,next:0};
      scenes.set(g,s)
    }
    return s
  }
  function trace(g,e){
    if(g!==G||!coord(e)||e.sum||!current(CH))return;
    const s=scene(g),kind=e.boss?'boss':e.elite?'elite':'normal';
    const b={x:e.x,y:e.y,mob:e.mob,kind,zone:zone(g),born:s.t,end:s.t+(e.boss?9:FADE)};
    b.pose=khEco.get('art')?.fall?.(e,g);
    if(s.bodies.length>=LIMIT){
      const i=s.bodies.findIndex(v=>!v.row&&!v.q);
      s.bodies.splice(i<0?0:i,1)
    }
    s.bodies.push(b);
    return b
  }
  function begin(ch,g,e,dg){
    if(g!==G||!current(ch)||!coord(e)||e.sum||e.story||!!dg!==(g.kind==='dungeon')||
       !['field','dungeon'].includes(g.kind)||!Object.hasOwn(MOB,e.mob)||
       ['bell','sun','hollow'].includes(g.pine?.zone))return;
    if(seen.has(e))return false;
    seen.add(e);
    if(g.kind==='field'&&e.mob==='leisi'&&!worldKill(g,e))return false;
    if(e.boss||MOB[e.mob].boss||g.ks){
      trace(g,e);
      return
    }
    const row={mob:e.mob,items:[],kills:0};
    // 极端情况下整队凭据都是待领取图纸，先尝试安全腾位，写盘失败仍保留全部已签发的凭据。
    const data=ch.khCorpses;
    if(data?.seq===Number.MAX_SAFE_INTEGER||
       data?.rows?.length>=LIMIT&&data.rows.every(r=>r.plan)&&!collect(ch,[data.rows[0]]))return row;
    if(g.kind==='field'&&e.elite&&MOB[e.mob].elite){
      const plan=rollPlan(ch,e.mob==='leisi'?'world':'elite');
      if(plan)row.plan=plan
    }
    return row
  }
  // 掉落表只读一次。即使满包，也不把普通装备静默折价。
  function deliver(ch,row){
    const info={boss:row.mob,kills:row.kills,hold:true,gearSource:'wild'};
    ch.gold+=row.gold;
    for(const id of row.items){
      if(addItem2(ch,id,info)!=='bag')khStashPut(ch,{...info,id});
      else if(ITEM[id].q===3&&!ch.khEpic)ch.khEpic=id
    }
    if(row.ride)khMountGrant(ch,row.ride,info)
  }
  // 未操作过开关的角色沿用原默认值。选过后只看本人偏好，首领分装仍由战斗模式决定。
  const automatic=(ch,g)=>ch.khCorpses?.auto??!!g.auto;
  function leave(ch,g,e,row,out){
    if(!ch.khCorpses?.rows)ch.khCorpses={v:1,seq:0,rows:[]};
    const data=ch.khCorpses,s=scene(g),b=trace(g,e);
    // 序号用尽后仍交付原奖励，不能重复签发剥皮编号。
    if(data.seq===Number.MAX_SAFE_INTEGER){deliver(ch,row);return}
    row.n=++data.seq;
    if(g.kind==='field'&&beasts.has(e.mob)){
      b.skin={id:'loot-'+ch.id.slice(0,24)+'-'+row.n,tier:g.ridge?(g.zone?.id==='youshan'?3:4):g.ql?2:1,x:b.x,y:b.y}
    }
    // 没有整金也没有实物的击杀仍可剥皮。保留尸体编号，不签发空的待领凭据。
    if(!row.gold&&!row.items.length&&!row.ride&&!row.plan){
      if(b.skin&&khEco.get('gather')?.skin)b.end=s.t+LIFE;
      return
    }
    if(automatic(ch,g)&&!row.plan){
      deliver(ch,row);
      if(b.skin&&khEco.get('gather')?.skin)b.end=s.t+LIFE;
      report([row],true);
      return
    }
    // 同拍大批击杀也不会超过持久化上限。被挤出的凭据和当批击杀一起保存。
    if(data.rows.length>=LIMIT){
      const i=data.rows.findIndex(r=>!r.plan);
      if(i<0){deliver(ch,row);return}
      deliver(ch,data.rows.splice(i,1)[0])
    }
    data.rows.push(row);b.row=row;b.end=s.t+LIFE;out.pending=true;
    if(automatic(ch,g)){
      if(collect(ch,[row])){
        spent(s,b);out.pending=false;report([row],true)
      }else s.retry=s.t+3
    }
  }
  function report(rows,auto){
    if(SCREEN!=='play')return;
    const ids=rows.flatMap(r=>r.items),rare=rows.some(r=>r.ride||r.plan)||ids.some(id=>ITEM[id].q>=3);
    if(!auto||ids.length||rare){
      khEco.get('sound')?.play?.(rare?'rare':'loot',auto);
      const held=ids.filter(id=>CH.khStash?.some(x=>x.id===id)).length;
      const names=rows.filter(r=>r.plan).map(r=>planLabel(planItem(r.plan))).concat(ids.map(id=>ITEM[id].n));
      for(const r of rows)if(r.ride)names.push(KH_MOUNTS[r.ride].n);
      const gold=rows.reduce((n,r)=>n+r.gold,0);
      toast((auto?'自动拾取':'拾取')+(gold?' · '+gold+' 金币':'')+
        (names.length?' · '+names.slice(0,2).join('、')+(names.length>2?'等 '+names.length+' 件':''):'')+
        (held?' · 满包转待领取':''))
    }
  }
  // 领取只移动已有凭据。保持原角色引用，写盘失败时连首获、首件紫装和坐骑选择一起还原。
  const fields=['gold','bag','khGear','khStash','khCorpses','khFinds','khEpic','mounts','khSaddle'];
  function collect(ch,rows){
    const data=ch?.khCorpses;
    if(!current(ch)||!rows.length||!data?.rows||!valid(data))return false;
    const picked=new Set(rows);
    if(picked.size!==rows.length||rows.some(r=>!data.rows.includes(r))||
       !Number.isSafeInteger(ch.gold+rows.reduce((v,r)=>v+r.gold,0)))return false;
    const before=fields.map(k=>ch[k]);
    let ok=false;
    try{
      ch.khCorpses={...data,rows:data.rows.filter(r=>!picked.has(r))};
      if(rows.some(r=>r.items.length||r.ride)){
        ch.bag=ch.bag.slice();
        if(ch.khGear)ch.khGear=JSON.parse(JSON.stringify(ch.khGear));
        if(ch.khStash)ch.khStash=ch.khStash.slice();
        if(ch.mounts)ch.mounts={...ch.mounts};
        if(ch.khFinds){
          ch.khFinds={...ch.khFinds};
          for(const r of rows)for(const id of [...r.items,r.ride])if(id&&ch.khFinds[id])ch.khFinds[id]={...ch.khFinds[id]}
        }
      }
      for(const row of rows)deliver(ch,row);
      // 外层负责装备、坐骑与凭据回滚，生活交易负责图纸草稿。只写盘一次。
      const plans=rows.filter(r=>r.plan);
      ok=plans.length?khEco.tx(ch,d=>plans.every(r=>khEco.get('plans').change(d,r.plan,1))):!!saveGame()
    }catch{ok=false}
    finally{
      if(!ok)fields.forEach((k,i)=>{if(before[i]===undefined)delete ch[k];else ch[k]=before[i]})
    }
    return ok
  }
  function recover(ch){
    if(!ch?.khCorpses?.rows?.length||!current(ch))return;
    return collect(ch,ch.khCorpses.rows)
  }
  function spent(s,b){
    b.row=null;
    if(!b.skin||!khEco.get('gather')?.skin)b.end=Math.min(b.end,s.t+FADE)
  }
  function switchReady(g){
    return g===G&&live()&&CH&&g.state==='play'&&g.player.alive&&HUD.basic&&!HUD.mapBig&&
      !g.ks&&!g.rideQuest&&!g.pine?.voyage&&!g.pine?.ui?.open()&&!khTownField(g)&&
      !(g.ridge&&Ridge.Flight.active)&&
      (g.kind==='field'||g.kind==='dungeon'&&!HUD.meterBox)
  }
  // 战斗模式右侧留出独立触区，避开下方的水路、任务和经验提示。
  const gap=5,width=46;
  function drawSwitch(c,g){
    if(!switchReady(g))return;
    const b=HUD.basic,x=b.x+b.w+gap,mid=x+width/2,y=b.y+b.h/2,on=automatic(CH,g);
    c.save();
    rr(c,x+.5,b.y+.5,width-1,b.h-1,6);
    c.fillStyle=on?'#102d24f5':'#191612f5';c.fill();
    c.strokeStyle=on?'#75bd99':'#9e845c';c.lineWidth=1;c.stroke();
    txt(c,'自动拾取',mid,y-2,'600 10px '+FONT,on?'#aeefce':'#ead8b4','center',2);
    rr(c,mid-15,y,30,11,5.5);
    c.fillStyle=on?'#398066':'#534b40';c.fill();
    c.beginPath();c.arc(mid+(on?9:-9),y+5.5,4,0,TAU);
    c.fillStyle=on?'#ceffe1':'#dbcab0';c.fill();
    txt(c,on?'开':'关',mid+(on?-5:5),y+9,'600 9px '+FONT,'#fff1d6','center');
    c.restore()
  }
  function switchTap(g,p){
    if(!switchReady(g))return false;
    const b=HUD.basic,x=b.x+b.w+gap;
    if(p.x<x-2||p.x>x+width+2||p.y<b.y-2||p.y>b.y+b.h+2)return false;
    const ch=CH,prev=ch.khCorpses;
    if(!current(ch)||!valid(prev))return true;
    const auto=!automatic(ch,g),rows=auto&&prev?.rows?.length?prev.rows:null;
    // 开启时连同地上未收的战利品一起保存，写盘失败完整还原。
    ch.khCorpses=prev?.rows?{...prev,auto}:{v:1,seq:0,rows:[],auto};
    let ok=false;
    try{ok=rows?collect(ch,rows):saveGame()}catch{ok=false}
    if(!ok){
      if(prev===undefined)delete ch.khCorpses;else ch.khCorpses=prev;
      toast('保存失败，自动拾取未更改');
      return true
    }
    sfx('click',.65);
    if(rows){
      const s=scenes.get(g);
      if(s)for(const v of s.bodies)if(v.row&&rows.includes(v.row))spent(s,v);
      report(rows,true)
    }
    if(!rows?.some(r=>r.items.length||r.ride||r.plan))toast(auto?'自动拾取已开启':'自动拾取已关闭 · 点尸体拾取');
    return true
  }
  function tick(g,dt){
    if(panel&&(panel.g!==g||!accessible(g,panel.s,panel.b)))dismiss();
    if(g!==G||!CH)return;
    const s=scenes.get(g),rows=CH.khCorpses?.rows;
    if(!s&&!rows?.length)return;
    const state=scene(g);
    state.t+=dt;
    if(state.t<state.next)return;
    state.next=state.t+.25;
    const bodies=state.bodies,area=zone(g);
    if(rows?.length&&(!state.retry||state.retry<=state.t)){
      // 换图、下潜、超时或开始自动拾取时收回遗留奖励，不重建可剥标记。
      const active=new Set();
      if(!automatic(CH,g))for(const b of bodies)if(b.row&&b.zone===area&&b.end>state.t)active.add(b.row);
      if(active.size!==rows.length||rows.some(r=>!active.has(r))){
        const due=rows.filter(r=>!active.has(r));
        if(due.length){
          if(collect(CH,due))report(due,true);
          else state.retry=state.t+3
        }
      }
    }
    for(let i=bodies.length-1;i>=0;i--){
      const b=bodies[i];
      if(b.row&&!CH.khCorpses?.rows?.includes(b.row))spent(state,b);
      if(b.zone!==area||b.end<=state.t&&!b.q)bodies.splice(i,1)
    }
    if(panel){
      const {b,count,failed}=panel;
      if(!accessible(g,state,b))dismiss();
      else if(neighbors(g,state,b).length!==count)open(g,state,b,failed,panel.selected)
    }
  }
  // 整箱只在原队列里。触碰首领可以提前进入同一分装流程，保留原来不点也会继续的定时入口。
  // 团本没有定时入口，尸体交给 economy/corpse.js，摸过才掷点。
  function link(g,q){
    if(!g||g!==G||g.ks||!current(CH))return;
    const s=scene(g);
    const b=s.bodies.findLast(v=>v.kind==='boss'&&v.mob===q.boss)||
      trace(g,{mob:q.boss,boss:1,x:g.boss?.x,y:g.boss?.y});
    if(b){b.q=q;b.end=s.t+9}
    if(g.raid)khEco.get('corpse').lay(g,q,b)
  }
  function unlink(g,q){
    khEco.get('corpse').release(g,q);
    const s=scenes.get(g),b=s?.bodies.find(v=>v.q===q);
    if(b){b.q=null;b.end=s.t+FADE}
  }
  function roll(g,b){
    const q=b.q;
    if(g.ks||g.auto||g.rideQuest||q!==CH.khLoot?.[0])return;
    if(q.last){
      if(g.state==='ending'&&!PEND)showRoll(q.boss,()=>{PAUSED=false;ACC=0;uiShow('')})
    }else if(PEND?.boss===q.boss){
      const next=PEND.fn;
      PEND=null;next()
    }
  }
  const near=(g,b)=>Math.hypot(g.player.x-b.x,g.player.y-b.y)<=RANGE;
  const skinnable=b=>!b.row&&b.skin&&!!khEco.get('gather')?.skin;
  // 地图只读当前场景已拾取的兽尸，不向外暴露掉落凭据或可变的尸体对象。
  function skinSpots(g){
    const s=scenes.get(g);
    if(g!==G||g?.kind!=='field'||!s?.bodies.length||s.owner!==CH)return [];
    const area=zone(g),spots=[];
    for(const b of s.bodies)if(b.zone===area&&b.end>s.t&&skinnable(b))spots.push({...b.skin,skill:'skin'});
    return spots
  }
  // 小窗在 #ui 内随横竖屏缩放，不进入弹窗场景，也不暂停或接管画布输入。
  let panel=null;
  function dismiss(){
    if(!panel)return false;
    panel.node.hidden=true;
    panel.node.remove();
    panel=null;
    return true
  }
  function accessible(g,s,b){
    return g===G&&live()&&s.owner===CH&&g.player.alive&&!automatic(CH,g)&&!HUD.mapBig&&
      b.zone===zone(g)&&b.row&&CH.khCorpses?.rows?.includes(b.row)&&near(g,b)
  }
  function neighbors(g,s,b){
    return s.bodies.filter(v=>v.row&&v.zone===b.zone&&near(g,v)&&CH.khCorpses.rows.includes(v.row))
  }
  function position(node,g){
    MateCard.close();      // 野外 AI 的头像框也在顶上，开了拾取小窗就收起
    // 单人窄屏放在头像下，给中央的角色和任务提示留空。组队时沿队伍栏外沿排。
    const narrow=LW/2-SAFE.l<394,below=narrow&&g.party.length===1;
    const edge=g.kind==='dungeon'?128:150;
    node.style.width=(narrow?174:194)+'px';
    node.style.left=(SAFE.l+(below?48:edge))+'px';
    const top=below?HUD.basic.y+HUD.basic.h+6:10;
    node.style.top=top+'px';
    node.style.setProperty('--kp-offset',(9-top)+'px');
    return narrow
  }
  const panelStyle=`<style>
    .khPick{position:absolute;pointer-events:auto;padding:4px 6px 6px;color:#f3ddaa;
      background:#201d17fc;border:1px solid #bd975b;
      border-radius:5px;box-shadow:0 0 0 2px #211911,0 3px 10px #0e080798,inset 0 0 0 2px #100f0d;
      font-size:13px;text-shadow:0 1px 2px #000}
    .khPick header,.khPick .kpLine,.khPick footer{display:flex;align-items:center;gap:6px}
    .khPick header{height:29px;margin:-2px -3px 4px;padding-left:3px;
      background:#392d21;border-bottom:1px solid #725839}
    .khPick header b{font:700 14px var(--serif);color:#ffdf93;white-space:nowrap;letter-spacing:1px}
    .khPick header span{flex:1;color:#d3bf98;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:12px}
    .khPick .kpCoin{display:flex;align-items:center;gap:2px;color:#ffd572;font-weight:700;min-height:28px;border-radius:3px}
    .khPick .kpClose,.khPick .kpHide{flex:none;width:30px;height:30px;font:21px/1 serif;color:#f2dfb9}
    .khPick .kpLine{width:100%;text-align:left;min-height:31px;margin-top:3px;padding-right:5px;background:#08060399;border-radius:3px}
    .khPick [aria-expanded]:hover,.khPick [aria-expanded="true"]{background-color:#674d2866;box-shadow:inset 0 0 0 1px #e8bd71}
    .khPick .kpLine canvas{box-sizing:content-box;flex:none;border:1px solid currentColor;border-radius:3px;
      background:#302a21;box-shadow:0 0 0 1px #060504}
    .khPick .kpLine span{font-weight:600;line-height:1.2}
    .khPick .kpGear{flex:1;min-width:0;overflow-wrap:anywhere}
    .khPick .kpGear small{display:block;font-weight:400;white-space:normal}
    .khPick .kpGear .kpGrade{float:right;margin-left:3px;white-space:nowrap}
    .khPick .kpLine svg{flex:none;width:28px;height:28px}
    .khPick .kpRows{max-height:var(--kp-height);overflow-y:auto;overscroll-behavior:contain;touch-action:pan-x pan-y}
    .khPick .kpRows button{touch-action:pan-x pan-y}
    .khPick small{margin-left:auto;color:#c2b397;white-space:nowrap;font-size:11px}
    .khPick footer{margin-top:6px;gap:4px}
    .khPick footer button{flex:1 0 auto;min-height:31px;font:600 13px var(--serif);color:#fce7b3;
      border:1px solid #7a6546;border-radius:3px;background:#362d22;box-shadow:inset 0 1px #ffffff15}
    .khPick footer button:last-child{border-color:#c5995b;background:#762c21}
    .khPick button:hover{filter:brightness(1.22)}
    .khPick button:active{transform:translateY(1px)}
    .khPick .kpNote{font-size:12px;margin-top:4px;color:#ffc483}
    .khPick .kpInfo{position:absolute;left:calc(100% + 8px);top:var(--kp-offset);width:222px;max-height:150px;
      overflow:auto;touch-action:pan-x pan-y;overscroll-behavior:contain;padding:6px 10px;color:#eee6d6;
      background:#1c1915fc;border:1px solid #c39d61;border-radius:5px;
      box-shadow:0 0 0 2px #211911,0 3px 10px #0e080798,inset 0 0 0 2px #100f0d}
    .khPick .kpHide{position:absolute;top:1px;right:1px}
    .khPick .khFHeading{padding:0 24px 3px 0;margin-bottom:2px}
    .khPick .khFHeading b{font-size:15px;line-height:1.2}
    .khPick .khFType,.khPick .khFSource,.khPick .khFLore{line-height:1.38}
    .khPick .khFType{margin-bottom:1px}
    .khPick .khFMain{line-height:1.4}
    .khPick .khFSource{margin-top:2px}
    .khPick .khFLore{color:#e6c585}
  </style>`;
  function rideInfo(id){
    const m=KH_MOUNTS[id];
    return '<div class="khFHeading"><b>'+esc(m.n)+'</b><small>坐骑</small></div>'+
      '<div class="khFMain">在坐骑页选用，赶路时加速。<br><span class="ok">野外 +60%　副本 +35%</span></div>'+
      '<div class="khFSource">掉落　'+esc(m.source)+'</div><div class="khFLore">'+esc(m.d)+'</div>'
  }
  function open(g,s,b,failed=false,selected=''){
    dismiss();
    if(!accessible(g,s,b))return;
    const ch=CH,row=b.row,nearby=neighbors(g,s,b),node=document.createElement('section');
    node.className='khPick';
    node.setAttribute('aria-label','战利品');
    const compact=position(node,g)&&(row.items.length||row.ride||row.plan);
    // 详情只在点选时读取，装备与背包共用说明，不触发入包、分配或掷点。
    const choices=new Map();
    function entry(key,cls,html,describe){
      choices.set(key,describe);
      return '<button type="button" data-k="'+key+'" class="'+cls+'" aria-controls="kpInfo" aria-expanded="false">'+html+'</button>'
    }
    const lines=row.items.map((id,i)=>{
      const it=ITEM[id],bind=khDropBindLabel(it,'wild');
      return entry('item'+i,'kpLine q'+it.q,cvs('data-it="'+id+'"',28)+'<span class="kpGear"><small class="kpGrade">装等 '+it.il+'</small>'+itName(id)+'<small>'+bind+'</small></span>',()=>'<div class="gold">'+bind+'</div>'+khGearInfo(ch,it))
    }).join('');
    const ride=row.ride?entry('ride','kpLine gold',cvs('data-kp-ride',28)+'<span>'+esc(KH_MOUNTS[row.ride].n)+'</span><small>坐骑</small>',()=>rideInfo(row.ride)):'';
    const hold=ch.bag.length+row.items.length>khBagCap(ch);
    const item=planItem(row.plan);
    const plan=item?entry('plan','kpLine q'+(item.tier-1),item.icon()+'<span>'+esc(planLabel(item))+'</span><small>×1</small>',()=>planInfo(ch,item)):'';
    const hint=failed?'保存失败，请检查库存和存储空间':hold?'满包物品将转入待领取':'';
    node.style.setProperty('--kp-height',Math.max(78,LH-parseFloat(node.style.top)-SAFE.b-(hint?132:96))+'px');
    const gold=!row.gold?'':entry('gold',compact?'kpCoin':'kpLine gold',compact?row.gold+cvs('data-ui="gold" aria-label="金币"',17):
      cvs('data-ui="gold"',28)+'<span>'+row.gold+' 金币</span>',()=>
      '<div class="khFHeading"><b>'+row.gold+' 金币</b><small>货币</small></div>'+
      '<div>拾取后直接入账，不占背包格子。</div><div class="khFSource">已有　'+ch.gold+' 金币</div>');
    node.innerHTML=panelStyle+'<header>'+(compact?'':cvs('data-ui="bag"',21))+'<b>战利品</b><span>'+esc(title(row.mob))+'</span>'+(compact?gold:'')+
      '<button type="button" class="kpClose" aria-label="关闭战利品">×</button></header>'+
      '<div class="kpRows">'+(compact?'':gold)+plan+lines+ride+'</div>'+
      (hint?'<div class="kpNote" role="status">'+hint+'</div>':'')+'<footer></footer>'+
      '<aside class="kpInfo" id="kpInfo" aria-live="polite" hidden></aside>';
    const active=()=>panel?.node===node&&b.row===row&&accessible(g,s,b);
    node.querySelector('.kpClose').onclick=()=>{if(panel?.node===node)dismiss()};
    const info=node.querySelector('.kpInfo'),choice=k=>node.querySelector('[data-k="'+k+'"]');
    info.hidden=true;
    function inspect(key){
      if(!active())return;
      if(panel.selected)choice(panel.selected).setAttribute('aria-expanded','false');
      panel.selected=panel.selected===key?'':key;
      info.hidden=!panel.selected;
      if(info.hidden)return;
      choice(key).setAttribute('aria-expanded','true');
      info.innerHTML='<button type="button" class="kpHide" aria-label="关闭说明">×</button>'+choices.get(key)();
      info.scrollTop=0;
      node.querySelector('.kpHide').onclick=()=>inspect('')
    }
    for(const key of choices.keys())choice(key).onclick=()=>inspect(key);
    const add=(text,all)=>{
      const btn=document.createElement('button');
      btn.textContent=text;
      btn.onclick=()=>{
        if(!active())return;
        const batch=all?neighbors(g,s,b):[b],picks=batch.map(v=>v.row);
        if(!collect(ch,picks))return open(g,s,b,true);
        for(const v of batch)spent(s,v);
        dismiss();report(picks,false)
      };
      node.querySelector('footer').appendChild(btn)
    };
    add('拾取',false);
    if(nearby.length>1)add('拾取附近 · '+nearby.length,true);
    paintIcons(node);
    for(const cv of node.querySelectorAll('canvas[data-kp-ride]')){
      khMountPortrait(cv.getContext('2d'),row.ride,cv.width/2,cv.height/2,cv.width*.95,0)
    }
    $('#ui').appendChild(node);
    panel={node,g,s,b,failed,count:nearby.length,selected:''};
    if(selected)inspect(selected)
  }
  function tap(g,x,y){
    const s=scenes.get(g);
    if(!s||s.owner!==CH||g!==G||!g.player?.alive||!live()||g.ks||g.pine?.voyage||g.pine?.ui?.open())return false;
    let hit=null,score=Infinity;
    for(const b of s.bodies){
      if(b.zone!==zone(g)||!b.row&&(!b.q||g.raid)&&!skinnable(b))continue;
      const [u,v]=W2S(b.x,b.y),d=Math.hypot(x-u,y-v+5);
      if(d>(b.q?44:28))continue;
      const cost=d+(b.q?0:b.row?50:100);
      if(cost<score){score=cost;hit=b}
    }
    if(!hit)return false;
    if(hit.q){roll(g,hit);return true}
    if(!near(g,hit)){toast('走近些再拾取','khLootFar');return true}
    if(hit.row){
      if(CH.khCorpses?.rows?.includes(hit.row))open(g,s,hit);
      return true
    }
    // 技能组在一次事务内检查职业、距离、战斗与已剥编号。失败保留机会。
    if(khEco.get('gather')?.skin?.(CH,{...hit.skin})===true){
      hit.skin=null;hit.end=s.t+FADE
    }
    return true
  }
  function draw(c,g){
    const s=scenes.get(g);
    if(!s?.bodies.length||s.owner!==CH||g.pine?.voyage)return;
    const area=zone(g),art=khEco.get('art'),low=FX.low;
    for(const b of s.bodies){
      if(b.zone!==area)continue;
      const [x,y]=W2S(b.x,b.y);
      if(x< -64||x>LW+64||y< -64||y>LH+64)continue;
      const glow=!!(b.q||b.row),skin=skinnable(b),boss=b.kind==='boss';
      const size=clamp((boss?76:b.kind==='elite'?54:39)*VIEW.z,28,boss?90:60);
      const t=s.t-b.born;
      c.save();
      c.globalAlpha*=glow?1:Math.max(0,Math.min(skin ? .84 : .62,(b.end-s.t)/1.4));
      if(art?.corpse)art.corpse(c,b.kind,x,y,size,t,glow,b.pose||b.mob);
      else{
        // 美术模块尚未装配时也能辨认脚点、品级和可点击的掉落。
        const r=size*.45,accent=boss?'#ffd774':b.kind==='elite'?'#d9b0ff':'#ffefbe';
        c.fillStyle='#181719b8';c.beginPath();c.ellipse(x,y+2,r,.33*r,0,0,TAU);c.fill();
        c.fillStyle='#52453e';c.strokeStyle=glow?accent:'#352a22';c.lineWidth=1.3;
        c.beginPath();c.ellipse(x-2,y-2,r*.78,r*.37,-.12,0,TAU);c.fill();c.stroke();
        c.beginPath();c.ellipse(x+r*.55,y-1,r*.38,r*.29,.3,0,TAU);c.fill();c.stroke();
        if(glow){
          c.fillStyle=accent;
          const v=y-r-3+Math.sin(t*3)*1.5;
          c.beginPath();c.moveTo(x,v-6);c.lineTo(x+4,v);c.lineTo(x,v+6);c.lineTo(x-4,v);c.fill()
        }
      }
      if(skin&&near(g,b)&&!g.player.combat){
        c.font='bold 12px sans-serif';c.textAlign='center';c.lineWidth=3;
        c.strokeStyle='#251c17';c.fillStyle='#eed5a0';
        c.strokeText('剥皮',x,y+21);c.fillText('剥皮',x,y+21)
      }
      c.restore()
    }
  }
  return {killGold,valid,validPlanTotals,validBossPlan,bossDrop,bossPlan,planLabel,begin,leave,trace,link,unlink,recover,draw,tap,tick,dismiss,drawSwitch,switchTap,skinSpots}
})());
