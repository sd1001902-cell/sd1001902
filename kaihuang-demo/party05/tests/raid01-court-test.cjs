'use strict';
// node tests/raid01-court-test.cjs [index.html]。在正式入口的闭包内检查投影，不加载图片或存档。
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(process.argv[2]||require('node:path').join(__dirname,'../index.html'),'utf8');
const raw=html.match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(raw,'缺少 05 入口');
const env={assert,window:{addEventListener(){}},setInterval(){},document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}}}};
const js=raw.replace('/* party05-end */',()=> '('+check+')();');
vm.runInNewContext(js,env,{filename:'index.html',timeout:20000});
console.log('永夜王庭场景专项通过');

function check(){
  const ch=newChar('seal','human','hunter','巡查');ch.lv=40;lvLearn(ch);
  const make=crown=>newDungeon(charStats(ch),'night',45119,{done:raidBosses('night').slice(0,7),crown});
  function atlas(g,floor,posts){
    ntMoveParty(g,g.map.regions[3],[5600,-830]);
    for(const mini of [true,false]){
      const b=mini?{x:0,y:0,w:96,h:50}:{x:5,y:10,w:690,h:218},reg=mini?0:4;
      const pr=khAtlasProject(g,b,reg,mini),lines=[],ovals=[];
      const record=list=>(...args)=>{
        assert(args.every(Number.isFinite),'龙巢投影含无效坐标 '+args);
        list.push(args)
      };
      const noop=()=>{},c={save:noop,restore:noop,beginPath:noop,closePath:noop,clip:noop,fill:noop,stroke:noop,
        setLineDash:noop,rect:noop,fillRect:noop,moveTo:record(lines),lineTo:record(lines),ellipse:record(ovals)};
      khSpireTerrain(c,g,b,pr,reg,mini,noop);
      const has=(list,x,y)=>list.some(([u,v])=>Math.abs(u-pr.X(x))<1e-6&&Math.abs(v-pr.Y(y))<1e-6);
      if(!floor){
        const d=g.map.decks[1];assert(has(ovals,d.dome.x,d.y),'旧版穹顶缺失');continue;
      }
      for(const e of floor.edges)assert(has(lines,floor.x+e.x,floor.y+e.y),'龙巢轮廓缺边');
      for(const p of [...CROWN_COLUMNS,...CROWN_JOINTS])
        assert.equal(has(ovals,p.x,p.y),posts.includes(p),'石柱或翼根与通行状态不符');
    }
  }
  atlas(make(false));
  const g=make(true);
  atlas(g,CROWN_LANDING,CROWN_COLUMNS);
  g.seal={closed:true,court:{zone:17}};g.night={type:'nt_dragon',pillars:CROWN_COLUMNS};
  atlas(g,CROWN_LEDGE,CROWN_COLUMNS);
  g.night.breach={breakAt:1,broken:[0,0]};atlas(g,CROWN_BROKEN,CROWN_JOINTS);
  g.night.breach.broken[0]=1;atlas(g,CROWN_BROKEN,[CROWN_JOINTS[1]]);

  // 主角与队友在前面时照常按脚点排序。猎宠可单独绕到屏风后面。
  const s=make(true),o=s.map.islands.find(a=>a.prop===10),p=s.player,m=s.party.find(u=>u!==p);
  const alpha=()=>ntStreetAlpha(s,o,60,170);
  const side=u=>{u.x=o.x+300;u.y=o.y};
  const behind=u=>{u.x=o.x;u.y=o.y-110};
  for(const u of s.party){side(u);if(u.pet)side(u.pet)}
  assert.equal(alpha(),1);behind(p);assert(alpha()<.3);
  p.y=o.y+50;assert.equal(alpha(),1);behind(m);assert(alpha()<.3);
  const pet=s.party.find(u=>u.pet)?.pet;assert(pet,'缺少猎宠');
  side(m);behind(pet);assert(alpha()<.3);side(pet);assert.equal(alpha(),1);
  const z={team:0,kind:'circle',x:o.x,y:o.y-100,r:25};
  s.zones.push(z);assert(alpha()<=.3);z.team=1;assert.equal(alpha(),1);
  s.night={marks:[{...z,active:true}]};assert(alpha()<=.3);
  s.night.marks[0].active=false;assert.equal(alpha(),1);

  // 从镜头无关的实景取样，检查地面圆纹中心与碰撞岛重合，压扁比例接近脚圈。
  const rose=s.map.islands.find(a=>a.reg===2&&a.prop==null),zone=s.map.zones[6];
  const art={naturalWidth:1536,naturalHeight:1024},stamps=[];
  const ctx=new Proxy({drawImage:(...v)=>stamps.push(v),createRadialGradient:()=>({addColorStop(){}})},{
    get:(obj,key)=>obj[key]||(()=>{})
  });
  ntRoseCourt(ctx,art,zone.w+148,zone.h,rose.y-zone.y+zone.h/2);
  const motif=stamps.find(v=>v[3]>1200);
  assert(motif,'缺少完整的蔷薇拼花');
  const [,left,top,width,height,x,y,w,h]=motif;
  assert(Math.abs(x+(767-left)*w/width)<3,'花心横向偏离金泉');
  assert(Math.abs(y+(513-top)*h/height)<3,'花心纵向偏离金泉');
  assert(Math.abs(.81*(h/height)/(w/width)-1)<.07,'花园拼花透视与脚圈不符');
  const cuts=stamps.length;
  for(const id of [5,8,10,12,15]){
    const m=s.map.zones[id-1],t=NT_SPIRE_PANELS[id][1];
    const start=stamps.length;
    ntSpireFloor(ctx,art,id,m.w+148,m.h,0,t,1536,1024-t);
    if(id===8){
      const plate=stamps.slice(start).filter(s=>s[3]>.9*art.naturalWidth);
      assert.equal(plate.length,1,'工坊中央图案只能使用一次完整取景');
      const [,l,t,a,b,X,Y,W,H]=plate[0],u=art.naturalWidth/540,v=art.naturalHeight/360;
      assert(Math.abs((125*v*H/b)/(154*u*W/a)-1)<.025,'工坊实绘圆徽与脚圈不共用地面投影');
      assert(t/v>=80&&(t+b)/v>=320,'工坊地板带入过多立面或裁掉下侧金线');
      assert(Math.abs(X+W/2-(m.w+148)/2)<3&&Math.abs(Y+(192*v-t)*H/b-m.h/2)<3,'工坊中心漂移')
    }
    if(id===15){
      const parts=stamps.slice(start),unit=art.naturalWidth/540;
      const emblems=parts.filter(([,l,,w])=>l<270*unit&&l+w>270*unit);
      assert.equal(emblems.length,1,'禁卫铁板重复印上王徽和方向箭头');
      assert.equal(emblems[0][6],0,'禁卫王徽未留在北墙');
      assert(parts.every(row=>row[7]/row[8]>.9&&row[7]/row[8]<1.2),'铁板纵横失衡')
    }
  }
  assert(stamps.length>cuts);
  // 不能只检查地面不透明。实图本身必须覆盖所有行，深底色不能充当缺失的石板。
  for(const id of [10,12,15]){
    const m=s.map.zones[id-1],t=NT_SPIRE_PANELS[id][1],rows=new Uint8Array(m.h);
    let d=1,ty=0;
    const stack=[],brush={
      save(){stack.push([d,ty])},restore(){[d,ty]=stack.pop()},
      translate(x,y){ty+=y*d},scale(x,y){d*=y},
      drawImage(pic,a,b,sw,sh,x,y,w,h){
        const top=ty+d*y,bottom=top+d*h;
        rows.fill(1,Math.max(0,Math.floor(Math.min(top,bottom))),Math.ceil(Math.max(top,bottom)))
      }
    };
    ntSpireFloor(brush,art,id,m.w+148,m.h,0,t,1536,1024-t);
    assert.equal(rows.indexOf(0),-1,id+' 区地面有行未绘制')
  }
  for(const [,l,t,a,b,X,Y,A,B] of stamps){
    assert([l,t,a,b,X,Y,A,B].every(Number.isFinite));
    assert(l>=0&&t>=0&&a>0&&b>0&&l+a<=1536.01&&t+b<=1024.01,'取样越过原画');
    assert(A>0&&B>0)
  }
  // 立面同一张原画的下沿只衔接一次。烘焙通过后，后续帧不能再向石座里绘制城墙或重复建层。
  const oldCreate=document.createElement,strokes=[],layers=[];
  document.createElement=()=>{
    const noop=()=>{},gradient=()=>({addColorStop:noop});
    const ctx=new Proxy({
      createLinearGradient:gradient,createRadialGradient:gradient,
      drawImage(img,...args){
        assert(args.every(Number.isFinite),'采样坐标无效');
        if(args.length===8){
          const [x,y,w,h]=args;
          assert(w>0&&h>0&&x>=-.001&&y>=-.001&&x+w<=(img.width||img.naturalWidth)+.01&&
            y+h<=(img.height||img.naturalHeight)+.01,'采样超出实图 '+args)
        }
        strokes.push(img)
      }
    },{get:(t,k)=>k in t?t[k]:noop});
    const cv={getContext(){return ctx}};layers.push(cv);return cv
  };
  try{
    // 两条河岸必须都能看到原图的岸石，路面与桥拱共用街砖。另核对水线在拱洞内没有多出一行填充。
    {
      const brook={naturalWidth:1240,naturalHeight:620},street={naturalWidth:1600,naturalHeight:800};
      const brush=document.createElement('canvas').getContext('2d'),paint=brush.drawImage;
      const shore=[],ends=[],frames=[];
      brush.drawImage=(img,...a)=>{
        paint(img,...a);
        if(img===brook&&a[1]===0&&a[3]===brook.naturalHeight)shore.push(a[6])
      };
      brush.rect=(x,y,w,h)=>{if(w>480&&y===145)frames.push(y+h)};
      brush.moveTo=(x,y)=>{if(y>360&&y<390&&x>0)ends.push(y)};
      rqBridge(brush,s,brook,street);
      assert(shore.reduce((a,b)=>a+b,0)>=2200,'河道没有沿原画铺满两岸');
      assert(strokes.includes(street),'渡魂石桥缺少街石');
      assert.equal(ends.length,3);
      assert(ends.every(y=>y===frames[0]),'桥洞水线与拱脚有一行高差')
    }
    for(const [id,width,height] of [[3,1254,621],[4,1254,621],[9,1254,621],[13,1774,887],[14,1254,621],[16,1774,887]]){
      const img={naturalWidth:width,naturalHeight:height};
      const tile=crownTile(img,id);
      assert(tile.height>=height&&tile.width===width);
      assert.equal(tile,crownTile(img,id),'相同素材重复建层');
      if(id===16){
        assert(!CROWN_HALL_JOINS.some(([zone])=>zone===id),'王座西口不再叠画纵向门槛');
        assert(strokes.filter(o=>o===img).length>1,'西侧墙柱未避开入口地面');
        // 门外扇面从北柱延伸到南侧墙基，两处反馈标记都须有实图在铁板一侧接续。
        const edges=[],rows=[],brush=tile.getContext('2d'),take=brush.drawImage;
        const [zone,anchor]=CROWN_COURT_EDGES.find(([z])=>z===id);
        assert.equal(zone,16);
        const offset=1585-anchor;
        brush.lineTo=(x,y)=>{assert(Number.isFinite(x+y));edges.push([x,y])};
        brush.drawImage=(o,...a)=>{
          assert.equal(o,img,'石台混入外景');
          take(o,...a);
          const [,,,,x,y,w,h]=a;
          if(x<-125&&x+w>=12)rows.push([y,y+h])
        };
        crownRoyalLanding(brush,img,offset);
        for(let y=-95;y<=495;y++)assert(rows.some(([a,b])=>a<=y&&b>=y),'石台断行 '+y);
        const arc=edges.filter(([x,y])=>x<-50&&y>-100&&y<525);
        assert(arc.length>12&&Math.min(...arc.map(([x])=>x))<-155,'踏面没有向禁卫区展开');
        assert(arc.every(([x])=>x+offset>=-204),'西侧石沿被地表缓存裁断');
        assert(edges.some(([x,y])=>x>0&&y<-110)&&edges.some(([x,y])=>x>0&&y>555),'石台没有接到两端');
        continue
      }
      if(id!==14)continue;
      const n=layers.length,start=strokes.length,zone=s.map.zones[13],paints=[];
      const brush={drawImage(...args){paints.push(args)}};
      for(let j=0;j<2;j++)crownChoirBase(brush,img,zone,zone.w*CROWN_FACADE_CUT[id]/(640*KY));
      assert.equal(layers.length,n+1,'教堂石座重复建层');
      assert(strokes.slice(start).every(o=>o===img||o===tile),'石座混入了外景');
      assert(strokes.slice(start).includes(img)&&strokes.slice(start).includes(tile));
      assert.deepEqual(paints[0].slice(1),[0,-83,zone.w,111]);
      assert.equal(paints[0][0],paints[1][0])
    }
  }finally{document.createElement=oldCreate}
  // 泉池不是占位假障碍。四向实际贴边后按人物半径推出，不准穿过池心。
  for(const pond of [rose,s.map.islands.find(a=>a.reg===1&&a.prop==null)]){
    for(const [a,b] of [[-1,0],[1,0],[0,-1],[0,1]]){
      const u={x:pond.x+a*20,y:pond.y+b*20,r:12};
      ntIslandBound(s,u);
      assert(Math.abs(Math.hypot(u.x-pond.x,u.y-pond.y)-pond.r-12)<.12)
    }
  }
}
