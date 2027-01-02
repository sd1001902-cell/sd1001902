// 自由大图上由坦克带头开怪（用户 2027-01-02）。
// 原来的连拉只认旧长图的固定路线，换成自由大图以后再没启动过，变成玩家走在前面先挨打。
// 这里沿用连拉的状态和提示：先走过去，再一组接一组收，拉齐了聚拢，最后才喊开爆发。
const KH_BIND={w_bind:1,pl_bind:1,r:460,cd:20,taunt:6,stun:1,near:36,slide:.32};
// 一段最多跑多远、两段合计最多跑多远。头领血厚招重，一波最多带一组，放在最后接。
const KH_LEAD={step:1060,total:1750,wait:3.2,packs:[1,2,3]};
const khBindId=u=>u.cls==='paladin'?'pl_bind':'w_bind';
const khBindReady=u=>!(u.cds[khBindId(u)]>0);
// 拉几组由玩家定，按角色记在本机。默认两组。
function khLeadCount(){
  try{const n=+localStorage.getItem('kh_party05_haul');return KH_LEAD.packs.includes(n)?n:2}catch{return 2}
}
function khLeadSet(n){try{localStorage.setItem('kh_party05_haul',n)}catch{}}
// 坦克是玩家自己也一样带头：全自动替他走，基础自动里点了「拉几组」才走，推摇杆随时接手。
function khLeadOn(g){
  return !!g.ks&&!g.ks.done&&g.state==='play'&&typeof khAtlas==='function'&&!!khAtlas(g)&&
    !!g.tank?.alive&&g.player.alive
}
const khLeadMine=g=>g.tank===g.player;
// 坦克正奉命去开的那一组。流波、玄宫的尾王平时只认玩家点名，这时放行。
const khLeadSent=(g,e,u)=>{const c=g.tw?.chain;return !!u&&u===g.tank&&!!c?.wild&&c.ids[c.count]===e.twIdx};
/* ---------- 聚怪：把身边已交战的小怪一把拽拢，全部转过来打自己 ---------- */
// 五人本、秘境、团本一个样。只有团本首领开打以后停手，那时的小怪归首领机制管。
const khTankFree=g=>g.kind==='dungeon'&&!(g.raid&&g.boss?.alive&&g.boss.combat&&!g.boss.reset);
function khBindFoes(g,u){
  return g.units.filter(e=>e.team===1&&e.alive&&e.combat&&!e.reset&&e.kind==='mob'&&!e.fly&&!(e.down>0)&&!e.def.sunk&&!e.fix&&
    !e.dash&&dist(u,e)-e.r<=KH_BIND.r&&(!g.tw||twFree(g,...plane(u),...plane(e))))
}
function khBindCast(g,u){
  const list=khBindFoes(g,u);
  if(!list.length||u.stun>0||u.dash)return false;
  u.cds[khBindId(u)]=KH_BIND.cd;
  list.sort((a,b)=>dist(u,a)-dist(u,b));
  let n=0;
  for(const e of list){
    t2taunt(g,u,e,KH_BIND.taunt);
    const d=dist(u,e);
    if(d>KH_BIND.near+e.r){
      // 落在坦克身前一圈，按来的方向错开，不叠成一个点。
      const a=datan2(e.y-u.y,e.x-u.x),r=u.r+e.r+16+14*(n++%3),x=u.x+dcos(a)*r,y=u.y+dsin(a)*r;
      const ok=!g.tw||twFree(g,...plane(u),...plane({x,y}));
      e.khSlide={t:0,x:e.x,y:e.y,X:ok?x:u.x,Y:ok?y:u.y};
    }
    stunMob(e,KH_BIND.stun);
  }
  u.act='bash';u.actT=0;
  ev(g,{k:'t2',e:'khBind',u:u.id,ids:list.map(e=>e.id),cls:u.cls});
  return true
}
// 玩家当坦克时，挑衅和喝令每 20 秒一次顺带聚怪。副本里都有，按钮会换成「疏属锁」「羲和引」。
function khBindArmed(g,u=g?.player){
  return !!u&&u===g.tank&&(u.cls==='warrior'||u.cls==='paladin')&&khTankFree(g)&&khBindReady(u)
}
function khBindPress(g,u){
  if(u!==g.player||!khBindArmed(g,u))return false;
  const list=khBindFoes(g,u);
  return (list.length>1||list.some(e=>e.target!==u.id))&&khBindCast(g,u)
}
const KH_BIND_NAME={warrior:'疏属锁',paladin:'羲和引'};
// 被拽的那一小段只管位置，到了才恢复行动。
function khBindSlide(g,e,dt){
  const s=e.khSlide;if(!s)return false;
  s.t+=dt;
  const k=Math.min(1,s.t/KH_BIND.slide),v=1-(1-k)*(1-k);
  e.x=s.x+(s.X-s.x)*v;e.y=s.y+(s.Y-s.y)*v;e.mx=e.my=0;
  if(k>=1)e.khSlide=null;
  return true
}
// 两组以上混在一起时，能打断的法术一只念完下一只再念。队伍的断法安排一次只顾得上一只，同时念就只能干挨。
function khCastWait(g,e,a){
  if(!g.ks||e.kind!=='mob'||!a.intr)return false;
  let n=0,busy=false;
  for(const m of g.units)if(m.team===1&&m.alive&&m.combat&&m.kind==='mob'){n++;if(m!==e&&m.bc?.id==='cast'&&m.bc.intr)busy=true}
  return busy&&n>6
}
// 坦克嘲讽时，小怪正对着队友念的那发改成打坦克。
function khTauntCast(g,u,e){
  if(!khTankFree(g)||u!==g.tank||e.kind!=='mob'||e.bc?.id!=='cast'||!e.bc.tid||e.bc.hard)return;
  e.bc.tid=u.id
}
/* ---------- 接怪：有怪在打队友，电脑坦克马上收回来（用户 2027-01-02） ---------- */
function khCatchOn(g,u){
  return u===g.tank&&khTankFree(g)&&g.state==='play'&&khPartyAuto(g,u)
}
const khLoose=(g,u,foes)=>foes.filter(e=>e.kind==='mob'&&e.alive&&e.combat&&!e.reset&&!e.fix&&!e.fly&&!(e.down>0)&&e.target!==u.id&&!hasBuff(e,'taunt'));
// 要收的怪：在打别人的，加上远远站着放箭、不肯靠过来的。首领战里只管前一种。
function khGatherNeed(g,u,foes){
  const loose=khLoose(g,u,foes),far=g.boss?.combat?[]:foes.filter(e=>e.kind==='mob'&&e.alive&&e.combat&&!e.reset&&!e.fix&&!e.fly&&
    !(e.down>0)&&!loose.includes(e)&&e.def.ranged&&dist(u,e)-e.r>130&&g.t-e.combatT>.3);
  return {loose,all:loose.concat(far)}
}
// 一大群怪都在打坦克时提前开减伤，别等到半血。一次只开一个，接着用。
function khTankBrace(g,u,foes){
  if(!khCatchOn(g,u)||u.stun>0||u.dash||u.cast||u.queue||hasBuff(u,'wall')||hasBuff(u,'w_reflect')||u.shield>0||u.hp>u.hpMax*.82)return false;
  let n=0;for(const e of foes)if(e.kind==='mob'&&e.alive&&e.combat&&e.target===u.id&&dist(u,e)-e.r<150)n++;
  if(n<6)return false;
  const use=id=>u.sk.includes(id)&&!(u.cds[id]>0)&&castSk(g,u,id)==='ok';
  if(u.cls==='warrior')return use('w_wall')||u.hp<u.hpMax*.7&&use('w_reflect');
  if(u.hp<u.hpMax*.45&&use('pl_shield'))return true;
  if(u.cds.pl_ward>0||!u.sk.includes('pl_ward'))return u.hp<u.hpMax*.55&&use('pl_shield');
  u.ftarget=u.id;return use('pl_ward')
}
function khTankCatch(g,u,foes){
  if(!khCatchOn(g,u)||u.stun>0||u.dash||u.cast||g.tw?.chain?.phase==='gather'||!khBindReady(u)){u.khCatchT=null;return false}
  const {loose,all}=khGatherNeed(g,u,foes),mobs=foes.filter(e=>e.kind==='mob'&&e.alive&&e.combat&&!e.reset);
  // 只跑了一只，单体嘲讽就够。
  if(all.length<2&&!(all.length&&mobs.length>2)){u.khCatchT=null;return false}
  u.khCatchT??=g.t;
  const reach=khBindFoes(g,u).filter(e=>all.includes(e));
  if(!reach.length)return false;
  // 全进范围再拽，一把收齐。已经贴到队友身上的等不了，最多等 1.2 秒。
  // 差一步就能全进来的，再顶半秒。
  const wait=g.t-u.khCatchT,close=loose.some(e=>{const t=g.byId[e.target];return reach.includes(e)&&t&&dist(e,t)-e.r-t.r<46}),
    soon=wait<.5&&all.some(e=>!reach.includes(e)&&dist(u,e)-e.r<KH_BIND.r+110);
  if(reach.length===all.length||close&&reach.length>1&&!soon||wait>1.2){u.khCatchT=null;return khBindCast(g,u)}
  return false
}
// 聚怪好了就朝最远那只顶过去，让两波都进范围。没好就奔着正在打队友的那只去，嘲讽和冲锋都跟着这个目标。
function khCatchAim(g,u,foes,tg){
  if(!khCatchOn(g,u)||tg.kind==='boss'&&tg.target!==u.id)return tg;
  const {loose,all}=khGatherNeed(g,u,foes);
  if(khBindReady(u)&&all.length){
    const out=all.filter(e=>dist(u,e)-e.r>KH_BIND.r*.94);
    if(out.length)return out.sort((a,b)=>dist(u,b)-dist(u,a))[0]
  }
  if(!loose.length)return tg;
  return loose.sort((a,b)=>(a.target===g.player.id?0:200)+dist(u,a)-(b.target===g.player.id?0:200)-dist(u,b))[0]
}
/* ---------- 绕行（用户 2027-01-02） ---------- */
// 寻路格子上给怪群周围加路费，能绕就绕，绕不过去才硬穿。只管坦克和玩家，怪也只被这两个人惊动。
let khShun=null;
const KH_SHUN={r:148,fee:60,quota:[4300,7700,KS_NEED]};
const khSkipped=(g,i)=>!!g.tw.skip?.has(i);
function khShunCost(x,y){
  for(const s of khShun.spots){const a=x-s.x,b=(y-s.y)/KY;if(a*a+b*b<s.r*s.r)return KH_SHUN.fee}
  return 0
}
function khShunHit(x,y,X,Y){
  const dx=X-x,dy=(Y-y)/KY,len=dx*dx+dy*dy;
  for(const s of khShun.spots){
    const a=s.x-x,b=(s.y-y)/KY,k=len?clamp((a*dx+b*dy)/len,0,1):0,u=a-k*dx,v=b-k*dy;
    if(u*u+v*v<s.r*s.r)return true
  }
  return false
}
// 要绕开哪些：玩家点名绕行的，加上直奔首领时路上所有没开的小怪。半秒更新一次，巡逻队挪远了才算变。
function khShunFor(g,u){
  const q=g.tw;
  if(!g.ks||!q?.loaded||u!==g.player&&u!==g.tank||typeof khAtlas!=='function'||!khAtlas(g))return null;
  const c=q.chain,rush=!!(c?.wild&&c.rush&&c.phase==='plan');
  if(!rush&&!q.skip?.size)return null;
  const old=q.shun;
  if(old&&old.rush===rush&&g.t-old.at<.5)return old.spots.length?old:null;
  const goal=rush&&khLeadAim(g,c),spots=[];
  for(const i of q.loaded){
    if(q.beaten[i]||c?.wild&&c.ids.includes(i)||!(khSkipped(g,i)||rush&&!khLeadBoss(q.packs[i])))continue;
    for(const e of khLeadPack(g,i))if(!e.combat&&!(goal&&dist(e,goal)<KH_SHUN.r+40)){const [x,y]=plane(e);spots.push({x,y,r:KH_SHUN.r+e.r})}
  }
  const same=old&&old.spots.length===spots.length&&spots.every((s,i)=>Math.abs(s.x-old.spots[i].x)+Math.abs(s.y-old.spots[i].y)<26);
  q.shun=same?{...old,at:g.t,rush}:{at:g.t,rush,spots,key:(q.shunKey=(q.shunKey||0)+1)};
  return q.shun.spots.length?q.shun:null
}
/* ---------- 带头开怪 ---------- */
function khLeadWay(g,a,b){
  const line=khAtlas(g).route(...a,...b);
  if(!line||line.length<2)return Infinity;
  let d=0;
  for(let j=1;j<line.length;j++)d+=Math.hypot(line[j][0]-line[j-1][0],(line[j][1]-line[j-1][1])/KY);
  return d
}
const khLeadPack=(g,i)=>(g.tw.packs?.[i]||[]).filter(e=>e.alive&&!e.reset);
const khLeadBoss=pack=>pack.some(e=>e.kind==='boss');
const khLeadHead=pack=>pack.some(e=>e.twGuard||e.elite);
// 以地图挑中的那组为准，就近再凑几组。头领放最后接，这样先到的小怪已经站稳。
function khLeadIds(g,first,n){
  const q=g.tw,A=khAtlas(g),start=khLeadPack(g,first);
  if(!start.length||khLeadBoss(start)||n<2)return {ids:[first],way:0};
  const heads=n>2?2:1,rows=[];
  for(const i of q.loaded){
    if(i===first||q.beaten[i]||!groups[i][3]||q.avoid?.get?.(i)>g.t||khSkipped(g,i))continue;
    const p=khLeadPack(g,i),e=p[0];
    if(e&&!p.some(m=>m.combat)&&!khLeadBoss(p)&&A.canPull(g,e)&&dist(start[0],e)<KH_LEAD.total)rows.push({i,e,head:khLeadHead(p)})
  }
  const ids=[first];let sup=g.ks.sup+groups[first][3],way=0,left=heads-(khLeadHead(start)?1:0);
  let front=start[0],back=start[0];
  while(ids.length<n&&sup<KS_NEED){
    // 接在队伍的头或尾都行，只看多跑多少路。
    let best=Math.min(KH_LEAD.step,KH_LEAD.total-way),pick=null,cost=Infinity;
    for(const r of rows){
      if(ids.includes(r.i)||r.head&&left<1)continue;
      for(const side of ids.length>1?[0,1]:[1]){
        const from=side?back:front;
        if(dist(from,r.e)>=best)continue;
        const d=khLeadWay(g,plane(from),plane(r.e)),c=d+(r.head?220:0);
        if(d<best&&c<cost){cost=c;pick={...r,side,d}}
      }
    }
    if(!pick)break;
    way+=pick.d;sup+=groups[pick.i][3];if(pick.head)left--;
    if(pick.side){ids.push(pick.i);back=pick.e}else{ids.unshift(pick.i);front=pick.e}
  }
  // 离坦克近的一头先接。两头差不多时，把头领留到后面。
  if(ids.length>1){
    const to=e=>khLeadWay(g,plane(g.tank),plane(e))+(khLeadHead(khLeadPack(g,e.twIdx))?300:0);
    if(to(back)<to(front))ids.reverse()
  }
  return {ids,way}
}
// 首领旁边还有没清的怪群，先清掉再开首领。
function khLeadNear(g,e){
  if(e.kind!=='boss')return e;
  const q=g.tw;let best=430,near=null;
  for(const i of q.loaded){
    if(i===e.twIdx||q.beaten[i]||khSkipped(g,i))continue;
    for(const m of khLeadPack(g,i)){
      const d=dist(m,e);
      if(m.kind!=='boss'&&d<best&&khAtlas(g).canPull(g,m)&&khLeadWay(g,plane(e),plane(m))<620){best=d;near=m}
    }
  }
  return near||e
}
// 镇压明显走在前头：每个首领之间本该攒三成多，比这多出一成就不再碰小怪，直接去最近的首领。
function khLeadAhead(g){
  const q=g.tw,b=Object.values(q.bossGroups||{}),n=b.filter(i=>q.beaten[i]).length;
  return b.length>0&&n<b.length&&g.ks.sup>=KH_SHUN.quota[Math.min(n,2)]
}
function khLeadNext(g,boss){
  const q=g.tw,A=khAtlas(g),from=plane(g.tank);let best=Infinity,pick=null;
  for(const i of q.loaded){
    const pack=khLeadPack(g,i),e=pack[0];
    if(!e||q.beaten[i]||khSkipped(g,i)||khLeadBoss(pack)!==boss||q.avoid?.get?.(i)>g.t||!pack.some(m=>A.canPull(g,m)))continue;
    const to=boss?pack.find(m=>m.kind==='boss'):e,d=khLeadWay(g,from,plane(to));
    if(d<best){best=d;pick=to}
  }
  return pick
}
// 下一步打谁：领先就是首领。平时听地图的，地图挑中要绕行的那组就另找。
function khLeadPick(g){
  if(khLeadAhead(g)){const e=khLeadNext(g,true);if(e)return e}
  const e=khAtlas(g).plan(g);
  if(!e||!khSkipped(g,e.twIdx))return e;
  return (g.ks.sup<KS_NEED?khLeadNext(g,false):null)||khLeadNext(g,true)
}
function khLeadStart(g,e,n,follow){
  const q=g.tw,t=g.tank;
  if(!khLeadOn(g)||g.pull||e?.twIdx==null||!e.alive||!khAtlas(g).canPull(g,e))return false;
  const aim=khLeadNear(g,e),{ids,way}=khLeadIds(g,aim.twIdx,aim===e?n:1);
  q.chain={wild:true,phase:'plan',tank:t.id,ids,want:aim===e?n:1,count:0,eta:way/t.spd+2,at:g.t,best:Infinity,moved:g.t,minTank:1,minParty:1,follow:!!follow,deaths:g.ks.deaths,rush:aim.kind==='boss',spot:{x:t.x,y:t.y}};
  q.aim=q.autoAim=null;q.pullNext=0;
  if(ids.length>1)ksPullCue(g,t,'plan',ids.length);
  return true
}
const khLeadAim=(g,c)=>khLeadPack(g,c.ids[c.count]).sort((a,b)=>dist(g.tank,a)-dist(g.tank,b))[0];
function khLeadJoin(g,i){
  const c=g.tw.chain;
  if(!c?.wild||c.ids[c.count]!==i)return;
  if(!c.count){c.at=g.t;c.deaths=g.ks.deaths;c.phase='gather';if(c.ids.length>1)ksPullCue(g,g.tank,'gather',c.ids.length)}
  c.count++;g.tw.haul=c.count;
  if(c.count===c.ids.length)c.joinedAt=g.t
}
// 玩家掉在后面不算险，只看坦克扛不扛得住、治疗够不够得着。
function khLeadRisk(g,c){
  const t=g.tank;
  return t.id!==c.tank||!t.alive||t.hp<t.hpMax*.5||g.t-c.at>c.eta+6||
    g.party.some(u=>!u.alive||u.hp<u.hpMax*.35||roleOf(u)==='heal'&&(u.res<u.resMax*.2||u!==g.player&&dist(t,u)>HEAL_RANGE+20))
}
// 拉几组团灭了，坦克自己长记性：重来先少拉一组。这一波打过去就恢复。
function khLeadWipe(g){
  const q=g.tw,n=q.haul||0;q.haul=0;
  if(!g.ks||g.state!=='wipe'||n<2)return;
  q.haulCap=n-1;feed('刚才拉 '+n+' 组没扛住，这波坦克先拉 '+(n-1)+' 组','#ffd59a')
}
const khLeadMany=g=>Math.min(khLeadCount(),g.tw.haulCap||3);
function khLeadEnd(g){if(g.tw.chain?.wild)twDropChain(g)}
// 秘境里打起来的小怪不看离原位多远，跟着队伍走。五张图都按原位或牵引点判脱战，这里把两样一起带着走，回家前还原。
// 掉队的例外：离全队都超过 800 满 6 秒就放它回家，免得卡住的怪拖着全队脱不了战。首领那一组不管。
const KH_LEASH={far:800,wait:6};
function khLeash(g){
  const q=g.tw,p=g.player;
  for(const i of q.loaded){
    const pack=q.packs[i],hot=pack.filter(e=>e.alive&&e.combat&&!e.reset);
    for(const e of pack)if(e.khHome&&!hot.includes(e)){e.hx=e.khHome.x;e.hy=e.khHome.y;e.khHome=null}
    if(!hot.length||khLeadBoss(pack))continue;
    const a=q.anchors?.[i];
    for(const e of hot){
      e.khHome??={x:e.hx,y:e.hy,far:0,at:g.t,ax:a?.x,ay:a?.y};
      const h=e.khHome,lost=g.party.every(u=>!u.alive||dist(u,e)>KH_LEASH.far);
      h.far=lost?h.far+g.t-h.at:0;h.at=g.t
    }
    const gone=hot.every(e=>e.khHome.far>=KH_LEASH.wait),h=hot[0].khHome;
    for(const e of hot){e.hx=gone?e.khHome.x:p.x;e.hy=gone?e.khHome.y:p.y}
    if(a&&h.ax!=null){a.x=gone?h.ax:p.x;a.y=gone?h.ay:p.y}
  }
}
// 绕行的那组：打起来、打完了，或者还是走到跟前了，就不算绕行了。
function khSkipTick(g){
  const q=g.tw;if(!q.skip?.size)return;
  for(const i of [...q.skip]){
    const pack=khLeadPack(g,i);
    if(!pack.length||pack.some(e=>e.combat||dist(e,g.player)<=112&&twFree(g,...plane(g.player),...plane(e))))q.skip.delete(i)
  }
}
function khLeadTick(g){
  khSkipTick(g);
  const q=g.tw,t=g.tank,fighting=g.units.some(e=>e.team===1&&e.alive&&e.combat);
  khLeash(g);
  if(!fighting&&q.haul){if(q.haul>=(q.haulCap||9))q.haulCap=0;q.haul=0}
  const c=q.chain;
  if(!c?.wild){
    // 打着的时候点过「拉几组」：打完、血回上来，坦克自己就去，不用再点一次。
    if(q.pullNext&&!fighting&&!g.pull&&khLeadOn(g)&&!q.destination&&!HUD.mapBig&&g.t>=(q.leadAt||0)){
      q.leadAt=g.t+.35;
      if(t.hp<t.hpMax*.7||g.party.some(u=>u.hp<u.hpMax*.6))return;
      const n=q.pullNext,e=khLeadPick(g);q.pullNext=0;
      if(e&&khLeadStart(g,e,n,true))khLeadSay(g,n);
      return
    }
    // 全自动时由坦克去开下一组，玩家跟在后面。
    if(!khLeadOn(g)||fighting||g.pull||!g.auto||g.manual||q.destination||HUD.mapBig||g.t<(q.autoPause||0)||g.t<(q.leadAt||0))return;
    q.leadAt=g.t+.35;
    if(t.hp<t.hpMax*.7||g.party.some(u=>u.hp<u.hpMax*.6))return;
    const e=khLeadPick(g);
    if(e)khLeadStart(g,e,khLeadMany(g));
    else if(q.skip?.size&&g.ks.sup<KS_NEED){q.skip.clear();khOrderNote(g,'镇压不够，绕开的也得打')}
    return
  }
  if(!khLeadOn(g)||c.tank!==t.id)return khLeadEnd(g);
  if(c.phase==='plan'){
    if(fighting||!c.follow&&(!g.auto||g.manual)||q.destination)return khLeadEnd(g);
    const e=khLeadAim(g,c);
    if(!e||!khAtlas(g).canPull(g,e))return khLeadEnd(g);
    const d=dist(t,e);
    // 绕路时离目标会先变远，只要还在走就不算卡住。
    if(d<c.best-16||c.rush&&dist(t,c.spot)>70&&g.t-c.at<c.eta+45){c.best=Math.min(c.best,d);c.moved=g.t;c.spot={x:t.x,y:t.y}}
    else if(g.t-c.moved>6){q.avoid?.set?.(e.twIdx,g.t+4);q.leadAt=g.t+1;return khLeadEnd(g)}
    return
  }
  c.minTank=Math.min(c.minTank,t.hp/t.hpMax);
  for(const u of g.party)c.minParty=Math.min(c.minParty,u.hp/u.hpMax);
  if(!fighting)return khLeadEnd(g);
  if(c.phase!=='gather')return;
  if(twPullRisk(g,c)||!c.joinedAt&&g.t-c.at>c.eta+5){khPartyAuto(g,t)&&khBindReady(t)&&khBindCast(g,t);return twPullStop(g,c)}
  if(!c.joinedAt)return;
  const mobs=g.units.filter(e=>e.team===1&&e.alive&&e.combat&&!e.reset&&e.kind==='mob'&&!e.sumBy);
  const far=mobs.filter(e=>dist(t,e)-e.r>95),since=g.t-c.joinedAt;
  const auto=khPartyAuto(g,t);      // 基础自动的玩家坦克自己按聚怪，这里只等他
  if(auto&&far.length&&khBindReady(t)&&since>=.35&&(since>1.8||far.every(e=>dist(t,e)-e.r<=KH_BIND.r))){khBindCast(g,t);c.bound=g.t}
  const settled=c.bound?g.t-c.bound>=KH_BIND.slide+.1:!far.length&&since>=.35;
  if(settled){c.phase='packed';ksPullCue(g,t,'ready',c.ids.length)}
  else if(since>(auto?KH_LEAD.wait:KH_LEAD.wait*2))twPullStop(g,c)
}
// 凑不满时说清楚：够不着、镇压快满了，还是头领最多带这么多。
function khLeadSay(g,n){
  const c=g.tw.chain,k=c.ids.length,mine=khLeadMine(g);
  if(c.rush)return khOrderNote(g,mine?'去开首领':'坦克去开首领');
  if(k>=n)return khOrderNote(g,(mine?'去拉 ':'坦克去拉 ')+k+' 组');
  let sup=g.ks.sup;for(const i of c.ids)sup+=groups[i][3]||0;
  khOrderNote(g,sup>=KS_NEED?'镇压够了，只拉 '+k+' 组':'附近只够得着 '+k+' 组')
}
/* ---------- 打不动就撤 ---------- */
// 首领战只剩两个人以下、照这一分钟的打法三分钟也磨不完：收场重整，计时照走。
// 玩家还站着而且自己在操作时不替他撤，他有「放弃」。
const KH_STALL={alive:2,span:60,more:3};
function khStallTick(g){
  const q=g.tw,b=g.boss,p=g.player;
  const on=!!g.ks&&!g.ks.done&&g.state==='play'&&b?.alive&&b.combat&&!b.reset&&(!p.alive||g.auto&&!g.manual)&&
    g.party.filter(u=>u.alive).length<=KH_STALL.alive;
  if(!on){q.stall=null;return}
  const s=q.stall;
  if(!s||s.id!==b.id){q.stall={id:b.id,hp:b.hp,at:g.t};return}
  if(g.t-s.at<KH_STALL.span)return;
  if(b.hp<=(s.hp-b.hp)*KH_STALL.more){q.stall={id:b.id,hp:b.hp,at:g.t};return}
  q.stall=null;feed('人不够，磨不动了，撤回来重整','#ffd59a');
  g.state='wipe';ev(g,{k:'wipe'})
}
// 地图自己的走路、开怪和推进都还在，只在坦克带头的那几步接手。离场时随地图快照一起还原。
function khLeadHook(g){
  if(!g.ks)return;
  const mob=twMob,march=twMarch,guide=twGuide,tick=twTick;
  twTick=function(g,dt){tick(g,dt);if(g.state==='play')khLeadTick(g);if(g.state==='play')khStallTick(g)};
  twMob=function(g,e){
    const c=g.tw.chain,t=g.tank;
    if(!khLeadOn(g)||!e.alive||e.combat||e.reset||e.twIdx==null||HUD.mapBig)return mob(g,e);
    if(c?.wild&&(c.phase==='plan'||c.phase==='gather')&&c.ids[c.count]===e.twIdx&&dist(t,e)<=127&&twFree(g,...plane(t),...plane(e))){
      engage(g,e,t);if(e.combat)khLeadJoin(g,e.twIdx);return
    }
    // 玩家走近惊动的怪，坦克就在旁边时算坦克开的。自己点着打的仍算玩家的。
    const p=g.player,near=dist(p,e)<=(e.kind==='boss'?128:106)&&twFree(g,...plane(p),...plane(e));
    if(near&&dist(t,e)<420&&khAtlas(g).canPull(g,e)){engage(g,e,t);if(e.combat)return}
    return mob(g,e)
  };
  twMarch=function(g,u){
    const c=g.tw.chain,t=g.tank;
    if(!c?.wild||c.phase!=='plan')return march(g,u);
    if(u===t){
      const e=khLeadAim(g,c),p=g.player;
      // 队伍落后太多就等一等，别一个人冲进去。
      if(!e||dist(t,p)>330&&dist(t,e)<dist(p,e))return;
      return twMove(g,u,...plane(e),12)
    }
    if(u===g.player)return;
    const k=g.party.indexOf(u),[X,Y]=plane(t);
    twMove(g,u,X,Y,[150,120,165,150,175][k]||150)
  };
  twGuide=function(g,u){
    const c=g.tw.chain;
    if(u===g.player&&u===g.tank&&c?.wild&&(c.phase==='plan'||c.phase==='gather'&&!c.joinedAt&&!khPartyAuto(g,u))&&!u.cast&&!u.dash&&!(u.stun>0)&&!u.kb){
      const I=g.input,e=khLeadAim(g,c);
      if(e&&Math.abs(I.mx)+Math.abs(I.my)<=.05&&!g.tw.destination&&!HUD.mapBig){twMove(g,u,...plane(e),12);return}
    }
    if(u===g.player&&u!==g.tank&&c?.wild&&(c.phase==='plan'||c.phase==='gather'&&c.follow&&dist(u,g.tank)>210)&&!u.cast&&!u.dash&&!(u.stun>0)&&!u.kb){
      const I=g.input;
      if(Math.abs(I.mx)+Math.abs(I.my)<=.05&&!g.tw.destination&&!HUD.mapBig){twMove(g,u,...plane(g.tank),165);return}
    }
    return guide(g,u)
  }
}
