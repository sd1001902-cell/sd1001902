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
    return '<div class="khMend'+(dur?dur<=40?' low':'':' off')+'" style="--tone:'+QCOL[q]+'">'+cvs('data-it="'+id+'"',32)+
      '<span><b class="q'+q+'">'+ITEM[id].n+'</b><i><u style="width:'+dur+'%"></u></i></span><em>'+label+'</em></div>'
  }).join('')
}
function khRepairPanel(mode,back){
  const ch=CH,g=G,service=khGearRepair,q=service.quote(mode,ch);
  if(!q||khTownBusy(g))return false;
  const leave=back||(()=>{buildCity();uiShow('city')});
  const title=mode==='entry'?'入口维修商人':'主城铁匠';
  const rows=khMendRows(q.rows);
  const btns=[{t:'返回',fn:leave}];
  if(q.cost&&ch.gold>=q.cost){
    let pending=true;
    btns.unshift({t:'全部修复 · '+q.cost+' 金',big:1,fn:()=>{
      if(!pending||ch!==CH||g!==G)return;
      pending=false;
      if(service.repair(mode,q,ch)){
        const msg='已修复 '+q.count+' 件装备，花费 '+q.cost+' 金';
        if(mode==='city'&&NPC_ON?.station?.kind==='smith'&&back)back(msg);
        else{leave();toast(msg)}
      }else{
        khRepairPanel(mode,back);toast('未扣费，请核对装备和金币后重试')
      }
    }})
  }
  const note=!q.count?'身上装备耐久已满':ch.gold<q.cost?'还差 '+(q.cost-ch.gold)+' 金':'修复后恢复该件绿字';
  popup(title,khPlateBeside({bg:mode==='entry'?'furnace':'forge',cap:mode==='entry'?'入口炉火':'主城铁匠'},
    '<div class="khMendTop"><span>'+(mode==='entry'?'入口价已含 20% 加价':'主城基础价')+'</span><span class="gold">持有 '+num(ch.gold)+' 金</span></div>'+
    (q.count?'<div class="khMendSum">待修 <b>'+q.count+'</b> 件 · 合计 <b>'+num(q.cost)+'</b> 金<small class="'+(ch.gold<q.cost?'bad':'')+'">'+note+'</small></div><div class="ktSilk khMends">'+rows+'</div>':
      '<div class="ktLeaf khMendFine">'+note+'</div>')),btns);
  return true
}
