// 旧主城在「城内」展开后显示铁匠。实景主城和副本选择页共用下方弹窗。
function khRepairCity(sc){
  if(!khEco.get('repair')||sc.dataset.khSmith)return;
  const b=document.createElement('button');
  b.id='khSmith';b.className='btn';b.textContent='铁匠维修';
  b.onclick=()=>{sfx('click');khGearRepair.open('city',()=>{buildCity();uiShow('city')})};
  sc.appendChild(b);sc.dataset.khSmith='1'
}
function khMendRows(list){
  return list.map(({id,dur,q})=>{
    const label=dur?dur+' / 100':'绿字暂停';
    return '<div class="khMend'+(dur?dur<50?' low':'':' off')+'" style="--tone:'+QCOL[q]+'">'+cvs('data-it="'+id+'"',32)+
      '<span><b class="q'+q+'">'+ITEM[id].n+'</b><i><u style="width:'+dur+'%"></u></i></span><em>'+label+'</em></div>'
  }).join('')
}
function khRepairPanel(mode,back){
  const ch=CH,g=G,service=khGearRepair,q=service.quote(mode,ch);
  if(!q||!service.canOpen(mode,g))return false;
  const box=mode==='box',team=mode==='robot',active=team&&service.robot(g),deploy=team&&!active;
  const leave=back||(box||team?closeMenu:()=>{buildCity();uiShow('city')});
  const title=box?'个人修理箱':team?'团队修理机器人':mode==='entry'?'入口维修商人':'主城铁匠';
  const btns=[{t:'返回',fn:leave}];
  const count=(box||deploy)&&service.stock(mode,ch);
  let pending=true;
  function confirm(action){
    if(!pending||ch!==CH||g!==G)return;
    pending=false;
    if(action()){
      if(deploy){
        khRepairPanel('robot',back);
        const q=g.khMendPlaced;
        khMendBotFloat(g,q);
        toast(q?'机器人放好了 · '+q.n+' 名队友已自费修好，共 '+num(q.cost)+' 金':'机器人放好了，5 分钟内队友坏了会自己来修');
        return
      }
      const msg='已修复 '+q.count+' 件装备，花费 '+q.cost+' 金'+(box?'和 1 个修理箱':'');
      if(mode==='city'&&NPC_ON?.station?.kind==='smith'&&back)back(msg);
      else{leave();toast(msg)}
    }else{
      if(!khRepairPanel(mode,back))leave();
      toast(active&&!service.robot(g)?'机器人已到期，未扣费':'未扣费，请核对装备和库存后重试')
    }
  }
  let note=!q.count?'身上装备耐久已满':ch.gold<q.cost?'还差 '+(q.cost-ch.gold)+' 金':'修复后恢复该件绿字';
  if(deploy){
    const ok=service.needRobot(g);
    note=!count?'没有团队修理机器人':ok?'放下后队友自己去修':'全队装备耐久已满';
    if(ok&&count)btns.unshift({t:'放置 1 台 · 5 分钟',big:1,fn:()=>confirm(()=>service.placeRobot(g))})
  }else if(box&&!count)note='没有个人修理箱';
  else if(q.cost&&ch.gold>=q.cost){
    btns.unshift({t:(box?'用 1 箱修复':'全部修复')+' · '+q.cost+' 金',big:1,fn:()=>confirm(()=>service.repair(mode,q,ch))})
  }
  const fee=box?'个人箱 ×'+count+' · 基础价':deploy?'持有 '+count+' 台 · 放置不扣金':active?
    (active.owner==='player'?'你':'队友')+'已放置 · 有效至 '+new Date(active.until).toTimeString().slice(0,8):
    mode==='entry'?'入口价已含 20% 加价':'主城基础价';
  const tip=deploy?'放下后队友会自己付钱修好，5 分钟内谁又坏了接着修。离场失效。你的要自己点一下。':
    active?'本次仅修复你的装备，按基础价收费，不消耗第二台。':'';
  popup(title,khPlateBeside({bg:mode==='entry'?'furnace':'forge',cap:team?'团队维修':title},
    '<div class="khMendTop"><span>'+fee+'</span><span class="gold">持有 '+num(ch.gold)+' 金</span></div>'+
    (tip?'<div class="note">'+tip+'</div>':'')+
    (q.count?'<div class="khMendSum">待修 <b>'+q.count+'</b> 件 · 合计 <b>'+num(q.cost)+'</b> 金<small class="'+(ch.gold<q.cost?'bad':'')+'">'+note+'</small></div><div class="ktSilk khMends">'+khMendRows(q.rows)+'</div>':
      '<div class="ktLeaf khMendFine">'+note+'</div>')),btns);
  return true
}
// 全队耐久一眼看完（用户 2027-01-02：看不到电脑的耐久）。每人只报最低的一件，归零的写明几件。
function khTeamWear(back){
  const g=G,ch=CH;
  if(!g?.party||!ch)return false;
  const rows=g.party.map(u=>{
    const me=u===g.player,q=me?khGearRepair.quote('city',ch):null;
    const s=me?{min:q?.min??100,off:q?.rows.filter(a=>!a.dur).length||0}:khGearRepair.crewWear(u),r=roleOf(u);
    return '<div class="khMend'+(s.off?' off':s.min<50?' low':'')+'" style="--tone:#8a673c"><em class="role r-'+r+'">'+ROLE_N[r]+'</em>'+
      '<span><b>'+esc(me?u.name+'（你）':u.name)+'</b><i><u style="width:'+s.min+'%"></u></i></span><em>'+(s.off?s.off+' 件归零':'最低 '+s.min)+'</em></div>'
  }).join('');
  popup('全队耐久',khPlateBeside({bg:'forge',cap:'装备耐久'},'<div class="ktSilk khMends khCrewMends">'+rows+'</div>'+
    '<div class="note">队友进本前和团灭后会各自花自己的钱修满。你自己的要回主城修，或用修理箱、修理机器人。</div>'),[{t:'返回',big:1,fn:back}]);
  return true
}
