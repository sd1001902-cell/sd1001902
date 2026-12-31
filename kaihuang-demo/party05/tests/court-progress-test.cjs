'use strict';
// node tests/court-progress-test.cjs [index.html]
// 独立 VM，只把本地存储替换为内存。固定成员的击杀经 kill 触发，通关另由 court-route 覆盖。
const {readFileSync}=require('node:fs'),{join}=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=name=>readFileSync(join(__dirname,'..','src',name),'utf8');
const expand=name=>read(name).replace(/^\/\* @include ([a-z0-9._/-]+) \*\/$/gm,(_,sub)=>expand(sub));
// 只展开源码时没有章节模块，存档校验要用的据点进度单独接上。
const posts=['core','book-south','book-qing','book-youshan','book-zhuolu'].map(n=>readFileSync(join(__dirname,'../chapters/posts/'+n+'.js'),'utf8')).join('\n;\n');
const raw=process.argv[2]?readFileSync(process.argv[2],'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1]:expand('game.js').replace('/* party05-end */',()=>posts+'\n/* party05-end */');
function trial(){
  sceneRaidMap=()=>{};
  popup=(title,html,buttons)=>buttons[0].fn();
  loadGame();
  const create=()=>{const c=newChar('seal','human','hunter','试炼者');c.lv=40;c.qd.q11=1;c.dg.tq_gonggong=1;return c};
  const open=(ch,heroic=false,opts={})=>newDungeon(charStats(ch),'night',397,{heroic,courtOwner:ch,done:raidWeek(ch,heroic).done.slice(),...opts});
  const slay=(g,u)=>{assert(u?.alive);kill(g,u,g.player);ntCourtRecord(g)};
  const group=(g,life)=>g.ntLife.groups[life]?.filter(u=>u.alive)||[];
  const copy=v=>JSON.parse(JSON.stringify(v));
  const drops=Object.values(ITEM).filter(it=>it.id.startsWith('nt_guardloot_'));
  assert.equal(drops.length,20);
  for(const cls of CLS_LIST)for(const it of drops){
    const c=newChar('seal',BOT_RACE.seal[cls],cls,'换装测试');
    c.lv=39;c.eq={};c.bag=[it.id];assert(!mayEquip(c,it));
    c.lv=40;
    const before=charStats(c);
    assert(khCanSlot(c,it,it.slot)&&equip(c,0,it.slot),cls+' '+it.id);
    const after=charStats(c);
    assert.equal(c.eq[it.slot],it.id);
    assert.equal(Object.keys(it.green).length,2);
    assert(after.power>before.power);
    for(const [rating,value] of Object.entries(it.green)){
      assert(KH_GREEN_N[rating]&&value>0);
      assert.equal(after.sec.rating[rating],value);
      assert(after.sec[rating]>before.sec[rating],it.id+' '+rating);
      if(it.heroic)assert(value>ITEM[it.baseId].green[rating],it.id+' 同款词条没有提升 '+rating);
    }
    if(it.slot==='ring'||it.slot==='trinket')assert(!khCanSlot(c,ITEM[khHeroItemId(it.id)],it.slot+'2'));
  }
  for(const heroic of [false,true]){
    const c=create(),suffix=heroic?'_hero':'';
    c.eq={back:'nt_guardloot_vicar'+suffix,ring:'nt_guardloot_marshal'+suffix};
    const game=open(c,heroic),p=game.player,mob=group(game,'checkpoint')[0];
    p.target=mob.id;p.hp=Math.floor(p.hpMax/2);
    const initial=p.hp,d=dealDmg(game,p,mob,2500,{raw:1,nocrit:1});
    assert(d>0&&p.hp>initial,'吸血未恢复生命');
    // 同一击分别掷到格挡区间内与区间外，比较真实伤害换算。
    const block=roll=>khGuard({...game,rnd:()=>roll},mob,p,1000,{melee:1,phys:1});
    assert.equal(block(p.sec.block/2),block(.99)*.65);
    console.log(heroic?'英雄':'普通','吸血',khStatPct(p.sec.leech),'伤害',d,'回复',p.hp-initial,'格挡',khStatPct(p.sec.block));
  }
  assert(addChar(create()));
  const choices=MEET.overlay({id:'night',modal:'courtPace',heroic:false});
  assert.match(choices,/谨慎/);assert.match(choices,/✓ 标准/);assert.match(choices,/激进/);
  assert(!ntCourtSetPace(CH,'unknown'));
  enterDungeon('night');
  assert(G.crown&&G.opts.courtLive&&G.courtPace==='standard');
  assert(ntCourtSetPace(CH,'bold',G)&&G.courtMarch.bold);
  assert(ntCourtSetPace(CH,'careful',G)&&!G.courtMarch.bold);
  const original=G,first=group(G,'checkpoint')[0],total=group(G,'checkpoint').length,before=CH.kills;
  slay(G,first);
  assert.equal(CH.kills,before+1);
  const paid=CH.gold;
  metaEvents();assert.equal(CH.gold,paid,'同一击杀重复结算');
  kill(G,first,G.player);ntCourtRecord(G);assert.equal(CH.gold,paid);
  const next=group(G,'checkpoint')[0];kill(G,next,G.player);
  G.state='wipe';raidRespawn(G);
  assert.equal(group(G,'checkpoint').length,total-2);
  assert.equal(CH.raid.ntCourt.dead.length,2);
  // 不手动保存，直接切回上次写盘版本。
  G=null;loadGame();enterDungeon('night');
  assert.notEqual(G,original);assert.equal(G.courtPace,'careful');
  assert.equal(group(G,'checkpoint').length,total-2);
  for(const u of group(G,'checkpoint'))slay(G,u);
  assert(CH.raid.ntCourt.clear.includes('checkpoint'));
  // 二十名普通守军掉一件蓝装（用户 2027-01-01 定，原来六名）。别的组各留一名，不算清组
  for(const pk of G.courtMarch.post){
    if(['checkpoint','tower'].includes(pk.life))continue;
    for(const u of group(G,pk.life).filter(u=>!u.courtElite).slice(1))if(G.courtProgress.dead.size<19)slay(G,u);
  }
  assert.equal(G.courtProgress.dead.size,19);assert(!CH.bag.some(id=>id.startsWith('nt_guardloot_')));
  slay(G,group(G,'tower')[0]);
  assert.equal(CH.bag.filter(id=>id.startsWith('nt_guardloot_')).length,1);
  const item=CH.bag.at(-1);
  assert.equal(ITEM[item].q,2);
  const stale=G,gold=CH.gold;
  let menu;
  const oldPopup=popup;
  popup=(title,html,buttons)=>{menu={title,html,buttons}};
  ntCourtPaceMenu();popup=oldPopup;
  assert.equal(menu.title,'王庭推进策略');assert.match(menu.html,/本周已清 1 组/);
  // 三档是窗里的三张卡，正在用的那张描金。
  assert.deepEqual([...menu.html.matchAll(/data-pace="(\w+)" aria-pressed="(\w+)"/g)].map(m=>m[1]+' '+m[2]),
    Object.keys(NT_COURT_PACES).map(k=>k+' '+(G.courtPace===k)));
  for(const [name] of Object.values(NT_COURT_PACES))assert(menu.html.includes('<b>'+name+'</b>'));
  assert.deepEqual(menu.buttons.map(b=>b.t),['返回']);
  G=null;loadGame();enterDungeon('night');
  assert.equal(group(G,'checkpoint').length,0);
  assert.equal(group(G,'tower').length,1);
  assert.equal(CH.raid.ntVisit.rescued,true);
  assert(khCheckImport(JSON.parse(khSerialize(SAVE))));
  slay(stale,group(stale,'tower')[0]);assert.equal(CH.gold,gold);
  const hero=copy(CH);
  // 挑一个这周正好由第 i 名精英出紫装的角色编号
  const order=Object.keys(NT_COURT_LOOT),lucky=(ch,h,i)=>{for(let n=0;;n++){ch.id='luck'+n;if(khGuardLuck(ch,'night',h,raidWeek(ch,h).wk)===i)return ch}};
  for(const h of [false,true]){
    let local=open(hero,h);
    assert.equal(group(local,'tower').length,h?2:1);
    const elites=local.units.filter(u=>u.courtElite&&u.alive);
    assert.equal(elites.length,6);
    for(const u of elites){
      slay(local,u);
      const id='nt_guardloot_'+u.courtElite+(h?'_hero':'');
      assert.equal(hero.bag.filter(v=>v===id).length,order[khGuardLuck(hero,'night',h,raidWeek(hero,h).wk)]===u.courtElite?1:0);
      assert.equal(ITEM[id].q,3);
    }
    assert.equal(raidWeek(hero,h).ntCourt.elite.length,6);
    local=open(copy(hero),h);
    assert(!local.units.some(u=>u.courtElite&&u.alive));
    assert(group(local,'marshal').length>0,'未击杀的精英随从丢失');
    assert.equal(CH.gold,gold,'临时角色不能结算给当前角色');
  }
  const full=lucky(create(),false,0);
  full.bag=Array(khBagCap(full)).fill(item);
  const depot=open(full);slay(depot,group(depot,'marshal')[0]);
  assert.equal(full.khStash?.length,1);const row=full.khStash[0];
  full.bag.pop();assert(khStashTake(full,row));assert(!khStashTake(full,row));
  assert.equal(full.bag.at(-1),'nt_guardloot_marshal');
  const clone=lucky(create(),false,0),one=open(clone),staleRun=open(clone);
  slay(one,group(one,'marshal')[0]);
  const credited=clone.gold;
  slay(staleRun,group(staleRun,'marshal')[0]);
  assert.equal(clone.gold,credited);assert.equal(clone.bag.length,1);
  const route=create();
  for(const id of ['nt_gargoyle','nt_wolf'])raidMark(route,id);
  const east=open(route),r=east.map.regions[2];
  ntMoveParty(east,r,ntCheckPoint(east,r));ntCourtRecord(east);
  assert.equal(open(copy(route)).region.id,3);
  assert.equal(DUNGEON.night.stages[raidFrom(route,'night')].boss,'nt_rider');
  const visit=create();
  for(const id of ['nt_gargoyle','nt_wolf'])raidMark(visit,id);
  function tax(){
    const dg=open(visit),pk=dg.map.packs.find(p=>p.life==='tax');
    ntMoveParty(dg,dg.map.regions[pk.reg-1],pk.at);ntDistrictTick(dg,0,true);
    return dg;
  }
  const firstTax=tax();assert(ntLifeAction(firstTax).run());
  slay(firstTax,group(firstTax,'tax')[0]);assert.equal(visit.raid.ntCourt.dead.length,1);
  const secondTax=tax();assert(ntLifeAction(secondTax).run());assert.equal(group(secondTax,'tax').length,2);
  for(const u of group(secondTax,'tax'))slay(secondTax,u);
  assert(visit.raid.ntVisit.tax);assert(!ntLifeAction(tax()));
  assert(visit.khCourtRelics&1);
  assert.equal(visit.bag.length,0);
  const side=open(route,false,{courtPace:'bold'});
  assert(side.courtMarch.bold);
  slay(side,group(side,'portcullis')[0]);
  assert.equal(route.raid.ntCourt.gate,'side');
  assert(open(copy(route),false,{courtPace:'careful'}).courtMarch.bold);
  // 已在运行的旧周实例不能把击杀塞到下周。
  const old=open(hero),balance=hero.gold;
  clock.now+=86400000;
  slay(old,group(old,'watch')[0]);assert.equal(hero.gold,balance);
  for(const h of [false,true]){
    const fresh=open(hero,h);
    assert.equal(fresh.courtProgress.dead.size,0);
    assert.equal(fresh.courtProgress.elite.size,0);
    assert.equal(group(fresh,'checkpoint').length,total);
    // 换周重新算。这周轮到断桥督军的角色照样拿得到
    lucky(hero,h,0);const had=hero.bag.filter(v=>v==='nt_guardloot_marshal'+(h?'_hero':'')).length;
    slay(fresh,group(fresh,'marshal')[0]);
    assert.equal(hero.bag.filter(v=>v==='nt_guardloot_marshal'+(h?'_hero':'')).length,had+1);
  }
  const legacy=open(hero,false,{crown:false});
  assert(!legacy.courtProgress&&!legacy.courtMarch);
  assert(!newDungeon(charStats(hero),'youdu',397,{courtOwner:hero}).courtProgress);
  console.log('通过 · 实战入口及存档绑定、重整、断线与续翼、普通装备、六位精英、满包待领、支线与门卫选路、双难度与跨周');
}
const disk=new Map(),clock={now:new Date(2027,0,3,23,59).getTime()};
const env={assert,console,clock,Date:class extends Date{
  constructor(...a){super(...(a.length?a:[clock.now]))}
  static now(){return clock.now}
},window:{addEventListener(){}},setInterval(){},performance:{now:()=>0},
document:{hidden:true,querySelectorAll(){return []},head:{insertAdjacentHTML(){}}},
localStorage:{getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)}};
const body=raw.replace('return {open,apply,replace,chatSlots};','return {open,apply,replace,chatSlots,overlay};');
vm.runInNewContext(body.replace('/* party05-end */',()=> '('+trial+')();'),env,{timeout:30000});
