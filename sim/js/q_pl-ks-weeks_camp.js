// 同一个存档连刷：真的居民、真的磨损、真的结算和「下一把」按钮。A.camp=[{w,cls,ti,gear,runs,per,haul,lv0}]
let POP=null;popup=(t,h,b)=>{POP={t,h:String(h).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').slice(0,700),fn:b||[]}};if(typeof KhPlate!=='undefined')KhPlate.page=(t,p,h,b)=>popup(t,h,b);
const TO=[];toast=s=>TO.push(s);
const ilOf=u=>u.il||u.gear?.il||0,avg1=a=>+(a.reduce((s,x)=>s+x,0)/Math.max(1,a.length)).toFixed(1);
function pickCrew(o){      // 认真玩家：从来申请的人里按装等挑，凑满四个位置
  const ap=ksApplicants(),need=ksNeedRoles(),ids=[];
  for(const r of need){const c=ap.filter(a=>a.r===r&&!ids.includes(a.i)).sort((x,y)=>y.il-x.il)[0];if(c)ids.push(c.i)}
  return ids.length===4?ids:null
}
const wornUp=(ch,id)=>{const it=ITEM[id];if(!it)return 0;const ss=SLOTS.filter(s=>khSlotBase(s)===it.slot);return it.il-Math.min(...ss.map(s=>ITEM[ch.eq[s]]?.il||0))};
function camp(o){
  clean();clock.now=new Date(o.start||'2027-01-04T19:40').getTime();reseed(7000+o.w*331);
  const ch=kit(o.gear,o.cls,o.ti);ch.name='开荒人';ch.id='w'+o.w;ch.lv=LV_CAP;ch.gold=o.gold??2000;SAVE.chars.length=0;addChar(ch);SAVE.cur=0;CH=ch;
  khPartyEquip(CH,o.ti,{eq:{...CH.eq},path:PATH(o.gear)},40);try{lvLearn(CH)}catch(e){}khMainBarRefresh(CH);socWorld();CH.qd=CH.qd||{};
  ksSync(CH);ksEnsure(CH);if(o.lv0)CH.keystone.lv=o.lv0;saveGame();khLeadSet(o.haul||2);
  let first=true,ids=null,fixed=null;
  for(let n=0;n<o.runs;n++){
    const g0=CH.gold,key={...CH.keystone},chest=CH.ksChest?{...CH.ksChest}:null;
    if(chest){const sl=KS_CHEST_SLOTS.slice().sort((a,b)=>Math.min(...SLOTS.filter(s=>khSlotBase(s)===a).map(s=>ITEM[CH.eq[s]]?.il||0))-Math.min(...SLOTS.filter(s=>khSlotBase(s)===b).map(s=>ITEM[CH.eq[s]]?.il||0)))[0],r=ksChestOpen(CH,sl);out(JSON.stringify({x:'chest',w:o.w,n,lv:chest.lv,slot:sl,il:ITEM[r?.id]?.il,up:r?wornUp(CH,r.id):null}));equipBest(CH)}
    if(first||n%o.per===0){      // 每晚第一把从集合石出发，之后都点「下一把」
      G=null;ids=(!o.repick&&fixed&&fixed.every(i=>socOnline(SAVE.soc,SAVE.soc.P[i],socNow())))?fixed:pickCrew(o);
      if(!ids){clock.now+=600e3;ids=pickCrew(o)}
      if(!ids){out(JSON.stringify({x:'nocrew',w:o.w,n}));clock.now+=3600e3;continue}
      fixed=ids;if(!ksStart(ids)){out(JSON.stringify({x:'e',w:o.w,n,e:'开不了 '+TO.slice(-2)}));break}first=false
    }
    const gg=G,lv=gg.ks.lv,dg=gg.ks.dg;if(gg.party.filter(u=>u.kind==='bot'&&u.soc!==undefined).length<4)LD.gen=1;
    const wear0=gg.party.map(u=>u===gg.player?khGearRepair.quote('city')?.min:khGearRepair.crewWear(u).min);
    if(!gg.auto||gg.manual){setAuto(true);gg.auto=true;gg.manual=false}
    ldReset();const b0=build,T0=socNow();build=()=>({g:gg,wk:0,aff:gg.ks.aff,seed:0});
    const nm=gg.party.filter(u=>u!==gg.player).map(u=>u.name);
    let r;try{r=trip0({...o,dg,lv,wipes:o.wipes||5},n)}finally{build=b0}
    clock.now+=Math.round((gg.t+75)*1000);
    const wear1=gg.party.map(u=>u===gg.player?khGearRepair.quote('city')?.min:khGearRepair.crewWear(u).min);
    const il0=charStats(CH).il;let res=null,up=null,sc=ksScore(CH);
    if(gg.ks.res){ksShowResult();res=gg.ks.out;if(res?.item)up=wornUp(CH,res.item)}
    const row={x:'r',w:o.w,c:o.cls+o.ti,n,day:Math.floor(n/o.per),wk:weekKey(Date.now()),dg,lv,aff:r.aff,t:r.t,in:r.in,up:r.up,done:r.done,dead:r.dead,W:r.W,key:CH.keystone&&[CH.keystone.lv,CH.keystone.dg],
      item:res?.item?ITEM[res.item].il:0,iup:up,sc:[res?.score0??sc,res?.score1??sc],shard:(res?.shard|0)+(res?.weekShards|0),crew:res?.crew?.map(x=>x.il-x.old)||[],learn:res?.learn|0,carry:gg.ks.soc?.carry?.length||0,rival:res?.rival||'',
      il:il0,cil:avg1(gg.party.filter(u=>u!==gg.player).map(ilOf)),xp:avg1(gg.party.filter(u=>u!==gg.player).map(u=>ksExperience(gg,u))),w0:wear0,w1:wear1,g:0,me:r.me,dps:r.dps,minT:r.minT,multi:r.multi,still:r.still,stillAt:r.stillAt,lag:r.lag,lagN:r.lagN,noD:r.noD,noAt:r.noAt,E:r.E,D:r.D,ld:JSON.parse(JSON.stringify(LD)),pet:0,save:JSON.stringify(SAVE).length,nm:n%o.per===0?nm:0};
    // 打完：穿上更好的、卖杂物、修自己的装备
    const g1=CH.gold;let bag=CH.bag.length;G=gg;
    if(!gg.ks.res){ksAbandon(CH,gg);ksRunEnd(gg);row.key=[CH.keystone.lv,CH.keystone.dg]}
    G=null;try{equipBest(CH);sellJunk(CH)}catch(e){row.err=String(e).slice(0,120)}
    const q=khGearRepair.quote('city');if(q?.cost&&q.min<60){row.rep=q.cost;row.repOk=khGearRepair.repair('city')?1:0}
    row.g=CH.gold-g0;row.gold=CH.gold;row.bag=CH.bag.length;row.shN=CH.khShards||0;G=gg;out(JSON.stringify(row));
    if((n+1)%o.per===0||!gg.ks.res){G=null;const d=new Date(clock.now);if((n+1)%o.per===0){d.setDate(d.getDate()+1);d.setHours(19,40,0,0);clock.now=d.getTime()}khRunNightly?.();saveGame();ksSync(CH);if((n+1)%o.per)first=true;continue}
    POP=null;ksAgain(gg);      // 点「下一把」
    if(POP&&POP.t==='临时补位'){out(JSON.stringify({x:'sub',w:o.w,n,h:POP.h.slice(0,160)}));POP.fn[0].fn()}
    if(G===gg){out(JSON.stringify({x:'again',w:o.w,n,pop:POP&&POP.t}));first=true}
  }
}
var khRunNightly=typeof khRunNightly==='undefined'?null:khRunNightly;
for(const o of A.camp||[]){try{camp(o)}catch(e){out(JSON.stringify({x:'e',w:o.w,e:String(e.stack||e).slice(0,600)}))}}
