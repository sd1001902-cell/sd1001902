// 绑定方式由这件装备签发时的记录决定。试穿和图鉴的纯模板没有交易状态。
function khGearBindLabel(p,protectedFlag=false){
  if(!p?.id||typeof p.bound!=='boolean')return '';
  if(p.source==='legacy')return '旧装已绑定 · 不可拍卖';
  // 穿过、脱下仍保留原始装备绑定模板。
  if(p.bound)return p.template===p.id?'装备绑定 · 已绑定 · 不可拍卖':'拾取绑定 · 不可拍卖';
  if(p.template!==p.id||!khGearTransferable(ITEM[p.id]))return '不可拍卖';
  if(p.pending)return '装备绑定 · 洗练待选，暂不可拍卖';
  if(protectedFlag)return '装备绑定 · 方案保护，暂不可拍卖';
  return '装备绑定 · 可拍卖'
}
// 换装按实物编号保护。旧方案按模板至少保留一件，其他同款仍可上架。
function khGearBindFor(ch,p){
  const i=p&&!p.bound&&khFitProtected(ch,p.id)?ch.khGear?.bag.findIndex(v=>v.uid===p.uid):-1;
  return khGearBindLabel(p,i>=0&&!khFitSpares(ch,p.id,i))
}
// 市场只在完整角色草稿上交割。这里既不切换 CH，也不注册或写盘。
const khGearTrade=(()=>{
  const object=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
  const pair=a=>Array.isArray(a)&&a.length===2&&[0,1].every(i=>Number.isInteger(a[i])&&a[i]>=60&&a[i]<=100);
  const allowed=new Set(['id','uid','template','q','bound','source','dur','wearMs','roll','pending']);
  // 跨封存开关只改变传说的展示品质。实物和已付洗练单分别保留各自签发时的档位。
  const sealed=p=>p.bound===true&&!!ITEM[p.id].legend&&(p.q===3||p.q===4);
  function validPiece(p){
    if(!object(p)||typeof p.id!=='string'||!Object.hasOwn(ITEM,p.id)||typeof p.uid!=='string'||
       !/^g-[a-z0-9_-]{4,96}$/i.test(p.uid)||(p.q!==ITEM[p.id].q&&!sealed(p))||typeof p.bound!=='boolean'||
       !['wild','craft','legacy','reward','dungeon'].includes(p.source)||
       !Number.isInteger(p.dur)||p.dur<0||p.dur>100||!Number.isInteger(p.wearMs)||p.wearMs<0||p.wearMs>=120000||
       !pair(p.roll)||Object.keys(p).some(k=>!allowed.has(k)))return false;
    // 可交易实物保留生成时模板，托管期间不可换成同品质的其他装备。
    if(p.template!==undefined&&p.template!==p.id)return false;
    if(!p.bound&&(p.template!==p.id||!['wild','craft'].includes(p.source)||!khGearTransferable(ITEM[p.id])))return false;
    if(!khGearDual(ITEM[p.id])&&p.roll.some(v=>v!==90))return false;
    if(p.pending===undefined)return true;
    const a=p.pending;
    return khGearCanRoll(null,p)&&object(a)&&Object.keys(a).length===3&&pair(a.next)&&[-1,0,1].includes(a.lock)&&
      (a.cost===khReforgeCost(p,a.lock)||sealed(p)&&[3,4].some(q=>a.cost===khReforgePrice(q,a.lock)))&&(a.lock<0||a.next[a.lock]===p.roll[a.lock])
  }
  function validChar(ch){
    if(!object(ch))return false;
    const d=ch.khGear;if(d===undefined)return true;
    if(!object(d)||Object.keys(d).length!==3||!object(d.eq)||!Array.isArray(ch.bag)||!object(ch.eq)||
       !khGearMatches(ch,d)||Object.keys(d.eq).some(s=>!SLOTS.includes(s)||!ch.eq[s]))return false;
    const seen=new Set();
    for(const s of SLOTS){
      const p=d.eq[s];if(!ch.eq[s])continue;
      if(!validPiece(p)||!p.bound||seen.has(p.uid))return false;
      seen.add(p.uid)
    }
    for(const p of d.bag){
      if(!validPiece(p)||seen.has(p.uid))return false;
      seen.add(p.uid)
    }
    return true
  }
  const valid=p=>validPiece(p)&&!p.bound&&!p.pending;
  function equipped(ch,slot){
    const d=khGearEnsure(ch);
    return slot===undefined?SLOTS.map(s=>d.eq[s]).filter(Boolean):d.eq[slot]||null
  }
  function detail(ch,uid){
    const p=typeof uid==='string'?khGearFind(ch,uid):uid;
    if(!p)return '';
    const it=khGearPieceView(ch,p);
    if(!it)return '';
    const labels=Object.entries(it.khRolledGreen).map(([k,v],i)=>KH_GREEN_N[k]+' +'+v+(khGearDual(it)?'（'+p.roll[i]+'%）':''));
    return ['装等 '+it.il,khGearBindFor(ch,p),'耐久 '+p.dur+'/100',...labels,
      p.dur===0&&labels.length?'绿字暂停':'',p.pending&&p.bound?'洗练待选':''].filter(Boolean).join(' · ')
  }
  function info(p){
    if(!valid(p))return null;
    const it=ITEM[p.id],tier=it.q+1;
    const factor=khGearDual(it)?(p.roll[0]+p.roll[1])/180:1;
    return {uid:p.uid,id:p.id,name:it.n,price:Math.max(1,Math.round(it.price*factor)),tier,detail:detail(null,p)}
  }
  function available(ch,p,i){
    return valid(p)&&(!khFitProtected(ch,p.id)||khFitSpares(ch,p.id,i))
  }
  function list(ch){
    if(!ch?.khGear||!validChar(ch))return [];
    return ch.khGear.bag.filter((p,i)=>available(ch,p,i)).map(info)
  }
  function take(ch,uid){
    if(!ch?.khGear||!validChar(ch))return null;
    const i=ch.khGear.bag.findIndex(p=>p.uid===uid);
    if(i<0||!available(ch,ch.khGear.bag[i],i))return null;
    return khGearRemoveAt(ch,i)
  }
  function put(ch,p){
    if(!valid(p)||!validChar(ch)||!Array.isArray(ch.bag)||ch.bag.length>=khBagCap(ch)||khGearFind(ch,p.uid))return false;
    ch.bag.push(p.id);ch.khGear.bag.push({...p,roll:p.roll.slice()});return true
  }
  return Object.freeze({fields:Object.freeze(['bag','khGear']),validChar,list,take,valid,info,put,detail,
    ensure:khGearEnsure,create:khGearCreate,equipped,bagAt:(ch,bi)=>khGearEnsure(ch).bag[bi]||null,
    find:khGearFind,view:khGearPieceView,open:khReforgeOpen})
})();
