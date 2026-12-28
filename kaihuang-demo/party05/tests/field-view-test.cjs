'use strict';
// Run node tests/field-view-test.cjs. No build, network, or save data needed.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
function expand(name){return fs.readFileSync(path.join(__dirname,'../src',name),'utf8').replace(/^\/\* @include ([a-z0-9._/-]+) \*\/$/gm,(_,sub)=>expand(sub))}
// Stop just after the real camera update, before the renderer accesses a canvas.
const source=expand('game.js');
const raw=source.replace('  khCamera(dt);\n  if(G.crown&&crownSiege.active(G))','  return {focus,fx,fy,Z};\n  if(G.crown&&crownSiege.active(G))');
assert.notEqual(raw===source,true);
function probe(){
  const dt=1/30;FDT=dt;SCREEN='play';PAUSED=false;SND_ON=false;
  const ch=CH=newChar('seal','human','mage','镜头测试');ch.lv=LV_CAP;
  const ps=charStats(ch),duel=arenaStats(ch),team=Array(8).fill(duel);
  const put=(u,x,y)=>Object.assign(u,{x,y,px:x,py:y});
  const stats={frames:0,fields:0,arena:0,bg:0,routes:0,segments:0,backdrops:0,edges:0,five:0,ks:0,taps:0,cues:0,guides:0};
  let job,zoom,mode;
  function load(g,m){
    G=g;mode=m;job=m+' '+(g.dgId||g.zone?.id||'')+' '+CSSW+' '+zoom;
    assert.equal(khRaidLens(g),m,job);
    const b=g.bounds,world=m==='world';
    SCENE.lim=g.tw?{x0:-3670,x1:2020,y0:-1120,y1:19700}:m==='arena'?{x0:-480,x1:480,y0:-372,y1:372}:
      {x0:-b.w/2-(world?0:70),x1:b.w/2+(world?0:70),y0:-b.h/2-(world?0:150),y1:b.h/2+(world?0:70)};
    hudLayout();HUD.ctxOn=null;
    assert.equal(khRaidLens({...g,state:'lost'}),'');
    assert(!khSampleMark({...g,player:{...g.player,alive:false}},0,0));
    assert(!khSampleMark({...g,player:{...g.player,swal:1}},0,0));
    return g;
  }
  function run(x,y,n=1,fixed=true){
    const g=G,p=g.player;put(p,x,y);
    for(let i=0;i<n;i++){
      stats.frames++;g.t+=dt;
      const {focus:f,fx,fy}=render(g,1);
      assert(!f?.preview,job);assert(Number.isFinite(fx)&&Number.isFinite(fy),job);
      const z=VIEW.z;
      if(fixed)assert.equal(z,zoom,job+' unexpected scale');
      else assert(z>=zoom*.86-.001&&z<=zoom,job+' unexpected rescue scale');
      const mark=khSampleMark(g,x,y);
      assert.equal(mark?.scale,1.1,job);assert.equal(mark.mode,mode,job);
      assert(mark.x>=SAFE.l+143-.01&&mark.x<=LW-SAFE.r-162+.01,job+' horizontal '+mark.x);
      assert(mark.top>=90&&mark.y<=HUD.vitals.y-32+.01,job+' vertical '+mark.y);
      assert(Math.abs((mark.x-LW/2-CAM.sx)/z+CAM.x-x)<1e-8&&Math.abs((mark.y-LH/2-CAM.sy)/z/KY+CAM.y-y)<1e-8,job);
    }
  }
  function taps(u){
    const [x,foot]=W2S(u.x,u.y),y=foot-VIEW.z*(u.kind==='boss'?khBossHeight(u)*.48:uz(u));
    const k=CSSH/LH;
    for(const rotate of [false,true]){
      ROT=rotate;window.innerWidth=rotate?CSSH:CSSW;
      const e={pointerId:7,preventDefault(){},clientX:rotate?CSSH-y*k:x*k,clientY:rotate?x*k:y*k};
      const at=toLog(e);
      assert(Math.abs(x-at.x)<1e-8&&Math.abs(y-at.y)<1e-8,job);
      G.input.target=0;onDown(e);
      assert.equal(G.input.target,u.id,job+' tap '+u.mob+' at '+x+','+y);
      stats.taps++;
    }
    ROT=false;
  }
  // Beyond the last walkable metres, both cached ground sheets fade to the clear color.
  // Confirm the crop around a player is still valid, including any partial outside draw.
  function edge(){
    const a=mode==='arena',ox=a?ARENA_E:BG.w/2+BGE,oy=a?ARENA_E:BG.h/2+BGE;
    const cv={width:Math.ceil(2*ox),height:Math.ceil(2*oy*KY)},p=G.player;
    const [px,py]=W2S(p.x,p.y),z=VIEW.z;
    let calls=0;
    drawRoomGround({drawImage(sheet,sx,sy,sw,sh,x,y,w,h){
      calls++;
      assert.equal(sheet,cv);
      assert(sx>=0&&sy>=0&&sx+sw<=cv.width+.01&&sy+sh<=cv.height+.01,job+' clipped source');
      assert(x>=-.01&&y>=-.01&&x+w<=LW+.01&&y+h<=LH+.01,job+' clipped destination');
      assert(x<=px-32&&x+w>=px+32&&y<=py-57&&y+h>=py+18,job+' clipped player');
    }},{cv,ox,oy,bs:1},LW/2/z,LH/2/z/KY);
    assert.equal(calls,1,job);
    stats.edges++;
  }
  // Trace the real ground projection without requiring an image decoder. Check every
  // visible interval between adjoining sky tiles, including the mirrored and faded rows.
  const blank=()=>{};
  function backdrop(g){
    let tx=0,ty=0,sx=1,sy=1;
    const stack=[],boxes=[];
    function box(x,y,w,h){
      const l=tx+sx*x,t=ty+sy*y,r=l+sx*w,b=t+sy*h;
      boxes.push([Math.min(l,r),Math.max(l,r),Math.min(t,b),Math.max(t,b)]);
    }
    const c=new Proxy({
      save(){stack.push([tx,ty,sx,sy])},
      restore(){[tx,ty,sx,sy]=stack.pop()},
      translate(x,y){tx+=sx*x;ty+=sy*y},scale(x,y){sx*=x;sy*=y},
      fillRect:box,drawImage(image,...args){if(image?.sky)box(...args)}
    },{get(t,k){return t[k]||blank}});
    twGround(c,g);
    assert.equal(stack.length,0,job);
    const cuts=[0,LW,...boxes.flatMap(([a,b])=>[a,b]).filter(x=>x>0&&x<LW)].sort((a,b)=>a-b);
    boxes.sort((a,b)=>a[2]-b[2]);
    for(let i=1;i<cuts.length;i++){
      const x=(cuts[i-1]+cuts[i])/2;
      let bottom=0;
      for(const [l,r,t,b] of boxes)if(l<=x&&r>=x&&t<=bottom+.01)bottom=Math.max(bottom,b);
      assert(bottom>=LH-.01,job+' uncovered seam at '+x+','+bottom);
    }
    stats.backdrops++;
  }
  function guide(text){
    let lines=[];
    const c=new Proxy({fillText(s){lines.push(s)}},{get(t,k){return t[k]||blank}});
    const p=G.player;
    khSampleGuide(c,G,mode,0,...W2S(p.x,p.y));
    assert.equal(lines.length,text?1:0,job+' guide '+lines);
    if(text){assert(lines[0].startsWith(text),job+' guide '+lines);stats.guides++}
  }
  function outdoors(g,m){
    load(g,m);
    const p=g.player,b=g.bounds,e=g.units.find(u=>u.team===1&&u.alive&&!u.def.sunk);
    run(p.x,p.y,12);
    if(b.t==='r'){
      for(const i of [-1,1])for(const j of [-1,1]){
        run(i*(b.w/2-p.r),j*(b.h/2-p.r),24);
        if(m==='bg')edge();
      }
      if(m==='bg')for(const pt of g.bg.pts)run(pt.x,pt.y,12);
    }else for(let i=0;i<16;i++){
      run(Math.cos(i*Math.PI/8)*(b.r-p.r),Math.sin(i*Math.PI/8)*(b.r-p.r),8);
      edge();
    }
    put(e,82,20);p.target=e.id;e.combat=true;
    run(0,0,40);taps(e);
    p.target=0;run(0,0,16);
    if(m==='world')stats.fields++;else stats[m]++;
  }
  function route(id,ks){
    const g=load(newDungeon(ps,id,45119,ks?{ks}:{}),ks?'ks':'five');
    assert(g.tw&&g.five,job);stats.routes++;
    sceneFiveMap(g);twArtId='';backdrop(g);
    twArtId=id;
    twRealmArt={id,sky:[{sky:true},{sky:true}],floors:Array(8).fill({}),spans:[{width:512,height:512},{width:512,height:512}]};
    g.tw.front=12;
    let prev;
    for(const [x,y] of way){
      const next=unproj(x,y);
      if(!prev)run(next.x,next.y,10);
      else {
        for(let i=1;i<=4;i++)run(lerp(prev.x,next.x,i/4),lerp(prev.y,next.y,i/4));
        stats.segments++;
      }
      prev=next;
      if(!ks)backdrop(g);
    }
    for(const r of rooms){
      const pos=unproj(...r.at);
      run(pos.x,pos.y,3);backdrop(g);
    }
    HUD.ctxOn={s:'自动寻路'};
    run(g.player.x,g.player.y,6);
    assert(W2S(g.player.x,g.player.y)[1]<HUD.ctx.y-12,job+' button blocked marker');
    HUD.ctxOn=null;
  }
  function fight(id,ks,room){
    const g=load(newDungeon(ps,id,45119,ks?{ks}:{}),ks?'ks':'five'),p=g.player;
    const stage=TW_BOSS_STAGE[rooms[room].zone];
    if(ks){
      const q=g.tw;q.where=room;q.next=groups.findIndex(s=>s[0]===room);
      q.beaten=groups.map((s,i)=>i<q.next);if(room===10)g.ks.sup=KS_NEED;
      retryStage(g);
    }else{g.five.done=stage;setupStage(g,stage,false)}
    const b=g.boss;assert.equal(b?.mob,DUNGEON[id].stages[stage].boss,job);
    for(const u of g.party)put(u,b.x+30,b.y+40);
    g.ev.length=0;engage(g,b,g.tank);g.t=b.combatT+2;
    p.target=b.id;
    assert(b.combat&&g.pull,job);
    for(const gap of [80,210,300,390]){
      run(b.x-40,b.y+gap,27);
      const [bx,by]=W2S(b.x,b.y);
      assert(by>10&&by<LH&&bx>SAFE.l&&bx<LW-SAFE.r,job+' boss '+b.mob+' '+by);
      if(gap===80){taps(b);guide(null)}
    }
    run(b.x,b.y+700,42);guide('目标');
    const x=p.x,y=p.y;
    g.pads=[{x:x+1150,y:y+20,r:42,on:12,by:p.id}];
    run(x,y,65,false);assert(VIEW.z<zoom,job);
    assert.equal(khSampleTask(g,mode)[1],'踩印',job);guide('踩印');
    g.pads=[];run(x,y,95,false);assert.equal(VIEW.z,zoom,job);
    stats.cues++;stats[mode]++;
  }
  assert.equal(khSampleChoice(),'wide');
  khSampleSet('bad');assert.equal(khSampleChoice(),'wide');
  for(const [w,h,l,r,b] of [[852,393,38,38,18],[667,375,0,0,0],[1024,768,0,0,10]]){
    CSSW=w;CSSH=h;const scale=Math.min(w/640,h/400);
    LW=w/scale;LH=h/scale;Object.assign(SAFE,{l,r,b});
    for(const [key,z] of Object.entries({standard:.85,close:.95,wide:.68})){
      khSampleSet(key);zoom=z;
      assert.equal(localStorage.getItem('kh05.raidView'),key);
      const menu=khSampleSelect();
      assert.equal((menu.match(/aria-pressed="true"/g)||[]).length,1);
      assert(menu.includes('data-kh-view="'+key+'" aria-pressed="true"'));
      for(const id of ZONE_LIST)outdoors(newField(ps,'seal',45119,{zone:id}),'world');
      outdoors(newArena(duel,duel,517,{}),'arena');
      outdoors(newBg(team,team,517,{}),'bg');
      for(const id of KS_DG){
        route(id);
        for(const a of [3,4,5])for(const b of [9,10])route(id,{lv:20,aff:[],trail:[a,b]});
        for(const room of [3,7,10]){
          fight(id,null,room);
          fight(id,{lv:20,aff:[],trail:[5,10]},room);
        }
      }
    }
  }
  console.log(stats);
}
const env={assert,console,localStorage:{s:{'kh05.raidView':'wide'},getItem(k){return this.s[k]},setItem(k,v){this.s[k]=v}},
  window:{addEventListener(){}},setInterval(){},document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}},
  createElement(){const noDraw=()=>{},ctx=new Proxy({},{get(){return noDraw}});return {getContext(){return ctx}}}}};
vm.runInNewContext(raw.replace('/* party05-end */',()=> '('+probe+')()'),env,{timeout:60000});
