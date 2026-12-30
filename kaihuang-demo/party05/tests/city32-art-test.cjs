'use strict';
// node tests/city32-art-test.cjs index.html，无浏览器和真实存档。接总控的 city-stations.js 与 city-art.js。
const {createCanvas,Path2D}=require('@napi-rs/canvas');
const {createHash}=require('node:crypto');
const sandbox=require('./world-sandbox.cjs');
sandbox(function check({canvas,brush,digest}){
  assert.equal(typeof CityArt,'object','构建必须在 nativeRender 前包含 city-art');
  const c=canvas(336,256).getContext('2d'),seen=new Set();
  let made=0,posts=0,tutors=0,stands=0;
  globalThis.Path2D=brush;
  mkCv=(w,h)=>{made++;return canvas(w,h)};
  const random=()=>{throw Error('装饰不得改变战斗随机数')};
  Math.random=random;
  for(const zone of ['bell','sun']){
    const roster=Capital.locals(zone),teachers=Capital.tutors(zone);
    assert.equal(roster.length,10);assert.equal(teachers.length,10);
    const d={zone,K:2.2,KY:2.2/KY,p:{x:0,y:0},nativeArt:{ready:true,people:[],props:[]},t:1,quest:{marks:noop}};
    const g={kind:'field',pine:d,units:[],player:{alive:false},rnd:random};
    for(const n of [...roster,...teachers]){
      const a=d.nativeArt,source=JSON.stringify(n);
      a.people.length=0;
      PineRender.resident(d,n,true,false);
      const actor=a.people[0],list=[];
      assert.equal(actor.x,n.x*d.K);assert.equal(actor.y,n.y*d.KY);
      assert.equal(actor.post,n);assert.equal(actor.station,n.name);
      const paint=(time,low)=>{
        c.clearRect(0,0,336,256);d.t=time;FX.low=low;
        c.save();c.translate(168,180);CityArt.draw(c,d,actor,1.9);c.restore();
        return digest(c.getImageData(0,0,336,256).data)
      };
      PineRender.actors(c,g,list,()=>true);
      assert.equal(list.length,1);assert.equal(list[0][0],actor.y);
      if(CityArt.has(n)){
        posts++;
        assert.equal(list[0][1],42);
        const start=paint(1,false),warm=made;
        assert.equal(start,paint(1,false));assert.notEqual(start,paint(2,false));
        assert.equal(paint(1,true),paint(2,true));assert.equal(warm,made);
        assert(!seen.has(start),zone+' '+n.kind+' 造型重复');seen.add(start);
        const alpha=c.getImageData(0,0,336,256).data;
        let ink=0,ground=false;
        for(let i=3;i<alpha.length;i+=4)if(alpha[i]>96){
          ink++;const x=i>>2,y=Math.floor(x/336);
          if(y>=175&&y<185&&Math.abs(x%336-168)<29)ground=true
        }
        assert(ink>2500&&ground,'脚点与人体不可缺失')
      }else{
        assert.equal(list[0][1],3);if(n.key)tutors++
      }
      assert.equal(JSON.stringify(n),source)
    }
    const deck=canvas(LW,LH).getContext('2d'),places=khEco.get('places');
    for(const n of roster.filter(n=>!['arena','battle','dungeon'].includes(n.kind))){
      const frame=(time,low)=>{
        CAM.x=n.x*d.K;CAM.y=n.y*d.KY;VIEW.z=.85;
        FX.low=low;d.t=time;
        const state=JSON.stringify(g);
        deck.clearRect(0,0,LW,LH);deck.save();places.draw(deck,g);deck.restore();
        assert.equal(JSON.stringify(g),state,'陈设不得写入场景');
        const [x,y]=W2S(CAM.x,CAM.y);
        // 钟塔的水晶在两个屋檐之间，特意放在使者斜前方，检查前方实像。
        const front=zone==='bell'&&n.kind==='keystone';
        const art=front?deck.getImageData(x-12,y+6,49,57).data:
          deck.getImageData(x+(n.face<0?24:-97),y-78,73,128).data;
        let count=0;
        for(let j=3;j<art.length;j+=4)if(art[j]>90)count++;
        assert(count>370,zone+' '+n.kind+' 陈设遗漏');
        return digest(art)
      };
      const a=frame(1,true),warm=made;
      assert.equal(a,frame(2,true));assert.equal(made,warm,'无须重复烘图');
      frame(3,false);assert.equal(made,warm);stands++
    }
    const labels=[],save=txt;
    try{
      txt=(_c,s)=>labels.push(s);
      for(const n of [...roster,...teachers]){
        const a=d.nativeArt;a.people.length=0;CAM.x=n.x*d.K;CAM.y=n.y*d.KY;VIEW.z=.85;
        PineRender.resident(d,n,true,false);PineRender.marks(c,g);
        assert(labels.includes(n.name)&&labels.includes(n.person||n.who));
        assert(!labels.some(x=>x.includes('拍卖 · 采集')));labels.length=0
      }
    }finally{txt=save}
  }
  assert.equal(posts,20);assert.equal(tutors,20);assert.equal(stands,14);
  console.log('通过 · 两城独立造型',posts,'位，导师',tutors,'位，陈设',stands,'组，原脚点、姓名、纵深、动静两档、缓存复用与无写入');
},{canvas:createCanvas,brush:Path2D,digest:b=>createHash('sha256').update(b).digest('hex')})
.catch(e=>{console.error(e.stack.slice(0,700));process.exitCode=1});
