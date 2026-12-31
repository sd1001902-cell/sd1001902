// 同伴和化身的小页，从任务页底部进来。与青岚泽共用 #s-ql，按钮只发出意图，切图、战斗锁和存档由外层处理。
const trialPanel = (() => {
  const worlds={s:'幽都山',g:'涿鹿之野'};
  // 第四项是同伴的名字，跟 core.js 的 heroNames 一致，立绘按名字取同一张脸。
  const jobs=[['','独行','独自探索'],['warrior','战士','牵制敌人','岩松'],['hunter','猎人','远程射击','青禾'],['priest','牧师','治疗支援','琉璃']];
  const shapes=[
    ['rhino','巨犀','冲撞','沿直线冲锋，撞开挡路的敌人。'],
    ['tiger','猛虎','扑击','扑向选中的敌人。'],
    ['ape','巨猿','跳砸','跳起砸地，震晕周围的敌人。']
  ];
  const B=(op,val,label,cls='',off=false)=>
    '<button type="button" class="'+cls+'" data-op="'+op+'" data-val="'+esc(val)+'"'+(off?' disabled':'')+'>'+esc(label)+'</button>';
  function route(z,locked){
    const snow=z==='s',lv=snow?30:20;
    const name=snow?'涿鹿之野':'幽都山';
    return B('next',snow?'zhuolu':'youshan',CH.lv<lv?name+' '+lv+'级开放':(snow?'前往':'返回')+name,'wet',locked||CH.lv<lv);
  }
  function forms(){
    return '<div class="rg-shapes">'+shapes.map(([id,n,skill,tip])=>{
      const current=Beast.form===id;
      return '<div class="rg-shape'+(current?' rg-picked':'')+'"><canvas width="260" height="146" id="rg-'+id+'"></canvas>'+
        '<b>'+n+' · '+skill+'</b><p>'+tip+'</p>'+B('form',id,current?'当前兽形':'化身'+n,current?'chosen':'wet',current)+'</div>';
    }).join('')+'</div><div class="rg-hint">'+(Beast.form?B('form','human','还原人形','chosen'):'')+
      '<small>短按「化身」快速变身，长按选择兽形。变身后可普攻、施展招牌动作或还原。</small></div>';
  }
  function hero(z,s,id,locked){
    const ally=s.mates?s.mateClass||(['warrior','paladin'].includes(CH.cls)?'hunter':'warrior'):'';
    const gate=QFerry.gates[id];
    const body=(job,name)=>job?job+'|'+(CH.fac==='seal'?'human':'zhong')+'|'+CH.fac+'|b'+CH.lv+':'+name:CH.cls+'|'+CH.race+'|'+CH.fac+'|me';
    const crew=jobs.map(([job,title,role,name])=>'<button type="button" class="rg-mate'+(ally===job?' chosen':'')+'" data-op="mate" data-val="'+job+'"'+(locked||ally===job?' disabled':'')+'>'+
      cvs('data-look="'+body(job,name)+'"',76,82)+'<b>'+title+'</b><small>'+role+'</small></button>').join('');
    const move=z==='s'?'走上起飞台，点「起飞」。拖动摇杆转向，松手悬停。绿色落点可点「降落」，遇到障碍先飞到空地。':
      '点「化身」变成巨犀、猛虎或巨猿。变身后右下角换成兽形的招式，点「还原」变回来。';
    return '<div class="rg-party"><div class="rg-person"><canvas width="220" height="220" id="rg-you"></canvas><b>'+esc(CH.name)+'　'+CH.lv+' 级</b>'+
      '<small>'+esc(FAC[CH.fac].n)+' · '+esc(CLS[CH.cls].n)+'</small>'+B('bag','','装备与技能','wet')+'</div>'+
      '<div class="rg-tools rg-scroll scroll"><div><strong>同伴</strong>　<small>'+(locked?'脱战后可更换同伴':jobs.find(j=>j[0]===ally)?.[2]||'')+'</small></div>'+
      '<div class="rg-crew">'+crew+'</div><div class="rg-lesson ktLeaf"><strong>'+(z==='s'?'滑翔':'化身')+'</strong><p>'+move+'</p></div>'+
      '<div class="rg-actions">'+route(z,locked)+(z==='s'?B('fly','',Flight.here()?'起飞':'去起飞台','wet',locked):'')+(gate&&DUNGEON[gate]?B('gate','','进入'+DUNGEON[gate].n,'wet',locked):'')+
      (locked?B('back','','脱战回营','rg-danger'):'')+'</div></div></div>';
  }
  return function trialPanel(el,tab,s,act){
    const id=G.ridge.id,z=id[0],locked=QL.locked();
    const tabs=[['hero','同伴'],...(z==='g'?[['forms','化身']]:[]),['map','地图']];
    if(tab!=='forms'||z!=='g')tab='hero';
    const header='<header class="rg-bar"><strong>'+worlds[z]+'</strong>'+
      tabs.map(([key,n])=>B('tab',key,n,tab===key?'chosen':'')).join('')+
      '<span></span>'+B('home','','回城','',locked)+B('close','','返回','wet')+'</header>';
    el.classList.add('ridgeUI');
    el.innerHTML=header+(tab==='forms'?forms():hero(z,s,id,locked));
    el.onclick=e=>{
      const button=e.target.closest('[data-op]');
      if(!button||button.disabled)return;
      const {op,val}=button.dataset;
      act(op,val);
      if(!el.classList.contains('on'))el.classList.remove('ridgeUI');
    };
    if(tab==='hero'){paintPortrait(el.querySelector('#rg-you'),heroLook(G.player));paintIcons(el)}
    if(tab==='forms')for(const [key] of shapes)Beast.preview(el.querySelector('#rg-'+key).getContext('2d'),key);
  };
})();
