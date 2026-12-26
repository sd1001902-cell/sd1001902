// 乱序压力：真走一整座团本，途中换人、掉装、死人、团灭、存档重读。接在 raid.js 后。ARG={runs:[{dg,heroic,gear,cls,ti,i,crew}]}
loadGame();
const A7=JSON.parse(ARG),DSK7=[...disk.entries()];
const ORANGE=new Set();for(const c of Object.keys(TREE)){for(let t=0;t<TREE[c].length;t++)ORANGE.add(khOrangeId(c,t));ORANGE.add(khOrangeComId(c))}
const clean7=()=>{disk.clear();for(const [k,v] of DSK7)disk.set(k,v);reseed(4111);loadGame();G=null};
function chaos(o){
  clean7();
  const {dg,heroic=false,gear='T2',cls='mage',ti=0,i=0}=o;
  let s=(77001+i*7331+dg.length*101+(heroic?17:0))>>>0;const R=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296);
  const bad={},note=(k,x)=>{const b=bad[k]||(bad[k]={n:0,x:[]});b.n++;if(b.x.length<3)b.x.push(String(x).slice(0,260))};
  const S={swap:0,kill:0,wipe:0,forced:0,real:0,artificial:0,loot:0,given:0,equipLive:0,reload:0,mob:0,bossTry:0,stuck:0};
  reseed(1000+i*37);team(dg,{heroic,gear,crewGear:o.crew===''?'':o.crew||gear,cls,ti});CH.crewMem={};delete CH.khReview;CH.gold=9e5;
  const a=khOrangeId(cls,ti),c=khOrangeComId(cls);CH.khOrT={};CH.eq[ITEM[a].slot]=a;CH.khOrT[a]=1;CH.eq[ITEM[c].slot]=c;CH.khOrT[c]=1;
  const order=raidBosses(dg);let g,p;
  const known=new Set();
  function begin(done){
    g=newDungeon(charStats(CH),dg,45119+i*1911+done.length,{heroic,from:0,done});G=g;p=g.player;
    if(!meetApply(g))note('集合石阵容没用上',done.length);
    if(typeof crewAutoFill==='function'&&0)crewAutoFill();
    for(const u of g.party)if(u!==p){u.khCrewXP||(u.khCrewXP={});for(const b of order)u.khCrewXP[raidCrewId(b)]=8}
    bots('进场');
  }
  // 每个队友的面板应当等于用他本人档案重算一次的结果，重绑两次也不变
  function bots(when){
    const P=g.party;
    for(const [k,want] of [['tank',2],['heal',2],['dps',6]])if(P.filter(u=>roleOf(u)===k).length!==want)note('职责人数变了',when+' '+k+' '+P.filter(u=>roleOf(u)===k).length);
    if(g.tanks.some(u=>roleOf(u)!=='tank')||g.heals.some(u=>roleOf(u)!=='heal'))note('坦克治疗名单对不上',when);
    for(const u of P){
      if(u===p)continue;
      const v=()=>JSON.stringify([+u.pow.toFixed(6),u.hpMax,+u.armor.toFixed(6),+u.crit.toFixed(6),u.sk,u.khRaidPower,u.khRaidTaken,u.thr,u.dmgP,u.healP,u.spd,u.flags,u.il]);
      const st={khProc:u.khProc,khPathState:u.khPathState,khBurst:u.khBurst,khSu:u.khSu,khOr:u.khOr,khOrC:u.khOrC,pet:u.pet&&u.pet.k,res:u.res,hp:u.hp};
      const x=v();khGuildBind(u);const y=v();if(x!==y)note('重绑后面板变了',when+' '+u.name+' '+x.slice(0,120)+' → '+y.slice(0,120));
      for(const k of ['khProc','khPathState','khBurst','khSu','khOr','khOrC'])if(st[k]!==u[k])note('同一个人重绑丢了 '+k,when+' '+u.name+u.cls);
      if(!!st.pet!==!!u.pet||st.pet&&Math.abs(st.pet-u.pet.k)>1e-9)note('重绑后契兽变了',when+' '+u.name+' '+st.pet+'→'+(u.pet&&u.pet.k));
      if(u.pet&&u.cls!=='hunter')note('不是猎人却有契兽',when+' '+u.name+u.cls);
      if(!Number.isFinite(u.hp)||u.hp>u.hpMax+1)note('血超上限',when+' '+u.hp+'/'+u.hpMax);
      const gb=u.gear?.guildBase;if(!gb)note('没有原装记录',when+' '+u.name);
      else for(const s2 of SLOTS)if(ORANGE.has(gb.eq[s2]))note('原装记录里有橙装',when+' '+u.name+' '+gb.eq[s2]);
    }
    const ids=P.map(u=>u.name);if(new Set(ids).size!==10)note('重名',when+' '+ids.join());
  }
  function dirty(when){
    const save=(eq,where)=>{for(const s2 in eq||{}){if(ORANGE.has(eq[s2]))note('临时橙装写进存档',when+' '+where+' '+eq[s2]);if(!ITEM[eq[s2]])note('存档里有不存在的装备',when+' '+where+' '+eq[s2])}};
    for(const k in CH.khCrewGear||{}){const q=CH.khCrewGear[k];save(q.eq,'khCrewGear '+k);for(const id of [...(q.reserve||[]),...(q.log||[]).map(r=>r.id)])if(ORANGE.has(id))note('临时橙装写进存档',when+' 备用/记录 '+id)}
    for(const q of SAVE.soc?.P||[])if(q.kit){save(q.kit.eq,'居民 '+q.n);for(const id of [...(q.kit.reserve||[]),...(q.kit.log||[]).map(r=>r.id)])if(ORANGE.has(id))note('临时橙装写进存档',when+' 居民备用 '+id)}
    for(const k in CH.meetStone||{})if(Array.isArray(CH.meetStone[k]))for(const m of CH.meetStone[k])if(m?.eq&&!m.self)save(m.eq,'集合石 '+m.n);
    const walk=(v,path,d)=>{if(typeof v==='number'&&!Number.isFinite(v))note('存档里有 NaN',when+' '+path);else if(v&&typeof v==='object'&&d<9)for(const k in v)walk(v[k],path+'.'+k,d+1)};walk(SAVE.chars,'chars',0);walk(SAVE.soc?.P,'P',0);
    let t;try{t=khSerialize(SAVE);khCheckImport(JSON.parse(t))}catch(e){note('存档校验不过',when+' '+(e.message||e))}
  }
  const B=g=>g.map.bounds||{w:g.map.w,h:g.map.h};
  function check(when){
    const m=sane(g);if(m)note('NaN',when+' '+m);
    for(const u of g.party){
      const inside=g.ydRaid?ydInside(u.x,u.y)||!!u.belly:g.dgId==='night'||g.khLand?!!regionAt(g.map,u.x,u.y):true;
      u.t7out=inside||!u.alive||u.dash||u.kb?0:(u.t7out||0)+1;
      if(u.t7out===4)note('人出地图',when+' '+u.name+u.cls+' '+Math.round(u.x)+','+Math.round(u.y));
      if(u.alive&&!(u.hp>0))note('活着但没血',when+' '+u.name+u.hp);
      if(!u.alive&&(u.khBurst||u.cast||u.khProc||u.khPathState&&u!==p))note('死人身上还有状态',when+' '+u.name+u.cls);
      for(const z of ['res'])if(u.res>u.resMax+1||u.res<-1)note('资源越界',when+' '+u.name+u.cls+' '+u.res+'/'+u.resMax);
      if(u!==p&&u.khPathState&&(u.khPathState.owner!==u.id||u.khPathState.cls!==u.cls))note('主修状态是别人的',when+' '+u.name+u.cls+'<-'+u.khPathState.cls);
      if(u!==p&&u.khBurst&&!u.sk.includes(u.khBurst.id))note('爆发不是自己的',when+' '+u.cls+' '+u.khBurst.id);
      if(u!==p&&u.khOr&&u.flags.khOrange!==u.khOr.key&&u.khOr.key&&u.khOr.key!==u.flags.khOrange)note('橙装状态与身上不符',when+' '+u.khOr.key+'/'+u.flags.khOrange);
    }
  }
  // 团灭站起来以后身上应当干净
  function fresh(when){
    for(const u of g.party){
      const own=u===p?g:u;
      const q={khBurst:own.khBurst,khProc:own.khProc,khOr:u.khOr,khOrC:u.khOrC,khSu:u.khSu,stk:u.stk,queue:u.queue,cast:u.cast,shield:u.shield||null,khOrSh:u.khOrSh||null,cp:u.cp||null,hot:u.hot||null,buffs:u.buffs.length||null,khShell:u.khShell||null,active:own.khPathState&&Object.keys(own.khPathState.active).length||null,dash:u.dash,kb:u.kb,stun:u.stun||null,khWardSource:u.khWardSource,khPathWall:u.khPathWall};
      for(const k in q)if(q[k])note('团灭后残留 '+k,when+' '+(u===p?'玩家':u.name)+u.cls+' '+JSON.stringify(q[k]).slice(0,80));
      const left=Object.entries(u.cds).filter(([k,v])=>v>0);if(left.length)note('团灭后冷却没清',when+' '+left[0]);
      if(u.hp!==u.hpMax)note('团灭后没满血',when);
    }
  }
  function settle(b){
    khQueueLoot(b.mob,false);S.loot++;
    const live=new Map(g.party.map(u=>[u.id,u.il]));
    const q=CH.khLoot?.[0];
    if(q)for(const r of q.rolls){
      khDecideRoll(CH,r,R()<.3?'greed':'pass',R);
      if(r.win>=0&&!r.won){const w=r.rolls[r.win];if(khGuildGrant(CH,q,r,w,false))S.given++}
    }
    CH.khLoot=[];
    for(const u of g.party)if(u!==p&&live.get(u.id)!==u.il)S.equipLive++;
    bots('分装后 '+b.mob);dirty('分装后 '+b.mob);
  }
  function swap(when){
    const L=g.party.filter(u=>u!==p),u=L[Math.floor(R()*L.length)],role=roleOf(u);
    const pool=recruitPool(role,g.dg.lv,3,{ex:g.party.map(v=>v.name)});if(!pool.length)return;
    const old={n:u.name,c:u.cls};
    crewKick(g,u);crewJoin(g,u,pool[Math.floor(R()*pool.length)]);S.swap++;
    if(u.name===old.n)note('换人没换掉',when);
    for(const k of ['khBurst','khProc','khPathState','khSu','khOr','khOrC','khSoul','stk','queue','cast','khSuVeils','khWardSource','khPathWall'])if(u[k])note('换人后残留 '+k,when+' '+old.c+'→'+u.cls);
    if(u.khOrSh||u.shield||u.khShell)note('换人后残留护盾',when+' '+old.c+'→'+u.cls);
    if(g.khOrQ?.some(q=>q.u===u))note('换人后还有排队追击',when);
    bots('换人 '+when);
  }
  let guard=0;
  function frame(walk){
    if(g.state==='wipe'){S.wipe++;g.ev.length=0;retryStage(g);fresh('重来');for(let k=0;k<30;k++){tickG(g);g.ev.length=0}return}
    if(!walk)g.input.mx=g.input.my=0;
    if(raidFighting(g)&&p.alive){
      botAI(g,p,TICK);g.input.mx=p.mx;g.input.my=p.my;
      if(g.tick%30===0){if(g.khDuty)khRaidActive(g);if(!(p.cds[p.sk[SK_SLOTS]]>0))g.input.press.push(SK_SLOTS)}
    }
    tickG(g);if(g.ev.length&&g.state==='play')crewEvents(g);if(g.ydDirty)khStageEvents(g);
    for(const e of g.ev)if(e.k==='kill'&&!e.boss&&!e.sum)S.mob++;
    g.ev.length=0;
    if(g.tick%15===0)check(g.stage?.n+' '+(g.boss?.mob||''));
    // 每 6 秒有一成机会突然倒一个队友
    if(g.tick%180===0&&raidFighting(g)&&R()<.10){const L=g.party.filter(u=>u.alive&&u!==p),b=g.units.find(e=>e.team===1&&e.alive&&e.combat);if(L.length&&b){kill(g,L[Math.floor(R()*L.length)],b);S.kill++}}
  }
  function sweep(cap=100){const until=g.t+cap;while(raidFighting(g)&&g.t<until&&g.state!=='done')frame();if(raidFighting(g)){S.stuck++;for(const e of g.units.filter(e=>e.team===1&&e.alive&&e.combat&&e.kind!=='boss'))kill(g,e,p)}}
  function advance(x,y,stop,pack){
    const until=g.t+130;
    while(g.t<until){
      if(g.state==='wipe'){frame();continue}
      if(!p.alive){if(!raidFighting(g)){for(const m of g.party)if(!m.alive){m.alive=true;m.hp=m.hpMax>>1;m.act=''}}else frame();continue}
      if(raidFighting(g)){sweep();continue}
      const e=raidPullTarget(g);
      if(pack&&e?.pk?.o===pack&&dist(p,e)<315){g.input.pull=1;frame();continue}
      p.mx=p.my=0;
      if(navTo(g,p,x,y,stop)){g.input.mx=g.input.my=0;return true}
      g.input.mx=p.mx;g.input.my=p.my;frame(true);
    }
    note('走不到',(g.stage?.n||'')+' '+Math.round(x)+','+Math.round(y)+' 人在 '+Math.round(p.x)+','+Math.round(p.y)+(pack?' 找 '+pack:''));return false;
  }
  function guards(pk){
    const T=g.khLand?.groups?.[pk.o];if(!T)return;
    for(let k=0;k<7&&T.some(e=>e.alive);k++){
      const t=T.filter(e=>e.alive).sort((a,b)=>dist(p,a)-dist(p,b))[0];
      if(!advance(t.x,t.y,81,pk.o))break;
      if(t.alive&&raidPullTarget(g)?.pk===pk){g.input.pull=1;frame();sweep()}
    }
  }
  function ydWalk(key){
    const until=g.t+240;
    while(g.t<until){
      if(g.state==='wipe'){frame();continue}
      if(!p.alive){if(!raidFighting(g)){for(const m of g.party)if(!m.alive){m.alive=true;m.hp=m.hpMax>>1;m.act=''}}else frame();continue}
      if(raidFighting(g)){sweep();continue}
      if(!g.ydPath)ydStartPath(g,key);
      while(g.ydPath&&g.t<until&&g.state==='play'&&!raidFighting(g))frame();
      if(!g.ydPath&&!raidFighting(g)&&g.state==='play')return true;
    }
    note('走不到',key);return false;
  }
  function ydPack(pk){
    const L=()=>g.units.filter(e=>e.pk===pk&&e.alive);if(!L().length)return;
    if(!heroic&&pk.o===19){ydWalk('store');ydAction(g)?.run();frame()}
    const live=L()[0];if(!live)return;
    if(dist(p,live)>470)ydWalk(pk.march||ydNearest(live.x,live.y));
    const until=g.t+200;
    while(g.t<until){
      if(g.state==='wipe'){frame();ydWalk(pk.march||ydNearest(live.x,live.y));continue}
      if(raidFighting(g)){sweep();continue}
      if(!p.alive){for(const m of g.party)if(!m.alive){m.alive=true;m.hp=m.hpMax>>1;m.act=''}continue}
      const t=L().sort((a,b)=>dist(p,a)-dist(p,b))[0];if(!t)return;
      if(raidPullTarget(g)?.pk===pk){g.input.pull=1;frame();continue}
      navTo(g,p,t.x,t.y,45);g.input.mx=p.mx;g.input.my=p.my;frame(true);
    }
    note('守军没清完',pk.o);
  }
  function boss(z){
    let b=g.bossU.find(e=>e.mob===z.boss),tries=0,forced=false;
    if(!b||!b.alive)return;
    for(let k=0;k<14&&b.alive;k++){
      if(g.state==='wipe'){frame();continue}
      if(dist(p,b)<=490&&raidPullTarget(g)===b){
        g.input.pull=1;g.input.ntPullId=b.id;frame();
        if(!b.combat){note('拉不动首领',b.mob);break}
        tries++;S.bossTry++;const t0=g.t;
        while(g.state==='play'&&b.alive&&b.combat&&g.t-t0<420){
          frame();
          // 有一半的首领，第一次打到一半强制全灭
          if(!forced&&tries===1&&o.force!==0&&(i+order.indexOf(z.boss))%2===0&&b.hp<b.hpMax*.6){forced=true;S.forced++;for(const m of g.party.filter(u=>u.alive))kill(g,m,b)}
        }
        if(b.alive&&g.state==='play'&&g.t-t0>=420){note('首领七分钟没打完',b.mob+' 剩 '+Math.round(b.hp/b.hpMax*100)+'%');S.stuck++}
        if(!b.alive){S.real++;break}
        if(g.state==='play'&&!b.combat&&b.alive)continue;
        if(tries>=2){ // 两次没过就直接打倒，继续往后走
          if(g.state==='wipe')frame();
          if(raidPullTarget(g)!==b){if(z.yd)ydWalk(z.yd.key);else advance(b.x,b.y,205)}
          g.input.pull=1;g.input.ntPullId=b.id;frame();for(let j=0;j<100&&g.state==='play';j++)frame();
          for(const e of g.units.filter(u=>u.alive&&u.m7main===b.id))kill(g,e,p);
          if(b.alive){kill(g,b,p);S.artificial++}frame();break;
        }
        continue;
      }
      if(z.yd){if(!ydWalk(z.yd.key))g.party.forEach((u,j)=>{u.x=u.px=b.x+(j%5-2)*60;u.y=u.py=b.y+170+Math.floor(j/5)*45})}
      else if(ntAtlasStart(g,z)){const until=g.t+85;while(g.ntRoute&&g.t<until)frame();if(g.ntRoute)note('走廊走不完',b.mob)}
      else if(!advance(b.x,b.y,205)){g.party.forEach((u,j)=>{u.x=u.px=b.x+(j%5-2)*60;u.y=u.py=b.y+170+Math.floor(j/5)*45})}
      if(raidPullTarget(g)?.pk){g.input.pull=1;frame();sweep()}
    }
    if(b.alive){note('首领打不到',b.mob+' 距离 '+Math.round(dist(p,b))+' '+g.state+' 目标 '+(raidPullTarget(g)?.mob||'无'));for(const e of g.units.filter(u=>u.alive&&u.m7main===b.id))kill(g,e,p);kill(g,b,p);S.artificial++}
    for(let j=0;j<20&&g.state==='play';j++)frame(true);
    raidMark(CH,b.mob,heroic);const w=raidWeek(CH,heroic).done;const ix=w.indexOf(b.mob);if(ix>=0)w.splice(ix,1);
    settle(b);
  }
  begin([]);dirty('进场');
  let half=false;
  for(let again=0;again<2;again++){
    let cut=false;
    const Z=g.map.zones||order.flatMap((id,k)=>{const e=g.bossU.find(q=>q.mob===id),a=e?.arena||g.map.arenas.find(q=>q.boss===id);return k%2?[{boss:id,yd:a}]:[{reg:a.reg},{boss:id,yd:a}]});
    for(const z of Z){
      if(z.boss){
        if(!g.bossU.find(e=>e.mob===z.boss)?.alive)continue;
        boss(z);known.add(z.boss);
        if(g.state!=='play'&&g.result)break;
        const alive=g.party.every(u=>u.alive);if(!alive)for(const u of g.party)if(!u.alive){u.alive=true;u.hp=u.hpMax;u.act='';u.buffs.length=0}
        if(R()<.75)swap('打完 '+z.boss);if(R()<.35)swap('再换 '+z.boss);
        if(!half&&known.size===4){ // 打到一半：存盘、重读、接着进
          half=true;
          if(!saveGame())note('存不了盘','');
          const before=JSON.stringify(CH.khCrewGear||{}),kits=JSON.stringify((SAVE.soc?.P||[]).map(q=>q.kit||0));
          loadGame();CH=SAVE.chars.find(c=>c.id===CH.id)||SAVE.chars[0];S.reload++;
          if(JSON.stringify(CH.khCrewGear||{})!==before)note('存取后旅人装备变了',before.length+'/'+JSON.stringify(CH.khCrewGear||{}).length);
          {const K=JSON.parse(kits),N=(SAVE.soc?.P||[]);for(let k=0;k<K.length;k++){const a=JSON.stringify(K[k]),b=JSON.stringify(N[k]?.kit||0);if(a!==b){let j=0;while(a[j]===b[j])j++;note('存取后居民装备变了',N[k]?.n+' '+a.slice(Math.max(0,j-50),j+70)+' → '+b.slice(Math.max(0,j-50),j+70))}}}
          const names=g.party.map(u=>u.name+u.il);
          begin([...known]);
          const now=g.party.map(u=>u.name+u.il);const df=now.filter((n,k)=>n!==names[k]);
          if(df.length)note('重进后名单或装等不同',df.slice(0,4).join()+' 原 '+names.filter((n,k)=>n!==now[k]).slice(0,4).join());
          cut=true;break;
        }
      }else{
        if(z.reg!==undefined){for(const pk of g.map.packs.filter(pk=>pk.reg===z.reg&&pk.o!==8).sort((a,b)=>a.o-b.o))ydPack(pk)}
        else for(const pk of g.map.packs.filter(pk=>pk.land===z.id))guards(pk);
      }
    }
    if(!cut)break;
  }
  dirty('结束');
  return {tag:dg+(heroic?'H':'N')+'/'+cls+ti+'/'+i,g:gear,t:Math.round(g.t),known:known.size,res:g.result||'',S,bad};
}
for(const o of A7.runs){const t0=realNow();try{const r=chaos(o);r.sec=+((realNow()-t0)/1000).toFixed(1);out(JSON.stringify(r))}catch(e){out(JSON.stringify({tag:o.dg+(o.heroic?'H':'N')+'/'+o.cls+o.ti+'/'+o.i,err:String(e.stack||e).split('\n').slice(0,7).join(' | ')}))}}
