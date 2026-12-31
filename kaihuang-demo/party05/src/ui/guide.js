// 地图上的首领手册。翻页只换资料，不改变地图目的地、战斗或掉落。
// 让首领名与菱形共用一块点击区域。地名仍可单独用来寻路。
function khGuideTag(c,x,y,name,left,done,locked=false){
  const w=name.length*13+14,l=left?x-11-w:x+11;
  rr(c,l,y-11,w,22,5);
  c.fillStyle=done?'#123635f5':locked?'#242b3af5':'#422629f5';c.fill();
  c.lineWidth=1;c.strokeStyle=done?'#568c82':locked?'#7e807f':'#b17a5c';c.stroke();
  const baseline=c.textBaseline;c.textBaseline='middle';
  txt(c,name,l+w/2,y,'bold 13px '+FONTS,done?'#a6e6d4':locked?'#e3d6c9':'#ffdbac','center',1);
  c.textBaseline=baseline;
  return {x:left?l-4:x-18,y:y-17,w:w+33,h:34}
}
function khMapGuideClose(){
  if(SCREEN!=='guide')return;
  const root=$('#s-guide');
  root.onclick=null;root.replaceChildren();
  uiShow('');LAST=performance.now();sfx('click',.55);
}
function khMapGuideOpen(g,id){
  if(g!==G||!live()||!HUD.mapBig)return false;
  const stages=DUNGEON[g.dgId].stages.filter(s=>s.boss);
  let index=stages.findIndex(s=>s.boss===id),tab=0;
  if(index<0)return false;
  const root=$('#s-guide'),role=roleOf(g.player),raid=!!g.raid;
  const level=g.ks?'秘境 '+g.ks.lv+' 层':raid?(g.heroic?'英雄':'普通'):'五人副本';
  const data=raid?khMapRaidGuide:khMapFiveGuide;
  if(!data(g,id))return false;
  root.innerHTML=`<div class="kmg-book">
    <aside><div class="kmg-place">${esc(g.dg.n)} · ${level}</div>
      <div class="kmg-art"><canvas width="402" height="340"></canvas></div>
      <div class="kmg-name" aria-live="polite"></div><div class="kmg-zone"></div>
      <nav><button data-turn="-1" aria-label="上一位首领">‹</button><span></span><button data-turn="1" aria-label="下一位首领">›</button></nav>
    </aside>
    <div class="kmg-page"><header>
      ${['打法','技能','掉落'].map((s,i)=>'<button data-tab="'+i+'">'+s+'</button>').join('')}
      <button data-back>‹ 返回地图</button></header>
      <div class="kmg-body scroll"></div>
    </div></div>`;
  const body=root.querySelector('.kmg-body');
  function show(portrait){
    const st=stages[index],boss=st.boss,info=data(g,boss);
    if(portrait){
      const name=st.bn||crewBossName(boss);
      root.querySelector('.kmg-name').textContent=name;
      const zone=g.tw?rooms.find(r=>DUNGEON[g.dgId].stages[TW_BOSS_STAGE[r.zone]]?.boss===boss)?.name:
        (g.ydRaid?ydRooms:g.map.zones).find(r=>r.boss===boss)?.n;
      root.querySelector('.kmg-zone').textContent=zone||st.n;
      root.querySelector('nav span').textContent=(index+1)+' / '+stages.length;
      paintMob(root.querySelector('canvas'),boss);
    }
    for(const b of root.querySelectorAll('[data-tab]'))b.setAttribute('aria-pressed',+b.dataset.tab===tab);
    const special=info.extra?'<div class="kmg-extra"><b>'+(g.ks?'本层提醒':g.heroic?'英雄难度':'特别提醒')+'</b>'+esc(info.extra)+'</div>':'';
    if(tab===0){
      const duties=[['tank','坦克'],['heal','治疗'],['dps','输出']];
      duties.sort(([a],[b])=>Number(b===role)-Number(a===role));
      body.innerHTML='<div class="kmg-key"><b>关键打法</b><span>'+khBookText(info.key)+'</span></div>'+
        duties.map(([r,label])=>'<div class="kmg-line'+(r===role?' kmg-me':'')+'"><b>'+label+(r===role?' · 你':'')+'</b><span>'+khBookText(info[r])+'</span></div>').join('')+khBookLoseHtml(info)+khBookYard(info.key+info.tank+info.heal+info.dps+info.lose)+special;
    }else if(tab===1){
      body.innerHTML=khBookMovesHtml(info)+special;
    }else{
      body.innerHTML=khMapLootHtml(g,boss);khMapLootPaint(body);
    }
    body.scrollTop=0;
  }
  root.onclick=e=>{
    const b=e.target.closest('button');
    if(e.target===root||b?.hasAttribute('data-back'))return khMapGuideClose();
    if(!b)return;
    if(b.dataset.move!=null){
      // 点名字跳到那一条
      const to=body.querySelector('[data-at="'+b.dataset.move+'"]');if(to)body.scrollTop=to.offsetTop-body.offsetTop-4;sfx('click',.35);return
    }
    if(b.dataset.turn)index=(index+stages.length+Number(b.dataset.turn))%stages.length;
    else if(b.dataset.tab!=null)tab=+b.dataset.tab;
    else return;
    show(!!b.dataset.turn);sfx('click',.45);
  };
  show(true);uiShow('guide');sfx('open',.6);return true;
}
