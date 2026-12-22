'use strict';
// 使用 @napi-rs/canvas 实绘五个秘境，再让指针经过正常的 onDown 和 onUp。
// 可选的第二个位置参数为本地截图目录，不写入存档。
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
// 一次加载一个副本，子进程结束后归还原生画布和字体占用。
const district=process.env.KH_TEST_LANES;
if(!district){
  const {execFileSync}=require('node:child_process');
  let count=0;
  for(const id of ['ruins','xiong','xuangong','liubo','tiangui','568','390','640']){
    const n=execFileSync(process.execPath,[__filename,...process.argv.slice(2)],
      {env:{...process.env,KH_TEST_LANES:id},encoding:'utf8'});
    count+=Number(n);
  }
  assert.equal(count,40);
  console.log('五秘境选路、分组引怪与触控通过',count,'组');
  process.exit(0);
}
const {createCanvas,Path2D,GlobalFonts}=require('@napi-rs/canvas');
const root=process.argv[3];
for(const file of ['NotoSansCJK-Regular','NotoSansCJK-Bold','NotoSerifCJK-Regular','NotoSerifCJK-Bold']){
  const path='/usr/share/fonts/opentype/noto/'+file+'.ttc';
  if(fs.existsSync(path))GlobalFonts.registerFromPath(path,file.startsWith('NotoSerif')?'Noto Serif SC':'Noto Sans SC');
}
const raw=fs.readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
function scenes(){
  SND_ON=false;SAVE.set.impact=1;SAVE.set.snd=0;
  initGlow();bakeVignette();
  let count=0;
  for(const [w,h] of [[568,320],[844,390],[390,844],[640,400]]){
    window.innerWidth=w;window.innerHeight=h;ROT=w<h;CSSW=ROT?h:w;CSSH=ROT?w:h;
    const k=Math.min(CSSW/640,CSSH/400);
    LW=CSSW/k;LH=CSSH/k;PXS=2*k;
    SAFE.l=w===844?44:0;SAFE.b=w===844?21:0;
    for(const id of (w===844?KS_DG:['ruins']))for(const [room,lane] of [[0,0],[0,1],[0,2],[2,0],[2,1]]){
      if(district!==(w===844?id:String(w)))continue;
      const mob=id+'-'+room+'-'+lane;
      resetPlay();CH=newChar('star','zhong','mage','领队');CH.lv=40;lvLearn(CH);
      SAVE.chars=[CH];SAVE.cur=0;
      G=newDungeon(charStats(CH),id,45119,{ks:{lv:2,aff:['taotie']}});
      if(room){G.five.done=room;setupStage(G,room)}
      SCREEN='play';PAUSED=false;CV=canvas(CSSW*2,CSSH*2);CX=CV.getContext('2d');
      G.bar=CH.bar;khMountSync(G,CH);hudLayout();G.ev.length=0;afterStage();hudMeta();HUD.joyTip=0;khBeginControls();
      const g=G,p=g.player;
      CAM.x=p.x;CAM.y=p.y-95;FX.banner=null;FX.shake=0;
      function draw(label){
        for(let i=0;i<2;i++){NOW=g.t;FDT=.1;render(g,1);drawHud(CX,g)}
        if(label)save(w+'-'+mob+'-'+label,CV);
      }
      function touch(q){
        const x=q.x*k,y=q.y*k;
        return {pointerId:91,preventDefault(){},clientX:ROT?w-y:x,clientY:ROT?x:y};
      }
      function hit(q){const e=touch(q);onDown(e);onUp(e)}
      function step(){
        tickG(g);khStageEvents(g);g.ev.length=0;
      }
      slowTick();assert.equal(HUD.ctxOn?.s,'选路开怪');draw('start');
      if(lane===1)hit({x:HUD.ctx.x+10,y:HUD.ctx.y+12});
      else hit({x:HUD.map.x+18,y:HUD.map.y+25});
      assert(HUD.mapBig,w+' 打开路线');
      draw('map');
      const opt=ksStarPanel(g).list.find(b=>b.i===room&&b.l===lane);
      if(w===390||w===640)hit({x:opt.mx,y:opt.my});
      else hit({x:opt.x+opt.w*.5,y:opt.y+opt.h*.5});
      assert(!HUD.mapBig&&g.ks.star.order&&g.ks.star.plan[room]===lane,w+' 队伍接受命令');
      for(let j=0;j<Math.ceil(18/TICK)&&!g.pull;j++)step();
      const pulled=g.units.filter(e=>e.team===1&&e.combat);
      assert(pulled.length===opt.a.packs[0].length&&pulled.every(u=>u.starLane===lane&&u.starPack===0),w+' 仅引所选怪群 '+mob);
      assert(!g.ks.star.order&&!g.five.walk,w+' 接战后归还操作');
      slowTick();CAM.x=p.x;CAM.y=p.y-95;draw('fight');
      if(id==='ruins'&&room===2&&lane===1){
        g.input.mx=.37;g.input.my=-1;
        for(let j=0;j<2/TICK;j++)step();
        g.input.mx=g.input.my=0;CAM.x=p.x;CAM.y=p.y-80;
        draw('before');
        for(let j=0;j<30/TICK&&!g.ks.star.open;j++)step();
        assert(g.ks.star.open,w+' 引并封撞开断壁');
        draw('after');
      }
      count++;
    }
  }
  return count;
}
const env={district,Math,Date,assert,canvas:createCanvas,Path2D,window:{addEventListener(){}},setInterval(){},
  document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}},createElement(tag){assert.equal(tag,'canvas');return createCanvas(1,1)}},
  save:(name,img)=>{if(root)fs.writeFileSync(require('node:path').join(root,name+'.png'),img.toBuffer('image/png'))}};
const js=raw.replace('/* party05-end */',()=> 'globalThis.test='+scenes.toString()+';');
new vm.Script(js+'\nglobalThis.checks=test();',{filename:'index.html'}).runInNewContext(env,{timeout:90000});
console.log(env.checks);
