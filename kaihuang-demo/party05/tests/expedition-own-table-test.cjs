'use strict';
// node tests/expedition-own-table-test.cjs [index.html]
// 公会离线出团用自己的首领表。固定队员和随机数，结果应与 47039ef 版一致，实时首领怎么改都不变。
// QA_BASE=1 只打印这一版的结果，用来重取基准。
const {readFileSync}=require('node:fs'),{Script}=require('node:vm'),check=require('node:assert/strict');
// 每行为普通、英雄各六场的 [胜场, 总秒数, 剩余血量合计]。
const WANT={
  t_fei:[[6,1176,0],[6,906,0]],
  t_taowu:[[6,1510,0],[6,1288,0]],
  t_tuo:[[6,1420,0],[6,1282,0]],
  t_qiongqi:[[6,1518,0],[6,1216,0]],
  t_lei:[[0,1484,167],[6,1286,0]],
  t_hundun:[[6,1602,0],[6,1342,0]],
  t_yong:[[6,1534,0],[6,1236,0]],
  t_taotie:[[0,1526,39],[6,1344,0]],
  tq_xiqu:[[0,1410,51],[6,1272,0]],
  tq_kunpeng:[[0,1578,39],[6,1266,0]],
  tq_xiangliu:[[3,1707,20],[0,1218,258]],
  tq_chen:[[6,1598,0],[6,1326,0]],
  tq_zhurong:[[6,1468,0],[4,1270,2]],
  tq_ge:[[5,1256,33],[5,1082,30]],
  tq_chiyou:[[6,1424,0],[0,1428,107]],
  tq_gonggong:[[0,1540,107],[6,1364,0]],
  nt_gargoyle:[[6,1600,0],[0,1158,63]],
  nt_wolf:[[6,1528,0],[6,1170,0]],
  nt_count:[[6,1438,0],[6,1208,0]],
  nt_witch:[[6,1828,0],[6,1250,0]],
  nt_rider:[[5,1582,61],[0,1080,182]],
  nt_siren:[[4,1462,44],[6,1296,0]],
  nt_king:[[4,1082,125],[0,1086,98]],
  nt_dragon:[[3,1108,156],[0,1458,60]]
};
function trial(){
  const roles=['tank','tank','heal','heal','dps','dps','dps','dps','dps','dps'];
  let seed=0,power=1;
  khAutoUnit=(_,role)=>({
    role,max:21000,hp:21000,avoid:.88,armor:.42,taken:.8,interrupt:true,reserve:0,heal:0,dmg:0,
    hps:role==='heal'?2350*power:0,dps:(role==='dps'?3300:role==='tank'?1000:300)*power
  });
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const raids=['youdu','tianqing','night'];
  const all=()=>Object.fromEntries(raids.flatMap(dg=>socBosses(dg).map(id=>[id,[false,true].map(heroic=>{
    let win=0,sec=0,left=0;
    power=(heroic?2.3:1.15)*({youdu:1,tianqing:1.1,night:1.3})[dg];
    for(let i=1;i<=6;i++){
      seed=i*7919;
      const r=khAutoFight({},roles,dg,id,{},rnd,heroic);
      win+=r.win?1:0;sec+=r.seconds;left+=r.left;
    }
    return [win,sec,left];
  })])));
  const got=all(),text=JSON.stringify;
  if(out.base){out.got=got;return}
  check.equal(Object.keys(got).length,24);
  for(const id in got)check.equal(text(got[id]),text(out.want[id]),id+' 离线结果变了');
  // 把实时首领的倍率、时限、招式钟全部改坏，离线结果应一场不变。
  for(const id in got){
    check(KH_AUTO_NORMAL_LIMIT[id]>0,'离线普通时限缺失 '+id);
    MOB[id].enrage=1;bpTune(id,[9,9,9],[9,.1,9]);
  }
  for(const id in KH_RAID_EXTRA_HP)KH_RAID_EXTRA_HP[id]=[900,900];
  for(const id in KH_HEROIC.enrage)KH_HEROIC.enrage[id]=20;
  Object.assign(KH_HEROIC.boss,{hp:9,pow:9});Object.assign(KH_HEROIC.bolt,{first:1,interval:1,pct:.9});KH_HEROIC.grace=1;
  Object.assign(KH_NIGHT_POW,{normal:1,heroic:9});
  for(const id in NT_CLOCK)NT_CLOCK[id].splice(1,3,1,1,.9);
  NT_HEART.heal=.1;ntFloor=()=>0;
  for(const dg of raids)DG_TALK[dg]=9;
  check.equal(text(all()),text(got),'实时首领数值仍会带动离线出团');
}
const file=process.argv[2]||'index.html',out={want:WANT,base:process.env.QA_BASE==='1'};
const raw=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
new Script(raw.replace('/* party05-end */',()=>'('+trial.toString()+')();'),{filename:file})
  .runInNewContext({check,out,window:{addEventListener(){}},setInterval(){},
    document:{head:{insertAdjacentHTML(){}},querySelectorAll(){return []}}},{timeout:60000});
if(out.base)console.log('{\n'+Object.entries(out.got).map(([k,v])=>'  '+k+':'+JSON.stringify(v)).join(',\n')+'\n}');
else console.log('通过 · 离线出团 24 个首领、普通英雄各 6 场与基准一致，改动实时首领不受影响');
