'use strict';
// Run node tests/raid-view-test.cjs. No build, network, or save data needed.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
function expand(name){return fs.readFileSync(path.join(__dirname,'../src',name),'utf8').replace(/^[ \t]*\/\* @include ([a-z0-9._/-]+) \*\/$/gm,(_,sub)=>expand(sub))}
// Stop just after the real camera update, before the renderer accesses a canvas.
const source=expand('game.js');
const raw=source.replace('  khCamera(dt);\n  if(G.crown&&crownSiege.active(G))','  return {focus,fx,fy,Z};\n  if(G.crown&&crownSiege.active(G))');
assert.notEqual(raw===source,true);
function probe(){
  const oldMap=HUD.map,oldSt=HUD.stH;
  HUD.map={x:LW-132};
  for(const h of [0,19,38]){
    HUD.stH=h;let top;
    const c=new Proxy({measureText:()=>({width:60}),fillText:(s,x,y)=>top=y-12},{get:(o,k)=>o[k]||(()=>{})});
    khObjective(c,{raid:true,courtMarch:{},state:'play',t:1,khNotice:{s:'接手',task:'order',until:2}});
    assert(top>=ntCourtStripY()+22,'王庭精英进度被任务条遮挡');
  }
  HUD.map=oldMap;HUD.stH=oldSt;
  const plain={raid:true,boss:{alive:true,combat:false}};
  assert.equal(khSampleChoice(plain),'standard');
  plain.boss.combat=true;assert.equal(khSampleChoice(plain),'wide');
  assert.equal(khSampleChoice({raid:false,boss:plain.boss}),'standard');
  khSampleSet('standard');assert.equal(khSampleChoice(plain),'standard');
  const ch=newChar('seal','human','mage','测试');ch.lv=40;const ps=charStats(ch);
  const dt=1/30;FDT=dt;SCENE.lim={x0:-15000,y0:-15000,x1:15000,y1:15000};
  let frames=0,rooms=0,fights=0,dragon=0;
  for(const ratio of [852/393,16/9]){
    LH=400; LW=ratio*LH;HUD.vitals={y:354};
    for(const heroic of [false,true])for(const id of ['youdu','tianqing','night'])for(const [choice,target] of Object.entries({standard:.68,close:.85,wide:.60})){
      khSampleSet(choice);assert.equal(khSampleChoice(),choice);
      const g=newDungeon(ps,id,517,{heroic}),p=g.player;
      const job=id+' '+choice+' '+ratio.toFixed(2)+' '+heroic;
      assert.ok(khRaidLens(g),job);assert.ok(g.bossU.length>=8);
      function run(x,y,n=1,test='fixed'){
        Object.assign(p,{x,y,px:x,py:y});
        for(let i=0;i<n;i++){
          g.t+=dt;frames++;
          const {focus:f,fx,fy}=render(g,1);
          assert(!f?.preview,job+' unexpected preview');

          assert(Number.isFinite(fx)&&Number.isFinite(fy)&&Number.isFinite(VIEW.z),job);
          if(test==='fixed'){
            assert.equal(VIEW.z,target,job+' scale changed');
            if(!g.boss&&!g.byId[p.target]?.combat){
              assert.equal(fx,x,job+' horizontal drift');
              assert(Math.abs(fy-y)<70,job+' vertical drift');
            }
          }
          const tag=khSampleMark(g,x,y);
          assert.equal(tag?.scale,1.1,job+' marker disappeared');
          assert(Number.isFinite(tag.x)&&Number.isFinite(tag.y));
        }
      }
      run(p.x,p.y,65,'initial zoom');
      assert.equal(VIEW.z,target,job);
      if(g.landForces){
        const post=g.landForces.post[0],u=post.team[0];
        u.combat=true;p.target=u.id;
        run(u.x-65,u.y,18);
        assert.equal(khSampleMode(g),id==='youdu'?'pack':'');
        for(const pk of g.landForces.post)for(const e of pk.team){e.combat=false;e.alive=false}
        run(u.x-10,u.y,72);
        assert.equal(khSampleMode(g),'');
      }
      for(const b of g.bossU){
        g.boss=null;p.target=b.id;
        for(const d of [780,730,650,530,420,390,350,275,170,100])run(b.x,b.y+d,7);
        rooms++;
        b.combat=true;g.boss=b;
        if(b.mob==='nt_dragon'){
          g.crownClimb.phase='climb';run(b.x,b.y+270,60,'climb');
          assert(VIEW.z<.6);g.crownClimb.phase='ready';
          g.night={b:b.id,type:b.mob,stage:1};
          assert.equal(khSampleMode(g),'dragon');
          for(const stage of [1,2,3,4]){
            const n=g.night;n.stage=stage;
            if(stage===2)n.breach={start:g.t};
            if(stage===3){n.breach.hitAt=g.t-3;n.breach.landAt=g.t;}
            if(stage===4)n.breach.heartAt=g.t;
            run(b.x,b.y+290,90,'dragon');
            assert(VIEW.z<.68&&VIEW.z>.25,job+' dragon frame '+VIEW.z);dragon++;
          }
          g.night=null;b.combat=false;g.boss=null;run(b.x,b.y+290,70,'reset');assert.equal(VIEW.z,target);
          continue;
        }
        const gong=b.mob==='tq_gonggong';
        if(gong)g.bp={boss:b};
        assert.equal(khSampleMode(g),gong?'gong':'');
        for(const range of [80,175,275,390])run(b.x+70,b.y+range,12);
        fights++;
        if(gong){
          const x=b.x,y=b.y+220,s=g.bp;
          const wave=d=>({places:{[p.id]:{x:x+d,y:y+10}}});
          s.wave=wave(65);run(x,y,20);
          s.wave=wave(750);run(x,y,70,'cue');
          assert(VIEW.z<target&&VIEW.z>=target*.86-.001);
          const min=VIEW.z;s.wave=null;
          run(x,y,1,'release');assert(VIEW.z-min<.02);
          run(x,y,100,'release');assert.equal(VIEW.z,target);
          s.landPlan={event:{need:4,r:125,points:[{x:x+710,y}],shelter:[],avoid:true}};
          run(x,y,10);
          s.landPlan.event.avoid=false;run(x,y,85,'cue');
          assert(VIEW.z<target&&VIEW.z>=target*.86-.001);
          s.landPlan.event=null;run(x,y,100,'rest');assert.equal(VIEW.z,target);
          g.bp=null;
        }
        b.combat=false;g.boss=null;
      }
      for(const patch of [{kind:'unknown'},{raid:false},{ks:{}},{dgId:'other'},{state:'lost'},{player:{alive:false}},{player:{alive:true,swal:1}}]){
        const outside={...g,...patch};
        assert.equal(khRaidLens(outside),'');
        assert.equal(khSampleMark(outside,p.x,p.y),null);
        assert.equal(khSampleZoom(outside,p,null,.631,p.x,p.y,dt),.631);
      }
    }
  }
  console.log({frames,rooms,fights,dragon});
}
const env={assert,console,window:{addEventListener(){}},setInterval(){},document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}}}};
vm.runInNewContext(raw.replace('/* party05-end */',()=> '('+probe+')()'),env,{timeout:30000});
