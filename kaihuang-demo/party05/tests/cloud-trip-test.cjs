'use strict';
// node tests/cloud-trip-test.cjs index.html。正式入口、原图集与真实十人队伍，离线画布。
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const {createCanvas,Path2D,loadImage}=require('@napi-rs/canvas');
const file=process.argv[2]||'index.html';
const raw=fs.readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(raw);
function check(art){
  SND_ON=false;SAVE.set.snd=0;initGlow();bakeVignette();
  const face=heroLook,beast=drawDy,spirit=khWlCanvas.still;
  let seen=[],pets=0,qi=0,frames=0,noImage=false;
  heroLook=u=>{seen.push(u.id);return face(u)};
  drawDy=(c,x,y,k,o)=>{if(k==='tiangou')pets++;return beast(c,x,y,k,o)};
  khWlCanvas.still=(...args)=>{assert.equal(args[4].k,'qi');qi++;return spirit(...args)};
  khVistaPic=(g,key)=>{assert.equal(g.dgId,'tianqing');assert(art[key],key);return noImage?null:art[key]};
  for(const [w,h,low] of [[568,320,true],[844,390,false]]){
    const k=h/400;
    LW=w/k;LH=400;PXS=k;CSSW=w;CSSH=h;FX.low=low;
    CV=canvas(w,h);CX=CV.getContext('2d');CX.scale(k,k);
    // 只在内存观察原图集取样。蛇雕所在格不能再被当成船首贴上去。
    const panels=new Set(),copy=CX.drawImage.bind(CX);
    let boards,feathers;
    CX.drawImage=(img,...args)=>{
      if(img===art.plate3)boards.push(CX.getTransform());
      if(img===art.props&&args.length===8){
        const [x,y,w,h]=args;
        assert(!(x<724&&x+w>362&&y<724&&y+h>362),'船身误取蛇雕格');
        if(x>=1086&&y<362)feathers++;
      }
      return copy(img,...args)
    };
    function checkBow(m){
      // 从尖梢、上挑段到船腹逐点核对木面或铜边，不能有露出背景的断缝。
      for(const [x,y] of [[197,-59],[187,-35],[177,-10],[161,8],[146,23],[117,39],[89,53],[50,60]]){
        const u=m.a*x+m.c*y+m.e,v=m.b*x+m.d*y+m.f;
        const data=CX.getImageData(Math.round(u)-4,Math.round(v)-4,9,9).data;
        let warm=0;
        for(let j=0;j<data.length;j+=4)
          if(data[j]>90&&data[j]>data[j+2]+38&&data[j+3]===255)warm++;
        assert(warm>=12,'船首木纹或铜包角断面异常 '+[w,x,y,warm]);
      }
    }
    for(let from=1;from<=3;from++){
      const cls=low?'hunter':'warlock';
      CH=newChar('seal','human',cls,'试渡');CH.lv=40;lvLearn(CH);
      CH.eq=khGuildStarter({c:cls},40);khTalTop(CH,low?2:1);SAVE.chars=[CH];SAVE.cur=0;
      const done=raidBosses('tianqing').slice(0,from*2);
      const g=G=newDungeon(charStats(CH),'tianqing',517,{heroic:!low,done});
      g.bar=CH.bar;
      const z=g.map.zones[from*4-1],p=g.player,reg=g.map.regions[from-1];
      g.region=reg;khLandMove(g,reg,true);
      for(const [j,u] of g.party.entries()){
        u.x=u.px=z.x+(j%5-2)*48;u.y=u.py=z.y+(j>=5?28:-28);
        if(u.pet){u.pet.x=u.pet.px=u.x;u.pet.y=u.pet.py=u.y}
      }
      khLandDistrict(g,true);g.ev.length=0;
      const a=khLandAction(g);assert(a?.label.startsWith('乘云渡'));assert(a.run());
      const q=g.crownTransfer;
      assert.equal(q.kind,'cloud');assert.equal(q.dest.id,from+1);assert.equal(q.from,reg);
      assert.equal(q.duration,6.8);assert.equal(g.party.length,10);assert(low?p.pet:p.wl.beasts.some(a=>a.k==='qi'));
      const original=JSON.stringify(g.party.map(u=>[u.id,u.x,u.y,u.px,u.py,u.hp,u.face,u.pet?.x,u.pet?.y]));
      const glyph=()=>{const data=CX.getImageData(0,0,w,h).data;
        let sig=0,opaque=0;
        for(let j=0;j<data.length;j+=52){
          sig=Math.imul(sig^data[j]<<16^data[j+1]<<8^data[j+2],16777619);
          if(data[j+3]===255)opaque++
        }
        return [sig,opaque/Math.ceil(data.length/52)]
      };
      const render=(f,missing=false)=>{
        noImage=missing;boards=[];feathers=0;seen=[];pets=qi=0;CX.clearRect(0,0,LW,LH);
        const before=JSON.stringify([q.frame,q.t,g.t,g.gates,p.x,p.y]);
        cloudTripDraw(CX,g,1);frames++;
        assert.equal(khTripHud(q),f>=15&&f<=189,'遮镜收起战斗键并在靠岸时恢复');
        assert.equal(CX.globalAlpha,1);
        assert.equal(JSON.stringify([q.frame,q.t,g.t,g.gates,p.x,p.y]),before);
        const [sig,cover]=glyph();
        if(f===0)assert.equal(cover,0);
        else if(f>=14&&f<=190)assert(cover>.99,'实景或遮镜存在空洞 '+[f,cover]);
        if(f>30&&f<174){
          if(!missing){
            assert(boards.length>=2,'甲板和船身应使用同一种木纹');
            assert.equal(feathers,1,'仅一副金羽');
            checkBow(boards[0]);
          }
          assert.deepEqual(seen.slice().sort(),g.party.map(u=>u.id).sort());
          assert.equal(pets,g.party.filter(u=>u.pet).length);
          assert.equal(qi,g.party.filter(u=>u.wl?.beasts.some(a=>a.k==='qi')).length);
        }
        const beforeMap=CX.getImageData(w-102,4,98,76).data;
        cloudTripMap(CX,g,{x:LW-107,y:7,w:92,h:69});
        const afterMap=CX.getImageData(w-102,4,98,76).data;
        assert(beforeMap.some((v,j)=>v!==afterMap[j]));
        return sig
      };
      const hp=g.party.map(u=>u.hp),clock=g.t;
      render(0);let frame=0;
      while(g.crownTransfer&&frame<222){
        tickG(g);frame++;
        assert.equal(g.t,clock);assert.equal(g.region.id,frame<189?from:from+1);
        assert.equal(khLandOffer(g),null);
        if(frame<189)assert.equal(JSON.stringify(g.party.map(u=>[u.id,u.x,u.y,u.px,u.py,u.hp,u.face,u.pet?.x,u.pet?.y])),original);
        if([15,16,38,69,96,120,150,188,189,190,201].includes(frame)){
          const sig=render(frame);
          if(frame===96){panels.add(sig);assert.notEqual(render(frame,true),sig)}
          if(frame===120)assert(!panels.has(sig),'实景需要沿程变化')
        }
      }
      assert.equal(frame,204);assert.deepEqual(g.party.map(u=>u.hp),hp);
      assert(g.party.every(u=>u.x===u.px&&u.y===u.py&&(!u.pet||u.pet.x===u.x&&u.pet.y===u.y)));
      assert.equal(g.ev.filter(e=>e.k==='region').length,1);
      console.log(w+'×'+h,reg.n,'→',q.dest.n,low?'十人及猎宠':'十人及契兽','189 拍到岸，204 拍收镜')
    }
    assert.equal(panels.size,3,'三段云渡需各有实景')
  }
  return frames
}
(async()=>{
  const env={assert,console,Math,Date,Path2D,canvas:createCanvas,window:{addEventListener(){}},setInterval(){},requestAnimationFrame(){},
    document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}},createElement(tag){assert.equal(tag,'canvas');return createCanvas(1,1)}}};
  const js=raw.replace('/* party05-end */',()=> 'globalThis.run='+check.toString()+';globalThis.pics=KH_VISTA_MATERIALS.tianqing;');
  new vm.Script(js,{filename:'index.html'}).runInNewContext(env,{timeout:20000});
  const art={};
  for(const key of ['props','void','plate3','plate5','plate9','plate16'])
    art[key]=await loadImage(path.resolve(path.dirname(file),env.pics[key]));
  env.art=art;
  console.log('云渡实绘通过',new vm.Script('run(art)').runInNewContext(env,{timeout:60000}),'帧')
})().catch(e=>{console.error(e.stack||e);process.exitCode=1});
