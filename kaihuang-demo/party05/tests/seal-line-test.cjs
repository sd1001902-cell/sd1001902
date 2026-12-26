'use strict';
// node tests/seal-line-test.cjs [index.html]。首领屋子的边平时不画，贴边才亮一段。进屋才能开打，开打当拍全队到位，没有倒计时。
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const page=process.argv[2]||path.join(__dirname,'..','index.html');
const source=fs.readFileSync(page,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(source);
function sealTest(){
  let lines=[],style='',dash=0;
  const c={save(){},restore(){},beginPath(){},ellipse(){},moveTo(){},lineTo(){},closePath(){},fillText(){},strokeText(){},
    measureText:()=>({width:10}),setLineDash(a){dash=a.length},createRadialGradient:()=>({near:1,addColorStop(){}}),
    set strokeStyle(v){style=v},get strokeStyle(){return style},stroke(){lines.push(style?.near?'near':dash?'dash':'full')}};
  const draw=g=>{lines=[];drawSeal(c,g);return lines.join()};
  const ch=newChar('seal','human','mage','场边检查');ch.lv=40;
  let n=0;
  for(const id of ['youdu','tianqing','night'])for(const heroic of [false,true]){
    const g=newRaid(charStats(ch),id,41,{heroic}),p=g.player;
    for(const b of g.bossU){
      const a=b.arena,go=(x,y)=>{p.x=p.px=x;p.y=p.py=y};
      // 门口点不了开打，进屋才行。
      g.seal=g.boss=null;g.khDuty=null;for(const u of g.units)if(u.team===1&&u.kind!=='boss')u.alive=u.combat=false;
      for(const x of g.bossU){x.alive=x===b;x.combat=false}for(const r of g.map.regions)g.gates[r.id]=1;
      if(g.night)g.night=null;
      go(a.x,a.y+90);g.region=regionAt(g.map,a.x,a.y);assert(raidInRoom(a,p),b.mob);
      const far=boxReach({cx:a.x,cy:a.y,r:a.r,court:a.edges&&a},a.x,a.y,.2,0);go(a.x+dcos(.2)*(far+30),a.y+dsin(.2)*(far+30));
      assert(!raidInRoom(a,p)&&raidPullTarget(g)!==b,b.mob+' 屋外不能开打');
      if(id==='youdu'){
        go(a.x,a.y+90);assert.equal(raidPullTarget(g),b);
        for(const u of g.party)if(u!==p){u.x=u.px=a.x+a.edges[1].h+300;u.y=u.py=a.y}
        g.ev.length=0;g.input.pull=1;raidMapTick(g,TICK);raidMapTick(g,TICK);
        assert.equal(g.seal?.b,b.id);assert.equal(g.seal.closed,1);assert(g.party.every(u=>u.sealIn&&ntRoomHas(a,u.x,u.y,u.r)),b.mob+' 队友没到位');
        assert(g.ev.some(e=>e.k==='sealClose')&&!g.ev.some(e=>e.k==='seal'&&e.t),'还有倒计时');
        const box=ydRooms.find(h=>h.key===a.key).box;
        assert.deepEqual([a.edges[3].h,a.edges[0].h,a.edges[1].h,a.edges[2].h],[-box[0],-box[1],box[2],box[3]],'战场要等于整间屋子');
      }
      const S=g.seal={x:a.x,y:a.y,r:a.r,b:b.id,closed:0,court:a.edges&&a};
      for(const q of [0,1,2,3,4,5]){
        const an=q*TAU/6+.2,F=fightBox(g),reach=boxReach(F,a.x,a.y,an,p.r),at=d=>go(a.x+dcos(an)*d,a.y+dsin(an)*d);
        S.closed=0;at(reach-6);assert.equal(draw(g),'');
        S.closed=1;p.sealIn=1;at(0);assert.equal(draw(g),'',b.mob+' 封场后中间不画');
        at(reach-6);assert(sealGap(S,p)<SEAL_NEAR&&sealGap(S,p)>=-.01);assert.equal(draw(g),'near',b.mob+' 贴边亮一段');
        p.alive=false;assert.equal(draw(g),'');p.alive=true;
        // 封场规则没动：往外冲仍被收在边上，收住的位置一定看得到边。
        if(!a.edges){at(reach+80);clampMap(g,p)}
        else ntRoomClip(a,Object.assign(p,{x:a.x+dcos(an)*(reach+80),y:a.y+dsin(an)*(reach+80)}),p.r);
        assert(sealGap(S,p)>-1&&sealGap(S,p)<2,b.mob+' '+sealGap(S,p));assert.equal(draw(g),'near');
        n++;
      }
    }
    g.seal=null;assert.equal(draw(g),'');
  }
  assert.equal(n,2*6*24);console.log('seal-line-test OK',n,'处场边');
}
const env={window:{addEventListener(){}},document:{querySelectorAll(){return[]},head:{insertAdjacentHTML(){}}},setInterval(){},performance,assert,console};
new vm.Script(source.replace('/* party05-end */',()=>';('+sealTest+')()')).runInNewContext(env);
