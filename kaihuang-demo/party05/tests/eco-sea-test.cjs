'use strict';
// node tests/eco-sea-test.cjs index.html
// 正式入口与临时角色。取真实房区坐标、投影和海床；记录本组地面笔画，不依赖其他经济组。
require('./world-sandbox.cjs')(function checkSea(){
  loadGame();LW=CSSW=880;LH=CSSH=420;SND_ON=false;SAVE.set.snd=0;
  const ch=newChar('star','zhong','mage','听潮');
  ch.lv=LV_CAP;ch.qd.q11=1;lvLearn(ch);assert(addChar(ch));socWorld();
  const layer=khEco.get('sea');
  assert.equal(typeof layer.draw,'function');
  for(const k of ['nodes','tap','tick'])assert.equal(layer[k],undefined);
  // 画布探针保留每次平移和实际笔画，验证地面是世界坐标并确实执行了视口裁剪。
  function paint(g){
    let pen=0,level=0,alpha=1,origin,scale,spot;
    const stack=[],marks=[],ops=[];
    function line(...args){
      assert(args.every(Number.isFinite));ops.push(...args)
    }
    function ink(){
      assert(alpha>0&&alpha<=1);pen++;ops.push(alpha);
      if(spot&&!spot.hit){spot.hit=true;spot.startAlpha=alpha;marks.push(spot)}
    }
    const c={get globalAlpha(){return alpha},set globalAlpha(v){alpha=v},
      save(){stack.push([alpha,spot]);level++},
      restore(){assert(level>0);[alpha,spot]=stack.pop();level--},
      translate(x,y){
        line(x,y);
        if(level===1)origin=[x,y];
        if(level===2&&!spot)spot={x,y,hit:false}
      },
      scale(x,y){if(level===1)scale=x;line(x,y)},
      rotate:line,moveTo:line,lineTo:line,quadraticCurveTo:line,bezierCurveTo:line,ellipse:line,
      beginPath(){},closePath(){},fill:ink,stroke:ink,fillRect:ink,
      createRadialGradient(...args){line(...args);return {addColorStop(){}}}
    };
    const before=[g?.t,CAM.x,CAM.y,CAM.sx,CAM.sy,VIEW.z];
    layer.draw(c,g);
    assert.deepEqual([g?.t,CAM.x,CAM.y,CAM.sx,CAM.sy,VIEW.z],before);
    assert.equal(level,0);assert.equal(alpha,1);
    return {pen,marks,origin,scale,ops}
  }
  const start=(id,lv)=>{
    const g=G=newDungeon(charStats(ch),id,1097,{auto:false,ks:{lv}});
    g.bar=ch.bar;hudLayout();afterStage();hudMeta();HUD.mapBig=false;
    assert.equal(g.dgId,id);assert(g.tw&&g.ks&&khAtlas(g));
    assert.deepEqual(khEco.nodes(g),[]);
    VIEW.z=.85;CAM.sx=CAM.sy=0;
    return g
  };
  for(const g of [null,{ks:null,dgId:'xiong'},{tw:{},dgId:'liubo',state:'play'},
    {ks:{},tw:{},dgId:'xuangong',state:'play'}])assert.equal(paint(g).pen,0);
  for(const id of ['tiangui','ruins'])assert.equal(paint(start(id,3)).pen,0);
  let prev=null,total=0;
  for(const id of ['xiong','xuangong','liubo']){
    const g=start(id,20),a=khAtlas(g),found=new Set();
    if(prev)assert.equal(paint(prev).pen,0,'不可在旧地图重画');
    prev=g;
    const snapshot=()=>JSON.stringify([ch,g.ks,g.seed,g.tick,g.tw.beaten,g.tw.destination,
      g.units.map(m=>[m.id,m.x,m.y,m.hp,m.combat]),g.ev]);
    const state=snapshot(),random=Math.random,roll=g.rnd;
    let high=0,low=0,combat=0,most=0;
    const stop=()=>{throw Error('地面装饰消耗了随机数')};
    Math.random=g.rnd=stop;
    function camera(x,y){
      const pos=unproj(...a.xy(x,y));
      CAM.x=pos.x;CAM.y=pos.y
    }
    try{
      for(const [,name,x,y] of a.sites){
        camera(x,y);g.t=3.5;FX.low=false;
        const before=paint(g);
        assert(before.pen>0,id+' 缺少地标细节 '+name);
        assert.deepEqual(before.ops,paint(g).ops,'同一时刻不应随机变位');
        for(const mark of before.marks){
          const u=unproj(...a.xy(mark.x,mark.y));
          const [X,Y]=W2S(u.x,u.y);
          assert(Math.abs(X-before.origin[0]-before.scale*mark.x)<1e-5);
          assert(Math.abs(Y-before.origin[1]-before.scale*mark.y)<1e-5);
          assert(Math.abs(X-LW/2)<LW/2+before.scale*109&&Math.abs(Y-LH/2)<LH/2+before.scale*109);
          assert(!a.solid(...a.xy(mark.x,mark.y)));
          found.add(mark.x+','+mark.y)
        }
        most=Math.max(most,before.marks.length);high+=before.pen;
        FX.low=true;const simple=paint(g);low+=simple.pen;assert(simple.pen<=before.pen);
        FX.low=false;g.pull=true;
        const safe=paint(g);combat+=safe.pen;assert(safe.pen<=before.pen);
        g.pull=false;
        g.zones.push({kind:'circle',x:CAM.x,y:CAM.y,r:65});
        assert.deepEqual(paint(g).ops,safe.ops,'已有预警时也须避让');
        g.zones.pop();
        total++
      }
      assert(high>low&&low>0&&combat<high&&most<found.size);
      camera(-2000,-2000);assert.equal(paint(g).pen,0,'场外仍在画生态');
      const [x,y]=id==='xiong'?[699,801]:id==='xuangong'?[1459,530]:[820,614];
      camera(x,y);
      HUD.mapBig=true;assert.equal(paint(g).pen,0);HUD.mapBig=false;
      const t0=paint(g);assert(t0.pen>0);
      g.t+=.75;assert.notDeepEqual(paint(g).ops,t0.ops);
      CAM.sx=3;CAM.sy=-2;
      const shake=paint(g);
      assert(Math.abs(shake.origin[0]-t0.origin[0]-3)<.001);
      assert(Math.abs(shake.origin[1]-t0.origin[1]+2)<.001);
      if(id==='liubo'){
        // 断龙骨东头的浅滩需在同一个位置从露出到没入。记录地表层真实调用的水深。
        const depth=a.depth,levels=new Set();
        a.depth=(...args)=>{const d=depth(...args);levels.add(d);return d};
        try{
          for(const t of [0,6,12,18,24,36,48]){g.t=t;assert(paint(g).pen>0)}
          assert.equal(levels.size,3);
          const pos=unproj(...a.xy(830,561));
          g.t=0;assert.equal(depth(g,{},pos.x,pos.y),0);
          g.t=24;assert.equal(depth(g,{},pos.x,pos.y),2)
          // 实测涨潮后滩上碎贝变淡，蟹洞和沙蟹一同隐去，退潮后重新出现。
          const at=(x,y,t)=>{
            g.t=t;
            return paint(g).marks.find(m=>m.x===x&&m.y===y)
          };
          assert(at(832,582,0).startAlpha>at(832,582,24).startAlpha);
          camera(971,861);
          assert(at(971,861,0));assert.equal(at(971,861,24),undefined);
          assert(at(971,861,48))
        }finally{a.depth=depth}
      }
    }finally{Math.random=random;g.rnd=roll}
    assert.equal(snapshot(),state,'地表层改写了角色、战斗或结算');
    console.log(id,'地标',a.sites.length,'地标视野内去重落点',found.size,'单屏最多',most,'常规/省电/接战笔画',high,low,combat)
  }
  assert.equal(total,40);console.log('正式秘境地表、投影、动效、视口裁剪、预警避让、切图与随机数隔离通过')
}).catch(e=>{console.error(e);process.exitCode=1});
