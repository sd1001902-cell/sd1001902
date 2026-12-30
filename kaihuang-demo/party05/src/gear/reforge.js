// 绿字的两个位置随装备走。换主修只替换属性名称，不改变两次掷出的百分比。
// 初始品质和洗练独立取数，不推进掉落、战斗或队伍掷点的随机序列。
// 无浏览器随机源时沿用独立的 32 位状态。丢弃不能均分成 41 份的尾段。
let khRollState=Date.now()>>>0;
function khRollWord(){
  if(typeof crypto!=='undefined'&&typeof crypto.getRandomValues==='function')
    return crypto.getRandomValues(new Uint32Array(1))[0];
  khRollState=(Math.imul(khRollState,1664525)+1013904223)>>>0;
  return khRollState
}
function khRollPercent(){
  const limit=0x100000000-0x100000000%41;
  let x;
  do{x=khRollWord()}while(x>=limit);
  return 60+x%41
}
function khGearRoll(lock=-1,old=[90,90]){
  return [0,1].map(i=>i===lock?old[i]:khRollPercent())
}
function khReforgeCost(piece,lock=-1){
  return khReforgePrice(ITEM[piece?.id]?.q,lock)
}
function khReforgePrice(q,lock){
  if(![-1,0,1].includes(lock))return 0;
  const base=[0,0,200,500,800][q]||0;
  return lock<0?base:base*3
}
// 付费与两条候选同一次落盘。选择时只换整组，写失败仍可继续处理原候选。
function khReforgeWrite(ch,uid,change){
  if(!ch||ch!==CH||!SAVE.chars.includes(ch)||khGearLocked(ch)||typeof uid!=='string'||!uid)return false;
  const piece=khGearFind(ch,uid);
  if(!piece||!khGearCanRoll(ch,piece))return false;
  const {pending,roll}=piece,gold=ch.gold;
  let saved=false;
  try{
    saved=!!(change(piece)&&saveGame());
    return saved
  }catch{return false}
  finally{
    if(!saved){
      ch.gold=gold;piece.roll=roll;
      if(pending)piece.pending=pending;else delete piece.pending
    }
  }
}
function khReforgeStart(ch,uid,lock=-1){
  return khReforgeWrite(ch,uid,piece=>{
    const cost=khReforgeCost(piece,lock);
    if(piece.pending||!cost||!Number.isSafeInteger(ch.gold)||ch.gold<cost)return false;
    piece.pending={next:khGearRoll(lock,piece.roll),lock,cost};
    ch.gold-=cost;
    return true
  })
}
function khReforgeFinish(ch,uid,replace){
  if(typeof replace!=='boolean')return false;
  const done=khReforgeWrite(ch,uid,piece=>{
    if(!piece.pending)return false;
    if(replace)piece.roll=piece.pending.next.slice();
    delete piece.pending;
    return true
  });
  if(done&&replace&&G?.player&&Object.values(ch.khGear.eq).some(p=>p?.uid===uid))syncHero();
  return done
}
const KH_REFORGE_STYLE=`<style>
.khRf .rfList{max-height:211px;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:#876840 #211b14}
.khRf .rfItem>canvas,.khRf .rfTop>canvas{background:radial-gradient(#483526,#16110c);border-radius:3px;outline:1px solid #776447}
.khRf .rfTop,.khRf .rfItem{display:flex;align-items:center;gap:10px;width:100%;padding:7px 9px;text-align:left}
.khRf .rfTop{background:#0d0b09;border-block:1px solid #53432f}
.khRf .rfItem{border-bottom:1px solid #42372c;min-height:52px}
.khRf .rfItem:active{background:#43351f}
.khRf .rfName{flex:1;min-width:0}
.khRf .rfName b{display:block;font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.khRf small{font-size:12px;color:#c2b6a1}
.khRf .rfSide{text-align:right;white-space:nowrap}
.khRf .rfRow{display:grid;grid-template-columns:1fr 1.5fr 1.5fr .9fr;gap:6px;align-items:center;text-align:center;padding:4px 0;min-height:42px;border-bottom:1px solid #453c30}
.khRf .rfRow.rfPick{grid-template-columns:1fr 1.3fr 1.4fr 1fr}
.khRf .rfHead{font-size:12px;color:#c9b794;min-height:26px}
.khRf .rfRow .btn{min-height:32px;margin-right:4px}
.khRf .rfRow [aria-pressed=true]{border-color:#d7b374;background:#46361f;color:#ffdfa2}
.khRf .rfMeter{border-radius:2px;background:#14120e;border:1px solid #5c5140;overflow:hidden}
.khRf .rfMeter i{display:block;height:6px;background:linear-gradient(90deg,#50754c,#9fd982)}
.khRf .rfNote{color:#d1c2a6;font-size:12px;line-height:1.6;margin:6px 3px 0}
.khRf .rfEmpty{padding:26px 0;text-align:center;color:#cdb98c}
</style>`;
function khReforgeOpen(ch=CH,uid=null,back=khFitBack){
  if(!ch||ch!==CH)return false;
  if(khGearLocked(ch)){khFitNotice('脱战后才能洗练装备。',back);return false}
  const gear=khGearEnsure(ch),scene=G,active=()=>ch===CH&&scene===G;
  const entries=SLOTS.map(s=>[gear.eq[s],khFitLabel(s)]).concat(gear.bag.map((p,i)=>[p,'背包 '+(i+1)]))
    .filter(([p])=>p&&khGearCanRoll(ch,p))
    .sort(([a],[b])=>Number(!!b.pending)-Number(!!a.pending));
  const wrap=body=>KH_WORK_STYLE+KH_REFORGE_STYLE+'<div class="kwRoom khRf" data-work="reforge">'+body+'</div>';
  const list=()=>active()&&khReforgeOpen(ch,null,back);
  const open=id=>active()&&khReforgeOpen(ch,id,back);
  const view=p=>khGearPieceView(ch,p);
  const name=(p,where,it)=>cvs('data-it="'+esc(p.id)+'"',32)+
    '<span class="rfName"><b class="q'+it.q+'">'+esc(it.n)+'</b><small>'+esc(where)+' · 装等 '+it.il+' · '+(p.bound?'已绑定':'未绑定')+'</small></span>';
  const pair=(p,it)=>Object.entries(it.khRolledGreen||it.green).map(([k,value],i)=>
    [KH_GREEN_N[k],value,p.roll[i]]);
  if(!uid){
    const items=entries.map(([p,where],idx)=>{
      const it=view(p),stats=pair(p,it).map(([k,v,r])=>k+' +'+v+'　'+r+'%').join('<br>');
      return '<button class="rfItem" data-kh-rf-item="'+idx+'">'+name(p,where,it)+
        '<span class="rfSide ok">'+stats+'</span><span class="gold">'+(p.pending?'待选择':num(khReforgeCost(p))+' 金')+' ›</span></button>'
    });
    const head='<div class="rfTop"><span class="rfName">蓝色及以上 · 双绿字　<small>锁定一条需三倍费用</small></span><b class="gold">'+num(ch.gold)+' 金</b></div>';
    popup('装备洗练',wrap(head+'<div class="rfList scroll">'+(items.join('')||'<div class="rfEmpty">暂无可洗练的装备</div>')+'</div>'),[{t:'返回',fn:back}]);
    for(const b of $$('#pbody [data-kh-rf-item]'))b.onclick=()=>{
      if(!b.isConnected||!active())return;
      sfx('click');open(entries[+b.dataset.khRfItem][0].uid)
    };
    return true
  }
  const entry=entries.find(([p])=>p.uid===uid);
  if(!entry){khFitNotice('装备已移走，或不具备两条可洗练的绿字。',list);return false}
  const [piece,where]=entry,it=view(piece),lines=pair(piece,it),pending=piece.pending;
  const head='<div class="rfTop">'+name(piece,where,it)+'<span class="rfSide"><b class="gold">'+num(ch.gold)+' 金</b><br><small>耐久 '+piece.dur+'/100</small></span></div>';
  const state=piece.dur===0?'<div class="bad">耐久为零，修复后绿字才会生效。</div>':'';
  const value=([,n,r])=>'<span class="ok">+'+n+'</span> <small>（'+r+'%）</small>';
  const render=lock=>{
    let used=false;
    const commit=replace=>{
      if(used||!active())return;
      used=true;
      if(khGearFind(ch,uid)?.pending!==pending)return open(uid);
      const ok=pending?khReforgeFinish(ch,uid,replace):khReforgeStart(ch,uid,lock);
      if(!ok)return khFitNotice('操作未保存。请检查金币、战斗状态和存储空间。',()=>open(uid));
      open(uid);
      if(pending)khWorkReceipt(replace?'已采用新绿字':'已保留原绿字')
    };
    const actions=[{t:'装备列表',fn:()=>{used=true;list()}}];
    let body;
    if(pending){
      const candidate={...piece,roll:pending.next};
      const next=pair(candidate,view(candidate));
      body='<div class="rfRow rfHead"><span>绿字</span><span>原有</span><span>新值</span><span>点数变化</span></div>'+
        lines.map((line,i)=>{
          const diff=next[i][1]-line[1];
          const delta=pending.lock===i?'已锁定':diff>0?'+'+diff:diff<0?'−'+(-diff):'持平';
          return '<div class="rfRow"><b>'+line[0]+'</b><span>'+value(line)+'</span><span>'+value(next[i])+'</span><b class="'+(diff>0?'ok':diff<0?'bad':'dim')+'">'+delta+'</b></div>'
        }).join('')+
        '<div class="rfNote">已扣 <b class="gold">'+num(pending.cost)+' 金</b>。两条绿字一起选择，保留原组不退费。下次找铸造大师可继续选择。</div>';
      actions.push({t:'保留原组',fn:()=>commit(false)},{t:'采用新组',big:true,fn:()=>commit(true)});
    }else{
      const cost=khReforgeCost(piece,lock),short=cost-ch.gold;
      body='<div class="rfRow rfPick rfHead"><span>绿字</span><span>点数与品质</span><span>品质进度</span><span>锁定一条</span></div>'+
        lines.map((line,i)=>'<div class="rfRow rfPick"><b>'+line[0]+'</b><span>'+value(line)+'</span>'+
          '<span class="rfMeter"><i style="width:'+line[2]+'%"></i></span><button class="btn sm" data-kh-rf-lock="'+i+'" aria-pressed="'+(lock===i)+'">'+(lock===i?'已锁定':'锁定')+'</button></div>').join('')+
        '<div class="rfNote">'+(lock<0?'同时洗练两条绿字':'锁定'+lines[lock][0]+'，只洗另一条')+'，每条在 60%–100% 间等概率重掷。'+
        '<br>开始即扣 <b class="gold">'+num(cost)+' 金</b>，保留原组也收费。'+(short>0?'<b class="bad">还差 '+num(short)+' 金</b>':'不会改变绑定状态。')+'</div>';
      actions.push({t:'洗练 · '+num(cost)+' 金',big:true,fn:()=>commit()});
    }
    popup(pending?'选择洗练结果':'装备洗练',wrap(head+body+state),actions);
    if(!pending){
      for(const b of $$('#pbody [data-kh-rf-lock]'))b.onclick=()=>{
        if(used||!active()||!b.isConnected)return;
        used=true;const i=+b.dataset.khRfLock;sfx('click');render(i===lock?-1:i)
      };
      const start=$('#pbtns .big');
      if(start)start.disabled=ch.gold<khReforgeCost(piece,lock);
    }
  };
  render(-1);return true
}
