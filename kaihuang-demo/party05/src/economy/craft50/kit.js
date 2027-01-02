  // 安装、补充、换装都只在原经济事务中扣一次。战斗现场的物件不复制进角色背包。
  const one=(v)=>v===1,limits=[0,25,40,60],foods=['sashimi2','roast3','steam3','cold4'];
  const kitFields={case3:one,box3:one,drum4:one,bench3:one,faces:v=>int(v,2),
    hp:v=>limits.includes(v),mp:v=>limits.includes(v),first:v=>foods.includes(v),second:v=>foods.includes(v),
    heal:v=>int(v,maxTime),wake:v=>int(v,maxTime),dawn:v=>int(v,maxTime),beat:v=>int(v,maxTime)};
  function validKit(k,t){
    return table(k,(s,x)=>Object.hasOwn(kitFields,s)&&kitFields[s](x))&&
      (!('hp' in k||'mp' in k)||!!k.case3)&&(!('first' in k||'second' in k)||!!k.box3)&&
      (!k.second||k.second!==k.first)&&('faces' in k)===!!k.drum4&&
      ['heal','wake','dawn','beat'].every(s=>k[s]===undefined||k[s]<=t+90000)
  }
  function validBuff(f,slot,t){
    if(!map(f)||typeof f.id!=='string'||!int(f.start,t))return false;
    const r=recipes[f.id];
    if(!r||r.slot!==slot)return false;
    if(r.charges)return Object.keys(f).length===3&&int(f.n,r.charges,1);
    return r.minutes>0&&Object.keys(f).length===(f.wax?3:2)&&
      (!('wax' in f)||slot==='兵刃'&&f.wax===1)&&end(f)>t&&end(f)<=maxTime
  }
  const hasKit=ch=>{const k=read(ch)?.kit;return !!(k?.case3||k?.box3||k?.drum4||k?.bench3)};
  const period=r=>r.part?'加工用':r.charges?r.charges+' 次':r.minutes?
    (r.minutes<1?r.minutes*60+' 秒':r.minutes+' 分钟'):['常备','背包'].includes(r.slot)?'永久':'单次';
  const sceneKey=g=>[g?.pine?.zone,g?.zone?.id,g?.ridge?.id,g?.ql?.id].join('|');
  let tableSite=null,medicine=null,meal=null,drums=null,camps=[];
  const present=(obj,ch=CH)=>!!obj&&obj.g===G&&obj.ch===ch&&obj.area===sceneKey(G);
  const anchor=ch=>({g:G,ch,area:sceneKey(G)});
  // 大宴、暖锅、药鼎、火盆摆在地上给人看（ui/camp-goods.js 画）。只记摆在哪，效果和时间仍看账本，离开这张图就没有。
  const CAMP={banquet4:[-78,34],soup4:[-78,34],pot4:[76,40],brazier4:[0,74]};
  function camp(ch,id,who=G?.player){
    if(!CAMP[id]||!who)return;
    const [dx,dy]=CAMP[id],at={x:who.x+dx,y:who.y+dy,r:24};
    if(G.kind==='dungeon')clampB(G,at);
    camps=camps.filter(o=>present(o)&&CAMP[o.id][0]!==dx).concat({...anchor(ch),id,x:at.x,y:at.y})
  }
  function camped(g=G){
    if(!camps.length||g!==G)return [];
    const w=read(CH),t=khEco.now(),rows=[];
    for(const o of camps){
      if(!present(o))continue;
      const pot=o.id==='pot4',r=recipes[o.id],f=w?.buffs[r.slot];
      const rest=pot?present(medicine)&&medicine.users.size?medicine.until-t:0:f?.id===o.id?left(f,t):0;
      if(rest>0)rows.push({id:o.id,n:r.name,x:o.x,y:o.y,left:rest/1000,part:Math.min(1,rest/(r.minutes*60000))})
    }
    return rows
  }
  const outside=()=>G?.kind==='field'&&!khTownField(G)&&!G.ks&&!G.raid&&!G.ridge?.passing;
  const paused=at=>at>khEco.now()+60000;
  const liveBench=ch=>present(tableSite,ch)&&tableSite.count>0&&!paused(clock(ch,read(ch)))&&tableSite.until>khEco.now()&&outside();
  const canBench=ch=>liveBench(ch)&&usable(ch);
  const batchLimit=ch=>khTownBusy(G)?(canBench(ch)?tableSite.count:0):99;
  const canMakeHere=(ch,r)=>ch===CH&&(!khTownBusy(G)||r.t<=2&&canBench(ch));
  const wait=(k,what,at)=>k?.[what]>at?'冷却还剩 '+Math.ceil((k[what]-at)/1000)+' 秒':'';
  const beatReady=ch=>!!G?.player?.alive&&!khTownField(G)&&usable(ch)&&
    !(G.kind==='dungeon'&&G.units.some(u=>u.team===1&&u.alive&&u.combat&&!u.reset&&u.kind==='boss'));
  // 怒气和七魄都是打出来的，不喝药补
  const energy=u=>u&&u.cls!=='warrior'&&u.cls!=='warlock'&&u.resMax>0&&u.res<u.resMax;
  function useReason(ch,w,r,at){
    if(r.part)return '生产材料，可加工或上架';
    if(!stock(w,r.id))return '没有库存';
    if(!usable(ch))return '脱战后才能使用';
    if(r.slot==='背包')return w.bag>=(r.id==='satchel3'?4:r.t)?'已有同档或更大背包':'';
    if(paused(at))return '请检查设备时间';
    if(r.repairMode)return typeof khEco.get('repair')?.open==='function'?'':'维修服务尚未开放';
    const k=w.kit,p=G?.player;
    if(r.slot==='常备')return k?.[r.id]?'已安装，请到常备栏操作':'';
    if(r.charges&&w.buffs[r.slot]?.id===r.id)return '剩余 '+w.buffs[r.slot].n+' 次，请用完再换';
    switch(r.id){
      case 'compass4':return ch.khEco?.gather?.skills?.includes('wood')?'':'需学习伐木后使用';
      case 'wax3':return !left(w.buffs['兵刃'],at)?'请先使用兵刃强化':w.buffs['兵刃'].wax?'本次已养护':'';
      case 'membrane4':return !k?.drum4?'请先安装夔牛战鼓':k.faces>=2?'鼓面已满':'';
      case 'peg3':return !k?.bench3?'请先安装随行工台':!outside()?'仅可在野外架设':liveBench(ch)?'工台已架设':'';
      case 'pot4':return G?.kind!=='dungeon'?'请在副本开战前放置':present(medicine)&&medicine.until>at&&medicine.users.size?'药鼎仍有余药':'';
      case 'dawn4':return wait(k,'dawn',at);
      case 'heal1':case 'dry1':return !p?.alive||p.hp>=p.hpMax?'当前无需恢复生命':r.id==='heal1'?wait(k,'heal',at):present(meal)?'正在进食':'';
      case 'wake2':return !energy(p)?'当前无需恢复法力或能量':wait(k,'wake',at);
      default:return ''
    }
  }
  function placePot(ch,at){
    const users=[G.player,...G.party||[]].filter((m,i,v)=>m?.alive&&v.indexOf(m)===i).slice(0,5);
    medicine={...anchor(ch),until:at+1200000,users:new Set(users)};
    camp(ch,'pot4')
  }
  // 居民提供的宴席和药鼎从出资者扣货。由互助事务提交真人效果与居民消耗，落盘后才激活现场物件。
  function canShare(ch,id,d=khEco.read(ch)){
    if(!ch||ch!==CH||!d?.gather||G?.kind!=='dungeon'||!usable(ch))return false;
    const w=d.gather.work,at=clock(ch,w);
    if(paused(at))return false;
    if(id==='banquet4')return !left(w?.buffs['餐食'],at);
    return id==='pot4'&&!pendingPots.has(d)&&!(present(medicine)&&medicine.until>at&&medicine.users.size)
  }
  const pendingPots=new WeakSet();
  function prepareShare(ch,id,d){
    if(!d||d===ch?.khEco||!canShare(ch,id,d))return null;
    const w=d.gather.work??=empty(),at=clock(ch,w),where=anchor(ch);
    clean(w,at);
    if(id==='banquet4')w.buffs['餐食']={id,start:at};
    else pendingPots.add(d);
    w.seq++;
    let ready=true;
    return ()=>{
      if(!ready||!present(where))return false;
      ready=false;
      if(id==='pot4')placePot(ch,at);else camp(ch,id);
      return true
    }
  }
  function serve(ch,id,d,after){
    if(!Array.isArray(after))return false;
    const effect=prepareShare(ch,id,d);
    if(!effect)return false;
    after.push(effect);
    return true
  }
  function use(ch,w,r,a,at,after){
    if(useReason(ch,w,r,at)||!spend(w,r.id,1))return false;
    if(r.slot==='背包'){w.bag=r.id==='satchel3'?4:r.t;return true}
    if(r.slot==='常备'){
      const k=w.kit??={};k[r.id]=1;
      if(r.id==='drum4')k.faces=1;
      if(r.id==='case3')k.hp=k.mp=0;
      return true
    }
    const u=G?.player;
    switch(r.id){
      case 'wax3':w.buffs['兵刃'].wax=1;return true;
      case 'membrane4':w.kit.faces++;return true;
      case 'peg3':after.push(()=>{tableSite={...anchor(ch),until:at+300000,count:5}});return true;
      case 'pot4':after.push(()=>placePot(ch,at));return true;
      case 'dry1':after.push(()=>{meal={...anchor(ch),x:u.x,y:u.y,t:5,hp:u.hp}});return true;
      case 'heal1':case 'wake2':{
        const hp=r.id==='heal1';
        (w.kit??={})[hp?'heal':'wake']=at+90000;
        after.push(()=>restore(u,hp));return true
      }
      case 'dawn4':(w.kit??={}).dawn=at+90000;break
    }
    if(w.buffs[r.slot]&&a.replace!==w.buffs[r.slot].id)return false;
    w.buffs[r.slot]=r.charges?{id:r.id,start:at,n:r.charges}:{id:r.id,start:at};
    if(CAMP[r.id])after.push(()=>camp(ch,r.id));
    return true
  }
  function restore(u,hp){
    if(hp)u.hp=Math.min(u.hpMax,u.hp+u.hpMax*.12);
    else u.res=Math.min(u.resMax,u.res+u.resMax*.2)
  }
  // 常备设置不复制消耗品，使用前按实时库存复核。
  function configure(ch,seq,key,value){
    if(!usable(ch)||!hasKit(ch))return false;
    const beat=key==='beat';
    const ok=khEco.tx(ch,d=>{
      const w=d.gather.work,k=w.kit,at=clock(ch,w);
      if(seq!==w.seq||paused(at))return false;
      if(beat){
        if(!k.drum4||!k.faces||k.beat>at||!beatReady(ch))return false;
        k.faces--;k.beat=at+90000
      }else if(key==='hp'||key==='mp'){
        if(!k.case3||!limits.includes(value))return false;
        k[key]=value
      }else if(key==='first'||key==='second'){
        if(!k.box3||value&&!foods.includes(value))return false;
        if(value)k[key]=value;else delete k[key]
      }else return false;
      clean(w,at);w.seq++;return true
    });
    if(ok&&beat)drums={...anchor(ch),until:khEco.now()+12000};
    return ok
  }
  function kitInfo(ch,r,w,at){
    const k=w?.kit,f=w?.buffs[r.slot],live=f?.id===r.id&&left(f,at)>0;
    const bound=r.slot==='背包'?!!w&&w.bag>=(r.id==='satchel3'?4:r.t):r.slot==='常备'&&!!k?.[r.id];
    const placed=ch===CH&&liveBench(ch),active=present(drums,ch)&&at<drums.until;
    const remaining=live&&f.n?f.n:bound&&r.id==='drum4'?k.faces:
      bound&&r.id==='bench3'?(placed?tableSite.count:0):null;
    const until=live&&!f.n?end(f):bound&&r.id==='bench3'&&placed?tableSite.until:bound&&r.id==='drum4'&&active?drums.until:0;
    const kitNote=bound?r.id==='drum4'?'鼓面 '+k.faces+' / 2'+(active?' · 正在鼓舞':''):
      r.id==='case3'?'生命 '+threshold(k.hp)+' · 法力 '+threshold(k.mp):
      r.id==='box3'?[k.first,k.second].map(id=>recipes[id]?.name||'未指定').join(' / '):
      r.id==='bench3'?placed?'工台剩 '+remaining+' 批':'野外用榫钉架台':'已扩容':
      live?remaining?'剩 '+remaining+' 次':'剩 '+Math.ceil((until-at)/1000)+' 秒':'';
    return {bound,remaining,until,kitNote}
  }
  const threshold=n=>n?n+'%':'关闭';
  function kitRows(ch,w,at,btn){
    const k=w.kit;
    const line=(id,action,tip='')=>{
      const r=recipes[id],v=kitInfo(ch,r,w,at);
      return '<div class="kcLine">'+icon(r)+'<span><b>'+r.name+'</b>　'+v.kitNote+'<small>'+tip+'</small></span>'+action+'</div>'
    };
    const cfg=(key,s)=>btn('cfg-'+key,s);
    return (k.case3?line('case3',cfg('hp','调生命')+cfg('mp','调法力'),'自动用药 · 止血散 '+stock(w,'heal1')+'　醒神露 '+stock(w,'wake2')):'')+
      (k.box3?line('box3',cfg('first','选主餐')+cfg('second','选备餐'),'副本脱战缺餐时，按顺序消耗背包里的食物'):'')+
      (k.drum4?line('drum4',btn('use-membrane4','补鼓面',false,!!useReason(ch,w,recipes.membrane4,at))+
        btn('cfg-beat','敲鼓',false,!k.faces||!!wait(k,'beat',at)||!beatReady(ch),true),
        (wait(k,'beat',at)||'脱战敲鼓 · 全队急速 +6% 持续 12 秒')+' · 蒙皮 '+stock(w,'membrane4')):'')+
      (k.bench3?line('bench3',liveBench(ch)?btn('bench','制作',false,!canBench(ch),true):
        btn('use-peg3','架台',false,!!useReason(ch,w,recipes.peg3,at)),liveBench(ch)?
        '初、中级 · 余 '+Math.ceil((tableSite.until-at)/1000)+' 秒，换区收起':'野外脱战使用 · 榫钉 '+stock(w,'peg3')):'')
  }
  function nextSetting(k,key){
    if(key==='hp'||key==='mp')return limits[(limits.indexOf(k[key]||0)+1)%limits.length];
    const other=key==='first'?k.second:k.first,choices=['',...foods.filter(x=>x!==other)];
    return choices[(choices.indexOf(k[key]||'')+1)%choices.length]
  }
