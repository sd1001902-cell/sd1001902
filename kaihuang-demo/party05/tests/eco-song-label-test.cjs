'use strict';
// node tests/eco-song-label-test.cjs index.html。正式绘制入口，临时内存角色。
const sandbox=require('./world-sandbox.cjs');
async function suite(){
  boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
  localStorage.setItem('kh_party05_tut_field','1');
  const ch=Object.assign(newChar('seal','human','hunter','松林客'),{lv:8});
  eachSkillBar(ch,lvLearn);assert(addChar(ch));enterCity();
  for(let i=0;i<42;i++)await Promise.resolve();
  assert(khEco.tx(ch,d=>{d.gather={skills:['wood'],xp:{},legacy:{}};return true}));
  assert(await Journey.warp('pine'));khSetMode(0);
  const g=G,d=g.pine,p=g.player,mod=khEco.get('gather');
  CX.getTransform=()=>({a:1,d:1,e:0,f:0});
  const prop=PineRender.prop,text=CX.fillText,rect=CX.fillRect;
  const events=[],label='松木',work='伐木 · 松木';
  PineRender.prop=(...args)=>{prop(...args);events.push('景物')};
  CX.fillText=function(s,...args){if(s===label||s===work)events.push(s);return text.call(this,s,...args)};
  CX.fillRect=function(x,y,w,h){
    if(h===3&&w>0&&w<104&&this.fillStyle==='#d7c18a')events.push('进度');
    return rect.call(this,x,y,w,h)
  };
  let frames=0;
  function frame(expected,above=true){
    events.length=0;
    render(g,1);frames++;
    assert(events.includes('景物'),'须经过真实南境景物画笔');
    for(const key of [label,work,'进度']){
      const want=key===expected||key==='进度'&&expected===work;
      assert.equal(events.filter(v=>v===key).length,Number(want),key+' 漏绘或重复');
      if(want)assert(above?events.indexOf(key)>events.lastIndexOf('景物'):events.indexOf(key)<events.indexOf('景物'),
        key+(above?' 被后画的前景遮挡':' 不应压过战斗层'))
    }
    assert(!KH_FAULT.open)
  }
  for(const low of [true,false])for(const [id,dx,dy] of [['02',-26,0],['02',25,-2],['06',15,-19],['06',15,10]]){
    FX.low=low;
    const n=khEco.nodes(g).find(n=>n.id==='field14pine'+id);assert(n);
    d.stop();d.p.x=n.x/d.K+dx;d.p.y=n.y/d.KY+dy;
    assert(DT.free('pine',d.p.x,d.p.y));
    CAM.x=p.px=p.x=d.p.x*d.K;CAM.y=p.py=p.y=d.p.y*d.KY;
    const before=JSON.stringify([ch.khEco,p.x,p.y,n]);
    frame(label);
    const tap=()=>assert(mod.tap(g,...W2S(n.x,n.y)));
    tap();khEcoScene.tick(g,.1);frame(work);
    tap();frame(label);
    p.combat=true;frame(label,false);p.combat=false;
    g.zones.push({kind:'circle',x:p.x,y:p.y,r:90,t:1,dur:2});
    frame(label,false);g.zones.pop();frame(label);
    assert.equal(JSON.stringify([ch.khEco,p.x,p.y,n]),before,'绘制与取消不能改变资源、坐标或冷却')
  }
  console.log('eco-song-label OK',JSON.stringify({sites:2,positions:4,qualities:2,frames}));
}
sandbox(suite).catch(e=>{console.error(e.stack?.slice(-1500)||e);process.exitCode=1});
