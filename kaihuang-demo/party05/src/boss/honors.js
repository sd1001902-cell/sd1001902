// 挑战收藏按角色存储。只传绘图选项，绝不参与骑乘资格、坐骑速度、角色属性或战利品。
const BP_TRIM={
 tq_xiqu:'红绸角饰',tq_xiangliu:'九首颈环',tq_chen:'三水环',tq_zhurong:'赤帝火鞍',
 tq_ge:'断戟旗',tq_chiyou:'指南车',tq_gonggong:'补天石',nt_gargoyle:'石墩挂件',
 nt_count:'血月披风',nt_rider:'无头马',nt_king:'碎冠'
};
function bpTrim(ch){
  const id=ch?.khBossWear;
  return id&&ch.khBossHonors?.[id]===1&&Object.hasOwn(BP_TRIM,id)?id:''
}
const BP_WEAR={nt_count:'披风',nt_king:'头饰',nt_rider:'坐骑外观'};
// 条件优先用方案里写明的 hardTip，还没写的先用输出那条打法。
const bpHonorTip=id=>KH_PLANS[id].hardTip||KH_PLANS[id].notes?.[2]||KH_PLANS[id].name;
function bpHonorBook(back,keep=0){
  const all=Object.keys(KH_PLANS).filter(id=>KH_PLANS[id].title),got=id=>CH.khBossHonors?.[id]===1;
  const card=id=>{
    const plan=KH_PLANS[id],have=got(id),art=BP_TRIM[id],title=!art||id==='tq_xiqu';
    const on=art&&bpTrim(CH)===id||title&&have&&CH.khBossTitle===id;
    const gift=[title?'称号':'',art?(BP_WEAR[id]||'坐骑装饰')+(title?'「'+art+'」':''):''].filter(Boolean).join(' + ');
    return '<button class="hcard'+(have?' have':'')+(on?' on':'')+'" data-honor="'+id+'"'+(have?' aria-pressed="'+!!on+'"':' aria-disabled="true"')+'>'+cvs('data-mob="'+id+'"',58,48)+
      '<small>'+esc(bpName(id))+'<em>'+(on?'使用中':have?'点击使用':'未达成')+'</em></small>'+
      '<b>'+esc(title?plan.title:art)+'</b><i>'+esc(gift)+'</i><span>'+esc(bpHonorTip(id))+'</span></button>'
  };
  const groups=DG_LIST.filter(dg=>DUNGEON[dg].raid).map(dg=>[dg,raidBosses(dg).filter(id=>all.includes(id))]).filter(q=>q[1].length);
  popup('团本挑战 · '+all.filter(got).length+' / '+all.length,
    '<div class="hbook"><div class="note">每轮都亲自做到，至少三轮，并活着打赢。外观不加属性。</div>'+
    groups.map(([dg,ids])=>'<h3>'+esc(DUNGEON[dg].n)+'<small>'+ids.filter(got).length+' / '+ids.length+'</small></h3><div class="hgrid">'+ids.map(card).join('')+'</div>').join('')+'</div>',
    [{t:'收起外观',fn:()=>{delete CH.khBossWear;CH.khBossTitle='';saveGame();bpHonorBook(back)}},{t:'返回',fn:back}]);
  const body=$('#pbody');body.scrollTop=keep;
  for(const el of $$('#pbody [data-honor]'))el.onclick=()=>{
    const id=el.dataset.honor;
    if(!KH_PLANS[id])return;
    if(!got(id)){toast(bpName(id)+' · '+bpHonorTip(id));return}
    if(BP_TRIM[id])CH.khBossWear=bpTrim(CH)===id?'':id;
    if(!BP_TRIM[id]||id==='tq_xiqu')CH.khBossTitle=CH.khBossTitle===id?'':id;
    // 换完留在原来的位置，不用从头再滑一遍。
    sfx('click');saveGame();bpHonorBook(back,body.scrollTop)
  }
}
function bpRegalia(c,x,y,L,pose,id,front){
  if(front?id!=='nt_king':id!=='nt_count')return;
  c.save();c.translate(x,y);c.scale(pose.dir*pose.s,pose.s);
  const h=FIG.height(L.B)+FIG.top(L);
  c.lineJoin='round';c.lineWidth=1.6;
  if(!front){
    const v=dsin(pose.t*4+pose.ph)*3;
    c.translate(0,-h*.53);
    c.beginPath();c.moveTo(-6,-5);c.bezierCurveTo(-22,1,-16,16,-36,24+v);
    c.lineTo(-20,25+v);c.lineTo(-22,29+v);c.lineTo(-6,20);c.lineTo(5,1);c.closePath();
    c.fillStyle='#941c38';c.strokeStyle='#341729';c.fill();c.stroke();
    c.beginPath();c.arc(-16,11,5,0,TAU);c.fillStyle='#ffb099';c.fill();
    c.beginPath();c.arc(-14,9,4.8,0,TAU);c.fillStyle='#941c38';c.fill();
  }else{
    c.translate(0,-h-5);
    for(const side of [-1,1]){
      c.save();c.scale(side,1);c.translate(1,side*dsin(pose.t*2));
      c.beginPath();c.moveTo(1,2);c.lineTo(10,0);c.lineTo(12,-9);c.lineTo(6,-5);c.lineTo(2,-10);
      c.lineTo(0,-4);c.lineTo(3,-2);c.closePath();
      c.fillStyle='#edbd5d';c.strokeStyle='#502d41';c.fill();c.stroke();c.restore()
    }
  }
  c.restore()
}
function bpSaddle(c,id,h,rise,t){
  if(!id||id==='nt_rider'||id==='nt_count'||id==='nt_king')return;
  c.save();c.translate(-19,rise-h+4);c.lineWidth=2.5;c.lineCap='round';c.lineJoin='round';
  const path=(a,fill,edge='#322135')=>{
    c.beginPath();for(let i=0;i<a.length;i+=2)i?c.lineTo(a[i],a[i+1]):c.moveTo(a[i],a[i+1]);
    if(fill){c.closePath();c.fillStyle=fill;c.fill()}
    c.strokeStyle=edge;c.stroke()
  };
  const disk=(x,y,r,f,edge='#3c2840')=>{c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=f;c.fill();c.strokeStyle=edge;c.stroke()};
  const wave=dsin(t*4)*3;
  if(id==='tq_xiqu'){
    c.translate(61,-21);
    path([0,0,-9,-18,-3,-22,3,-5,18,-18,13,0],'#f2d196');
    path([1,-6,-18,-16+wave,-30,-10+wave,-19,-9,-24,0,0,-1],'#cb2132');
    disk(1,-5,5,'#ffbf56')
  }else if(id==='tq_ge'){
    path([-5,6,-16,-56],null,'#ffc573');
    path([-15,-49,-45,-44+wave,-36,-34,-54,-23+wave,-12,-30],'#ce3535');
    path([-22,-52,-17,-67,-10,-56,-5,-59,-11,-47],'#e2cfae')
  }else if(id==='tq_zhurong'){
    path([-17,-12,31,-11,28,11,10,23,-14,15],'#a22e23');
    path([-8,12,-10,-3,2,5,7,-14,12,1,21,-5,14,13,5,18],'#ffc35b')
  }else if(id==='tq_chiyou'){
    disk(-8,10,14,'#996636','#ffda86');disk(-8,10,9,'#242c42','#f5cc7a');
    path([-19,10,-8,6,3,10,-8,14],'#ff9943');path([-9,-5,-9,-25,5,-25],null,'#ffe6a0')
  }else if(id==='tq_xiangliu'){
    c.translate(54,-13);for(let i=0;i<9;i++)disk(6*dsin(i*.39),i*4-10,3.8,i%2?'#70b69d':'#cce979')
  }else if(id==='tq_chen'){
    for(let i=0;i<3;i++){c.beginPath();c.arc(0,6+wave,6+i*5,0,TAU);c.strokeStyle=['#d4fff7','#2f8aff','#85edff'][i];c.stroke()}
  }else if(id==='tq_gonggong'){
    for(let i=0;i<5;i++){
      const a=i*TAU/5;disk(10*dcos(a),6+10*dsin(a)+wave,6,['#508ee2','#eeb14f','#c34734','#78c79e','#ddd0fe'][i])
    }
  }else if(id==='nt_gargoyle'){
    path([-9,-10,-9,12,-12,17,10,17,8,12,8,-10],'#756f88');
    path([-10,-11,0,-18,10,-11,9,3,0,8,-9,3],'#9c97a6');
    path([-6,-6,-1,-4,5,-7],null,'#ffe481')
  }
  c.restore()
}
