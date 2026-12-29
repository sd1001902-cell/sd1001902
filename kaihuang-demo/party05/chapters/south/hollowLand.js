/* 倒悬星河。六张近景按 887px / 256 地图单位拼接。
   岸线取原画 680 × 340 的校对坐标，跨水处由桥面中心线和内净宽生成。 */
const HollowLand=(()=>{
  const sites={port:[0,144],court:[512,0],salt:[1024,290],bay:[1024,624],well:[512,768],bones:[0,464]};
  const banks={
    well:[23,139,136,131,198,101,493,101,541,125,646,129,660,198,639,281,569,297,88,293,23,264],
    port:[40,136,122,114,220,96,314,86,397,86,570,121,634,121,662,277,612,296,51,294,14,279],
    bones:[151,104,219,63,371,63,418,81,552,108,653,128,660,245,603,291,143,295,75,258,111,205,93,170,125,151],
    court:[31,131,132,99,200,85,452,84,558,116,652,139,664,263,614,296,82,296,23,273],
    salt:[26,126,129,90,152,71,279,72,299,95,388,96,398,73,464,73,547,110,640,136,661,252,590,284,405,279,170,285,38,270,21,239],
    bay:[22,144,94,132,230,69,355,66,484,108,639,144,657,217,637,280,493,297,110,294,31,274]
  };
  // 绞盘未启动也能走完整个外环。最后两座只是中央骨桥两端的登桥口。
  const spans=[
    [473,259,560,154,46,0],[226,344,226,524,55,2],[977,153,1145,251,60,1],
    [1145,251,1181,368,52,1],[1236,470,1236,701,55,0],[1368,814,1210,927,58,2],
    [1210,927,974,919,61,0],[556,920,421,879,51,1],[421,879,313,651,61,1]
  ];
  const landings=[[1145,251,0],[421,879,0],[1210,927,1]];
  // 新接岸沿原画的木板、绳栏和四根立柱逐段描边，两端斜率不一。
  const ramps=[
    {floor:[426,570,519,522,553,568,456,614],rails:[
      [420,560,521,510,524,525,434,572,421,573],
      [454,607,547,566,556,571,556,580,549,581,460,621,454,620]
    ]},
    {floor:[990,374,1074,389,1065,435,972,419],rails:[
      [988,361,1076,377,1076,393,987,376],
      [969,422,986,419,1065,431,1066,445,969,428]
    ]}
  ];
  // 原画两端的斜桥伸向画外。落地改成由横栈接岸，东端收至桥头柱，西端避开桥下水面。
  const deck=RiverStudy.walk[0].map((v,i,a)=>{
    if(i%2===0)return 512+Math.min(v,1710)*256/887;
    const y=350+v*256/887,x=512+a[i-1]*256/887;
    if(x<560)return Math.max(528-(x-512)*.47,Math.min(y,590-(x-512)*.43));
    return Math.max(364+(x-977)*.36,Math.min(y,586))
  });
  const fixtures=[
    ['harbor',4,136,244,38,52],['harbor',5,298,233,51,45],['harbor',5,47,311,64,55,1],
    ['harbor',5,1465,740,60,54],['harbor',4,1178,726,34,46,1],
    ['harbor',3,662,886,28,32],['harbor',3,333,275,29,33,1],
    ['cross',5,416,623,47,38],['cross',5,1108,408,43,35,1],
    ['props',3,152,344,34,61],['props',3,323,341,30,54,1],['props',1,462,371,42,40],
    ['props',1,76,258,38,36],['props',5,46,368,71,50,1],
    ['props',4,562,966,62,67],['props',4,974,983,95,94,1],['cross',3,881,984,75,41],
    ['props',3,682,849,22,40],['props',3,866,848,22,40,1],
    ['heights',3,140,674,103,94],['props',4,341,525,54,51],['props',3,276,670,28,51],
    ['props',1,383,586,36,35],['props',4,79,547,48,46],
    ['cross',4,610,135,48,57],['cross',3,950,204,63,37],['props',4,614,218,62,64],
    ['props',4,926,103,39,42,1],['wild',2,854,215,53,68],
    ['heights',1,1473,460,81,83],['props',4,1153,491,56,67],['props',4,1431,499,46,44],
    ['heights',1,1317,496,51,53,1],
    ['props',1,1077,774,39,37],['props',1,1433,782,48,45,1],['props',3,1164,818,32,58],
    ['cross',3,1503,832,64,38],['props',5,1467,830,94,69]
  ];
  const lamps=RiverStudy.lamps.map(([x,y])=>['props',3,518+x*256/887,350+y*256/887,27,48]);
  const props=rows=>rows.map(([t,id,x,y,w,h,m])=>({t,id,x,y,w,h,mirror:!!m}));
  const base=props(fixtures),extended=base.concat(props(lamps));
  const layout={objects:base};
  let open=false,chart,boatImg;
  function setBridge(value){
    if(open===value)return false;
    open=value;layout.objects=open?extended:base;return true
  }
  function band([x,y,u,v,w]){
    const s=w*.5/Math.hypot(u-x,v-y),i=(y-v)*s,j=(u-x)*s;
    return [x-i,y-j,x+i,y+j,u+i,v+j,u-i,v-j]
  }
  // 先合并岸与桥，再扣栏脚。否则码头被压在桥下的地面也会放行，人物能横穿护栏。
  // 三座中转台盖在桥上，接台的一段不设栏，保留完整的拐弯空间。
  function rails([x,y,u,v,w,id],block){
    const len=Math.hypot(u-x,v-y),dx=(u-x)/len,dy=(v-y)/len;
    const inset=(a,b)=>landings.some(([i,j])=>a===i&&b===j)?28:-5;
    const a=inset(x,y),b=len-inset(u,v);
    for(const side of [-1,1]){
      const at=(s,r)=>[x+dx*s-dy*side*r*w,y+dy*s+dx*side*r*w];
      const edge=[.45,.435,.46][id],outer=[.69,.76,.75][id];
      block([...at(a,edge),...at(b,edge),...at(b,outer),...at(a,outer)])
    }
  }
  function walkways(allow,block){
    for(const [k,[x,y]]of Object.entries(sites))allow(banks[k].map((v,i)=>(i%2?y:x)+v*512/680));
    for(const s of spans)allow(band(s));
    for(const [x,y]of landings){
      const edge=[];
      for(let j=0;j<12;j++)edge.push(x+47*Math.cos(j*Math.PI/6),y+33*Math.sin(j*Math.PI/6));
      allow(edge)
    }
    if(open){
      allow(deck);
      for(const s of ramps)allow(s.floor);
      for(const p of RiverStudy.block)block(p.map((v,i)=>v*256/887+(i%2?350:512)))
    }
    for(const s of spans)rails(s,block);
    if(open)for(const s of ramps)for(const p of s.rails)block(p);
    for(const {t,id,x,y,w,h,mirror}of layout.objects){
      if(t==='harbor'&&id===3)continue;
      const pole=t==='props'&&id===3;
      const u=x+(pole?(mirror?1:-1)*w*.22:0),r=pole?w*.17:w*.33,b=pole?2.6:h*.16;
      block([u-r,y-b,u,y-b*1.47,u+r,y-b,u+r*.84,y,u,y+1,u-r*.84,y])
    }
  }
  function image(){
    if(!open)return DArt.preload('hollow');
    if(!chart)chart=new Image();
    ChapterArt.background(chart,'art/hollow/open.webp',true);
    return chart.naturalWidth?chart:DArt.preload('hollow')
  }
  function map(c){
    const img=image();
    if(img.naturalWidth)c.drawImage(img,0,0,1536,1024)
  }
  function boat(c,x,y,mirror){
    if(!boatImg)boatImg=new Image();
    ChapterArt.background(boatImg,'art/meteor/props.webp');
    if(!boatImg.naturalWidth)return;
    const [u,v,w,h]=MeteorAtlas.props[5];
    c.save();c.translate(x,y);if(mirror)c.scale(-1,1);
    DArt.oval(c,0,1,34,5,'#040d1288','#b5c2b460',.6);
    c.drawImage(boatImg,u,v,w,h,-36,-49,72,53);c.restore()
  }
  // 渡船通过时，在乘客上面重画同一块桥面。靠岸后立即恢复正常遮挡。
  function cover(c,d){
    const {x,y}=d.voyage;
    if(x<454||x>1090||y<350||y>681)return;
    c.save();c.beginPath();
    for(let i=0;i<deck.length;i+=2)c.lineTo(deck[i],deck[i+1]);
    c.closePath();c.clip();c.globalAlpha=.69;
    PineView.land(c,x-68,y-88,136,111);c.restore()
  }
  function draw(c,d,boats){
    if(!d.weak&&!d.nativeArt.battle){
      const t=d.t;
      c.save();
      for(let i=0;i<150;i++){
        const a=i*.75487766%1,x=513+a*508,y=267+458*((i*.4187)%1);
        if(open&&y<607&&(y>347&&y<606-(x-512)*.32))continue;
        c.globalAlpha=.28+.26*Math.cos(t*1.8+i);
        DArt.oval(c,x+4*Math.cos(i+t*.3),y,1.1+i%3,.37,i%6?'#afc4c0':'#f1cea0')
      }
      c.restore()
    }
    c.save();
    if(open&&!d.voyage){
      c.beginPath();c.rect(0,0,1536,1024);c.moveTo(deck[0],deck[1]);
      for(let i=0;i<deck.length;i+=2)c.lineTo(deck[i],deck[i+1]);
      c.closePath();c.clip('evenodd')
    }
    boats();c.restore()
  }
  return {sites,spans,ramps,landings,deck,layout,get open(){return open},setBridge,walkways,image,map,draw,boat,cover}
})();
