// 每晚八点：两百多名居民手里有没有能拿出来请全队的东西；交情拉满以后互助能不能要到
const AL=JSON.parse(ARG);loadGame();SND_ON=false;reseed(777+AL.w*7919);clock.now=new Date('2027-01-04T12:00').getTime()+AL.w*864e5;
const M=khEco.get('market'),H=3600000;SAVE.chars.length=0;const ch=outfit('T1','mage',1);ch.name='检查员';ch.lv=40;ch.qd.q11=1;ch.gold=3000;addChar(ch);CH=ch;socWorld();socTick();
const go=t=>{clock.now=t;socWorld();socTick();let r=M.trade(CH);for(let i=0;i<60&&!r.ok;i++){clock.now+=3000;r=M.trade(CH)}if(!r.ok)throw Error('市集 '+r.error)};
const T0=clock.now,ids=['banquet4','pot4','soup4','sun4','cold4','roast3','guard4','dawn4','aid4','repairbot4','heal1'];
for(let d=0;d<(AL.days||10);d++){go(T0+d*24*H+8*H);const n=SAVE.khMarket.people.length,c={};for(const id of ids)c[id]=0;let rich=0;
  for(let i=0;i<n;i++){const a=M.resident(i);if(!a)continue;if(a.gold>=(a.reserve||0))rich++;for(const id of ids)if(a.stock[id]>0)c[id]++}
  const k={};for(const r of SAVE.khMarket.journal.slice(-1))for(const id of ids)k[id]=r.consumed?.[id]||0;
  out(JSON.stringify({w:AL.w,d,n,rich,有货人数:c,drum:SAVE.khMarket.people.filter(p=>p.kits.includes('drum4')).length}))}
