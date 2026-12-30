// 与青岚泽共用 #s-ql，按钮只发出意图，切图、战斗锁和存档由外层处理。
const trialPanel = (() => {
  const worlds={s:'幽都山',g:'涿鹿之野'};
  // 第四项是同伴的名字，跟 core.js 的 heroNames 一致，立绘按名字取同一张脸。
  const jobs=[['','独行','独自探索'],['warrior','战士','牵制敌人','岩松'],['hunter','猎人','远程射击','青禾'],['priest','牧师','治疗支援','琉璃']];
  const shapes=[
    ['rhino','巨犀','冲撞','裂蹄谷','沿直线冲锋，撞开裂石和挡路的敌人。'],
    ['tiger','猛虎','扑击','虎踞岩','扑向选中的敌人，截住追赶鹿群的狼。'],
    ['ape','巨猿','跳砸','猿栖涧','跃过浅沟，落地时震击周围的敌人。']
  ];
  const two=n=>String(n).padStart(2,'0');
  const B=(op,val,label,cls='',off=false)=>
    '<button type="button" class="'+cls+'" data-op="'+op+'" data-val="'+esc(val)+'"'+(off?' disabled':'')+'>'+esc(label)+'</button>';
  const point=id=>esc(QPts[id]?.n||'');
  function route(z,locked){
    const snow=z==='s',lv=snow?30:20;
    const name=snow?'涿鹿之野':'幽都山';
    return B('next',snow?'zhuolu':'youshan',CH.lv<lv?name+' '+lv+'级开放':(snow?'前往':'返回')+name,'wet',locked||CH.lv<lv);
  }
  function inventory(){
    const items=Journey.items(),summary=Journey.summary(),practice=Journey.practice();
    return '<div class="rg-info">'+(summary?'<p>'+esc(summary)+'</p>':'')+(practice?'<p>'+esc(practice)+'</p>':'')+
      '<div class="rg-items"><b>任务物品</b>'+(items.length?items.map(n=>'<span>'+esc(n)+'</span>').join(''):'<small>暂无</small>')+'</div></div>';
  }
  function journal(z,arg,s,locked){
    const start=z==='g'?20:0,chapters=BOOK[z].chapters;
    const all=Array.from({length:20},(_,i)=>'m'+two(start+i)),done=all.filter(k=>Journey.has(k)).length;
    const current=Math.min(4,Math.floor(done/4)),offset=start/4;
    const page=arg!=null&&Number.isInteger(+arg)&&+arg>=offset&&+arg<offset+5?+arg-offset:current;
    const ch=chapters[page],art=IMAGES[z+String(ch.main[0][2]).slice(0,2)]||IMAGES[z==='g'?'mapP':'mapS'];
    const target=QL.active(),active=page===current,main=target&&!target.side&&target.id[0]===z;
    const seq=i=>'第'+'一二三四五'[i]+'章';
    const cover='<div class="rg-cover">'+(art?.src?'<img alt="" src="'+esc(art.src)+'">':'')+
      '<small>'+worlds[z]+'　·　主线 '+done+' / 20</small><div><small>'+seq(page)+'</small><h2>'+esc(ch.title)+'</h2><p>'+esc(ch.lead)+'</p></div></div>';
    const nav=chapters.map((_,i)=>B('log',offset+i,seq(i),page===i?'chosen':current===i?'wet':'')).join('');
    const steps=ch.main.map(([name,desc,ids],j)=>{
      const i=page*4+j,k=all[i],paid=Journey.has(k),now=!paid&&(main?target.key===k:i===done);
      return '<li class="'+(paid?'rg-paid':now?'rg-active':'')+'"><i>'+(paid?'✓':two(i+1))+'</i><b>'+esc(name)+'</b><small>'+
        String(ids).split('·').map(code=>point(z+code)).join(' · ')+'</small></li>';
    }).join('');
    const note=page<current||done===20?ch.pay:active&&main?target.desc:ch.main[active?done%4:0][1];
    const action=!active?B('log',offset+current,'当前进度','chosen'):done===20?route(z,locked):
      B('track','',s.track?'回到主线':'追踪主线','chosen');
    return '<div class="rg-journal">'+cover+'<div class="rg-pages"><nav>'+nav+'</nav>'+
      '<div class="rg-scroll scroll"><ol>'+steps+'</ol><p class="rg-goal">'+esc(note)+'</p>'+inventory()+'</div>'+
      '<div class="rg-actions">'+action+B('tab','tasks','支线与围猎','wet')+
      (z==='g'?B('tab','forms','查看化身'):B('tab','hero','飞行指引'))+'</div></div></div>';
  }
  function tasks(z,s,arg){
    const tasks=BOOK[z].chapters.flatMap(c=>c.side).map(([name,desc,id],i)=>{
      const key=z+two(i),done=Journey.has(key),why=done?'':Journey.blocked(key);
      return {key,name,desc,id,done,why,active:key===s.track&&!done};
    });
    const paid=tasks.filter(t=>t.done).length;
    const hunts=Journey.hunts(z);
    const open=hunts.length&&(arg==='hunt'||!arg&&s.track?.endsWith('hunt'));
    const extra=hunts.map(({key,id,lv,n,need,done})=>{
      const active=s.track===key;
      return '<section class="'+(done?'rg-paid':active?'rg-active':'')+'"><div><b>'+point(id)+'围猎</b>　<small>'+lv+'级</small>'+
        '<p>击败当地野兽 '+n+'/'+need+'　·　24 金币</p></div>'+
        B('track',key,done?'已完成':active?'继续':'围猎',active?'chosen':'wet',done)+'</section>'
    }).join('');
    const option=extra?'<section><div><b>可选围猎</b><p>每地一次。也可自由杀怪或挑战副本。</p></div></section>'+extra:'';
    const list=tasks.slice().sort((a,b)=>Number(b.active)-Number(a.active)||Number(a.done)-Number(b.done)||Number(!!a.why)-Number(!!b.why));
    const lines=list.map(({key,name,desc,id,done,why,active})=>{
      const info=active?QL.active()?.desc:'';
      const place=point(z+id)+(z==='g'?' · '+QPts[z+id].lv+'级':'');
      return '<section class="'+(done?'rg-paid':active?'rg-active':'')+'"><div><b>'+esc(name)+'</b>　<small>'+place+'</small>'+
        '<p>'+esc(info||desc)+'</p>'+(why?'<small class="rg-why">'+esc(why)+'</small>':'')+'</div>'+
        B('track',key,done?'已完成':why?'未开放':active?'继续':'追踪',active?'chosen':'wet',done||!!why)+'</section>';
    }).join('');
    return '<div class="rg-tasks"><div class="rg-actions"><strong>'+worlds[z]+'　支线 '+paid+' / '+tasks.length+'</strong><span></span>'+
      (hunts.length?B('sidepage',open?'side':'hunt',open?'沿途支线':'可选围猎','wet'):'')+
      B('track','','回到主线','chosen',!s.track&&BOOK[z].chapters.every((_,i)=>Journey.has('m'+two((z==='g'?20:0)+i*4+3))))+
      '</div><div class="rg-scroll scroll">'+(open?option:lines)+'</div></div>';
  }
  function forms(){
    return '<div class="rg-shapes">'+shapes.map(([id,n,skill,place,tip])=>{
      const ok=Journey.unlocked(id),current=Beast.form===id;
      return '<div class="rg-shape'+(current?' rg-picked':'')+'"><canvas width="260" height="146" id="rg-'+id+'"></canvas>'+
        '<b>'+n+' · '+skill+'</b><p>'+tip+'</p>'+B('form',id,ok?(current?'当前兽形':'化身'+n):place+'习得',current?'chosen':'wet',!ok||current)+'</div>';
    }).join('')+'</div><div class="rg-hint">'+(Beast.form?B('form','human','还原人形','chosen'):'')+
      '<small>短按「化身」快速变身，长按选择兽形。变身后可普攻、施展招牌动作或还原。</small></div>';
  }
  function hero(z,s,id,locked){
    const ally=s.mates?s.mateClass||(['warrior','paladin'].includes(CH.cls)?'hunter':'warrior'):'';
    const gate=QFerry.gates[id];
    const body=(job,name)=>job?job+'|'+(CH.fac==='seal'?'human':'zhong')+'|'+CH.fac+'|b'+CH.lv+':'+name:CH.cls+'|'+CH.race+'|'+CH.fac+'|me';
    const crew=jobs.map(([job,title,role,name])=>'<button type="button" class="rg-mate'+(ally===job?' chosen':'')+'" data-op="mate" data-val="'+job+'"'+(locked||ally===job?' disabled':'')+'>'+
      cvs('data-look="'+body(job,name)+'"',76,82)+'<b>'+title+'</b><small>'+role+'</small></button>').join('');
    const move=z==='s'?'脱战后点「起飞」，拖动摇杆转向，松手悬停。绿色落点可点「降落」，遇到障碍先飞到空地。':
      '在裂蹄谷、虎踞岩和猿栖涧学会兽形。面对裂石、狼群或浅沟，点「化身」切换动作。';
    return '<div class="rg-party"><div class="rg-person"><canvas width="220" height="220" id="rg-you"></canvas><b>'+esc(CH.name)+'　'+CH.lv+' 级</b>'+
      '<small>'+esc(FAC[CH.fac].n)+' · '+esc(CLS[CH.cls].n)+'</small>'+B('bag','','装备与技能','wet')+'</div>'+
      '<div class="rg-tools rg-scroll scroll"><div><strong>同伴</strong>　<small>'+(locked?'脱战后可更换同伴':jobs.find(j=>j[0]===ally)?.[2]||'')+'</small></div>'+
      '<div class="rg-crew">'+crew+'</div><div class="rg-lesson ktLeaf"><strong>'+(z==='s'?'飞行指引':'兽形指引')+'</strong><p>'+move+'</p></div>'+
      '<div class="rg-actions">'+route(z,locked)+(gate&&DUNGEON[gate]?B('gate','','进入'+DUNGEON[gate].n,'wet',locked):'')+
      (locked?B('back','','脱战回营','rg-danger'):'')+'</div></div></div>';
  }
  return function trialPanel(el,tab,arg,s,slot,act){
    const id=G.ridge.id,z=id[0],locked=QL.locked();
    const tabs=[['journal','行记'],['tasks','支线'],['hero','角色']];
    if(z==='g')tabs.push(['forms','化身']);
    tabs.push(['map','地图']);
    if(!tabs.some(([key])=>key===tab))tab='journal';
    const header='<header class="rg-bar"><strong>'+worlds[z]+'</strong>'+
      tabs.map(([key,n])=>B('tab',key,n,tab===key?'chosen':'')).join('')+
      '<span></span>'+B('home','','回城','',locked)+B('close','','返回','wet')+'</header>';
    const content=tab==='hero'?hero(z,s,id,locked):tab==='tasks'?tasks(z,s,arg):tab==='forms'?forms():journal(z,arg,s,locked);
    el.classList.add('ridgeUI');
    el.innerHTML=header+content;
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
