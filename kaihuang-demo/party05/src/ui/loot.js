/* 本副本的轻量战斗提示。主模拟时钟不受画面或音频影响。 */
function khImpactOn(){return SAVE?.set?.impact!==0}
function khStageEvents(g){
  if(g.ydRaid?ydRecord(g,CH):g.khLand&&khLandRecord(g,CH))SAVET=Math.min(SAVET,1);
  if(g.dgId==='night'&&ntDistrictRecord(g,CH))SAVET=Math.min(SAVET,1);
  const P=g.player, audible=AC&&SND_ON&&AC.state==='running';
  for(const e of g.ev){
    if(e.k==='bpHonor')bpHonor(CH,e.boss);
    if(e.k==='khDuty'){
      const color=e.bad?'#ffa68b':e.ok?'#99deb2':'#ffe095';
      if(!e.ok || !g.khNotice || g.khNotice.task===e.task || g.t>=g.khNotice.until)
        g.khNotice={s:e.text,task:e.task,color,until:g.t+(e.dur>0?e.dur:e.ok?1.95:e.task==='open'?4.5:3.5),bad:e.bad,ok:e.ok};
      else feed(e.text,color);
      if(audible)khChime(e.bad?'miss':e.ok?'held':'duty');
    }
    if(e.k==='khShockHit') {
      FX.shake=Math.max(FX.shake,2.2);
      const b=g.byId[e.u];if(b)ring(b.x,b.y,25,630,.58,'230,118,66',6);
      if(audible)sfx('quake',.55);
    }
    if(e.k==='khShockWarning'&&audible)khChime('miss');
    if(!audible)continue;
    if(e.k==='khIdle'){khChime('duty');continue}
    if(e.k==='khProc'&&!e.refresh&&g.t>=(g.khChimeAt||0)){
      const hz=({mage:660,hunter:494,warrior:220,priest:784,paladin:587,rogue:370,warlock:311})[P.cls];
      const f=hz*[1,1.125,1.25][g.khPathState?.ti||0];
      tone(f*.75,f,.13,'triangle',.045);tone(f*1.5,f*1.5,.19,'sine',.032,.05);
      g.khChimeAt=g.t+1.1;
    }
    if(e.k==='clear'&&e.boss){khChime(g.khClear?.first||(!g.big&&!CH.dg[e.boss])?'first':'clear');continue}
    if(e.k==='wipe'){khChime('wipe');continue}
    if(e.k==='sk'&&e.u===P.id)khFoleySkill(e.id,P.cls);
    else if(e.k==='mcast'&&g.boss?.id===e.u)khRoar(g.boss.mob,false);
    else if(e.k==='intr'&&e.by===P.id)khOne(3,.3);
    else if(e.k==='dmg'&&e.s===P.id&&e.crit&&e.v>0)khOne(P.cls==='hunter'?12:8,.17,1.22);
    else if(e.k==='m7phase'||e.k==='ydPhase'||e.k==='ydPhaseOn')khRoar(g.boss?.mob,true);
  }
}
// 同一条提示只选一次左右位置。镜头平移、倾斜和倒计时数字变化都不会让文字追着首领跑。
const khDutyPlaces=new WeakMap();
function khDutyPlace(g,key,w,limit,y){
  const b=g.boss;
  if(!b?.combat||!b.alive||b.def.sunk||g.night?.drake||g.rideQuest||HUD.bossBars||HUD.meterBox)return [LW/2,y];
  const mid=LW/2;
  const row=36+(HUD.stH||0)+(b.bc||b.stun>0&&b.act==='stag'?18:0);
  const top=Math.max(row,(HUD.skyBottom||0)+4);
  if(!FX.banner&&!b.fly&&!g.r3?.swal)y=top;
  else y=Math.max(y,top);
  let spot=khDutyPlaces.get(g);
  if(!spot||spot.key!==key||spot.id!==b.id||spot.width!==LW){
    const [x,foot]=khSamplePoint(...W2S(b.x,b.y),bpAngle(g));
    const half=Math.min(110,khBossWidth(b,VIEW.z)*.40);
    const near=foot>=y-6&&foot-khBossHeight(b)*VIEW.z<y+24&&Math.abs(mid-x)<half+w/2;
    spot={key,id:b.id,width:LW,side:near?(x<mid?1:-1):0};
    khDutyPlaces.set(g,spot);
  }
  return [mid+spot.side*Math.max(0,(limit-w)/2),y]
}
function khObjective(c,g){
  const D=g.khDuty;
  const wv=D?.wave;
  const m=wv?{task:'wave',s:wv.reason+' · '+(wv.at-g.t>.85?(wv.at-g.t).toFixed(1)+' 秒后全团受击':(wv.beats>1?wv.beats+' 次冲击，开减伤':'重击落下')),color:'#ffb490',until:g.t+1}:g.khNotice;
  if(!m||HUD.mapBig||g.t>=m.until||g.state!=='play')return;
  c.save();
  c.globalAlpha=Math.min(1,(m.until-g.t)*4);
  c.font='bold 13px '+FONT;
  const high=m.task==='wave'?'预警':m.ok?'已完成':m.bad?'失误':'你的任务',msg=high+'  ·  '+m.s;
  // 统计展开时，通知使用表格右侧的空白，避开上方地图和下方技能区。
  const panel=HUD.meterBox, start=panel ? panel.x+panel.w+6 : 0, edge=LW-SAFE.r-7;
  const limit=panel ? Math.min(365,edge-start) : khRaidNoteWidth();
  let cx=panel ? Math.max(LW*.5,start+limit/2) : LW*.5;
  const label=limit<236 && m.task==='wave'||high==='你的任务'&&c.measureText(msg).width+30>limit*.77?m.s:msg;
  const w=Math.min(limit,c.measureText(label).width+30);
  let y=g.boss?.m7c?137:panel?104:FX.banner?.tall?116:FX.banner||g.boss?.def?.m7||g.boss?.bc?98:72;
  // 王庭行军条高 17，状态栏可能换行；任务条保持至少 5 像素间距。
  if(g.courtMarch&&!g.seal&&!g.night&&!FX.banner)y=Math.max(y,ntCourtStripY()+22);
  if(!panel&&g.raid&&g.boss?.combat&&!g.boss.m7c){
    // 双行预警仍在原中央栏，避免左右错位遮挡小地图或头像。
    const width=m.task==='wave'&&g.khNotice?.until>g.t?limit:w;
    [cx,y]=khDutyPlace(g,m.task==='wave'?wv:m,width,limit,y)
  }
  c.fillStyle='rgba(15,14,13,.88)';rr(c,cx-w/2,y,w,24,4);c.fill();
  c.fillStyle=m.color;c.fillRect(cx-w/2,y+3,2,18);c.fillRect(cx+w/2-2,y+3,2,18);
  c.textAlign='center';c.textBaseline='middle';c.fillText(label,cx,y+12,w-17);
  // 不用冲击倒数覆盖仍待处理的走位或打断任务。
  const task=g.khNotice;
  if(m.task==='wave' && task && task.until>g.t && !task.bad && !task.ok && !['open','wave'].includes(task.task)){
    c.font='bold 12px '+FONT;
    const tw=Math.min(limit,c.measureText(task.s).width+22);
    c.fillStyle='rgba(15,14,13,.9)';rr(c,cx-tw/2,y+26,tw,20,4);c.fill();
    c.fillStyle=task.color;c.fillText(task.s,cx,y+36,tw-12);
  }
  c.restore();
}
// 久没操作要撤退的倒数。写在右下角技能键底下，顶上留给机制。
function khIdleNote(c,g){
  const D=g.khDuty;
  if(!D?.warned||HUD.mapBig||g.state!=='play')return;
  const left=Math.max(1,Math.ceil(KH_IDLE.out-(g.t-D.last))),s='动一下 · '+left+' 秒后全队撤退';
  c.save();c.font='bold 12px '+FONT;
  const w=c.measureText(s).width+14,x=LW-SAFE.r-4,y=LH-19;
  c.fillStyle='rgba(15,14,13,.86)';rr(c,x-w,y,w,17,4);c.fill();
  c.textAlign='right';c.textBaseline='middle';c.fillStyle=left<=5?'#ff9a7c':'#ffd08c';c.fillText(s,x-7,y+9);
  c.restore()
}
/* 只展示玩家实际收下的物品，首次史诗标记在确认领取时保存。 */
function khDropCard(rolls,before){
 const won=rolls.filter(r=>r.won&&!r.sold&&r.claim!=='hold');
 if(!won.length)return '';
 won.sort((a,b)=>ITEM[b.id].q-ITEM[a.id].q||Number(!!b.firstEpic)-Number(!!a.firstEpic)||Number(!!b.worn)-Number(!!a.worn));
 const r=won[0],it=khGearView(ITEM[r.id],CH),was=khGearView(ITEM[r.before??before[r.slot||it.slot]],CH),usable=mayEquip(CH,it);
 if(it.q<2)return '';
 const attrs=[['il','装等'],['pow',khMainName(CH.cls,roleOfChar(CH))],['sta','耐力'],['arm','护甲']];
 const delta=(n,v)=>v?'<span style="color:'+(v>0?'#90dc9c':'#ee9b87')+'">'+n+(v>0?' +':' ')+v+'</span>':'';
 const cmp=attrs.map(([k,n])=>delta(n,(it[k]||0)-(was?.[k]||0))).filter(Boolean).join('　');
 const secondary=Object.keys(KH_GREEN_N).map(k=>delta(KH_GREEN_N[k],(it.green?.[k]||0)-(was?.green?.[k]||0))).filter(Boolean).join('　');
 const tip=!usable?'暂时无法穿戴':(was?'对比 '+esc(was.n):'原部位为空')+'　'+(cmp||secondary?'':'属性相同')+cmp+(secondary?'<br>'+secondary:'');
 const title=it.legend&&!khSealed(it)?'传说入藏':it.khOrange?khOrangeKind(it)+'入藏':r.firstEpic?'首件史诗':r.worn?'已换上':'新入手';
 return '<div class="khPrize"><div class="khMedal">'+cvs('data-it="'+it.id+'"',52)+'</div><div><div style="color:#d0b781;font-size:12px">'+title+' · '+khDropBindLabel(it,'dungeon')+'　<b class="q'+it.q+'" style="font-size:16px">'+esc(it.n)+'</b></div><div class="khDelta">'+tip+'</div></div>'+(usable&&!['neck','wrist','ring','trinket'].includes(it.slot)?cvs('data-wear="'+it.id+'"',65,70):'')+'</div>'
}
const khMixIcon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+({
 music:'<path d="M9 18V5l11-2v12.5"/><ellipse cx="6.5" cy="18" rx="3" ry="2.4"/><ellipse cx="17.5" cy="15.8" rx="3" ry="2.4"/>',
 wind:'<path d="M2 9h12a3 3 0 1 0-3-3M2 13h17a3 3 0 1 1-3 3.4M4 17h8a2.4 2.4 0 1 1-2.4 2.6"/>',
 fx:'<path d="M4 3l11 12M20 3L9 15M3 15l6 6M4.5 20.5l3-3M21 15l-6 6M19.5 20.5l-3-3"/>',
 cue:'<path d="M12 3a6 6 0 0 0-6 6c0 6-2 7-3 8h18c-1-1-3-2-3-8a6 6 0 0 0-6-6zM10 20.5a2.2 2.2 0 0 0 4 0"/>'})[k]+'</svg>';
function khMixPanel(){
 const fields=[['music','配乐',66],['wind','环境',48],['fx','战斗与操作',84],['cue','战斗预警',90]];
 const paint=()=>{
  const title=khMusicTitle();
  const rows=fields.map(([k,name,v])=>'<label class="khFader">'+khMixIcon(k)+'<span>'+name+'</span><input id="mix-'+k+'" aria-label="'+name+'音量" type="range" min="0" max="100" step="1" value="'+khVol(k,v)+'" style="--v:'+khVol(k,v)+'%"><output id="out-'+k+'">'+khVol(k,v)+'</output></label>').join('');
  const tool=(id,name,value,on)=>'<button id="'+id+'" class="ktPlank'+(on?' khOn':'')+'">'+name+(value?'<b>'+value+'</b>':'')+'</button>';
  popup('配乐与音效',khPlateBeside({bg:'organ',cap:'此处有曲'},'<div class="khTrack">'+khMixIcon('music')+'<span id="trackName">'+title+'</span><small id="khState">'+khMusicStatus()+'</small></div><div class="ktSilk khFaders">'+rows+'</div>'+
   '<div class="khMixTools">'+tool('master5','声音',SND_ON?'开':'关',SND_ON)+tool('impact5','打击反馈',khImpactOn()?'开':'关',khImpactOn())+tool('khEdit','编曲',KHS.original?'原版 A':'新编 B')+tool('试听','试听曲目 ›','')+'</div>'+
   '<div class="khMixNote">编曲仅影响《浮萍》《潮生》《断桥挽歌》，本次打开有效。打击反馈控制动作顿挫、震屏和闪光。预警音量独立。</div>'),[{t:'返回设置',big:1,fn:()=>{saveGame();openMenu('set')}}]);
  for(const [k] of fields){
   const f=$('#mix-'+k);f.oninput=()=>{SAVE.set[k]=Number(f.value);f.style?.setProperty?.('--v',f.value+'%');$('#out-'+k).textContent=f.value;khUpdateGain();khNowPlaying()};
   f.onchange=()=>{if(k==='fx')sfx('click');if(k==='cue')khChime('duty');saveGame()}
  }
  $('#master5').onclick=()=>{SND_ON=!SND_ON;SAVE.set.snd=+SND_ON;khSoundSwitch();paint()};
  $('#impact5').onclick=()=>{SAVE.set.impact=+!khImpactOn();sfx('click');paint()};
  $('#khEdit').onclick=()=>{khSelectEdition(!KHS.original);paint()};
  $('#试听').onclick=()=>khLibrary(paint)
 };paint()
}
// 曲目的小图：首领的曲子配首领头像，副本配压轴的首领，城镇和野外配当地的景。
const KH_TRACK_SCENE={title:'castle',seal:'arch-seal',star:'arch-star',wastes:'camp',marsh:'boat',youshan:'gate',zhuolu:'war',arena:'stage',bg:'war',night:'bell',nt_hall:'feast'};
function khTrackPic(id){
 const mob=MOB[id]?id:DUNGEON[id]?.stages?.at(-1)?.boss;
 return KH_TRACK_SCENE[id]||!mob?'<i class="plPic pl-'+(KH_TRACK_SCENE[id]||'organ')+'"></i>':cvs('data-mob="'+mob+'"',44,36)
}
function khLibrary(back){
 const list=Object.keys(KH_TRACKS);
 const oldSound=SND_ON;
 const books=[['城镇与野外',0,7],['副本与对战',7,16],['五人首领',16,30],['十人首领',30,46],['永夜王庭',47,list.length]].map(([n,k0,k1])=>[n,list.slice(k0,k1).concat(k0===16?['golem']:[])]);
 let page=Math.max(0,books.findIndex(b=>b[1].includes(KHS.demo)));
 const tell=()=>{
  const id=KHS.demo,final=/^(t_taotie|tq_gonggong)$/.test(id);
  return id?(khVol('music',66)===0?'配乐音量为零　·　':'')+KH_TRACKS[id][0]+(final?'  ·  '+['起战','转阶段','决战','最后一成'][KHS.demoPhase]+'　再点切换':''):'点选曲目试听　·　共 '+list.length+' 首'
 };
 const draw=()=>{
  const tabs=books.map(([n,ids],i)=>'<button data-book="'+i+'" aria-pressed="'+(i===page)+'">'+n+'<small>'+ids.length+' 首</small></button>').join('');
  const songs=books[page][1].map(id=>{
   const [place,name]=KH_TRACKS[id][0].split('·');
   return '<button data-cue="'+id+'" class="'+(KHS.demo===id?'khOn':'')+'">'+khTrackPic(id)+'<span>'+esc(name||place)+(name?'<small>'+esc(place)+'</small>':'')+'</span></button>'
  }).join('');
  popup('山海乐谱','<div class="khScore"><div class="khTrack">'+khMixIcon('music')+'<span id="khListen">'+esc(tell())+'</span><small id="khSampleState" aria-live="polite"></small></div>'+
   '<nav>'+tabs+'</nav><div class="ktSilk khSongs">'+songs+'</div>'+
   '<div class="khEditions">编曲对照 · 浮萍 / 潮生 / 断桥挽歌<button class="ktPlank" id="khOrig">原版 A</button><button class="ktPlank" id="khNewMix">新编 B</button></div></div>',[{t:'结束试听',big:1,fn:()=>{KHS.demo='';KHS.demoPhase=0;KHS.t=0;if(!oldSound){SND_ON=false;khSoundSwitch()}else khSoundTick(.2);back()}}]);
  function mark(){
   for(const [id,on] of [['#khOrig',!!KHS.original],['#khNewMix',!KHS.original]]){
    const b=$(id);b.classList.toggle('khOn',on);b.setAttribute('aria-pressed',String(on));
    b.onclick=()=>{khSelectEdition(id==='#khOrig');mark()}
   }
  }
  mark();
  for(const b of $$('#pbody [data-book]'))b.onclick=()=>{if(+b.dataset.book===page)return;sfx('click');page=+b.dataset.book;draw();khNowPlaying()};
  const buttons=$$('#pbody [data-cue]');
  for(const el of buttons)el.onclick=()=>{
   const id=el.dataset.cue,final=/^(t_taotie|tq_gonggong)$/.test(id);
   SND_ON=true;sndInit();khUpdateGain();
   KHS.demoPhase=id===KHS.demo&&final?(KHS.demoPhase+1)%4:0;KHS.demo=id;
   for(const p of buttons)p.classList.toggle('khOn',p===el);
   $('#khListen').textContent=tell();
   khSoundTick(.2);khNowPlaying()
  }
 };draw()
}
