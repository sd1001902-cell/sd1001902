// 满级居民晚上八点身上有没有自己该吃的。ARG={w,days}
const AL=JSON.parse(ARG);loadGame();SND_ON=false;reseed(777+AL.w*7919);clock.now=new Date('2027-01-04T12:00').getTime()+AL.w*864e5;
const M=khEco.get('market'),H=3600000;SAVE.chars.length=0;const ch=outfit('T1','mage',1);ch.name='检查员';ch.lv=40;ch.qd.q11=1;ch.gold=3000;addChar(ch);CH=ch;socWorld();socTick();
const go=t=>{clock.now=t;socWorld();socTick();let r=M.trade(CH);for(let i=0;i<60&&!r.ok;i++){clock.now+=3000;r=M.trade(CH)}if(!r.ok)throw Error('市集 '+r.error)};
const T0=clock.now;
for(let d=0;d<(AL.days||20);d++){go(T0+d*24*H+8*H);   // 中午十二点起，加八小时正好晚上八点
  const W=SAVE.soc,c={n:0,meal:0,oil:0,guard:0,tank:0,dps:0,aid:0,feast:0,pot:0,drum:0,drumon:0};
  for(const p of W.P){if(p.f!==CH.fac||socLv(W,p,clock.now)<40)continue;const a=M.resident(p.i);if(!a)continue;const r=socRole5(p),near=!!CLS[p.c].auto?.melee,h=id=>a.stock[id]>0;
    c.n++;if((r==='heal'?['steam3','sashimi2']:r==='tank'?['sashimi2','roast3']:near?['roast3','sashimi2']:['cold4','sashimi2']).some(h))c.meal++;
    if(r==='tank'){c.tank++;if(h('guard4')||h('scale4'))c.guard++}if(r!=='heal'){c.dps++;if(h('sun4')||h('edge1'))c.oil++}if(h('aid4'))c.aid++;if(h('banquet4')||h('soup4'))c.feast++;if(h('pot4'))c.pot++;
    const k=a.kits||SAVE.khMarket.people[p.i].kits;if(k.includes('drum4')){c.drum++;if(h('membrane4'))c.drumon++}}
  out(JSON.stringify({d,...c}))}
