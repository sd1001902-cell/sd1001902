'use strict';
// node tests/quiet-cooldowns-test.cjs index.html。临时角色，检查状态格实际绘出的字、线、触点和技能提示。
const {createCanvas,Path2D}=require('@napi-rs/canvas'),fs=require('node:fs'),{Script}=require('node:vm'),assert=require('node:assert/strict');
function checkQuiet(){
  SND_ON=false;SCREEN='play';NOW=1;
  const ctx=canvas(160,44).getContext('2d'),words=[],bars=[],arcs=[],fills=[];
  for(const [name,list] of [['fillText',words],['fillRect',bars],['arc',arcs],['fill',fills]]){
    const paint=ctx[name].bind(ctx);
    ctx[name]=(...args)=>{list.push([...args,ctx.fillStyle]);return paint(...args)}
  }
  function stage(cls,ti,tier=1){
    CH=newChar('seal','human',cls,'望舒');CH.lv=40;lvLearn(CH);
    for(const branch of botTrees(cls,ti))for(const t of TREE[cls][branch].t)while(talCan(CH,t.id))talAdd(CH,t.id);
    assert.ok(khMainSet(CH,ti));
    CH.khOrT={};
    for(const id of [khOrangeId(cls,ti),khOrangeComId(cls)]){CH.eq[ITEM[id].slot]=id;CH.khOrT[id]=tier}
    SAVE.chars=[CH];SAVE.cur=0;
    G=newDungeon(charStats(CH),'ruins',991,{});G.bar=CH.bar;G.t=15;G.state='play';
    return G.player
  }
  function draw(p,common=false,w=56){
    words.length=bars.length=arcs.length=fills.length=0;HUD.stHit=[];HUD.stTip=null;
    const e=khOrStatus(G,p,common);khOrGauge(ctx,p,e,0,20,w);
    const hit=HUD.stHit[0];assert.deepEqual([hit.x,hit.y,hit.half],[w/2,20,w/2]);
    assert.ok(statusTap(hit));assert.equal(HUD.stTip.snap.value,e.value);
    for(const [,x,,lim] of words)assert.ok(x>=0&&x+lim<=w+.01,e.label+' 文字超出格子');
    return e
  }
  const items=[['mage',1,'m_blink','瞬步'],['warrior',0,'w_wall','铁壁'],['paladin',0,'pl_shield','圣盾'],
    ['rogue',0,'r_step','影步'],['rogue',2,'r_flurry','疾风'],['hunter',0,'h_focus','贯日'],['hunter',2,'h_gale','游击']];
  for(const [cls,ti,id,label] of items){
    const p=stage(cls,ti),common=cls==='mage';
    assert.ok(p.sk.includes(id),id);
    for(const w of [56,80])for(const cd of [0,4.6]){
      p.cds[id]=cd;
      const e=draw(p,common,w);
      assert.equal(e.value,cd?'5秒':'就绪',label+' 点开仍有原值');
      assert.deepEqual(words.map(a=>a[0]),[label]);assert.equal(bars.length,0,label+' 不再画冷却');
    }
    if(cls==='mage'){
      KH_ORX.mageC.after(G,p,khOrCState(p),id);
      assert.equal(draw(p,true).label,'时空');p.cast=khOrCState(p).cast={id:'m_bolt'};
      assert.equal(draw(p,true).value,'可以走');
      // 固定全角字宽，在缺少中文字体的机器上也覆盖窄格排版。
      const measure=ctx.measureText;
      ctx.measureText=s=>s==='时空'?{width:22}:s==='可以走'?{width:34.5}:measure.call(ctx,s);
      for(const w of [56,58,80]){
        draw(p,true,w);
        assert.deepEqual(words.map(a=>a[0]),['时空','可以走']);
        const [[,lx,,lw],[,vx,,vw]]=words;
        assert.ok(lx+lw<vx,'状态名与内容不能重叠');
        assert.ok(lw>=22*.75&&vw>=34.5*.75,'窄格文字仍可读');
        if(w===80)assert.deepEqual([lw,vw],[22,34.5],'宽格保留自然字宽')
      }
      ctx.measureText=measure
    }else if(cls==='hunter'){
      G.khBurst={id,until:G.t+4,owner:p.id};
      assert.equal(draw(p).label,'爆发');
      if(!ti){khOrState(p).n=2;assert.equal(draw(p).label,'连羽')}
      assert.ok(!draw(p,true).quiet,'追风猎氅的折返不是技能冷却')
    }else if(cls==='rogue'&&!ti){
      const s=khOrState(p);KH_ORX.rogue0.after(G,p,s,id);
      assert.equal(draw(p).label,'攒满');p.cp=5;assert.equal(draw(p).label,'三影')
    }else if(cls==='rogue'){
      addBuff(p,'flurry',3);assert.equal(draw(p).value,'3秒');assert.ok(bars.length>=5);
      rmBuff(p,'flurry');khOrState(p).back=G.t+3;
      assert.equal(draw(p).label,'影步');assert.ok(khOrKeys(G,p).hot.has('r_step'))
    }else{
      addBuff(p,cls==='warrior'?'wall':'immune',3);assert.equal(draw(p).value,'生效')
    }
    const active=draw(p,common);
    assert.ok(!active.quiet);assert.equal(words[0][0],active.label);
    if(active.value!=='就绪')assert.equal(words[1][0],active.value)
  }
  for(const tier of [2,3]){
    const p=stage('warrior',0,tier);p.cds.w_wall=4;khOrState(p).n=2;
    assert.equal(draw(p).fraction,2/3);assert.equal(bars.length,5,'三段盾击蓄力亮两段');assert.equal(words.length,1);
    assert.ok(khOrKeys(G,p).hot.has('w_bash'))
  }
  for(const tier of [1,2,3]){
    const p=stage('rogue',1,tier),s=khOrCState(p),max=tier===1?1:2;
    for(let n=0;n<=max;n++){
      s.extra=n;s.until=0;assert.equal(draw(p,true).value,n+'/'+max);
      s.until=G.t+KH_ROG.knife.dur[tier-1];
      const before=JSON.stringify(s),e=draw(p,true);
      assert.equal(e.label,'飞刃');assert.equal(e.reserve.n,n);assert.equal(arcs.length,max);
      assert.equal(fills.filter(a=>a.at(-1)==='#ff9cc8').length,n);
      assert.deepEqual(words.map(a=>a[0]),[e.label,e.value]);assert.equal(JSON.stringify(s),before)
    }
  }
  for(const f of [undefined,.25,1.2,-.5]){
    khKeyWait(ctx,20,20,12,'#fff',f);const [,,,start,end]=arcs.at(-1);
    assert.equal(start,-PI/2);assert.equal(end-start,TAU*Math.max(0,Math.min(f??1,1)))
  }
  console.log('通过 · 七格不重复报技能冷却，独立触发、点击详情、盾击蓄力、飞刃余点和等待细弧均保留')
}
const src=fs.readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1];
const env={canvas:createCanvas,Path2D,console,assert,window:{addEventListener(){}},setInterval(){},navigator:{connection:{saveData:false}},document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}},createElement(){return createCanvas(1,1)}}};
new Script(src.replace('/* party05-end */',()=> '('+checkQuiet.toString()+')();'),{filename:'quiet-cooldowns'}).runInNewContext(env,{timeout:60000});
