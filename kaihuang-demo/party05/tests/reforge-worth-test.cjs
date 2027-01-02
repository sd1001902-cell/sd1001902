'use strict';
// node tests/reforge-worth-test.cjs index.html。洗练页的估值、排序和铸造大师头上的小点。只用内存角色。
const sandbox=require('./world-sandbox.cjs');
function suite(){
  Date.now=()=>1798500000000;Math.random=MRND=mkRng(3821);
  boot();SND_ON=false;SAVE.set.snd=0;
  const word=[['mage',1,'伤害'],['priest',0,'治疗'],['warrior',0,'生存']];
  for(const [cls,ti,worth] of word){
    const ch=newChar('seal','human',cls,'锤音'+cls);ch.lv=40;ch.gold=20000;ch.qd.q11=1;lvLearn(ch);
    assert(addChar(ch));G=null;
    for(const t of TREE[cls][ti].t)for(let n=0;n<t.max;n++)if(!talAdd(ch,t.id))break;
    for(const s of ['head','shoulder','chest','hands','legs','feet'])ch.eq[s]='set3_'+cls+'_'+s;
    const gear=khGearEnsure(ch),worn=SLOTS.filter(s=>khGearCanRoll(ch,gear.eq[s]));
    assert(worn.length>=6);
    for(const s of worn)gear.eq[s].roll=[100,100];
    assert.equal(addItem2(ch,'set2_'+cls+'_head',{}),'bag');
    const html=()=>{assert(khReforgeOpen(ch,null,()=>{}));return $('#pbody').innerHTML};
    const rows=()=>html().split('class="rfItem"').slice(1);
    assert(rows().slice(0,worn.length).every(x=>x.includes('已洗满')));
    assert.equal(khReforgeMean(ch),100);assert(Math.abs(khReforgeGain(ch))<1e-9);
    // 两件没洗满：差得多的排最前，估值照面板算，不改身上的东西。
    const before=JSON.stringify(ch);
    gear.eq.legs.roll=[60,60];gear.eq.feet.roll=[90,90];
    const list=rows();
    assert(list[0].includes(esc(ITEM[ch.eq.legs].n))&&list[1].includes(esc(ITEM[ch.eq.feet].n)));
    if(cls==='priest')assert(list[0].includes('洗满治疗 · 高')&&list[1].includes('洗满治疗 · 低'));
    else{
      const num=x=>+x.match(new RegExp('洗满约 \\+([\\d.]+)% '+worth))[1];
      assert(num(list[0])>num(list[1])&&num(list[0])<4,cls+' '+num(list[0])+' '+num(list[1]))
    }
    assert(/背包 1/.test(list.at(-1))&&!/洗满/.test(list.at(-1)),'包里的殿后，不写估值');
    assert(html().includes('身上绿字平均')&&/全洗满约 \+[\d.]+% /.test(html())===(cls!=='priest'));
    // 估值就是真换成满值以后的面板差
    const a=khPanelWorth(charStats(ch),khSpec(ch).ti),guess=khReforgeGain(ch,['legs']);
    gear.eq.legs.roll=[100,100];
    assert(Math.abs(100*(khPanelWorth(charStats(ch),khSpec(ch).ti)/a-1)-guess)<1e-9);
    gear.eq.feet.roll=[100,100];assert.equal(JSON.stringify(ch),before);
    // 待选的永远第一。采用前写明这一组值多少，坏了的先修。
    gear.eq.feet.roll=[70,70];gear.eq.head.roll=[60,60];
    gear.eq.feet.pending={next:[95,95],lock:-1,cost:khReforgeCost(gear.eq.feet)};
    assert(rows()[0].includes('待选择'));
    assert(khReforgeOpen(ch,gear.eq.feet.uid,()=>{}));assert(new RegExp('采用新组，<b class="ok">'+worth+(cls==='priest'?'提高':'约 \\+[\\d.]+%')).test($('#pbody').innerHTML));
    delete gear.eq.feet.pending;gear.eq.head.dur=0;
    assert(rows().some(x=>x.includes('先修好')));gear.eq.head.dur=100;
    const cue=(gold,mean)=>{for(const s of worn)gear.eq[s].roll=[mean,mean];ch.gold=gold;khReforgeCue={};return khReforgeDue(ch)};
    assert.equal(cue(10001,84),true);assert.equal(cue(10001,85),false);assert.equal(cue(10000,84),false);
    ch.lv=39;assert.equal(cue(50000,70),false);ch.lv=40;
    // 换角色马上重算，不沿用上一个人的
    assert.equal(cue(10001,70),true);assert.equal(khReforgeDue({...ch,gold:0}),false)
  }
  console.log('通过 · 洗练估值三种职责、差的排前、待选置顶、采用前估值、小点条件')
}
sandbox(suite).catch(e=>{console.error(e);process.exitCode=1});
