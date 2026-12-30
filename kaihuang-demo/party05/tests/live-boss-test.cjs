'use strict';
// 自由路线与普通本之间连续切换。核对 2 至 20 层真实刷出的首领阵容、原始数值、限时与重整。
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const js=fs.readFileSync(process.argv[2]||'index.html','utf8').split('<script>')[1].split('</script>')[0];
function verify(){
  const ch=newChar('seal','human','mage','山行');ch.lv=40;ch.sex='female';
  const ps=charStats(ch),saved=[twBind,twTick,twClamp,twStep,ksKill,dealDmg,khRideSpeed,setAuto,twGround,twMapTap,ksHud,khBestiary.unit];
  let total=0;
  for(const id of KS_DG){
    const sessions=[];
    for(let lv=2;lv<=20;lv++){
      const g=G=newDungeon(ps,id,44551,{ks:{lv,aff:[]}});
      assert.equal(g.ks.limit,720);assert(khAtlas(g));assert.equal(rooms.length,id==='xuangong'?12:14);
      const q=g.tw,b=q.bossGroups;
      assert.equal(new Set(Object.values(b)).size,3);
      assert(q.packs[b[7]].every(e=>khAtlas(g).canPull(g,e)));
      assert(q.packs[b[12]].every(e=>khAtlas(g).canPull(g,e)));
      assert(q.packs[b[15]].every(e=>!khAtlas(g).canPull(g,e)));
      const snap=()=>[7,12,15].map(z=>q.packs[b[z]].map(e=>[e.mob,e.hpMax,e.pow]));
      const before=snap();
      for(const z of [7,12,15]){
        const stage=DUNGEON[id].stages[TW_BOSS_STAGE[z]],pack=q.packs[b[z]];
        assert.deepEqual(pack.map(e=>e.mob),stage.mobs.map(([mob])=>mob));
        for(const e of pack){
          const base=MOB[e.mob].hp*lvK(e.lv)*(stage.hpK||1)*ksNorm(id)[1]*g.hpT*(KH_BOSS_HP[id]||1);
          assert.equal(e.hpMax,Math.round(base*ksBossHpK(id,lv)),id+' '+lv+' '+e.mob+' 生命');
          assert.equal(e.pow,lvK(e.lv)*(stage.dmgK||1),id+' '+lv+' '+e.mob+' 攻击');
          total++
        }
      }
      retryStage(g);assert.deepEqual(snap(),before,'重整后属性叠加');
      assert.equal(g.ks.sup,0);
      sessions.push(g)
    }
    const ordinary=G=newDungeon(ps,id,57,{});
    assert(khAtlas(ordinary)&&ordinary.tk.lite&&!ordinary.ks);assert(ordinary.units.every(e=>e.team!==1||e.lv===DUNGEON[id].lv&&!e.twHigh&&!e.twGuard));
    assert(sessions.every(g=>!khAtlas(g)));
    khLeaveAtlas();
    assert.deepEqual([twBind,twTick,twClamp,twStep,ksKill,dealDmg,khRideSpeed,setAuto,twGround,twMapTap,ksHud,khBestiary.unit],saved)
  }
  assert.equal(total,19*16);
  console.log('五张正式自由图 95 场 · 304 个首领本体 · 重整及普通本隔离通过')
}
const env={assert,console,window:{addEventListener(){}},setInterval(){},document:{hidden:true,querySelectorAll(){return []},head:{insertAdjacentHTML(){}}}};
vm.runInNewContext(js.replace('/* party05-end */',()=>';('+verify.toString()+')()'),env,{timeout:240000});
