'use strict';
// node tests/visual-skills-test.cjs index.html。真实出招和画布，只有内存里的临时角色。
const {readFileSync}=require('node:fs'),{Script}=require('node:vm'),assert=require('node:assert/strict');
const {createCanvas,Path2D}=require('@napi-rs/canvas');
function check(){
  initGlow();SAVE.set.impact=1;SCREEN='play';SND_ON=false;
  LW=844;LH=390;PXS=1;CSSW=LW;CSSH=LH;CV=canvas(LW,LH);CX=CV.getContext('2d');bakeVignette();
  function stage(cls,ti=0){
    CH=newChar('seal','human',cls,'临时');CH.lv=40;lvLearn(CH);
    for(const t of TREE[cls][ti].t)while(talSpent(CH,ti)<5&&talCan(CH,t.id))talAdd(CH,t.id);
    assert.ok(khMainSet(CH,ti));CH.khOrT={};
    for(const id of [khOrangeId(cls,ti),khOrangeComId(cls)]){CH.eq[ITEM[id].slot]=id;CH.khOrT[id]=2}
    SAVE.chars=[CH];SAVE.cur=0;
    G=newDungeon(charStats(CH),'ruins',991,{});G.bar=CH.bar;
    khLeaveAtlas();G.tw=G.tk=null;Object.assign(SCENE,{kind:'five',key:'',g:{},props:[],lim:{x0:-2000,x1:2000,y0:-2000,y1:2000}});      // 只看特效，不要地形
    G.tw=null;      // 五人本换了长图，会把木桩拉回路上、拉出镜头。这里只要一块空地
    const p=G.player;G.units=[p];G.party=[p];G.auto=false;
    p.x=p.px=-100;p.y=p.py=30;p.face=0;
    const t=G.boss=mkMob(G,'jiuying',40,120,30);
    t.combat=true;t.hp=t.hpMax=1e8;p.target=t.id;p.combat=true;
    G.byId={[p.id]:p,[t.id]:t};G.state='play';G.pull=true;
    hudLayout();afterStage();hudMeta();fxReset();CAM.x=CAM.y=0;VIEW.z=1;
    G.t=10;FDT=0;NOW=1;G.ev.length=0;khOrState(p);khOrCState(p);
    return {p,t}
  }
  const c=canvas(LW,LH).getContext('2d'),ink=()=>c.getImageData(0,0,LW,LH).data.some(x=>x);
  // 真正进入战斗事件流的四类攻击，数字和同一帧其他伤害互不吞并，发生伤害的那一拍不动。
  for(const [cls,ti,kind,delay] of [['hunter',0,'return',.17],['priest',2,'lamp',.28],
      ['rogue',0,'shadow',.235],['rogue',0,'knife',.15],['rogue',0,'both',.235]]){
    const {p,t}=stage(cls,ti),was=t.hp;
    if(cls==='hunter'){
      Object.assign(p.khOrC,{at:9.6,until:11,tid:t.id});assert.ok(khHunBack(G,p,p.khOrC))
    }else if(cls==='priest')releaseSkill(G,p,'p_soulburn',t);
    else{
      p.cp=5;
      if(kind!=='knife')p.khOr.wait=11;
      if(kind!=='shadow')p.khOrC.until=11;
      else p.x=p.px=90;
      releaseSkill(G,p,'r_exec',t)
    }
    const hp=t.hp;assert.ok(hp<was,kind);
    const other={k:'dmg',s:p.id,t:t.id,v:13,crit:false};
    G.ev.push(other);
    const times=khContactTimes(G);
    assert.equal(times?.size,1,kind);assert.ok(!times.has(other));assert.equal([...times.values()][0],10+delay);
    for(const e of G.ev)if(e.k==='khOr')khOrFX(G,e);
    drainEvents(G);
    const f=FX.texts.find(v=>v.showAt>0);
    assert.ok(f&&f.showAt===10+delay);
    assert.equal(t.hp,hp);assert.ok(!rs(p).edge);
    G.t=10+delay-.01;FDT=.01;render(G,0);assert.equal(f.t,0,kind+' 跳早了');
    G.t+=.02;render(G,0);assert.ok(f.t>0,kind+' 到命中帧还没跳');assert.equal(t.hp,hp)
  }
  // 处决本体和蚀心毒伤在同一拍，开关特效都要分色。淬毒每跳、毒雾、毒刺也走绿色，暴击单列。
  for(const impact of [0,1]){
    const {p,t}=stage('rogue',1);
    SAVE.set.impact=impact;p.x=p.px=65;p.flags.t_envenom=1;tal2Init(G,p,{});G.rnd=()=>0;
    releaseSkill(G,p,'r_poison',t);p.cp=5;releaseSkill(G,p,'r_exec',t);
    const events=G.ev.filter(e=>e.k==='dmg');
    assert.deepEqual(events.map(e=>[e.crit,e.khPoisonText]),[[true,false],[true,true]]);
    drainEvents(G);
    const numbers=()=>FX.texts.filter(f=>f.uid===t.id);
    assert.deepEqual(numbers().map(f=>f.col),['#ffd766','#a4ff56']);
    G.rnd=()=>.99;unitUpdate(G,t,1);
    dealDmg(G,p,t,80,{khPeriodic:'cloud',nocrit:1});
    dealDmg(G,p,t,61,{khPeriodic:'bleed',nocrit:1});
    const ticks=G.ev.filter(e=>e.k==='dmg');
    assert.deepEqual(ticks.map(e=>e.khPoisonText),[true,true,false]);
    drainEvents(G);
    assert.deepEqual(numbers().slice(2).map(f=>[f.col,f.amount]),
      [['#a4ff56',ticks[0].v+ticks[1].v],['#f4efe4',ticks[2].v]]);
    Object.assign(p.flags,{khSuC:[0,6,0,0],khSu2:1,khSu4:1,khSu6:1});
    khSuState(p).stings=2;releaseSkill(G,p,'r_poison',t);
    assert.ok(G.ev.some(e=>e.k==='dmg'&&e.khPoisonText),'蛇牙透骨追加的毒刺');
    G.ev.length=0;
    const path=khPath(G,p),ticksBefore=path.s.ticks;
    releaseSkill(G,p,'r_poison',t,false,khOffer(G,p));
    assert.ok(G.ev.some(e=>e.k==='dmg'&&e.khPoisonText),'剧毒渗透的额外伤害');
    assert.equal(path.s.ticks,ticksBefore,'附加毒伤只分色，不攒渗透次数');
    SAVE.set.impact=1
  }
  {
    const {p,t}=stage('mage');
    releaseSkill(G,p,'m_bolt',t);releaseSkill(G,p,'m_pyro',t);releaseSkill(G,p,'m_ice',t);
    assert.deepEqual(G.proj.map(khIsTrailBolt),[false,true,true]);
    assert.equal(khIsTrailBolt({k:'fire',khFrom:'m_pyro',khBoost:{khPlume:1}}),false);
    assert.ok(khIsTrailBolt({k:'ice',khFrom:'m_shatter'}));
    const before=JSON.stringify(G.proj);
    for(const low of [false,true]){
      FX.low=low;
      for(const q of G.proj.slice(1)){
        c.clearRect(0,0,LW,LH);khTrailBolt(c,q,250,100,.4,1,low);assert.ok(ink());
      }
      G.zones=low?[{s:t.id,kind:'circle',x:20,y:30,r:45,t:1,dur:2}]:[];
      render(G,0)
    }
    assert.equal(JSON.stringify(G.proj),before);
    banner('首领机制','#fff',3);
    for(const k of ['army','mount','corona','phoenix','storm','laststand']){
      G.ev=[{k:'t2',u:p.id,e:k,x:50,y:0}];tal2Events(G);
      assert.equal(FX.banner.s,'首领机制');
      const title=FX.texts.at(-1);
      assert.equal(title.s,KH_TALENT_TITLE[k][0]);assert.equal(title.size,14)
    }
    assert.ok(Object.values(KH_OR_FX).every(row=>row[4]<=14));
    FX.texts.length=0;
    for(const n of [100,900,1e5]){
      khNumber(t,'crit',n,false,null,1);FX.texts.at(-1).t=.2
    }
    const [small,mid,big]=FX.texts.map(f=>f.size);
    assert.ok(small<mid&&mid<big&&big===36);
    const text=CX.fillText,blit=CX.drawImage,rows=[],event=FX.texts.at(-1);
    CX.fillText=function(s,...a){if(s==='100000')rows.push(this.font);text.call(this,s,...a)};
    CX.drawImage=function(im,...args){
      const stamp=khPilotNumbers.get(event);
      if(stamp&&im===stamp.im){
        assert.equal(stamp.size,36);assert.equal(String(stamp.text),'100000');
        assert.ok(Math.abs(args[6]*stamp.d/stamp.W*stamp.size-36)<.01,'缓存浮字尺寸错误');
        rows.push('36px')
      }
      return blit.call(this,im,...args)
    };
    event.t=.1;render(G,0);CX.fillText=text;CX.drawImage=blit;
    assert.match(rows[0],/36px/)
  }
  {
    const {p,t}=stage('hunter');
    releaseSkill(G,p,'h_pierce',t);const hp=t.hp;assert.ok(hp<t.hpMax);
    drainEvents(G);assert.equal(G.proj.length,0);
    const arrow=rs(p).pierce[0];
    assert.ok(Math.abs(arrow.x+arrow.dx-(p.x+540))<.01);
    p.x+=72;G.t+=.11;
    c.clearRect(0,0,LW,LH);khSkillTrails(c,G,1,0,true);assert.ok(ink());
    assert.equal(t.hp,hp);G.t+=.3;khSkillTrails(c,G,1,0,false);assert.equal(rs(p).pierce.length,0)
  }
  for(const cls of ['warrior','paladin','rogue']){
    const {p,t}=stage(cls);p.x=p.px=65;
    for(const id of Object.keys(KH_TRAIL_EDGE).filter(id=>id.startsWith({warrior:'w_',paladin:'pl_',rogue:'r_'}[cls]))){
      assert.equal(SK[id].range,'melee');
      G.ev=[{k:'sk',u:p.id,id,t:t.id}];drainEvents(G);G.t+=.12;
      c.clearRect(0,0,LW,LH);khSkillTrails(c,G,1,0,false);assert.ok(ink(),id);
      G.t+=.5;khSkillTrails(c,G,1,0,false);assert.equal(rs(p).edge,null)
    }
  }
}
const f=process.argv[2]||'index.html';
const raw=readFileSync(f,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1];
const env={canvas:createCanvas,Path2D,assert,window:{addEventListener(){}},setInterval(){},navigator:{connection:{saveData:false}},document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}},createElement(){return createCanvas(1,1)}}};
new Script(raw.replace('/* party05-end */',()=>';('+check.toString()+')();'),{filename:f}).runInNewContext(env,{timeout:30000});
console.log('通过 · 穿云箭、炎爆、冰刺、近战刀光、毒伤分色、六种头顶提示、伤害字号与四种橙装的数字时机');
