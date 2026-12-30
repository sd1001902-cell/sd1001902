'use strict';
// node tests/eco-sea-tide-test.cjs index.html [--late]。只看正式入口，固定机位验证标签，不推进战斗。
const fs=require('node:fs'),assert=require('node:assert/strict'),{Script}=require('node:vm');
const {createCanvas,Path2D}=require('@napi-rs/canvas');
const html=fs.readFileSync(process.argv[2]||'index.html','utf8');
const raw=html.match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1];
if(process.argv.includes('--late')){
  const paint=raw.indexOf('khSeaRead.tide(c,G,G.m5.mark,occupied)');
  assert.ok(paint>raw.indexOf('if(selfMark)khSampleBeacon(c,G,selfMark,slope,inDanger)'),'需在名字、飘字与头标之后绘制色签');
  assert.equal(raw.split('khSeaRead.tide(').length,2,'只绘制一份色签');
}
function verify(){
  SND_ON=false;SCREEN='play';PXS=1;CAM.x=CAM.y=CAM.sx=CAM.sy=0;
  const party=[1,2,3,4,5].map(id=>({id,team:0,x:0,y:0,r:15,alive:true}));
  const p=party[2],g=G={kind:'dungeon',dgId:'liubo',player:p,party,ks:{lv:3},tw:{jade:true},
    m5:{base:230,cx:1000,cy:0},zones:[],boss:null};
  const c=canvas(900,400).getContext('2d'),draw=txt,signs=[];
  txt=function(c,s,x,y,...args){
    if(/^[金青]( \d+)?$/.test(s))signs.push({s,x,y:y-(s.length>1?4.55:4.2),half:s.length>1?21:10});
    return draw(c,s,x,y,...args)
  };
  for(const [w,h] of [[568,320],[844,390]]){
    CSSW=w;CSSH=h;LW=400*w/h;LH=400;hudLayout();VIEW.z=.85;
    const shift=LW/2-355;
    // 潮墙外第 286 拍的站位，右边两位队友同时挤到按键区。
    const points=[[529,215],[635,281],[304,258],[392,231],[632,290]];
    for(const [i,u] of party.entries()){
      u.x=(points[i][0]-355)/VIEW.z;u.y=(points[i][1]-200)/VIEW.z/KY;
    }
    const names=[{x:635+shift,y:191,half:18},{x:591+shift,y:218,half:18}];
    for(const k of [0,1]){
      const m=g.m5.mark={t:6,col:{2:1-k,3:k,4:k,5:1-k}};
      banner((k?'青':'金')+'印 · 同色靠拢，异色分开',M5C.gold,3.6);
      let prev;
      for(let i=6;i>0;i--){
        m.t=i-.1;
        const before=JSON.stringify([g,CAM,VIEW,HUD.btn,names]);
        signs.length=0;c.clearRect(0,0,900,400);
        khSeaRead.tide(c,g,m,names);
        assert.equal(JSON.stringify([g,CAM,VIEW,HUD.btn,names]),before);
        assert.equal(signs[0].s,(k?'青 ':'金 ')+i);
        const [x,y]=W2S(p.x,p.y),line=y-(uz(p)+86)*VIEW.z;
        for(const [j,o]of signs.entries()){
          assert.ok(Math.abs(o.x-x)>o.half+52||o.y+11<line-23||o.y-11>line+14,'避开回圈文字及三角');
          assert.ok(!names.some(n=>Math.abs(o.x-n.x)<o.half+n.half&&Math.abs(o.y-n.y+5)<19),'避开本帧名牌');
          assert.ok(!signs.slice(0,j).some(n=>Math.abs(o.x-n.x)<o.half+n.half&&Math.abs(o.y-n.y)<20),'色签不能互相盖住');
          assert.ok(!HUD.btn.some(b=>Math.hypot(Math.max(0,Math.abs(b.x-o.x)-o.half),Math.max(0,Math.abs(b.y-o.y)-11))<b.r),'避开技能');
        }
        assert.equal(signs.length,4);
        const pos=signs.map(o=>[o.x,o.y]);if(prev)assert.deepEqual(pos,prev,'静止站位倒数不换肩');prev=pos;
      }
      delete m.col[p.id];signs.length=0;khSeaRead.tide(c,g,m,names);
      assert.equal(signs.length,3);assert.ok(signs.every(o=>o.s.length===1));
      m.col[p.id]=k;p.alive=false;signs.length=0;khSeaRead.tide(c,g,m,names);
      assert.equal(signs.length,3);p.alive=true;
    }
    console.log(w+'×'+h+' 潮墙外金青印、名牌、拥挤四签、无印与死亡通过')
  }
}
const env={canvas:createCanvas,Path2D,console,assert,window:{addEventListener(){}},setInterval(){},navigator:{connection:{saveData:false}},
  document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}},createElement(){return createCanvas(1,1)}}};
new Script(raw.replace('/* party05-end */',()=> '('+verify.toString()+')()')).runInNewContext(env,{timeout:20000});
