'use strict';
// node tests/eco-north-touch-test.cjs index.html
// 用正式怪群和技能盘做站位回归。另在浏览器中用完整的渲染循环、真实触控和独立角色接战。
const run=require('./live-atlas-test.cjs');
run(process.argv[2]||require('node:path').join(__dirname,'../index.html'),function northTouch(){
  loadGame();SND_ON=false;SCREEN='play';PAUSED=false;
  sceneFiveMap=buildCity=paintLook=()=>{};
  const ch=outfit('T3','hunter',0);ch.name='试弦';lvLearn(ch);khMainBarRefresh(ch);assert.ok(addChar(ch));
  const ps=charStats(ch);
  let taps=0,keys=0;
  for(const [id,x,y,mob] of [['ruins',608,424,'shard'],['tiangui',955,739,'tg_suanyu']]){
    const g=G=newDungeon(ps,id,44551,{ks:{lv:3,aff:[]}}),a=khAtlas(g),p=g.player;
    const at=unproj(...a.xy(x,y));
    Object.assign(p,at,{px:at.x,py:at.y,target:0});
    assert.ok(!a.solid(...plane(p)));assert.equal(khRaidLens(g),'ks');
    const foes=g.units.filter(e=>e.alive&&e.team===1&&dist(p,e)<430);
    assert.equal(foes.length,id==='ruins'?4:3);
    const target=foes.filter(e=>e.mob===mob).sort((a,b)=>b.x-a.x)[0];
    assert.ok(target&&target.x>p.x);
    for(const [w,h] of [[844,390],[1180,590],[640,360],[568,320]])for(const z of [.68,.85,.60]){
      const scale=Math.min(h/400,w/640);CSSW=w;CSSH=h;LW=w/scale;LH=h/scale;
      VIEW.z=z;HUD.ctxOn=null;hudLayout();HUD.mapBig=false;CAM.sx=CAM.sy=0;
      const pose=(mode='ks',group=g)=>khSampleFocus(group,p.x,p.y,p.x,p.y-16,z,mode);
      const old=pose('five'),[fx,fy]=pose();CAM.x=fx;CAM.y=fy;
      assert.deepEqual(pose(),[fx,fy],'重复计算不能改变镜头');
      assert.equal(VIEW.z,z);assert.ok(W2S(p.x,p.y)[0]>=SAFE.l+169);
      for(const unit of foes){
        const [X,Y]=W2S(unit.x,unit.y);
        const label=id+' '+w+' z='+z+' unit '+unit.id+' ('+Math.round(X)+','+Math.round(Y)+')';
        for(const delta of [0,9]){
          const ty=Y-uz(unit)*z+delta;
          for(const button of [...HUD.btn,HUD.cyc,HUD.buff,HUD.pot])
            assert.ok(Math.hypot(X-button.x,ty-button.y)>button.r+6,label+' 点怪会触到按键');
          for(const rotate of [false,true]){
            ROT=rotate;window.innerWidth=rotate?h:w;
            const clientX=Math.round(rotate?h-ty*scale:X*scale),clientY=Math.round(rotate?X*scale:ty*scale);
            g.input.target=0;HUD.lastPick=0;
            onDown({pointerId:7,button:0,preventDefault(){},clientX,clientY});
            assert.equal(g.input.target,unit.id,label+' 未选中指定目标');
            assert.equal(g.input.press.length,0);taps++;
          }
        }
      }
      ROT=false;
      // 仍然可以正常轻点震箭。未改变按钮大小、优先级和拖瞄入口。
      const b=HUD.btn[4];g.input.target=0;g.bar=ch.bar;
      const ev={pointerId:8,button:0,preventDefault(){},clientX:b.x*scale,clientY:b.y*scale};
      onDown(ev);onUp({...ev,type:'pointerup'});
      assert.equal(g.input.target,0);assert.equal(g.input.press.pop(),4,id+' 震箭应保留');keys++;
      assert.deepEqual(pose('ks',{...g,dgId:'xiong'}),old,'不得影响其他地图');
      g.tw.activeBoss=0;assert.deepEqual(pose(),old,'首领战保留原镜头');g.tw.activeBoss=null;
    }
  }
  // 在四周移动接近同一怪群。狭屏药水与技能键过去会挡住原本可选的目标。
  CSSW=568;CSSH=320;LW=710;LH=400;HUD.ctxOn=null;HUD.mapBig=false;CAM.sx=CAM.sy=0;
  let count=0,boss=0;
  for(const id of ['ruins','tiangui']){
    SAFE.l=SAFE.r=SAFE.b=0;
    for (const stage of [7,12,15]){
      const g=G=newDungeon(ps,id,44551,{ks:{lv:3,aff:[]}}),a=khAtlas(g),p=g.player;g.bar=ch.bar;hudLayout();
      if(stage===15)for(const v of [7,12])g.tw.beaten[g.tw.bossGroups[v]]=true;
      const b=g.tw.packs[g.tw.bossGroups[stage]].find(u=>u.kind==='boss');
      Object.assign(p,{x:b.x+50,y:b.y,px:b.x+50,py:b.y,target:b.id});
      assert.ok(!a.solid(...plane(p))&&twFree(g,...plane(p),...plane(b)));
      engage(g,b,p);
      assert.ok(g.tw.activeBoss!=null&&g.pull&&b.combat&&g.boss===b);
      for(const z of [.60,.68,.85]){
        khSampleSet(z===.85?'close':z===.68?'standard':'wide');VIEW.z=z;
        const focus=khBossView(g,p,g.boss,b,p.x,p.y,0,'ks');
        const fx=khBossSide(p.x+(b.x-p.x)*.42,p.x,focus),fy=khBossFocus(p.y+(b.y-p.y)*.42-16,p.y,focus);
        assert.deepEqual(khSampleFocus(g,p.x,p.y,fx,fy,z,'ks',focus),khSampleFocus(g,p.x,p.y,fx,fy,z,'five',focus));
        boss++;
      }
    }
    const cases=id==='ruins'?[[634,394,65],[628,388,65],[590,424,65,40]]:
                              [[935,747,41],[955,713,40],[967,749,42,40]];
    for(const [x,y,uid,edge=0] of cases)for(const [choice,z] of Object.entries({close:.85,standard:.68,wide:.60})){
      const g=G=newDungeon(ps,id,44551,{ks:{lv:3,aff:[]}}),a=khAtlas(g),p=g.player;g.bar=ch.bar;
      SAFE.l=SAFE.r=edge;SAFE.b=edge?30:0;hudLayout();VIEW.z=z;
      const at=unproj(...a.xy(x,y)),u=g.byId[uid];
      Object.assign(p,at,{px:at.x,py:at.y,target:0});
      assert.ok(!a.solid(...plane(p))&&u.alive&&!g.pull&&dist(p,u)<430);
      khSampleSet(choice);
      CAM.x=p.x;CAM.y=p.y;
      for(let i=0;i<60;i++){
        tickG(g);twContext(g);g.ev.length=0;
        const focus=khBossView(g,p,g.boss,g.byId[p.target],p.x,p.y,TICK,'ks');
        const [xx,yy]=khSampleFocus(g,p.x,p.y,p.x,p.y-16,z,'ks',focus);
        const kf=1-Math.exp(-TICK*5);
        CAM.x+=(xx-CAM.x)*kf;CAM.y+=(yy-CAM.y)*kf;
        assert.ok(!focus&&!g.pull&&!p.target&&p.x===at.x&&p.y===at.y);
      }
      const [newx,newy]=[CAM.x,CAM.y],goal=khSampleFocus(g,p.x,p.y,p.x,p.y-16,z,'ks');
      assert.ok(Math.hypot(goal[0]-newx,goal[1]-newy)<.05);
      assert.ok(twFree(g,...plane(p),...plane(u)));
      for(const rotate of [false,true])for(const delta of [0,9]){
        ROT=rotate; window.innerWidth=rotate?320:568;
        function tap(mode){
          [CAM.x,CAM.y]=mode==='ks'?[newx,newy]:khSampleFocus(g,p.x,p.y,p.x,p.y-16,z,mode);
          const [X,Y]=W2S(u.x,u.y);
          const ty=Y-uz(u)*z+delta;
          const clientX=Math.round(rotate?320-ty*.8:X*.8),clientY=Math.round(rotate?X*.8:ty*.8);
          const ev={pointerId:8,button:0,preventDefault(){},clientX,clientY};
          g.input.pot=g.input.target=HUD.lastPick=g.input.press.length=0;
          onDown(ev);onUp({...ev,type:'pointerup'});
          return {clientX,clientY,target:g.input.target,pot:g.input.pot,press:[...g.input.press]};
        }
        // 普通本构图在新倍率也可能正好命中药键。清掉这次对照操作，避免弹出的三选条吞掉下一次真实点按。
        const before=tap('five');khQuickUse.close();
        if(z===.85&&(x===628||x===955))assert.equal(before.target,uid);
        const now=tap('ks');
        assert.equal(VIEW.z,z);
        assert.equal(khQuickUse.isOpen(),false);
        assert.ok(before.clientX>=0&&before.clientY>=0&&before.clientX<(rotate?320:568)&&before.clientY<(rotate?568:320));
        count++;
        assert.equal(now.target,uid,id+' 目标中心被按键遮挡 '+x+','+y+' '+JSON.stringify(now));
        assert.ok(!now.pot&&!now.press.length&&now.clientX>=0&&now.clientY>=0&&now.clientX<(rotate?320:568)&&now.clientY<(rotate?568:320));
      }
    }
  }
  // 微移时不能突然把镜头拉回原点。观察缓动过程，命中同一只怪并且不消耗按键。
  SAFE.l=SAFE.r=SAFE.b=0;ROT=false;window.innerWidth=568;VIEW.z=.85;hudLayout();
  let frames=0;
  for(const [id,pack,ax,ay,bx,by] of [['ruins',14,578,411,579,411],['tiangui',13,953,739,953,740]]){
    const g=G=newDungeon(ps,id,44551,{ks:{lv:3,aff:[]}}),a=khAtlas(g),p=g.player;
    g.bar=ch.bar;
    const foes=g.units.filter(u=>u.team===1&&u.alive&&u.twIdx===pack);
    assert.ok(foes.length>=3);
    const poses=[[ax,ay],[bx,by]].map(([x,y])=>{
      const at=unproj(...a.xy(x,y));Object.assign(p,at,{px:at.x,py:at.y});
      assert.ok(!a.solid(...plane(p)));
      return khSampleFocus(g,p.x,p.y,p.x,p.y-16,VIEW.z,'ks')
    });
    [CAM.x,CAM.y]=poses[0];
    const [fx,fy]=poses[1];
    assert.ok(Math.hypot((fx-CAM.x)*VIEW.z,(fy-CAM.y)*VIEW.z*KY)<10,id+' 相邻落点镜头突跳');
    for(let n=0;n<=30;n++){
      if(n){const k=1-Math.exp(-5*TICK);CAM.x+=(fx-CAM.x)*k;CAM.y+=(fy-CAM.y)*k}
      for(const unit of foes){
        const [x,y]=W2S(unit.x,unit.y);
        const ev={pointerId:10,button:0,preventDefault(){},clientX:Math.round(x*.8),clientY:Math.round((y-uz(unit)*VIEW.z)*.8)};
        g.input.pot=g.input.cycle=g.input.target=HUD.lastPick=g.input.press.length=0;
        onDown(ev);onUp({...ev,type:'pointerup'});
        assert.equal(g.input.target,unit.id,id+' 缓动第 '+n+' 帧选错目标');
        assert.equal(g.input.pot+g.input.cycle+g.input.press.length,0)
      }
      frames++
    }
  }
  console.log(frames,'帧相邻站位移动点选通过');
  assert.equal(count,72);assert.equal(boss,18);
  console.log('6 个边缘站位、',count,'次正向和旋转点按、',boss,'组首领取景对照通过');
  console.log(taps,'次点怪、',keys,'次主动按键通过，含旋转、四种尺寸和三种视野')
});

// 低分辨率近景，法师点击怪物身体及上方、侧面和斜向。保留技能和药键的触控扩边。
run(process.argv[2]||require('node:path').join(__dirname,'../index.html'),function touchOffset(){
 loadGame();SND_ON=false;SCREEN='play';PAUSED=false;
 sceneFiveMap=buildCity=paintLook=()=>{};
 // 两段沙盒共享内存档，固定时钟、初始随机数相同。第二名临时角色必须有独立编号。
 const ch=outfit('T3','mage',0);ch.id+='-mage';ch.name='北巡';ch.sex='female';lvLearn(ch);khMainBarRefresh(ch);assert.ok(addChar(ch));
 // 用原始近景倍率复现历史上正好压在技能圆周内外的三个像素位置。
 // 此处限定独立沙盒，正式三档在上方同一组落脚点分别实测。
 const ps=charStats(ch),z=.95,errors=[];
 KH_RAID_ZOOM.close=z;
 ROT=false;window.innerWidth=CSSW=568;CSSH=320;LW=710;LH=400;HUD.ctxOn=null;HUD.mapBig=false;CAM.sx=CAM.sy=0;SAFE.l=SAFE.r=SAFE.b=0;
 for(const [id,x,y,uid,dx,dy] of [['ruins',634,394,65,3,-2],['tiangui',935,747,41,0,-5]]){
   const g=G=newDungeon(ps,id,44551,{ks:{lv:3,aff:[]}}),a=khAtlas(g),p=g.player;
   const at=unproj(...a.xy(x,y)),u=g.byId[uid];
   g.bar=ch.bar;hudLayout();VIEW.z=z;
   Object.assign(p,at,{px:at.x,py:at.y,target:0});khSampleSet('close');
   assert.ok(u.alive&&!a.solid(...plane(p))&&twFree(g,...plane(p),...plane(u)));
   CAM.x=p.x;CAM.y=p.y;
   for(let i=0;i<60;i++){
     tickG(g);twContext(g);g.ev.length=0;
     const focus=khBossView(g,p,g.boss,g.byId[p.target],p.x,p.y,TICK,'ks');
     const [xx,yy]=khSampleFocus(g,p.x,p.y,p.x,p.y-16,z,'ks',focus),k=1-Math.exp(-TICK*5);
     CAM.x+=(xx-CAM.x)*k;CAM.y+=(yy-CAM.y)*k;
     assert.ok(!focus&&!g.pull&&!p.target&&p.x===at.x&&p.y===at.y)
   }
   const [X,Y]=W2S(u.x,u.y),cx=Math.round(X*.8),cy=Math.round((Y-uz(u)*z)*.8);
   for(const [ox,oy] of [[0,0],[dx,dy],[0,-5],[0,5],[-5,0],[5,0],[-3,-3],[3,-3],[-3,3],[3,3]]){
     const clientX=cx+ox,clientY=cy+oy;
     const ev={pointerId:10,button:0,preventDefault(){},clientX,clientY};
     g.input.pot=g.input.cycle=g.input.target=HUD.lastPick=g.input.press.length=0;
     onDown(ev);onUp({...ev,type:'pointerup'});
     const s={id,uid,clientX,clientY,selected:g.input.target,pot:g.input.pot,press:[...g.input.press]};
     if(g.input.target!==uid||g.input.pot||g.input.cycle||g.input.press.length)errors.push(s)
   }
   // 同一怪物靠近药、朱雀、霜环的三处偏点，以及再往按键内部落指的对照。
   const pairs=id==='ruins'?[[8,-2,9,-7,HUD.pot,-1]]:
     [[-2,-8,-4,-12,HUD.btn[5],5],[10,0,14,0,HUD.btn[2],2]];
   for(const [ox,oy,ix,iy,b,key] of pairs)for(const rotate of [false,true]){
     ROT=rotate;window.innerWidth=rotate?320:568;
     const gap=(a,bias)=>Math.hypot((cx+a)/.8-b.x,(cy+bias)/.8-b.y)-b.r;
     assert.ok(gap(ox,oy)>0&&gap(ox,oy)<(key<0?6:5)&&gap(ix,iy)<=0);
     function tap(a,bias,monster){
       const clientX=rotate?320-cy-bias:cx+a,clientY=rotate?cx+a:cy+bias;
       const ev={pointerId:11,button:0,preventDefault(){},clientX,clientY};
       g.input.pot=g.input.cycle=g.input.target=HUD.lastPick=g.input.press.length=0;
       onDown(ev);onUp({...ev,type:'pointerup'});
       assert.equal(g.input.target,monster?uid:0,id+' 偏点 '+clientX+','+clientY);
       assert.equal(g.input.pot,0,'药键首点不得消耗');
       assert.equal(khQuickUse.isOpen(),!monster&&key<0,'北境怪物边缘与药键展开互斥');
       khQuickUse.close();
       assert.deepEqual(g.input.press,!monster&&key>=0?[key]:[]);
       assert.equal(g.input.cycle,0);
     }
     tap(ox,oy,true);tap(ix,iy,false);
     // 空地、首领阶段、普通副本和其他地图必须保留原来的触控扩边。
     u.reset=true;tap(ox,oy,false);u.reset=false;
     g.tw.activeBoss=0;tap(ox,oy,false);g.tw.activeBoss=null;
     const ks=g.ks;g.ks=null;tap(ox,oy,false);g.ks=ks;
     g.dgId='xiong';tap(ox,oy,false);g.dgId=id;
     ROT=false;window.innerWidth=568;
   }
 }
 assert.equal(errors.length,0,'落指误触 '+JSON.stringify(errors));
 console.log("北境法师近景，两图中心与邻近落指通过")
});
