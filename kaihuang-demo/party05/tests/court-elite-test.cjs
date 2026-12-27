'use strict';
// node tests/court-elite-test.cjs [index.html]
// 独立 VM，只把本地存储替换为内存。分开检查圈内外、断法和不同目标，通关另由 court-route 覆盖。
const {readFileSync}=require('node:fs'),{join}=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=name=>readFileSync(join(__dirname,'..','src',name),'utf8');
const expand=name=>read(name).replace(/^\/\* @include ([a-z0-9._/-]+) \*\/$/gm,(_,sub)=>expand(sub));
const raw=process.argv[2]?readFileSync(process.argv[2],'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1]:expand('game.js');
function trial(){
  sceneRaidMap=()=>{};
  popup=(title,html,buttons)=>buttons[0].fn();
  loadGame();
  const create=()=>{const c=newChar('seal','human','hunter','试炼者');c.lv=40;c.qd.q11=1;c.dg.tq_gonggong=1;return c};
  const open=(ch,heroic=false,opts={})=>newDungeon(charStats(ch),'night',397,{heroic,courtOwner:ch,done:raidWeek(ch,heroic).done.slice(),...opts});

  for(const heroic of [false,true]){
    const g=open(create(),heroic);
    const {vicar,crypt}=g.ntLife.groups,vl=vicar.find(u=>u.courtElite),sister=crypt.find(u=>u.mob==='nt_sister');
    assert(vl&&sister);
    for(const pk of g.courtMarch.post.filter(p=>p.courtKind==='elite')){
      assert(pk.courtBudget<=252000*(heroic?1.23:1));
      const units=g.ntLife.groups[pk.life],total=units.reduce((s,u)=>s+u.hpMax,0);
      assert(units[0].courtElite===pk.life);assert(units[0].hpMax<.62*total);
    }
    const watch=g.ntLife.groups.watch[0],marshal=g.ntLife.groups.marshal[0],tower=g.ntLife.groups.tower[0];
    for(const mode of ['careful','standard','bold']){
      g.courtPace=mode;
      watch.combat=true;
      assert.equal(ntCourtReady(g,marshal),mode==='bold');
      assert.equal(ntCourtReady(g,tower),mode!=='careful');
      watch.combat=false;marshal.combat=true;
      assert.equal(ntCourtReady(g,watch),mode==='bold');
      assert(ntCourtReady(g,g.ntLife.groups.marshal[1]));
      marshal.combat=false;assert(ntCourtReady(g,watch));
    }
    g.courtPace='standard';
    for(const n of [0,1,2,5]){
      for(const u of g.party){u.x=vl.x+220;u.y=vl.y;u.hp=u.hpMax}
      vl.hp=Math.floor(vl.hpMax*.5);
      const prior=vl.hp;
      ntPostSkill(g,vl,{count:0},vicar);
      const zones=g.zones.filter(z=>z.n==='血宴酒池').slice(-2);
      assert.equal(zones.length,2);assert(zones.every(z=>z.x===vl.x+220));
      for(const [i,u]of g.party.entries())if(i>=n)u.x+=180;
      vl.postJob.fn();
      for(const [i,u]of g.party.entries())assert.equal(u.hp<u.hpMax,i<n);
      if(n===0)assert.equal(vl.hp,prior);
      else assert(vl.hp>prior&&vl.hp-prior<=Math.round(vl.hpMax*.015));
    }
    for(const u of crypt){u.combat=true;u.hp=u.hpMax}
    const cap=crypt.find(u=>u.courtElite);cap.hp=Math.floor(cap.hpMax*.42);
    const low=cap.hp;
    ntLifeFinish(g,sister,crypt,{t:0,dur:1});assert.equal(cap.hp,low);
    ntLifeFinish(g,sister,crypt,{t:1,dur:1});assert.equal(cap.hp-low,Math.round(.08*cap.hpMax));
    const ref=KH_RAID_GEAR.night[1]+(heroic?KH_HERO_IL_BONUS:0);
    let last=0;
    for(let i=0;i<=120;i++){
      const il=ref+i/10,raw=khRaidGrowth('night',il).power;
      const eff=raw*ntCourtPierce(il,heroic,true);
      assert(eff+1e-8>=last);last=eff;
      const old=Math.max(1,khRaidGrowth('night',ref).power*(1+Math.min(.52,.19*(il-ref)))/raw);
      assert.equal(ntCourtPierce(il,heroic),old);
    }
    const p=g.player;
    g.night={type:'nt_dragon'};assert.equal(ntCourtPower(g,p,vl,{}),1);
  }
  console.log('通过 · 普通与英雄，酒池圈内外、双圈重叠、吸血上限、安息颂歌、守军加成、首领系数与黑龙排除');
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
