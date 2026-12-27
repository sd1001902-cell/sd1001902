'use strict';
// node tests/expedition-health-test.cjs [index.html]。只在独立内存环境中固定队员输出。
const {readFileSync}=require('node:fs'),{Script}=require('node:vm'),check=require('node:assert/strict');
function trial(){
  const roles=['tank','tank','heal','heal','dps','dps','dps','dps','dps','dps'];
  const floor=khAutoFloor;
  let stage=0,counts,damage,opening,per;
  khAutoFloor=(s,max)=>{
    stage=s;
    counts[stage]++;
    return floor(s,max);
  };
  // 消除走位、死亡和误操作，按战报中的实际累计伤害核对生命预算。
  khAutoUnit=(_,role)=>({
    role,max:1e9,hp:1e9,avoid:.7,armor:.5,taken:1,interrupt:true,reserve:0,heal:0,
    hps:role==='heal'?1e11:0,dps:per,
    get dmg(){return this.total||0},
    set dmg(v){
      const dealt=v-this.dmg;
      if(counts[stage]===1)opening[stage]+=dealt;
      damage[stage]+=dealt;this.total=v
    }
  });
  let raids=0,fives=0;
  for(const dg of DG_LIST)for(const id of socBosses(dg)){
    const d=DUNGEON[dg],m=MOB[id],scale=lvK(d.lv)*(d.raid?KH_AUTO_TALK[dg]:dgTalK(dg));
    const base=m.hp+(m.twin?MOB[m.twin].hp:id==='tq_chen'?MOB.tq_xing.hp+MOB.tq_chao.hp:0);
    const expected=Math.round(base*scale*(d.raid?KH_AUTO_BOSS[id][0]:1));
    const extra=id==='tq_xiangliu'?3*MOB.tq_shou.hp*scale:0;
    const party=d.raid?roles:['tank','heal','dps','dps','dps'];
    per=expected/100/party.length/.89;
    stage=0;counts=[0,0,0,0,0];damage=[...counts];opening=[...counts];
    const result=khAutoFight({},party,dg,id,{},()=>0);
    check.ok(result.win,id+' '+result.why);
    const dealt=result.stats.reduce((sum,u)=>sum+u.dmg,0);
    check.ok(Math.abs(dealt-expected-extra)<=party.length*.5,id+' 自主出团总血不符');
    if(d.raid)raids++;else fives++;
    if(id==='nt_dragon'){
      check.equal(counts[3],45);
      check.ok(counts[4]>0&&counts[4]<=15);
      check.ok(Math.abs(damage[3]-expected*.25)<1);
      check.ok(Math.abs(damage[4]-expected*.10)<1);
      // 前两段计入新的有效生命，后段限时和龙心输出要求保持原值。
      // 段首那一下可能正赶上机制处理成功后的六秒增伤（1.38），两种都算对。
      for(const s of [1,2]){
        const plain=expected*.01/KH_AUTO_DRAGON.armor[0];
        check.ok([1,1.38].some(k=>Math.abs(opening[s]-plain*k)<1),'黑龙第 '+s+' 段开头 '+opening[s]);
      }
      check.ok(Math.abs(opening[4]-expected*.01*KH_AUTO_DRAGON.heart)<1);
    }
  }
  check.equal(raids,24);check.equal(fives,15);
}
const file=process.argv[2]||'index.html';
const raw=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
new Script(raw.replace('/* party05-end */',()=>'('+trial.toString()+')();'),{filename:file})
  .runInNewContext({check,window:{addEventListener(){}},setInterval(){},
    document:{head:{insertAdjacentHTML(){}},querySelectorAll(){return []}}},{timeout:15000});
console.log('通过 · 自主出团 24 场普通团本与 15 场五人本，三祝、相柳蛇首和黑龙分阶段生命');
