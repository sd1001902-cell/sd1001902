/* 荒原使用南境原有 2304 × 1536 世界。原画每 887 像素对应 256 世界单位。
   地块生成和运行时共用本布局，组队、追击、教学与世界坐标仍沿用原有逻辑。 */
const MeteorSurface=(()=>{
  const k=256/887,left=970,top=780;
  const at=([x,y])=>({x:left+k*x,y:top+k*y});
  const rim=()=>at(SandStudy.exit);
  const outlines=[
    // 化石与栈台的落差。东侧是向主路敞开的盐滩。
    [19,62,740,48,899,144,811,209,745,225,629,269,531,287,587,333,
      542,419,421,476,247,515,113,491,119,402,27,375],
    [1539,99,1652,61,1751,60,1737,196,1601,223,1539,179],
    [1491,274,1638,206,1727,263,1699,464,1453,543,1374,513,1415,461,1513,412,1453,372],
    [1420,528,1631,471,1722,580,1593,739,1324,746,1241,696,1321,610],
    [35,403,147,480,186,551,131,605,66,573],
    ...SandStudy.block
  ];
  const clusters=[
    ['heights',4,365,1220,146,128],['heights',3,524,1418,126,106],
    ['camp',2,832,1446,69,55],['wild',2,1161,1507,55,70],
    ['heights',4,509,693,147,128],['camp',4,363,856,99,69],
    ['camp',5,1522,178,78,72],['camp',4,1278,613,91,68],
    ['heights',1,1808,1322,88,77],['props',4,1504,894,88,82],
    ['wild',2,1066,62,66,75],['cross',3,1387,531,87,44],
    // 枯河床、断拱、遗迹门前三处据点：帐篷、货车、货箱和灯柱，围着发任务的人，不占路。
    ['camp',4,1268,994,82,55],['harbor',5,1216,930,28,25],['props',3,1222,968,16,29],
    ['camp',4,1506,640,70,47],['harbor',5,1398,630,34,31],['props',3,1462,628,17,31],
    ['camp',4,1084,504,86,58],['camp',2,1274,506,58,43]
  ];
  // 相邻地块从同一个候选池选景。先用地貌分带，再优先选离同造型最远的原画。
  // 岩石按实心轮廓阻挡。枯树只拦树根，人物可绕到枝干后面。
  const silhouettes={
    wild1:[4,74,18,51,47,21,67,10,81,7,91,22,95,64,75,86,32,95],
    rim0:[3,68,10,47,34,29,46,14,67,5,68,28,88,25,94,60,83,83,47,97,12,85],
    rim1:[9,77,12,43,26,15,54,5,62,23,82,12,91,19,90,57,72,84,39,96],
    rim2:[8,71,16,49,50,33,65,8,79,6,91,34,91,65,64,83,35,94],
    props0:[5,78,10,56,25,25,54,15,74,6,86,15,73,39,96,65,80,87,46,98],
    rim4:[17,87,32,74,38,60,67,60,68,73,86,83,70,94,38,97],
    wild2:[14,87,24,76,30,62,68,62,70,73,91,88,68,96,41,98],
    wild3:[19,89,43,70,56,67,72,80,84,91,54,98,29,95],
    rim3:[14,82,28,64,43,45,62,44,72,65,89,79,74,91,49,97,26,90],
    rim5:[17,87,28,79,34,69,49,66,61,81,72,89,42,98,25,94]
  };
  function scatter(P,o,nearby){
    const {x,y,mirror}=o;
    const choices=o.scatter==='rock'
      ? ['wild1','rim0','rim1','props0','rim3']
      : ['wild3','rim5','rim3','rim4'];
    if(o.w>72&&(x<710||x>1950))choices.push('rim2');
    if(y<355||x>1830)choices.push('wild2');
    let key,best=-1;
    for(const name of choices){
      let d=1;
      for(const a of nearby)if(a.t+a.id===name)d=Math.min(d,Math.max(Math.abs(a.x-x)/395,Math.abs(a.y-y)/235));
      d+=.012*(1+Math.sin(x*1.21+y*.73+name.charCodeAt(0)+4*name.at(-1)));
      if(d>best){key=name;best=d}
    }
    // 密集边界若必然撞图，允许以另一种枯枝或碎岩补位。
    if(best<.64)for(const name of ['rim0','wild3','rim5','rim4','rim1','wild1']){
      if(nearby.every(a=>a.t+a.id!==name||Math.abs(a.x-x)>258||Math.abs(a.y-y)>146)){
        key=name;break
      }
    }
    o.t=key.slice(0,-1);o.id=+key.at(-1);
    const [,,sw,sh]=MeteorAtlas[o.t][o.id];
    o.w=Math.min(o.w,sw*k,o.h*1.1*sw/sh);
    o.h=o.w*sh/sw;
    const shape=silhouettes[key].map((u,i)=>i%2 ? y-o.h*(1-u/100) : x+(mirror?-1:1)*o.w*(u/100-.5));
    if(['wild1','rim0','rim1','props0','rim2'].includes(key))o.foot=shape;
    P.blocks.push(shape);nearby.push(o)
  }
  function arrange(P){
    const {objects,blocks}=P;
    // 旧实体保留落脚线，按原位置更换独立素材，岩脊、荒草与矿带分别出图。
    const atlas={
      ashen:['camp0','camp1','camp2','camp3','wild2','wild5','cross3','wild2','wild3','wild4','heights3','wild0'],
      waste:['heights0','heights1','heights2','camp4','heights4','cross5'],
      prop:{6:'camp2',8:'camp2'}
    };
    const nearby=[];
    for(const o of objects){
      if(o.scatter){scatter(P,o,nearby);continue}
      const key=atlas[o.t][o.id];
      o.t=key.slice(0,-1);o.id=+key.slice(-1);
      if(o.t==='heights'&&o.id===0)o.star=true;
      if(o.x===311&&o.y===966){o.t='heights';o.id=4;o.w=142;o.h=110}
      if(o.x===565&&o.y===766){o.t='camp';o.id=4;o.h=114}
      if(o.x===977&&o.y===362){o.t='cross';o.id=4;o.h=108}
      if(o.x===1879&&o.y===439){o.t='heights';o.id=5;o.h=119}
    }
    // 归舟渡在北岸。棚屋与渔网沿岸排列，给船工、举灯和任务落脚点让出空地。
    for(const [t,id,x,y,w,h,r,s] of [
      ['harbor',2,835,213,73,71,27,18],['harbor',5,886,220,31,28,12,9],
      ['props',1,961,225,22,23,5,5]
    ]){
      objects.push({t,id,x,y,w,h});
      blocks.push([x-r,y-4,x-r*.8,y-s,x+r*.8,y-s,x+r,y-4,x+r*.5,y-1,x-r*.5,y-1])
    }
    for(const p of outlines)blocks.push(p.map((v,i)=>v*k+(i%2?top:left)));
    for(const [id,x,y,w,r,s] of SandStudy.props){
      const a=at([x,y]),u=a.x,v=a.y;
      const [,,sw,sh]=MeteorAtlas.props[id];
      objects.push({t:'props',id,x:u,y:v,w:w*k,h:w*k*sh/sw});
      blocks.push([u-r*k,v,u-r*.74*k,v-s*k,u+r*.74*k,v-s*k,u+r*k,v,u+r*.6*k,v+s*k,u-r*.6*k,v+s*k])
    }
    for(const [t,id,x,y,w,h] of clusters){
      const rx=w*.36,ry=h*.17;
      if(P.nearRoad(x,y,rx*.5)||P.wet(x,y,ry))continue;
      objects.push({t,id,x,y,w,h});
      blocks.push([x-rx,y-ry,x,y-ry*1.38,x+rx,y-ry,x+rx*.8,y,x-rx*.74,y])
    }
    // 外缘砂岩缝和北岸的草簇沿石脚、河沿布局，不能挡住骑行和登船位置。
    for(const o of nearby)for(let i=0;i<3;i++){
      const x=o.x+o.w*(.27+i*.13)*(o.mirror?-1:1),y=o.y+6*Math.cos(o.x+2*i);
      if(P.nearRoad(x,y,9)||P.wet(x,y,7)||Math.sin(o.x+i*1.7)<-.54)continue;
      const w=9+7*(1+Math.sin(o.y+i));
      P.gardens.push({t:'props',id:2,x,y,w,h:w*.79,mirror:!!(i&1)})
    }
    for(const [x,y,w] of [[809,220,21],[821,223,18],[841,215,12],[856,224,16],[861,224,22],[973,227,16],[984,229,29],[989,229,21]]){
      P.gardens.push({t:'props',id:2,x,y,w,h:w*.91,mirror:!!(x&1)})
    }
    // 多个岩层间留出原有兽穴、事件和山路的净空。贴地草穗不阻碍行走。
    for(let i=0;i<920;i++){
      const x=(i*177.9+57*Math.sin(i*41))%2320,y=(i*134.7+37*Math.cos(i*13))%1540;
      const grass=x>1370&&y>928||x<635&&y>993;
      if(!grass&&i%4||P.nearRoad(x,y,8)||P.wet(x,y,7)||x>955&&x<1475&&y>769&&y<1040)continue;
      P.gardens.push({t:'props',id:2,x,y,w:11+i%21,h:7+i%11,mirror:!!(i&1),grass:true})
    }
  }
  function prop(c,o,d,img){
    const {t,id,w,h,mirror,x,y}=o,[u,v,sw,sh]=MeteorAtlas[t][id];
    const bob=o.star?8+3*Math.sin(d.t*1.25):0;
    const otter=t==='harbor'&&id===3,raise=otter&&d.hollowEcho>d.t;
    c.save();c.translate(x,y-bob);if(mirror)c.scale(-1,1);
    if(otter&&!d.weak){
      c.rotate(raise?-.13:.024*Math.sin(d.t*2+x));
      c.scale(1,raise?1.08:1+.017*Math.sin(d.t*2.4))
    }
    c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
    c.drawImage(img,u,v,sw,sh,-w/2,-h,w,h);
    c.restore()
  }
  // 枯河床里重新流动的溪水：湿沙、浅水、深水由宽到窄叠几层，两岸化开，水面顺流走几道细光。
  const bed=[];
  function stream(c,t,y,h){
    const pts=SouthLayouts.get('waste',DT.maps.waste.points).waters[1].pts;
    // 沿中线每十来个单位取一点，左右岸各自轻轻摆动。
    if(!bed.length)for(let i=1;i<pts.length;i++){
      const [v,u,r]=pts[i-1],[b,a,s]=pts[i],n=Math.max(2,Math.round((b-v)/11));
      for(let j=i>1?1:0;j<=n;j++){const f=j/n,q=v+(b-v)*f;bed.push([q,u+(a-u)*f+Math.sin(q*.037)*4+Math.sin(q*.013)*3,(r+(s-r)*f)*(1+.13*Math.sin(q*.051+1))])}
    }
    const trace=(k,extra)=>{
      const l=bed.map(([v,u,r])=>[u-r*k-extra-Math.sin(v*.11)*1.6,v]),r=bed.map(([v,u,r])=>[u+r*k+extra+Math.sin(v*.09+2)*1.6,v]).reverse(),row=[...l,...r];
      c.beginPath();c.moveTo(...row[0]);
      for(let i=1;i<row.length;i++){const [a,b]=row[i-1],[e,f]=row[i];c.quadraticCurveTo(a,b,(a+e)/2,(b+f)/2)}
      c.closePath();c.fill()
    };
    c.save();
    c.fillStyle='#4a3b2c26';trace(1,9);c.fillStyle='#43372c38';trace(1,5);c.fillStyle='#3f3a3247';trace(1,2);
    c.fillStyle='#5c827a66';trace(1,-1);c.fillStyle='#4c7b7a7a';trace(.82,-1);c.fillStyle='#3c6d74a6';trace(.5,0);
    c.lineCap='round';
    for(let i=1;i<bed.length;i++){
      const [v,u,r]=bed[i-1],[b,a,s]=bed[i];
      if(b<y-6||v>y+h+6)continue;
      for(let j=0;j<2;j++){
        const f=(j*.618+i*.37+t*.5)%1,yy=v+(b-v)*f,m=u+(a-u)*f+Math.sin(j*17+i)*(r+(s-r)*f)*.72,len=3+2*Math.sin(j*5);
        c.globalAlpha=.2+.2*Math.sin(j+t*2.4);c.strokeStyle=j%3?'#cfe6df':'#fff7e2';c.lineWidth=.5+j%3*.2;
        c.beginPath();c.moveTo(m-(a-u)/(b-v)*len*.5,yy-len*.5);c.lineTo(m+(a-u)/(b-v)*len*.5,yy+len*.5);c.stroke()
      }
    }
    c.restore()
  }
  function draw(c,d,x,y,w,h,pic){
    const t=d.t;
    if(x<1310&&x+w>730&&y+h>735)stream(c,t,y,h);
    if(d.nativeArt?.battle)return;
    if(y<452&&x<1360&&x+w>1070){
      for(let i=0;i<15;i++){
        const a=i*6.4+(t*.16+i*.318)%1;
        DArt.oval(c,1220+Math.cos(i*3.36)*83,387-65*(a%1),1.1+i%3,1+i%2,i%3?'#59494b':'#c2bdce')
      }
    }
    if(y>1110||y+h<805||x>1510||x+w<940)return;
    const boat=pic('props');
    if(!boat.naturalWidth)return;
    const [u,v,sw,sh]=MeteorAtlas.props[5];
    const age=(t-d.since+4)%13;
    // 沙上的投影与井下的船用同一个轮廓。不把倒影当作地形或召唤物。
    for(let n=0;n<(d.state.hollow?.boat?2:1);n++){
      const f=(age-n*.85)/11;if(f<0||f>1)continue;
      const X=1390-357*f,Y=944+96*f-15*Math.sin(f*3.14)+n*16;
      c.save();c.translate(X,Y);c.rotate(-.22);c.scale(-1,n?.43:.61);
      c.globalAlpha=.56*Math.sin(Math.PI*f);c.globalCompositeOperation='multiply';
      c.drawImage(boat,u,v,sw,sh,-49,-37,98,54);
      c.restore()
    }
    const w0=at([1070,389]);
    for(let i=0;i<25;i++){
      const a=i*6.12+t*.78,r=3+(i*9.6)%23;
      DArt.oval(c,w0.x+Math.sin(i*38)*r,w0.y+Math.cos(i*29)*r*.48-.6*Math.sin(a),.45+.23*Math.sin(a),.49,i%4?'#c5dbeaab':'#ffd7a8d9')
    }
  }
  return {arrange,at,rim,draw,prop,left,top}
})();
