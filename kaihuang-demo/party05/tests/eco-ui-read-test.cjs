'use strict';
// node tests/eco-ui-read-test.cjs index.html
// 正式构建、隔离角色、真画布。固定相机和预警只用于核对投影/裁切，不把这些样例算作实战。
const sandbox=require('./world-sandbox.cjs');
const {createCanvas,Path2D}=require('@napi-rs/canvas');
sandbox(function exercise({canvas,paths}){
  globalThis.Path2D=paths;
  Date.now=()=>Date.UTC(2026,11,29,8);
  loadGame();LW=CSSW=864;LH=CSSH=400;SND_ON=false;SAVE.set.snd=0;
  const ch=newChar('star','zhong','hunter','试弓');
  ch.lv=LV_CAP;ch.qd.q11=1;lvLearn(ch);assert(addChar(ch));
  const c=canvas.getContext('2d');
  function start(id){
    ch.keystone={dg:id,lv:3,wk:weekKey(Date.now())};
    assert(ksStart());assert.equal(G.dgId,id);assert(khAtlas(G));
    assert.equal(G.party.length,5);assert.equal(G.state,'play');
    return G
  }
  const alpha=(x,y)=>c.getImageData(Math.floor(x),Math.floor(y),1,1).data[3];
  const clear=()=>c.clearRect(0,0,canvas.width,canvas.height);
  const at=(x,y,r=40)=>({kind:'circle',x:x-LW/2,y:(y-LH/2)/KY,r,t:1,dur:2});
  function geometry(g){
    return JSON.stringify([HUD.btn,HUD.cyc,HUD.pot,HUD.vitals,HUD.buff,HUD.stHit,
      g.player.hp,g.player.cds,g.bar,g.input,g.zones,g.marks,g.m5,g.half,CAM.x,CAM.y,VIEW.z])
  }
  function draw(g){
    clear();
    const prev=geometry(g),cue=khBattleRead(g);assert(cue);
    c.setLineDash([2,1]);c.lineDashOffset=11;
    cue.paint(c);
    assert.equal(geometry(g),prev,'画面不改世界、按钮或操作队列');
    assert.equal(c.getLineDash().join(','),'2,1');assert.equal(c.lineDashOffset,11);
    assert(!alpha(1,1));
    c.fillRect(0,0,3,3);assert(alpha(1,1),'剪裁已还原')
  }
  for(const id of ['xiong','xuangong','liubo']){
    const g=start(id);
    for(const [width,height] of [[568,320],[844,390]]){
      CSSW=width;CSSH=height;LW=width*400/height;LH=400;
      HUD.mapBig=false;hudLayout();HUD.stHit=[];
      Object.assign(CAM,{x:0,y:0,sx:0,sy:0});VIEW.z=1;
      assert(!khBattleRead(g),'无预警');
      const key=HUD.btn[4],v=HUD.vitals,mid=v.x+v.w/2;
      // 双禽崖的战士从箭雨键下经过。只淡化头/胸真正叠到的那一键，离开立即还原。
      const ally=g.party.find(u=>u!==g.player),b=HUD.btn[5];
      const move=(u,x,y)=>{u.x=u.px=x-LW/2;u.y=u.py=(y-LH/2)/KY};
      for(const u of g.party)move(u,180,120);
      assert(!khBattleBodies(g));
      move(ally,b.x-8,b.y+45);
      const body=khBattleBodies(g);
      assert.equal(body.size,1);assert.equal(body.get(b),1);assert.equal(body.get(key),undefined);
      const face=(dir)=>{
        clear();const art=khBarArt(g.bar[5],SK[g.bar[5]],g.player.flags);
        // 内存 DOM 的图标是模拟画布，真画布只查底色。另验两种状态都调用同一个技能图案。
        const original=drawIcon;let calls=0;
        drawIcon=(_,ic,x,y)=>{calls++;assert.equal(ic,art.ic);assert(Math.hypot(x-b.x,y-b.y)<b.r)};
        try{khPilotButton(c,b.x,b.y,b.r,false,art,'箭雨',false,SK[g.bar[5]],dir)}
        finally{drawIcon=original}
        assert.equal(calls,1);
        return alpha(b.x-9,b.y-5)
      };
      assert(face(body.get(b))<75&&face(0)>235,'对应键底让出身体');
      HUD.mapBig=true;assert(!khBattleBodies(g));HUD.mapBig=false;
      ally.alive=false;assert(!khBattleBodies(g));ally.alive=true;
      move(ally,b.x,b.y-14);assert(!khBattleBodies(g),'仅脚边接触不变化');
      move(ally,180,120);assert(!khBattleBodies(g));
      g.zones=[at(key.x-40,key.y)];
      HUD.mapBig=true;assert(!khBattleRead(g));HUD.mapBig=false;
      assert(!khBattleRead({...g,ks:null}));assert(!khBattleRead({...g}),'未绑定战场');
      g.state='done';assert(!khBattleRead(g));g.state='play';
      g.player.alive=false;assert(!khBattleRead(g));g.player.alive=true;
      draw(g);
      assert(alpha(key.x-1,key.y)>170,'原圈外沿穿过技能键');
      assert.equal(alpha(key.x+10,key.y),0,'不在原圈内的像素不变');
      assert.equal(alpha(key.x-34,key.y),0,'按键外不重复涂色');
      assert.equal(alpha(mid,v.y+6),0,'另一侧控件不变');
      g.zones=[{...at(mid-60,v.y+5,60),kind:'cone',a:0,half:.56}];
      draw(g);assert(alpha(mid-1,v.y+5)>170,'扫尾弧穿过血条');
      assert.equal(alpha(mid-80,v.y+5),0,'扇形背面不涂红');
      HUD.stHit=[{mode:'me',x:mid,y:v.y-14,r:11,half:54}];
      g.zones=[at(mid-40,v.y-14)];draw(g);
      const fine=alpha(mid-1,v.y-14);
      assert(fine>20&&fine<170,'状态文字上只留细线');
      HUD.stHit=[];
      // 确认文字等线画完再出现，不留到下一个战斗帧。
      clear();
      const deferred=khBattleRead(g);
      deferred.text(c,'8',key.x,key.y+4,'bold 16px Arial','#fff','center',3);
      const printed=()=>c.getImageData(key.x-7,key.y-9,14,18).data.some(v=>v>200);
      assert(!printed());deferred.paint(c);assert(printed());
      g.zones=[{...at(HUD.pot.x-40,HUD.pot.y),kind:'line',len:40,w:20,a:0}];
      draw(g);assert(alpha(HUD.pot.x-1,HUD.pot.y)>170,'直线穿过药水键');
      g.zones=[at(80,70)];draw(g);
      assert(!alpha(key.x,key.y)&&!alpha(mid,v.y+6),'远处的预警不动操作区');
      g.zones=[];
      if(id==='liubo'){
        const p=at(key.x-80,key.y);
        g.m5={cx:p.x,cy:p.y,base:80};
        draw(g);assert(alpha(key.x-1,key.y)>160,'已生效潮墙');
        g.m5.tide={R:800,R1:80,ph:0};draw(g);
        assert(alpha(key.x-1,key.y)>150,'涨潮的绿圈');
        g.m5=null
      }else if(id==='xiong'){
        const p=g.player;
        p.x=key.x-55-LW/2;p.y=(key.y-LH/2)/KY;
        g.marks=[{id:p.id,r:55}];draw(g);assert(alpha(key.x-1,key.y)>120,'火引边界');
        g.marks=[];
        g.half={x:p.x+55,y:p.y,a:0,warm:1};draw(g);
        assert(alpha(key.x-1,key.y)>120,'水火分界');g.half=null
      }
      assert(!khBattleRead(g),'预警移除即时恢复');
    }
    if(id!=='xiong'){
      // 实际墙体两侧。令墙后免伤的点恰好落在技能中心，遮罩必须与判定一致。
      const map=khAtlas(g),sea=id==='liubo',pos=(x,y)=>unproj(...map.xy(x,y));
      const a=sea?pos(704,512):pos(488,433),b=sea?pos(704,602):pos(488,498);
      const z=addZone(g,{s:g.tw.packs[0][0].id,kind:'circle',x:a.x,y:a.y,r:680});
      assert(z.jadeMask&&!inZone(z,b.x,b.y,0)&&inZone(z,a.x,a.y,0));
      const k=HUD.btn[4];
      for(const p of [a,b]){
        CAM.x=p.x-k.x+LW/2;CAM.y=p.y-(k.y-LH/2)/KY;draw(g);
        assert.equal(alpha(k.x,k.y)>0,p===a,'宫墙或船舷遮罩')
      }
    }
    enterCity();assert(!khBattleRead(g),'退出不残留')
  }
  for(const id of ['ruins','tiangui']){
    const g=start(id);g.zones=[at(620,300)];
    assert(!khBattleRead(g)&&!khBattleBodies(g),'非三境不受影响');enterCity()
  }
  console.log('eco-ui-read PASS · 三境双尺寸、预警投影与地形裁切、数字优先、控件/输入不变、结束和换图');
},{canvas:createCanvas(960,420),paths:Path2D}).catch(e=>{console.error(e);process.exitCode=1});
