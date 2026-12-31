/* 角色操作、回到前台和危险按钮。即使界面停在旧状态，提交前也要重新确认归属。 */
let khToastTimer=0,khPauseToken=0;
function khPanelToast(text){
  const node=typeof document!=='undefined'&&document.querySelector?.('#khToast');
  if(!node||typeof node.classList?.add!=='function')return;
  if(typeof setTimeout!=='function'||typeof clearTimeout!=='function')return;
  clearTimeout(khToastTimer);
  node.textContent=text;node.classList.add('visible');
  khToastTimer=setTimeout(()=>node.classList.remove('visible'),text.length>22?4000:2400);
  return true;
}
async function khCopyFaults(){
  if(!khFaults().length)return toast('还没有错误记录');
  const s=khFaultText();
  try{await navigator.clipboard.writeText(s);toast('错误记录已复制')}
  catch{khFaultSheet(s)}
}
// 剪贴板不可用时，把记录摊开来手动复制。出错后也可能打开，所以用独立的盖层，不动当前界面。
function khFaultSheet(text){
  if(document.getElementById?.('kh-fault-text'))return;
  const el=kcCover('kh-fault-text',khPlateBox('复制错误记录',{bg:'scroll',cap:'错误记录',seal:'记录'},
    '长按下面的文字，全选后复制。<textarea readonly aria-label="错误记录"></textarea>',['关闭']));
  if(!el)return;
  const area=el.querySelector('textarea');
  area.value=text;area.focus();area.select();
  el.querySelector('button').onclick=()=>el.remove();
}
// 画下面题的地名：副本写这一段的名字，野外写地图名。
const khPlaceName=()=>G?.stage?.n||G?.region?.n||G?.dg?.n||ZONES[G?.zone]?.n||'';
function khPauseCard(){
  const g=G,key=++khPauseToken;
  PAUSED=true;khReleaseControls();
  const ready=()=>g===G&&key===khPauseToken&&SCREEN==='pop'&&!document.hidden&&!khSuspended;
  const count=()=>{
    if(!ready())return;
    const n=$('#khCountdown'),b=$('#pbtns');
    b.style.visibility='hidden';
    let seconds=3;
    const next=()=>{
      if(!ready()){b.style.visibility='';return}
      if(seconds>0){n.textContent=seconds--;setTimeout(next,1000);return}
      b.style.visibility='';khReleaseControls();ACC=0;PAUSED=false;LAST=performance.now();uiShow('');
    };
    next();
  };
  KhPlate.page('已暂停',{view:1,cap:khPlaceName(),seal:'歇息'},'<div class="note" id="khCountdown">继续后倒数 3 秒再开打。</div>',
    [{t:'继续',big:1,fn:count},{t:'设置',fn:()=>{if(ready()){khPauseToken++;openMenu('set')}}}]);
}
function khMarchMenu(){
  const g=G,ch=CH,s=g?.landProgress;
  if(!s)return;
  if(g.seal||g.khRegrouping||raidFighting(g))return toast('战斗或重整中，脱战后可切换推进策略');
  const back=()=>{if(g===G&&ch===CH)openMenu('set')};
  popup(g.dg.n+' · 推进策略',khPaceCards(KH_MARCH_ORDER,g.landPace)+'<div class="ktSilk pbMarch">'+
    khPaceBar('zone','本周清场 '+s.clear.size+' 组','清一组补 22% 法力')+
    khPaceBar('skull','具名精英 '+s.elite.size+'/6','每周最多出一件专属紫装',s.elite.size)+
    khPaceBar('five','普通守军 '+(s.dead.size-s.elite.size)%KH_GUARD_BLUE+'/'+KH_GUARD_BLUE,'满了掉一件蓝装',Math.floor((s.dead.size-s.elite.size)%KH_GUARD_BLUE*6/KH_GUARD_BLUE))+
    (g.heroic?'<p>'+khMarchGuide(g.dgId)+'</p>':'')+'</div>',[{t:'返回',fn:back}]);
  khPaceWire(key=>{
    if(g===G&&ch===CH&&SCREEN==='pop'){khMarchSet(ch,g.dgId,key,g);back()}
  });
}
/* 三档推进策略：一档一张卡，正在用的描金。点了就换，回到设置。 */
const KH_PACE_ART={careful:'sx_guard',standard:'army',bold:'charge'};
const khPaceCards=(list,now)=>'<div class="pbPaces">'+Object.entries(list).map(([key,[title,detail]])=>
  '<button data-pace="'+key+'" aria-pressed="'+(now===key)+'">'+cvs('data-ic="'+KH_PACE_ART[key]+'"',52)+'<b>'+title+'</b><span>'+detail+'</span></button>').join('')+'</div>';
const khPaceBar=(icon,title,sub,n)=>'<div>'+cvs('data-ui="'+icon+'"',24)+'<span><b>'+title+'</b><small>'+sub+'</small></span>'+
  (n===undefined?'':'<i class="pbPips">'+[0,1,2,3,4,5].map(i=>'<u'+(i<n?' class="on"':'')+'></u>').join('')+'</i>')+'</div>';
function khPaceWire(pick){
  for(const b of $$('#pbody [data-pace]'))b.onclick=()=>{sfx('click');pick(b.dataset.pace)}
}
function ntCourtPaceMenu(){
  const g=G,ch=CH,s=g?.courtProgress;
  if(!s)return;
  const back=()=>{if(g===G&&ch===CH)openMenu('set')};
  const count=s.dead.size-s.side-s.elite.size;
  const gate=s.clear.has('portcullis')?'王宫门卫已清。':'当前为王宫'+(g.courtMarch.bold?'侧门':'正门')+'路线，门卫接战后锁定。';
  popup('王庭推进策略',khPaceCards(NT_COURT_PACES,g.courtPace)+'<div class="ktSilk pbMarch">'+
    khPaceBar('zone','本周已清 '+s.clear.size+' 组','清一组主路守军，存活队员回 22% 法力')+
    khPaceBar('skull','具名精英 '+s.elite.size+'/6','每周最多出一件专属紫装',s.elite.size)+
    khPaceBar('five','主路普通守军 '+count%KH_GUARD_BLUE+'/'+KH_GUARD_BLUE,'满了掉一件蓝装',Math.floor(count%KH_GUARD_BLUE*6/KH_GUARD_BLUE))+
    '<p>'+gate+'</p></div>',[{t:'返回',fn:back}]);
  khPaceWire(key=>{
    if(g===G&&ch===CH&&SCREEN==='pop'){ntCourtSetPace(ch,key,g);back()}
  });
}
function khAskExit(){
  const g=G;
  if(!g)return;
  if(g.kind==='arena')return arenaAskQuit();
  if(g.kind==='bg')return bgAskQuit();
  if(g.kind==='field'){
    if(g.calm<4&&g.player.alive){$('#sback').textContent='还在打，脱战了再回';sfx('fail');return}
    return enterCity();
  }
  const tip=g.ks?(g.ks.done?'本次秘境已经结算。':'没打完就走，这把不算。'+ksLeaveTip(g)):
    g.courtProgress||g.landProgress?'守军、精英和首领的击杀按难度保存，本周可从已开放的区域继续。':
    g.big?'已击败的首领保留本周进度。':'离开后下次要从头打。';
  KhPlate.page('离开副本？',{view:1,cap:khPlaceName(),seal:'归途'},tip,[
    {t:'接着打',big:1,fn:()=>{if(g===G)closeMenu()}},
    {t:'离开',fn:()=>{if(g===G)enterCity()}}
  ]);
}
function khResetPrompt(){
  const ch=CH;
  if(!canSetSkills()||!khPathRoleOK('reset')||!talSpent(ch))return;
  const back=()=>{buildMenu();uiShow('menu')};
  KhPlate.page('重置天赋？',{bg:'altar',look:KhPlate.me(),cap:'洗去所学',seal:'洗点'},'<div class="note">返还 '+talSpent(ch)+' 点天赋，相关技能会从技能栏移除。</div><div class="plLine">花费<em>'+num(respecCost(ch))+' 金</em></div>',[
    {t:'不洗了',big:1,fn:back},{t:'洗点',fn:()=>{
      if(ch===CH&&canSetSkills()&&khPathRoleOK('reset')&&talReset(ch)){KH_TAL_BACK=null;sfx('coin');saveGame();if(G)syncHero()}
      back();
    }}]);
}
// 选角页上还没有当前角色。纸页左边那幅画按存档里的装备重画成指定的人。
function khPlateHero(ch){
  const cv=$('#pbody')?.querySelector?.('.plHero canvas');
  if(cv?.getContext)paintPortrait(cv,khDressPreview(ch,heroLook(ch)));
}
const khPlateLook=ch=>ch.cls+'|'+ch.race+'|'+ch.fac;
function khBackToSlots(){buildTitle();uiShow('title')}
function khSlotInfo(c){return esc(c.name)+' · '+c.lv+' 级 · 装等 '+Number(charStats(c).il||0).toFixed(1)}
function khAskDelete(){
  const i=SEL,c=SAVE.chars[i];
  if(!c||khOtherSave())return;
  let token=0,holding=false,busy=false;
  const stop=()=>{
    if(!holding)return;
    holding=false;token++;b.textContent='按住 1.5 秒删除';b.classList.remove('armed');
  };
  KhPlate.page('删除角色？',{bg:'arch-'+c.fac,look:khPlateLook(c),cap:c.name,seal:'别离'},
    '<div class="note"><b>'+khSlotInfo(c)+'</b><br>删除会同步到云端。本机保留 7 天，可在选角页找回。</div>',
    [{t:'保留角色',big:1,fn:()=>{if(!busy){stop();khBackToSlots()}}},{t:'按住 1.5 秒删除',fn:()=>{}}]);
  khPlateHero(c);
  const b=$('#pbtns').lastElementChild;
  // 离开页面中断长按，回来不能接着删。
  b.onblur=stop;
  document.addEventListener('visibilitychange',stop,{once:true});
  b.style.touchAction='none';
  b.onpointerdown=e=>{
    if(busy||holding||e.button!==0||e.isPrimary===false)return;
    e.preventDefault();const stamp=++token;
    holding=true;b.classList.add('armed');b.textContent='继续按住…';
    setTimeout(async()=>{
      if(!holding||token!==stamp||!b.isConnected||SCREEN!=='pop'||document.hidden)return;
      stop();busy=true;b.disabled=true;b.textContent='正在备份…';
      const raw=khDiskRaw;
      try{
        if(khOtherSave()||c!==SAVE.chars[i])throw Error();
        await khArchivePut('deleted:'+c.id,c);
        if(khOtherSave()||khDiskRaw!==raw||SAVE.chars[i]!==c||KC.leaving||!b.isConnected||document.hidden)throw Error();
        if(!delChar(i))throw Error();
        khBackToSlots();toast('已删除，7 天内可以在本机找回');
      }catch{
        if(b.isConnected){khBackToSlots();toast('备份或保存未完成，角色已保留')}
      }
    },1500);
  };
  b.onpointerup=b.onpointercancel=b.onpointerleave=b.onlostpointercapture=stop;
  b.onpointermove=e=>{
    const r=b.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)stop();
  };
}
let khRestoreEpoch=0;
async function khRestoreButton(){
  const b=$('#khRecoverChar'),epoch=++khRestoreEpoch;
  if(!b||typeof khArchiveList!=='function')return;
  b.hidden=true;
  try{
    const rows=await khArchiveList('deleted:');
    const row=rows.find(r=>!SAVE.chars.some(c=>'deleted:'+c.id===r.k));
    if(!row)return;
    const ch=await khArchiveRead(row.k);
    if(!ch||epoch!==khRestoreEpoch||'deleted:'+ch.id!==row.k)return;
    b.textContent='找回 '+ch.name;b.hidden=false;
    const fits=()=>khFreeCharSlots(SAVE.chars)>0;
    b.onclick=()=>{
      if(!fits())return toast('角色栏已满，请先腾出一个空位');
      const raw=khDiskRaw;
      KhPlate.page('找回角色',{bg:'arch-'+ch.fac,look:khPlateLook(ch),cap:ch.name,seal:'归来'},
        '<div class="note"><b>'+khSlotInfo(ch)+'</b><br>删除于 '+new Date(row.t).toLocaleString('zh-CN')+'</div>',
        [{t:'找回',big:1,fn:async()=>{
          try{
            if(khOtherSave()||khDiskRaw!==raw||KC.leaving||!fits()||SAVE.chars.some(c=>c.id===ch.id))throw Error();
            const draft=JSON.parse(JSON.stringify(SAVE));draft.chars.push(ch);
            const repaired=khRepair(draft)||draft;khCheckImport(repaired);
            SEL=SAVE.chars.length;khMigrateXp(repaired.chars[SEL]);SAVE.chars.push(repaired.chars[SEL]);
            if(!saveGame()){SAVE.chars.pop();throw Error()}
            khBackToSlots();toast('角色已找回');await khArchiveRemove(row.k).catch(()=>{});
          }catch{khBackToSlots();toast('当前存档无法合并，角色备份已保留')}
        }},{t:'取消',fn:khBackToSlots}]);
      khPlateHero(ch);
    };
  }catch{/* 隐私模式可能无法访问本机备份。 */}
}
