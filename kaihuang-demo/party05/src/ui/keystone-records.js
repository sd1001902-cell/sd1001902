// 战斗内不对用户弹窗。团灭与结算在原窗口内展开同一份整趟复盘。
function ksReportView(g,open=false){
  const k=g.ks;
  if(!k?.go)return '';
  const r=ksReview(g),d=ksDebrief(g),top=d.stages[0],n=v=>Math.round(v).toLocaleString('en-US');
  const worst=Object.values(r.byUnit).sort((a,b)=>b.damage-a.damage)[0];
  const rows=[
    ['倒地罚时',k.deaths+' 次 · +'+k.deaths*KS_DEATH_S+' 秒'],
    ['关键打断',d.kick+d.miss?d.kick+' / '+(d.kick+d.miss)+' · 漏断 '+d.miss:'没有可统计读条'],
    ['可避免损血',n(r.avoidable)+' · 坦克 '+n(r.tank)],
    ...(worst?[['走位损血最多',worst.name+' · '+worst.times+' 次 · '+n(worst.damage)]]:[]),
    ['战斗治疗溢出',d.over===null?'无直接治疗':d.over+'%'],
    ...(k.has?.xingtian?[['坦克狂怒漏减伤',d.defs+' 次']]:[]),
    ...Object.entries(k.affBy||{}).filter(([,v])=>v>0).map(([a,v])=>[a==='guard'?'打断怒号 · 易伤':'词缀伤害 · '+(KS_AFF[a]?.n||a),n(v)]),
    ...d.stages.map(s=>[s.name+' · 交战',ksMMSS(s.s)])
  ];
  return '<details class="ks-report"'+(open?' open':'')+'><summary>本趟复盘'+(top?'　最久 · '+esc(top.name)+' '+ksMMSS(top.s):'')+'</summary>'+
    '<p>'+esc(d.hint)+'</p>'+rows.map(([label,v])=>'<div><span>'+esc(label)+'</span><b>'+esc(v)+'</b></div>').join('')+
    '<small>累计所有尝试。打断统计已完成或被打断的读条。走位损血只计已标记的预警区、相柳毒池和毕方误伤，连续受伤合为一次。溢出按交战中的实际治疗施放统计，不含护盾。</small></details>';
}
function ksRecordLine(ch){
  const r=ch.ksRival,p=SAVE.soc?.P?.[r?.id],s=ksScore(ch);
  return p&&r.score>=s?esc(p.n)+' '+r.score+' · '+(r.score>s?'差 '+(r.score-s)+' 分':'同分'):'挑战自己 · '+esc(ksDgN(ksWeakest(ch).dg));
}
function ksMedalHeader(ch,button){
  return button('ksmedals','','<strong>秘境分 '+ksScore(ch)+' · 奖励 ›</strong><small>'+ksRecordLine(ch)+'</small>','ks-record-btn');
}
function ksMedalPanel(ch,button){
  const s=ksScore(ch),w=ksWeakest(ch),unlocked=(n,k)=>k==='stag'?khMountOwned(ch,'starstag'):s>=n;
  const next=KS_MEDALS.find(([n,k])=>!unlocked(n,k));
  const weekly=ch.khOrWeek,got=weekly&&!khWeekChanged(weekly.wk,weekKey(Date.now()))?weekly.n:0;
  const rows=KS_MEDALS.map(([n,k,label,name])=>{
    const on=ksShows(ch,k),earned=unlocked(n,k);
    return '<div class="ks-honor-row'+(earned?' earned':'')+'">'+(label.startsWith('称号')?'<i class="ks-seal">'+name.slice(0,2)+'<br>'+name.slice(2)+'</i>':'<canvas width="112" height="92" data-ks-prize="'+k+'"></canvas>')+'<b>'+n+'</b><span>'+(earned&&s<n?'共享':label)+'</span><strong>'+name+'</strong>'+
      (earned?button('kswear',k,on?k==='stag'?'下马':'卸下':k==='stag'?'骑乘':'穿戴',on?'ms-on':'btn'):'<small>还差 '+(n-s)+' 分</small>')+'</div>';
  }).join('');
  const scores=KS_DG.map(dg=>{
    const b=ch.ksBest?.[dg];
    return '<div class="plPic pl-dg-'+dg+'"><b>'+esc(ksDgN(dg))+'</b><span>'+(b?b.lv+' 层 · '+(b.inTime?'限时':'超时'):'暂无成绩')+'</span><strong>'+ksDgScore(b,dg)+' 分</strong></div>';
  }).join('');
  const mark=[s>=1700&&'碑上留名 · '+esc(ch.name),next&&'再得 '+(next[0]-s)+' 分 · '+next[3]].filter(Boolean).join('　');
  return '<div class="ms-mask ks-honors"><div class="ktFrame"><header><b>秘境碑　'+s+' 分</b><span>'+mark+'</span>'+button('kscancel','','返回','btn')+'</header>'+
    '<div class="ks-scroll"><div class="ks-honor-hint ktSilk">追赶目标　'+ksRecordLine(ch)+'<br>优先补分　'+esc(ksDgN(w.dg))+' · 当前 '+w.n+' 分</div>'+
    '<div class="ks-dg-best">'+scores+'</div><small class="ktSilk">每周首通限时　8 层 '+(got>=1?'✓':'○')+'　10 层 '+(got>=2?'✓':'○')+'　各 1 枚晨星碎片，高层可一次领齐。<br>15 层装等到顶，16 层起每次限时多给 1 枚，20 层限时得称号「'+KS_CROWN+'」'+(ch.ksCrown?'（已得）':'')+'。</small><div class="ktSilk ks-prizes">'+rows+'</div><small>各本只计最好一次。逐月灵鹿全角色共享，其他奖励按个人秘境分解锁。</small></div></div></div>';
}
// 奖励那一格画实物：灵鹿画坐骑，披风和武器光效画在自己身上。称号是一方四字印，不用画。
function ksMedalPaint(root){
  for(const cv of root.querySelectorAll('canvas[data-ks-prize]')){
    const k=cv.dataset.ksPrize,c=cv.getContext('2d'),w=cv.width,h=cv.height;
    c.clearRect(0,0,w,h);
    if(k==='stag')khMountPortrait(c,'starstag',w/2,h*.52,w*.94,0,undefined);
    else paintLook(cv,{...heroLook(CH),ksCape:k==='cape',ksGlint:k==='glint'},false);
  }
}
