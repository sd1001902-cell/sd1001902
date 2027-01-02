(async()=>{
const S0=SAVE30;
function load(){SAVE=JSON.parse(S0);CH=SAVE.chars[0];G=null;SCREEN='city';clock.now=new Date('2027-02-03T19:30').getTime();D0N=socDayN(clock.now);socEnsure()}
load();await pump(3000);
// 一 玩得久的一晚（19:30–23:30，主城 6 分钟、进本 20 分钟轮着来），连着 12 天
if(A.mode!=='wish'){const n0=LOGS.mail.length;let un=0;
for(let d=0;d<12;d++){const t=new Date('2027-02-03T19:30');t.setDate(t.getDate()+d);clock.now=t.getTime();socEnsure();await pump(600);
 for(let k=0;k<9;k++){for(let s=0;s<360;s++)beat(1);clock.now+=20*60e3;socEnsure()}}
const M=LOGS.mail.slice(n0),c={};for(const m of M){const k=m[4]+(m[5]&&m[4]!=='invite'?'+约本':'');c[k]=(c[k]||0)+1}out('12 晚（每晚 4 小时）来信 '+M.length+' '+JSON.stringify(c));for(const m of M)out('  '+m.join(' '))}
if(A.mode==='mail')return;
// 二 心愿单让装：全队都是生死之交，心愿填满散件，打 3 个团本 24 王各 4 遍
for(const wish of [1,0]){load();await pump(600);let yld=0,rolls=0,mine=0,same=0,nights=0;const names={};
 for(let w=0;w<4;w++)for(const dg of KH_AUTO_RAIDS){nights++;clock.now+=864e5*2;socEnsure();
  const g=startRaid(dg,raidBosses(dg)[0],7+w,{heroic:false});
  for(const b of raidBosses(dg)){const L=(DROP[b]||[]).map(r=>r.id).filter(id=>ITEM[id]&&!ITEM[id].setTier&&!ITEM[id].legend&&canUse(CH.cls,ITEM[id]));CH.khWish=wish?L.slice(0,30):[];CH.raid=null;CH.khRaid=null;try{raidWeek(CH,false).done=[]}catch(e){}g.khCredited={};G=g;
   khQueueLoot(b,false);const k=CH.khLoot?.[0];if(!k)continue;for(const r of k.rolls){rolls++;const y=r.rolls.find(v=>v.khYield);if(y){yld++;names[y.n]=(names[y.n]||0)+1}}CH.khLoot.shift();if(!CH.khLoot.length)delete CH.khLoot}
  G=null;SCREEN='city'}
 out('心愿'+(wish?'填满':'没填')+'：'+nights+' 晚 掉落 '+rolls+' 件，队友让装 '+yld+' 次 '+JSON.stringify(names))}
out('心愿上限/入口',typeof khWishToggle,typeof KH_WISH_MAX!=='undefined'?KH_WISH_MAX:'');
})().catch(e=>out('ERR '+e.stack));
