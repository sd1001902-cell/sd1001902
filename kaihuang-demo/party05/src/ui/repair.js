// 旧主城在「城内」展开后显示铁匠。实景主城和副本选择页共用下方弹窗。
function khRepairCity(sc){
  if(!khEco.get('repair')||sc.dataset.khSmith)return;
  const b=document.createElement('button');
  b.id='khSmith';b.className='btn';b.textContent='铁匠维修';
  b.onclick=()=>{sfx('click');khGearRepair.open('city',()=>{buildCity();uiShow('city')})};
  sc.appendChild(b);sc.dataset.khSmith='1'
}
function khRepairPanel(mode,back){
  const ch=CH,g=G,service=khGearRepair,q=service.quote(mode,ch);
  if(!q||khTownBusy(g))return false;
  const leave=back||(()=>{buildCity();uiShow('city')});
  const title=mode==='entry'?'入口维修商人':'主城铁匠';
  const rows=q.rows.map(({id,dur,q})=>{
    const label=dur?dur+' / 100':'绿字暂停';
    return '<div style="display:grid;grid-template-columns:minmax(0,1fr) 28% 70px;gap:8px;align-items:center;padding:5px 0;border-top:1px solid #af946036">'+
      '<span style="color:'+QCOL[q]+'">'+ITEM[id].n+'</span>'+
      '<span style="height:6px;background:#120f0c;border:1px solid #766348;border-radius:2px"><span style="display:block;height:100%;width:'+dur+'%;background:#accc88"></span></span>'+
      '<span style="text-align:right;color:'+(dur?'#ede4ce':'#ff997c')+'">'+label+'</span></div>'
  }).join('');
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
  popup(title,'<div style="text-align:left;font-size:13px;line-height:1.45">'+
    '<div style="display:flex;justify-content:space-between;gap:10px;margin-bottom:5px"><span>'+
    (mode==='entry'?'入口价已含 20% 加价':'主城基础价')+'</span><span class="gold">持有 '+ch.gold+' 金</span></div>'+
    '<div style="padding:5px 0;color:#e9d4ac">待修 '+q.count+' 件 · 合计 '+q.cost+' 金　'+note+'</div>'+rows+'</div>',btns);
  return true
}
