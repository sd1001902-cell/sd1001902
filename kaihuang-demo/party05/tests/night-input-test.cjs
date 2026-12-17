'use strict';
// 使用 @napi-rs/canvas 实绘十人战斗，再让指针经过正常的 onDown 和 onUp。
// 可选的第二个位置参数为本地截图目录，不写入存档。
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {createCanvas,Path2D,GlobalFonts}=require('@napi-rs/canvas');
const root=process.argv[3];
for(const file of ['NotoSansCJK-Regular','NotoSansCJK-Bold']){
  const path='/usr/share/fonts/opentype/noto/'+file+'.ttc';
  if(fs.existsSync(path))GlobalFonts.registerFromPath(path,'Noto Sans SC');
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
    for(const mob of raidBosses('night')){
      resetPlay();CH=newChar('seal','human','mage','演练者');CH.lv=40;lvLearn(CH);
      SAVE.chars=[CH];SAVE.cur=0;
      const list=raidBosses('night');
      G=newDungeon(charStats(CH),'night',45119,{from:0,done:list.slice(0,list.indexOf(mob)),heroic:true});
      SCREEN='play';PAUSED=false;CV=canvas(CSSW*2,CSSH*2);CX=CV.getContext('2d');
      G.bar=CH.bar;khMountSync(G,CH);hudLayout();G.ev.length=0;afterStage();hudMeta();HUD.joyTip=0;khBeginControls();
      const g=G,p=g.player,b=g.bossU.find(u=>u.mob===mob);
      g.t=17;g.party.forEach((u,i)=>{u.x=u.px=b.x+(i%5-2)*56;u.y=u.py=b.y+85+Math.floor(i/5)*84});
      for(const u of g.units)if(u.team===1&&u.pk)u.alive=false;
      p.target=b.id;engage(g,b,p);raidMapTick(g,TICK);
      g.seal.closed=1;for(const u of g.party)u.sealIn=1;
      CAM.x=p.x;CAM.y=p.y-95;b.hp=Math.floor(b.hpMax*(mob==='nt_dragon'?.99:.44));
      ntStart(g,b);ntBegin(g,b);FX.banner=null;FX.shake=0;
      const n=g.night,j=n.cast;
      function draw(label){
        for(let i=0;i<2;i++){NOW=g.t;FDT=.1;render(g,1);drawHud(CX,g)}
        if(label)save(w+'-'+mob+'-'+label,CV);
      }
      function hit(q){
        const x=q.x*k,y=q.y*k;
        const e={pointerId:91,preventDefault(){},clientX:ROT?w-y:x,clientY:ROT?x:y};
        onDown(e);onUp(e);
      }
      function step(t){
        for(let i=0;i<t;i++){tickG(g);g.ev.length=0}
      }
      draw();MET.open=true;draw();
      assert(!HUD.meterBox);
      hit(HUD.buff);step(1);assert(khBurstLeft(g)>14);
      switch(j.kind){
        case 'stone':case 'wolf':step(38);draw('run');break;
        case 'coffin':case 'witch':{
          draw('start');
          if(j.cards)step(Math.ceil((j.ready-g.t+.15)/TICK));
          for(let i=0;i<4&&!j.winAt;i++){
            const o=ntManorCenter(),q=j.cards?j.cards[j.heart]:j.ray.at(-2);
            draw();hit({x:o.x+q.x,y:o.y+q.y});step(5);
          }
          step(12);break;
        }
        case 'horse':
          step(40);draw('cross');
          for(let i=0;i<210&&!ntGateOpenSafe();i++)step(1);
          function ntGateOpenSafe(){return j.gate&&j.gate.progress>=.46}
          draw('cut');hit(ntChapelPane());step(3);break;
        case 'note':
          step(22);draw('demo');step(Math.ceil((j.reply-g.t+.2)/TICK));draw('reply');
          for(let i=0;i<j.seq.length;i++){const q=ntChapelPane();hit({x:q.x+72*(ntNextChime(j)-1),y:q.y});step(12)}
          step(20);break;
        case 'king':{
          draw('board');
          const swap=(a,d)=>{hit(ntEdictRect(j,a));hit(ntEdictRect(j,d));step(7)};
          swap(j.pieces.indexOf(b.id),j.signs.indexOf('斩'));
          if(!j.lock)swap(j.pieces.indexOf(0),j.signs.indexOf('渊'));
          step(22);break;
        }
        case 'scale':
          step(16);draw('aim');hit({x:ntThroneCenter(),y:LH/2+43});step(14);
          assert.equal(n.shards,1);
          step(168);draw('breath');assert.equal(n.cast?.kind,'breath');
          ntAdvance(g,b,n,2);ntBegin(g,b);step(48);draw('winch');break;
      }
      if(!['wolf','stone'].includes(j.kind))assert.equal(n.won,1,w+' '+mob+' '+n.goal);
      assert(!HUD.mapBig&&!JOY.on&&g.state==='play');count++;
    }
  }
  return count;
}
const env={Math,Date,assert,canvas:createCanvas,Path2D,window:{addEventListener(){}},setInterval(){},
  document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}},createElement(tag){assert.equal(tag,'canvas');return createCanvas(1,1)}},
  save:(name,img)=>{if(root)fs.writeFileSync(require('node:path').join(root,name+'.png'),img.toBuffer('image/png'))}};
const js=raw.replace('/* party05-end */',()=> 'globalThis.test='+scenes.toString()+';');
new vm.Script(js+'\nglobalThis.checks=test();',{filename:'index.html'}).runInNewContext(env,{timeout:90000});
console.log('永夜 8 战画面、战斗触控、统计避让及爆发按键通过',env.checks,'组');
