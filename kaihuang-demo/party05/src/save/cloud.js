// 05 云存档。复用旧版公开 RPC，设备号、配对码与玩家数据分别保存。
// 旧 KH 的 kh_cloud、kh_dev 和 JY2.KH1 记录都不参与读写。
const KC_URL = 'https://ttmvtftgncavnocfvwrk.supabase.co/rest/v1/rpc/', KC_PUBLIC = 'sb_publishable_Nbnc5vsX9YwHxRucF5Xo0A_sZxe7XvD';
const KC_META=SAVE_KEY+'_cloud05',KC_ALPH='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',KC_TAG='JY2.KH05.',KC_SIZE=600000,KC_PARTS=6;
const KC_ORIG=SAVE_KEY+'_before_cloud05',KC_MANUAL=SAVE_KEY+'_before_binding05';
const KC={active:false,meta:null,source:null,busy:null,pending:false,leaving:false,delay:0,
  timer:0,flush:false,review:null,block:false,notice:'',mode:'',putAt:0,urgent:false,prompt:false,checking:false};
function kcRandom(n=16){
  return Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>KC_ALPH[b&31]).join('');
}
function kcFormat(c){return 'KH05-'+khPrintCode(c)}
function kcParse(v){
  const s=String(v).toUpperCase().replace(/[\s‐‑–—-]/g,'').replace(/^KH05/,'');
  if(!/^[A-HJ-NP-Z2-9]{16}$/.test(s))throw Error('请输入 KH05 开头的云存档码，临时换机码不能绑定');
  return s;
}
async function kcKeys(code){
  // 云端查询码不能用来解密角色。使用与临时换机码不同的密钥域。
  const keys=await khKeys('cloud/05/'+code);
  const addr=async v=>Array.from((await khDigest(khBytes('cloud/05/'+v+'/'+code))).slice(0,16),x=>KC_ALPH[x&31]).join('');
  keys.addr=await addr('address');
  // 超出一份的部分按次序放在各自的查询码下。服务器对每个码各自轮换，与主份留存的份数一致。
  keys.part=n=>addr('part'+n);
  return keys;
}
async function kcSig(save){
  // 仅忽略本地修订号和保存时钟。装备、公会结算、任务、坐骑、周进度等都参与比较。
  const {khRev,t,chars,...rest}=save;
  return kh64(await khDigest(khBytes(JSON.stringify({...rest,chars:chars.map(({last,khRestFence,...x})=>x)}))));
}
function kcValid(){
  if(KC.leaving||khOtherSave()||localStorage.getItem(KC_META)!==KC.source)
    throw Error('其他页面已更新，请刷新后继续');
}
function kcSave(meta){
  kcValid();
  const data=JSON.stringify(meta);
  try{localStorage.setItem(KC_META,data)}catch{
    // 已经绑定的设备即使一字节也写不进，仍可传内存快照。旧基准保留到下次核对。
    if(khDiskFailed&&KC.source&&KC.meta?.code===meta.code){KC.meta=meta;return}
    throw Error('无法保存同步信息，请腾出本机空间')
  }
  KC.meta=meta;KC.source=data;
}
function kcNew(code){return {code,dev:'d'+kcRandom(10),base:0,sig:'',at:0}}
async function kcRpc(fn,body,keep=false){
  const data=JSON.stringify(body),ctl=new AbortController();
  const timer=setTimeout(()=>ctl.abort(),fn==='cs_list'?10500:24000);
  try{
    const r=await fetch(KC_URL+fn,{method:'POST',credentials:'omit',cache:'no-store',
      referrerPolicy:'no-referrer',headers:{apikey:KC_PUBLIC,'Content-Type':'application/json'},
      body:data,signal:ctl.signal,keepalive:!!keep&&data.length<62000});
    if(!r.ok)throw Error(r.status===429?'服务繁忙，稍后自动重试':'云端暂时不可用，将自动重试');
    return await r.json();
  }finally{clearTimeout(timer)}
}
function kcHistory(list){
  if(!Array.isArray(list))throw Error('云端列表异常，已停止上传');
  const rows=list.map(row=>{
    const id=Number(row?.id),m=row?.meta;
    if(!Number.isSafeInteger(id)||id<1||m?.game!=='kh05'||!Array.isArray(m.parents)||
       !m.parents.every(p=>Number.isSafeInteger(p)&&p>0&&p<id)||!/^[A-HJ-NP-Z2-9]{16}$/.test(m.op))
      throw Error('这份云档不兼容，未改动进度');
    const parts=m.parts||0;
    if(!Number.isInteger(parts)||parts<0||parts>KC_PARTS)throw Error('这份云档不兼容，未改动进度');
    return {id,op:m.op,parents:m.parents,parts,stamp:row.t||m.t,ver:typeof m.ver==='string'?m.ver:''};
  }).sort((a,b)=>b.id-a.id);
  // RPC 只追加快照，不提供条件更新。父列表记录写前见过的版本，两个同时写入者会留下两个分支。
  const parents=new Set(rows.flatMap(v=>v.parents));
  const heads=rows.filter(r=>!parents.has(r.id));
  return {rows,heads,ids:rows.map(v=>v.id),key:heads.map(x=>x.id).join(',')};
}
async function kcList(keys,keep){
  return kcHistory(await kcRpc('cs_list',{p_code:keys.addr},keep));
}
async function kcPiece(code,id){
  const d=await kcRpc('cs_get',{p_code:code,p_id:id});
  const piece=typeof d==='string'?d:d?.data||d?.p_data;
  if(typeof piece!=='string'||!piece.startsWith(KC_TAG)||piece.length>KC_SIZE)
    throw Error('云端版本已变化或损坏，请重新查看');
  return piece.slice(KC_TAG.length);
}
async function kcRead(keys,row){
  let box=await kcPiece(keys.addr,row.id);
  for(let n=1;n<=(row.parts||0);n++){
    const code=await keys.part(n),list=await kcRpc('cs_list',{p_code:code});
    const mine=Array.isArray(list)&&list.find(x=>x?.meta?.op===row.op&&x.meta.part===n);
    if(!mine)throw Error('云端这份还缺一部分，已保留本机存档');
    box+=await kcPiece(code,mine.id);
  }
  try{
    // 新云档首行是编号，次行起是存档本身。旧云档只有一行，打包文字放在 pack。
    const text=await khOpenBox(box,keys,KC_SIZE*(KC_PARTS+1)),cut=text.indexOf('\n');
    const v=JSON.parse(cut<0?text:text.slice(0,cut));
    if(v.op!==row.op||JSON.stringify(v.parents)!==JSON.stringify(row.parents))throw Error();
    const restored=cut<0?await khUnpackSave(v.pack):khCheckImport(JSON.parse(khExpand(text.slice(cut+1))),true);
    KC.upgrade=false;return restored;
  }catch{
    if(row.ver&&khVer()&&row.ver!==khVer()){
      KC.upgrade=true;
      throw Error('这一页与云档版本不同，请点「换上新版」再同步，已保留本机进度')
    }
    throw Error('云档校验失败，已保留本机存档')
  }
}
function kcMessage(s,mode=''){
  KC.notice=s;KC.mode=mode;
  if(KC.active)kcRender();
}
// 完整摘要用于去重。进度摘要另排除世界频道、排班和浏览时钟，保留换装、天赋、
// 任务、礼码、未领取物品等同样重要但不一定能从数字看出来的操作。
function kcMark(save){
  return save.chars.map(c=>({
    id:c.id,lv:c.lv,gold:c.gold,il:khGuildIl(c.eq),
    bosses:Object.values(c.dg||{}).reduce((n,v)=>n+v,0),
    items:Object.keys(c.khFinds||{}).length,score:c.ksScore||0,stone:c.keystone?.lv||0,
    week:[c.raid,c.khHeroWeek].reduce((n,x)=>n+(x?.wk===weekKey(Date.now())?x.done.length:0),0),
    shards:c.khShards||0
  }));
}
// 只排除会随站立、移动而变化的字段。保留任务步骤、已领奖、救援、伙伴养成和各层探索状态。
function kcChapterProfile(c){
  const {southV1,qlV1,ridgeV1,khWayBack,zone,...profile}=c;
  if(southV1){
    const {seconds,x,y,hp,zone,mode,grace,truce,wind8,...south}=southV1;
    if(wind8){
      const {open,turn,until,...events}=wind8;
      south.wind8=events;
    }
    for(const [key,party] of Object.entries(south)){
      if(!/^(bell|sun|pine|peach|waste)Friends$/.test(key)||!party||typeof party!=='object')continue;
      const crew={...party};
      for(const [id,a] of Object.entries(crew)){
        if(!a||typeof a!=='object')continue;
        const {x,y,hp,res,wait,respawn,...friend}=a;
        // 城中居民按各自的巡游路线自动完成差事，只计入玩家主动结交和邀请记录。
        crew[id]=key==='bellFriends'||key==='sunFriends'?
          {met:a.met,trips:a.trips,credit:a.credit,fought:a.fought}:friend;
      }
      south[key]=crew;
    }
    profile.southV1=south;
  }
  if(qlV1){const {clock,x,y,id,mode,ferryTime,...chapter}=qlV1;profile.qlV1=chapter}
  if(ridgeV1){const {clock,last,id,mode,...chapter}=ridgeV1;profile.ridgeV1=chapter}
  return profile;
}
function kcTravelFree(save){
  const {khRev,t,chars,...data}=save;
  return {...data,chars:chars.map(({last,khRestFence,...c})=>{
    if(!['bell','sun'].includes(c.southV1?.zone))return c;
    return {...kcChapterProfile(c),town:c.southV1.zone,zone:c.zone,khWayBack:c.khWayBack}
  })}
}
function kcProgressText(save){
  const {khRev,t,cur,soc,chars,...data}=save;
  // 仍忽略聊天和作息。只在居民有真实磨损或计时时附加身份和槽位，旧档进度摘要保持原样。
  const wear=[];
  for(const p of soc?.P||[]){
    if(!p.khWear)continue;
    for(const slot of Object.keys(p.khWear).sort()){
      const {id,dur,wearMs}=p.khWear[slot];
      if(dur<100||wearMs>0)wear.push([p.i,slot,id,dur,wearMs]);
    }
  }
  if(wear.length)data.soc={wear};
  return JSON.stringify({...data,chars:chars.map(c=>{
    const {last,khRestFence,day,seen,soc,khSagaSeen,guild,khRel,ksSoc,...profile}=kcChapterProfile(c);
    if(guild){
      const {log,ev,app,gd,pd,inv,chronicle,khBonds,auto,aff,...g}=guild;
      profile.guild={...g,pending:auto?.pending,week:auto?.week,rule:auto?.rule,
        rep:aff?.rep,cases:aff?.cases};
    }
    if(khRel)profile.people=khRel.people;
    if(ksSoc){
      // 只读页面也会初始化人情和组队空表。只在比较副本忽略这些空表，保留实际记录和扩展字段。
      const {whispers,dm,...social}=ksSoc;
      for(const k of ['fav','kick']){
        const v=social[k];
        if(v&&typeof v==='object'&&!Array.isArray(v)&&!Object.keys(v).length)delete social[k];
      }
      if(Object.keys(social).length)profile.ksSoc=social;
    }
    return profile;
  })});
}
async function kcStateOf(save){
  save=JSON.parse(khSerialize(save));
  const sig=await kcSig(save),mark=kcMark(save);
  const stable=kh64(await khDigest(khBytes(kcProgressText(save))));
  // 不把仅含主城待机变化的快照上传成新版本。聊天、站点切换等仍保留完整同步。
  const town=['bell','sun'].includes(save.chars[save.cur]?.southV1?.zone)?
    kh64(await khDigest(khBytes(JSON.stringify(kcTravelFree(save))))):'';
  return {sig,mark,stable,town};
}
function kcChanged(state,base){
  if(state.sig===base.sig)return false;
  return !base.stable||state.stable!==base.stable;
}
function kcParents(list){
  // 列表可能同时保留很早的快照和最新几笔。若按序号截断，早期快照会重新变成并行分支。
  // 先保留本次确认的全部分支，再保留可见快照，剩余位置供短历史跨设备追溯。
  const limit=400,ids=new Set(list.heads.map(r=>r.id));
  if(ids.size>limit)throw Error('并行云档过多，已保留本机进度，请先导出备份');
  // 超长列表优先留住最早的快照，近期连续历史仍可沿着各自的直接父版本回溯。
  for(let i=list.ids.length-1;i>=0&&ids.size<limit;i--)ids.add(list.ids[i]);
  if(ids.size<limit){
    const prior=new Set();
    for(const r of list.rows)for(const id of r.parents)if(!ids.has(id))prior.add(id);
    for(const id of [...prior].sort((a,b)=>b-a)){
      ids.add(id);
      if(ids.size===limit)break;
    }
  }
  return [...ids].sort((a,b)=>b-a);
}
function kcContinues(list,base){
  // 列表中的父编号严格递减。只有一个末端时，所有可见记录都属于它的历史。
  return !!base&&list.heads.length===1&&list.heads[0].id>base&&list.rows.some(r=>r.parents.includes(base));
}
function kcCurrent(){return khDiskFailed?khSerialize(SAVE):khDiskRaw}
// 只有发起补传的当前页面仍持有未落盘的进度。重开后不能因旧档又存了一次就认作其后继。
function kcRescueConflict(state){
  const m=KC.meta;
  return !!m?.stale&&m.sig!==KC.liveRescue&&state.sig!==m.sig&&state.sig!==m.stale
}
function kcAlert(msg='两边进度不同，已暂停同步'){
  KC.prompt=!KC.block&&!!KC.meta&&!!SAVE.chars.length;
  KC.block=true;if(KC.timer)clearTimeout(KC.timer);KC.timer=0;
  kcMessage(msg,'warn');
  kcPrompt();
}
function kcClean(){
  KC.block=KC.prompt=false;KC.delay=0;
  if(khDiskFailed){
    const msg='手机存不下了，进度已传到云端，先别清浏览器数据';
    const tip=document.getElementById?.('khDiskTip');
    if(tip)tip.textContent=msg;
    kcMessage(msg,'warn');
  }else kcMessage('已同步 · '+khStamp(KC.meta.at),'ok');
}
function kcQueue(wait=1600,now=false){
  if(!KC.active||KC.leaving||KC.block||KC.review||khLostFocus)return;
  if(KC.busy){KC.pending=true;return}
  if(KC.timer&&!now)return;
  clearTimeout(KC.timer);
  KC.timer=setTimeout(()=>{KC.timer=0;khCloudSync(false,true)},wait);
}
function kcUrgent(){
  KC.putAt=0;KC.urgent=true;
  if(KC.timer)clearTimeout(KC.timer);KC.timer=0;
}
function kcWritten(){
  if(KC.prompt)kcPrompt();
  if(!KC.active||KC.leaving||KC.block||KC.review)return;
  if(!SAVE.chars.length){
    kcAlert('本机暂无角色，原云档已保留');return;
  }
  if(!KC.meta)kcSave(kcNew(kcRandom()));
  // 同一页面腾出空间后已把补传的进度写回本机。下次离线启动可继续这份主档。
  if(!khDiskFailed&&KC.liveRescue){
    const m=KC.meta;
    if(m.stale&&m.sig===KC.liveRescue||m.sending?.stale&&m.sending.sig===KC.liveRescue){
      kcSave({...m,stale:null,sending:m.sending?{...m.sending,stale:null}:null});
    }
  }
  if(!KC.busy&&!KC.delay)kcMessage(khDiskFailed?'手机存不下了，正在尝试上传云端':'本机已保存 · 等待同步');
  const gap=khTownBusy(G)?90000:30000,left=KC.putAt+gap-Date.now();
  kcQueue(KC.urgent?0:Math.max(1600,Math.min(gap,left)),KC.urgent||!!KC.idleWait);
}
// 整份只压一次、只转一次字，同一份存档比原来小四成左右。
async function kcSeal(save,op,parents,keys){
  let body=JSON.stringify({op,parents});
  if(khCanZip()){
    const json=khPackText(save),thin=khShrink(json),zip=s=>khCompressed(khBytes(body+'\n'+s),false);
    const packed=await zip(thin);
    // 在本机先还原核对，有一个字对不上就按原文放。
    body=khExpand(thin)===json?packed:await zip('-\n'+json);
  }else body=JSON.stringify({op,parents,pack:await khPackSave(save)});
  return khSealSave(body,keys);
}
// 服务器一份最多收 60 万字，放不下就拆开。先传后面各份，全部收妥才写主份。
// 中途断线时云端仍是上一份完整进度，不会留下半份主档。
async function kcSend(keys,box,op,parents,dev,keep){
  const room=KC_SIZE-KC_TAG.length,parts=Math.ceil(box.length/room)-1,t=Date.now();
  if(parts>KC_PARTS)throw Error('存档过大，请先导出本地文件');
  const put=(code,n,meta)=>{
    const data=KC_TAG+box.slice(n*room,(n+1)*room);
    return kcRpc('cs_put',{p_code:code,p_dev:dev,p_data:data,
      p_meta:{game:'kh05',ver:khVer(),op,...meta,t,sz:data.length}},keep);
  };
  for(let n=1;n<=parts;n++)await put(await keys.part(n),n,{part:n});
  kcValid();
  return put(keys.addr,0,{parents,...(parts?{parts}:{})});
}
async function kcPut(keys,list,save,state,raw,keep){
  const op=kcRandom(),parents=kcParents(list);
  const box=await kcSeal(save,op,parents,keys);
  kcValid();
  if(raw!==kcCurrent()||KC.review||khWorking){KC.pending=true;return}
  // 写前记录确认号与当时的小结，丢失回执后不能把下一次的本机改变当成已同步。
  // 主档写不下时把旧主档的摘要一起记下。重开不能把它当成「新的本机改动」再传回去。
  const stale=khDiskFailed&&khDiskRaw?await kcSig(JSON.parse(khDiskRaw)):null;
  if(raw!==kcCurrent()){KC.pending=true;return}
  kcSave({...KC.meta,sending:{op,...state,stale}});
  if(stale)KC.liveRescue=state.sig;
  KC.putAt=Date.now();KC.urgent=false;
  const response=await kcSend(keys,box,op,parents,KC.meta.dev,keep);
  const after=await kcList(keys,keep);
  kcValid();
  const mine=after.rows.find(x=>x.op===op);
  if(!mine||response?.id&&mine.id!==Number(response.id))throw Error('尚未确认写入，稍后自动复查');
  kcSave({...KC.meta,...state,stale:KC.meta.sending.stale,base:mine.id,at:Date.now(),sending:null});
  if(after.heads.length!==1||after.heads[0].id!==mine.id)return kcAlert();
  if(raw!==kcCurrent()){KC.pending=true;kcMessage('本机有新进度 · 继续同步');return}
  kcClean();
}
// 主城服务页、弹窗、场景加载都要等返回空闲街道再接档。
function kcScene(){
  return !!G&&(khTownBusy(G)||SCREEN!=='play'||G.pine.ui?.open?.()||PAUSED&&!KC.checking&&!KC.applying);
}
function kcCanPull(){
  if(document.hidden||kcScene()||KH_AUTO_BUSY||khWorking||KC.review||khLostFocus||khDraft||khOffering){
    kcMessage('云端有新进度 · 回到前台或结束本场后继续核对');return false;
  }
  return true;
}
async function kcApply(save,meta,automatic=false){
  kcValid();
  const game=G,paused=PAUSED;
  KC.applying=true;PAUSED=true;
  try{await khInstallSave(save,meta,automatic)}
  catch(e){if(G===game&&!document.hidden&&!khSuspended)PAUSED=paused;throw e}
  finally{KC.applying=false}
  KC.leaving=true;
  try{sessionStorage.setItem(SAVE_KEY+'_receipt','云端进度已同步')}catch{}
  location.reload();
}
async function kcSyncRound(keep,automatic=false){
  kcValid();
  let raw=kcCurrent();
  if(!raw||!SAVE.chars.length){
    if(KC.meta)kcAlert('本机暂无角色，原云档已保留');
    else kcMessage('创建角色后自动开启云存档');
    return;
  }
  if(!KC.meta)kcSave(kcNew(kcRandom()));
  const save=JSON.parse(raw),keys=await kcKeys(KC.meta.code);
  const state=await kcStateOf(save);
  kcMessage('正在核对云端进度…');
  const list=await kcList(keys,keep);
  kcValid();
  if(raw!==kcCurrent()&&keep&&kcCurrent()){
    const last=kcCurrent();
    if(state.sig===await kcSig(JSON.parse(last)))raw=last;
  }
  if(raw!==kcCurrent()||khWorking||KC.review||KH_AUTO_BUSY){KC.pending=true;return}
  if(KC.meta.sending){
    const {op,...sent}=KC.meta.sending,mine=list.rows.find(v=>v.op===op);
    if(mine)kcSave({...KC.meta,...sent,base:mine.id,sending:null,at:Date.now()});
  }
  const {base,sig:prior}=KC.meta;
  const head=list.heads[0];
  if(list.heads.length>1)return kcAlert('云端有多份进度，请核对后选择');
  if(!head&&base)return kcAlert('未找到原云档，已暂停上传');
  if(kcRescueConflict(state))return kcAlert('本机曾未能保存，重开后又有新操作，请核对两端进度');
  // 重新打开后本机可能依旧写满。旧档没有别的进度时，只尝试接回新档，写不下就继续重试。
  const rescue=KC.meta.stale===state.sig&&prior!==state.sig&&KC.liveRescue!==prior;
  const changed=!rescue&&kcChanged(state,KC.meta);
  if(head&&(head.id!==base||rescue)){
    if(head.id!==base&&!kcContinues(list,base))
      return kcAlert('无法确认云端延续了本机进度，请查看后选择');
    if(!kcCanPull())return;
    const incoming=await kcRead(keys,head),remote=await kcStateOf(incoming);
    kcValid();
    if(!kcCanPull()||raw!==kcCurrent()){KC.pending=true;return}
    // 页面尚未写盘的操作（刚刚换装、刚结算、正在切场景）不能随旧快照一起被替换。
    if(CH&&kcProgressText(JSON.parse(khSerialize(SAVE)))!==kcProgressText(save)){KC.pending=true;return}
    const other=kcChanged(remote,KC.meta);
    if(changed&&other&&state.stable!==remote.stable)return kcAlert();
    // 两端只有场景时钟、脚点和路人活动不一致时更新同步基准，不换页或把同一进度分叉。
    if(!rescue&&!khDiskFailed&&state.town&&state.town===remote.town&&state.stable===remote.stable){
      kcSave({...KC.meta,...state,stale:null,base:head.id,sending:null,at:Date.now()});kcClean();return;
    }
    if(!changed||remote.stable===state.stable){
      const updated={...KC.meta,...remote,stale:null,base:head.id,sending:null,at:Date.now()};
      if(remote.sig!==state.sig)return kcApply(incoming,updated,true);
      kcSave(updated);kcClean();return;
    }
    // 云端只变了聊天、作息。本机有实际进度，可以延续云端版本。
  }
  if(head?.id===base&&state.town&&state.town===KC.meta.town&&!khDiskFailed&&!rescue&&!KC.meta.stale&&!KC.meta.sending){
    KC.urgent=false;kcClean();return;
  }
  if(head?.id===base&&state.sig===prior){
    if(KC.meta.sending||!KC.meta.mark||KC.meta.town===undefined||KC.meta.stale&&!khDiskFailed)kcSave({...KC.meta,...state,stale:khDiskFailed?KC.meta.stale:null,sending:null});
    KC.urgent=false;kcClean();return;
  }
  const gap=changed?(khTownBusy(G)?90000:30000):300000;
  const left=KC.putAt+gap-Date.now();
  if(automatic&&!keep&&!KC.urgent&&KC.putAt&&left>0){
    KC.wait=Math.min(gap,left);KC.idleWait=!changed;
    kcMessage('本机已保存 · 等待同步');return;
  }
  if(khDiskFailed){
    // 补上内存里的存档时间，避免重开后再次累计已领过的休息经验。
    khStampOnline(save,CH&&save.chars[save.cur]);
  }
  kcMessage('正在加密上传…');
  await kcPut(keys,list,save,state,raw,keep);
}
function kcFail(e){
  let msg=/[\u3400-\u9fff]/.test(e?.message||'')?e.message:'网络未连接，将自动重试';
  KC.delay=Math.min(120000,KC.delay?KC.delay*2:6000);
  kcMessage((khDiskFailed?'本机与云端都未保存 · ':'仅本机 · ')+msg,'warn');
  // 旧版网页读不了新版存的进度，同步从此停住。主城里看不见这行字，弹一次说清楚。
  if(KC.upgrade&&!KC.told){KC.told=KC.prompt=true;kcPrompt()}
}
function khCloudSync(keep=false,automatic=false){
  if(!KC.active||KC.leaving||KC.block||KC.review||khLostFocus)return;
  if(khWorking){KC.pending=true;return}
  if(KC.busy){KC.pending=true;KC.flush=KC.flush||keep;return KC.busy}
  if(KC.timer)clearTimeout(KC.timer);KC.timer=0;KC.pending=false;KC.wait=0;KC.idleWait=false;
  KC.busy=kcSyncRound(keep,automatic).catch(kcFail).finally(()=>{
    KC.busy=null;
    const flush=KC.flush;KC.flush=false;
    if(flush&&!KC.delay)khCloudSync(true);
    else if(KC.delay||KC.pending||KC.wait)kcQueue(KC.delay||(KC.urgent?0:KC.pending?(KC.putAt?Math.max(1000,KC.putAt+(khTownBusy(G)?90000:30000)-Date.now()):1000):KC.wait));
    kcRender();
  });
  return KC.busy;
}
