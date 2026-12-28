// Qinglan. All public XY values are gameplay coordinates. The regional shoreline
// is traced in 1536x1024 atlas pixels. Sprite collision contours use foot points
// in the local 864x400 background, strictly independent of screen size/zoom.
const QGeo=(()=>{
  const Z=.85,T=Z*.62;
  const bank=[
    76,214, 108,181, 214,181, 249,207, 292,211, 342,189, 408,178,
    517,182, 555,217, 614,228, 737,211, 776,163, 790,73, 831,37,
    875,34, 909,58, 923,128, 907,192, 986,226, 1050,251, 1117,272,
    1161,321, 1255,356, 1277,418, 1234,464, 1164,492, 1085,512,
    1077,559, 1109,620, 1169,641, 1277,632, 1270,668, 1199,688,
    1133,726, 1118,767, 1084,816, 953,852, 890,882, 862,943,
    847,999, 824,1034, 753,1034, 719,935, 675,882, 633,829,
    555,792, 458,803, 365,781, 321,742, 318,691, 275,659,
    249,605, 280,554, 345,535, 319,488, 248,463, 277,421, 344,404,
    352,369, 324,342, 259,315, 203,274, 145,269, 91,250
  ];
  // Signed distance to the shoreline in world units, positive on land.
  const edges=[];
  for(let i=0;i<bank.length;i+=2){
    let x=(bank[i]-768)*5,y=(bank[i+1]-512)*8;
    let dx=(bank[(i+2)%bank.length]-bank[i])*5,dy=(bank[(i+3)%bank.length]-bank[i+1])*8;
    edges.push({x,y,dx,dy,l:1/(dx*dx+dy*dy)});
  }
  function height(x,y){
    let wet=false, d=1e10;
    for(let i=0;i<edges.length;i++){
      const e=edges[i],u=x-e.x,v=y-e.y;
      if((v<0)!==(v<e.dy)&&u<e.dx*v/e.dy)wet=!wet;
      const t=Math.min(1,Math.max(0,(u*e.dx+v*e.dy)*e.l));
      const ax=u-t*e.dx,ay=v-t*e.dy;
      d=Math.min(d,ax*ax+ay*ay);
    }
    const shore=(wet?-1:1)*Math.sqrt(d)+13*Math.sin(x*.021+y*.017)+8*Math.sin(y*.042-x*.011);
    const shoal=145*(1-((x+1820)/714)**2-((y-550)/520)**2);
    const lake=Math.max(shore,Math.min(-76,-154+shoal));
    // Both abutments lead to a bank, leaving channels around their tips.
    if(y>2400&&y<3280)return Math.max(lake,285-Math.hypot(Math.abs(x-70)-735,(y-2792)*1.64));
    return lake;
  }
  function base(x,y){const h=height(x,y);return h>0?0:h>=-150?1:2}

  // Polygon data in the 864 × 400 composition. Empty points denote the
  // default for this region. Later layers override previous layers (piers).
  const defs={
    bridge:[2,[0,0,121,180,115,385,105,479,104,668,114,864,119,864,282,650,285,496,283,372,283,196,286,0,286]],
    seal:[0,[2,626,0,864,0,864,400,701,400,692,88],[0,688,161,864,161,864,201,688,201]],
    star:[0,[2,0,0,178,0,196,50,153,400,0,400],[0,111,234,191,229,191,293,108,296]],
    reed:[0,[1,0,0,173,0,151,42,91,100,153,156,159,205,97,276,122,325,199,342,359,350,574,346,765,333,864,336,864,400,0,400],
          [1,454,0,545,0,550,55,475,56,449,41],[0,355,295,509,295,509,400,355,400],
          [0,0,159,152,159,152,177,0,177],[0,0,141,19,142,50,187,20,221,0,236]],
    village:[0,[2,0,0,149,0,191,88,188,209,167,350,191,400,0,400],[0,0,82,190,82,190,201,0,201],
             [0,113,245,198,233,201,303,113,306]],
    shoal:[1,[0,0,0,51,0,25,87,91,144,51,200,106,276,74,326,137,400,0,400],
           [0,425,0,566,0,559,23,520,44,466,35]],
    deer:[0,[2,492,400,663,337,779,321,864,304,864,400]],
    bamboo:[0,[1,66,317,103,298,148,303,190,317,190,341,160,357,100,353]],
    fog:[2,[0,119,123,192,77,305,83,500,51,625,45,704,100,864,117,864,321,746,336,655,338,509,329,351,353,212,347,122,320,89,266,121,201],
         [0,384,316,497,316,497,400,384,400]],
    bay:[2,[0,0,165,28,165,28,236,0,236]],
    gate:[2,[0,0,140,351,140,351,74,513,74,513,140,864,140,864,286,521,286,521,400,340,400,340,286,0,286]],
    snake:[0],pool:[2],pass:[0],east:[0],
    altar:[2,[0,0,138,341,138,341,88,522,88,522,138,864,138,864,320,562,320,562,400,302,400,302,320,0,320]]
  };
  const zones=QAll.map(p=>({...p,forms:defs[p.id]}));
  function inside(poly,x,y,start=0){
    let c=false;
    for(let i=start,j=poly.length-2;i<poly.length;j=i,i+=2){
      const ay=poly[i+1],by=poly[j+1];
      if((ay>y)!==(by>y)&&x<(poly[j]-poly[i])*(y-ay)/(by-ay)+poly[i])c=!c;
    }
    return c;
  }
  function location(x,y){
    for(let k=0;k<zones.length;k++){
      const p=zones[k];
      if(Math.abs(x-p.x)<=432/Z&&Math.abs(y-p.y)<=200/T)return p;
    }
  }
  function water(x,y){
    const p=location(x,y);
    if(!p){const h=coast(x,y);return h>0?0:h>=-150?1:2}
    const a=(x-p.x)*Z+432,b=(y-p.y)*T+200,forms=p.forms;
    for(let j=forms.length-1;j>=1;j--){
      const poly=forms[j];
      if(inside(poly,a,b,1))return poly[0];
    }
    return forms[0];
  }
  // Extend the material at the edge of each painted tile into the shared lake,
  // so the transition in the baked terrain and the swim state agree.
  function coast(x,y){
    const z=height(x,y);
    for(let k=0;k<zones.length;k++){
      const p=zones[k],u=x-p.x,v=y-p.y;
      const dx=Math.max(Math.abs(u)-432/Z,0),dy=Math.max(Math.abs(v)-200/T,0);
      if(dx*dx+dy*dy>=170*170)continue;
      let span=112+16*Math.sin(x*.025+y*.012)+12*Math.cos(.046*y-.015*x);
      if((dx>0||dy>0)&&(p.id==='pool'||p.id==='bay'||p.id==='altar'||p.id==='reed')){
        // Rounded corners and uneven banks outside the fixed art footprint.
        const corner=Math.max(0,Math.min(1,(Math.abs(u)-340)/168,(Math.abs(v)-200)/180));
        span+=32*Math.sin(x*.011+y*.009)+18*Math.cos(x*.021-y*.003)-55*corner*corner*(3-2*corner);
        span=Math.max(48,Math.min(170,span));
      }
      if(dx*dx+dy*dy>=span*span)continue;
      const s=Math.min(1,Math.sqrt(dx*dx+dy*dy)/span),blend=s*s*(3-2*s);
      const a=p.x+Math.min(427/Z,Math.max(-427/Z,u));
      const b=p.y+Math.min(195/T,Math.max(-195/T,v));
      const d=water(a,b),target=d===0?Math.max(87,Math.min(z,220)):d===1?-66:Math.min(-230,Math.max(-410,z));
      const clamped=z>0?Math.min(280,z):Math.max(-370,z);
      return target+(clamped-target)*blend+Math.max(0,(s-.78)/.22)*(z-clamped);
    }
    return z;
  }
  // Traced contact silhouettes. A flat list of four values is a rectangle;
  // longer lists follow the base of the obstacle as a closed contour.
  const solid={
    bridge:[
      [0,112,74,119,90,105,108,119,175,116,194,100,209,112,262,105,281,82,301,102,351,108,419,101,486,102,557,114,582,76,602,107,661,114,679,106,696,116,762,113,780,101,796,117,864,118,864,151,638,146,557,145,456,133,372,133,278,147,0,151],
      [0,254,218,251,244,239,270,256,404,252,528,255,592,258,630,238,654,255,864,255,864,304,789,307,772,321,715,321,698,302,639,301,609,324,599,341,573,339,557,313,501,293,388,292,342,298,301,318,286,341,251,341,232,313,198,301,139,300,97,308,76,326,29,323,0,309],
      [0,0,154,0,165,36,139,56,67,70,0,69],[793,0,864,0,864,95,832,87,793,63]
    ],
    seal:[
      [0,0,393,0,393,110,209,110,189,120,161,132,162,202,142,219,128,261,0,242],
      [477,0,710,0,712,115,682,117,660,109,479,110],
      [0,217,41,231,62,314,179,302,188,364,101,364,101,400,0,400],
      [699,97,715,97,720,135,746,150,758,143,758,164,698,165],
      [699,199,758,188,758,222,729,227,726,400,701,400],
      [849,144,864,161],[849,188,864,220],
      [151,200,170,199,179,213,171,224,152,214],[182,190,200,214]
    ],
    star:[
      [0,0,425,0,422,92,395,89,386,84,250,85,235,82,194,72,167,37,0,24],
      [552,0,864,0,864,151,799,151,799,142,637,160,611,145,573,135,573,90,539,89],
      [217,0,242,8,251,39,250,153,217,153],
      [10,190,52,160,101,153,134,177,146,240,137,292,72,309,43,315,13,286],
      [133,220,154,244],[180,218,201,238],[119,270,139,318],
      [864,213,864,400,645,400,653,337,684,316,692,298,745,272,794,249]
    ],
    reed:[
      [542,51,576,28,623,7,692,0,706,42,684,81,725,99,659,108,600,96,558,84],
      [346,273,362,400],[500,273,518,400],[95,273,119,302],[750,320,789,344],
      [350,65,381,80],[822,76,864,133]
    ],
    village:[
      [0,0,186,0,181,38,140,59,23,61,0,48],[0,60,193,93],[0,167,191,209],
      [181,0,308,15],[557,0,864,0,864,84,822,87,792,131,581,131,573,109,572,59],
      [112,208,204,208,228,239,232,303,172,322,97,297],
      [225,316,247,286,366,282,403,312,438,319,450,400,223,400],
      [175,172,240,218],[229,137,259,192],[518,105,542,164],[531,110,583,138],[552,262,575,322],
      [723,261,755,219,822,168,863,164,864,332,790,335,783,302,748,297],
      [840,338,864,400],[188,352,218,391]
    ],
    shoal:[[0,113,15,146],[0,235,19,259],[488,0,526,29],[23,365,61,392]],
    deer:[
      [0,0,119,0,144,69,199,81,229,109,215,130,179,133,163,150,111,142,121,175,64,184,0,185],
      [540,71,563,45,599,33,639,31,677,59,628,70,587,73],
      [0,351,56,342,106,350,121,376,64,381,0,382],
      [600,345,649,303,695,301,694,324,633,352],[794,293,820,307,852,321,864,278,864,247,835,246]
    ],
    bamboo:[
      [0,0,672,0,650,52,635,85,602,92,555,70,467,86,385,89,325,113,210,110,149,126,72,143,41,166,27,227,0,255],
      [758,0,864,0,864,399,533,400,546,375,584,351,635,347,706,312,766,283,762,244,823,215,818,150,745,107,716,117,720,87,767,77],
      [0,238,35,245,63,282,86,301,57,334,99,363,161,369,225,339,263,372,331,383,335,400,0,400]
    ],
    fog:[
      [94,106,119,74,162,44,203,75,235,104,180,127,133,136],
      [621,22,671,0,744,15,748,108,689,122,631,111],
      [319,283,361,342],[518,283,555,342],[346,309,383,341],[552,320,609,336],
      [377,308,392,400],[490,308,508,400],
      [69,247,108,241,129,288,179,314,195,344,145,349,100,321,69,282],
      [591,336,603,316,638,317,648,340]
    ],
    bay:[
      [0,0,700,0,675,43,613,51,567,64,504,53,446,40,386,68,358,60,325,80,243,75,182,89,0,104],
      [0,147,26,142,34,252,0,240],
      [695,400,718,371,756,354,801,360,830,387,864,378,864,400],
      [810,264,864,303],[550,397,563,374,592,373,608,400]
    ],
    gate:[
      [0,0,80,0,105,64,89,81,0,79],[137,80,163,23,189,24,174,77],
      [0,119,230,117,244,96,274,100,274,153,238,153,226,143,0,148],
      [295,0,564,0,566,104,519,139,483,139,477,80,386,80,377,138,346,138,312,132,303,107],
      [580,100,610,97,619,113,864,110,864,146,628,146,595,155,583,148],
      [776,116,801,33,834,44,810,116],
      [0,263,310,263,334,253,354,261,360,296,344,311,344,400,330,400,330,291,0,291],
      [511,252,544,256,559,266,864,266,864,293,532,294,532,400,518,400,518,314,500,297],
      [0,371,65,329,149,372,146,400,0,400],[182,295,231,333]
    ],
    snake:[
      [0,0,409,0,337,26,281,66,169,96,91,103,51,133,0,142],
      [589,0,864,0,864,400,721,400,764,348,788,310,764,248,768,207,727,166,654,147,591,137,590,111,611,90,546,74,505,57,549,23],
      [0,281,45,288,78,310,119,351,146,376,157,400,0,400],
      [508,400,602,361,683,341,712,358,708,400],[276,383,320,370,370,365,367,400,276,400]
    ],
    pool:[
      [0,0,331,0,326,55,281,57,248,79,203,71,157,54,81,70,107,99,94,138,59,148,46,228,0,251],
      [565,0,864,0,864,108,824,108,800,68,683,59,643,65,619,65,606,47,566,43],
      [819,183,862,184,849,259,807,241],[827,282,844,272,864,273,864,306,844,308],
      [0,239,48,264,42,309,0,332]
    ],
    pass:[
      [0,0,387,0,390,128,351,148,271,148,227,142,172,147,147,151,21,159,0,159],
      [474,0,864,0,864,159,792,154,737,142,685,151,604,139,511,147,476,129],
      [0,279,318,279,332,270,350,275,352,326,339,335,339,400,0,400],
      [510,274,546,271,551,281,864,281,864,400,528,400,526,333,507,319]
    ],
    east:[
      [0,0,247,0,244,130,207,130,190,119,129,137,116,153,66,163,0,187],
      [365,0,864,0,864,400,637,400,650,356,700,304,718,251,740,229,751,178,667,152,586,116,524,87,431,67],
      [315,38,340,38,352,82,396,80,410,112,386,124,317,127],
      [0,188,51,192,60,227,113,257,119,300,184,318,185,356,222,400,0,400]
    ],
    altar:[
      [0,112,231,118,239,91,261,94,263,151,221,146,0,144],
      [246,110,303,131],[240,0,606,0,604,83,566,120,522,126,504,91,358,91,340,127,284,126,240,93],
      [589,95,627,97,642,121,864,114,864,146,641,146,598,151],
      [25,187,75,189,83,241,69,256,22,250],[783,196,835,178,844,251,786,253],
      [0,298,281,301,301,304,322,302,306,400,0,400],
      [538,306,864,298,864,400,557,400],
      [0,0,76,0,133,73,71,132,0,136],[692,0,864,0,864,133,803,121,742,56]
    ]
  };
  // Contact geometry indexed into 128-world-unit bins; no global obstacle
  // scans on the animation or pathfinding hot paths.
  const bins=new Map(),PAD=7,MAXX=QW/2-15,MAXY=QH/2-15;
  function bucket(x,y){return ((y+QH/2)>>7)*128+((x+QW/2)>>7)}
  function put(o){
    for(let j=(o.b-10+QH/2)>>7;j<=((o.t+10+QH/2)>>7);j++){
      for(let i=(o.l-10+QW/2)>>7;i<=((o.r+10+QW/2)>>7);i++){
        const key=j*128+i;
        if(!bins.has(key))bins.set(key,[]);
        bins.get(key).push(o);
      }
    }
  }
  for(const p of zones){
    for(const a of solid[p.id]){
      const lines=[],verts=[];
      let l=Infinity,r=-Infinity,b=Infinity,t=-Infinity;
      for(let i=0;i<a.length;i+=2){
        const x=p.x+(a[i]-432)/Z,y=p.y+(a[i+1]-200)/T;
        l=Math.min(x,l);b=Math.min(y,b);r=Math.max(x,r);t=Math.max(y,t);
        verts.push(x,y);
      }
      if(a.length>4)for(let i=0,j=verts.length-2;i<verts.length;j=i,i+=2){
        const x=verts[j],y=verts[j+1],dx=verts[i]-x,dy=verts[i+1]-y;
        lines.push({x,y,dx,dy,f:1/Math.max(1e-10,dx*dx+dy*dy)});
      }
      put({l:l-PAD,b:b-PAD,r:r+PAD,t:t+PAD,lines});
    }
  }
  let treeCount=-1;
  function plant(){
    if(typeof QProps==='undefined')return;
    for(let i=Math.max(0,treeCount);i<QProps.length;i++){
      const {x,y,rx,ry}=QProps[i],a=rx+PAD,b=ry+PAD;
      put({x,y,l:x-a,r:x+a,b:y-b,t:y+b,ex:1/(a*a),ey:1/(b*b),rx:a,ry:b});
    }
    treeCount=QProps.length;
  }
  function free(x,y,sub=false,extra=0){
    if(!(x>=-MAXX&&x<=MAXX&&y>=-MAXY&&y<=MAXY))return false;
    if(sub){
      const a=(x-QPts.sub.x)*Z+432,b=(y-QPts.sub.y)*T+200;
      return (a>=39&&a<=824&&b>=151&&b<=251)||(a>=355&&a<=509&&b>=248&&b<=356);
    }
    if(treeCount<0)plant();
    const list=bins.get(bucket(x,y));if(!list)return true;
    for(let k=0;k<list.length;k++){
      const o=list[k];
      if(x<o.l-extra||x>o.r+extra||y<o.b-extra||y>o.t+extra)continue;
      if(o.ex){if((x-o.x)**2*(extra?1/(o.rx+extra)**2:o.ex)+(y-o.y)**2*(extra?1/(o.ry+extra)**2:o.ey)<=1)return false;continue}
      if(!o.lines.length)return false;
      let hit=false;
      for(let j=0;j<o.lines.length;j++){
        const e=o.lines[j],u=x-e.x,v=y-e.y;
        const d=(u*e.dx+v*e.dy)*e.f;
        const f=d<0?0:d>1?1:d;
        if((u-f*e.dx)**2+(v-f*e.dy)**2<=(PAD+extra)**2)return false;
        if((v<0)!==(v<e.dy)&&u<e.dx*v/e.dy)hit=!hit;
      }
      if(hit)return false;
    }
    return true;
  }
  function snap(x,y,sub=false){
    x=Number.isFinite(x)?Math.max(-MAXX,Math.min(MAXX,x)):0;
    y=Number.isFinite(y)?Math.max(-MAXY,Math.min(MAXY,y)):0;
    if(sub){
      const g=QPts.sub;x=g.x+Math.max(-392/Z,Math.min(391/Z,x-g.x));
      y=g.y+Math.max(-48/T,Math.min(155/T,y-g.y));
    }
    if(free(x,y,sub))return {x,y};
    for(let r=4;r<520;r+=6){
      const n=8*Math.ceil(r/15);
      for(let j=0;j<n;j++){
        const a=j*2*Math.PI/n,X=x+Math.cos(a)*r,Y=y+Math.sin(a)*r;
        if(free(X,Y,sub))return {x:X,y:Y};
      }
    }
    const p=sub?QPts.sub:QNear(x,y);return {x:p.x,y:p.y};
  }
  function clear(x,y,u,v,sub=false){
    if(!free(x,y,sub)||!free(u,v,sub))return false;
    const dx=u-x,dy=v-y,n=Math.ceil(Math.hypot(dx,dy)/5);
    for(let i=1;i<n;i++)if(!free(x+dx*i/n,y+dy*i/n,sub))return false;
    return true;
  }
  function move(x,y,dx,dy,sub=false){
    if(!free(x,y,sub)){const p=snap(x,y,sub);x=p.x;y=p.y}
    if(!Number.isFinite(dx)||!Number.isFinite(dy))return {x,y};
    const d=Math.hypot(dx,dy),n=Math.max(1,Math.ceil(d/4));
    dx/=n;dy/=n;
    for(let k=0;k<n;k++){
      if(free(x+dx,y+dy,sub)){x+=dx;y+=dy;continue}
      const a=dx&&free(x+dx,y,sub),b=dy&&free(x,y+dy,sub);
      if(a&&(!b||Math.abs(dx)>Math.abs(dy)))x+=dx;
      else if(b)y+=dy;
      else {
        // Slide along bevelled corners when the input is exactly horizontal
        // or vertical. Do not move at all when pushing squarely into a wall.
        let moved=false;
        for(let j=1;j<=3&&!moved;j++)for(let s=-1;s<=1;s+=2){
          const ca=Math.cos(j*.35),sa=s*Math.sin(j*.35),u=x+ca*(dx*ca-dy*sa),v=y+ca*(dx*sa+dy*ca);
          if(free(u,v,sub)){x=u;y=v;moved=true;break}
        }
        if(!moved)break;
      }
    }
    return {x,y};
  }
  // Leave enough clearance for the 6-unit handoff distance used by the auto
  // walker; allow tight start / destination points without cutting corners.
  function room(x,y,u,v,start=false,end=false){
    const dx=u-x,dy=v-y,length=Math.hypot(dx,dy),n=Math.max(1,Math.ceil(length/6));
    for(let i=0;i<=n;i++){
      const r=i/n,space=Math.min(8,start?r*length*.25:8,end?(1-r)*length*.25:8);
      if(!free(x+dx*r,y+dy*r,false,space))return false;
    }
    return true;
  }
  // Direct visibility is the common path. When blocked, use a compact lazy
  // 8-neighbour grid, retaining only static edge clearance between requests.
  const step=32,cols=Math.ceil(QW/step),rows=Math.ceil(QH/step),size=cols*rows;
  const closed=new Uint32Array(size),found=new Uint32Array(size),prev=new Int32Array(size);
  const g=new Float32Array(size),f=new Float32Array(size),ix=new Int32Array(size);
  const heap=new Uint32Array(size+1),cached=new Uint16Array(size);
  const dir=[1,cols+1,cols,cols-1,-1,-cols-1,-cols,1-cols];
  let search=0;
  const wx=i=>((i%cols)+.5)*step-QW/2,wy=i=>((i/cols|0)+.5)*step-QH/2;
  function path(x,y,tx,ty,sub=false){
    if(!free(x,y,sub))return [];
    if(!free(tx,ty,sub)){const t=snap(tx,ty,sub);tx=t.x;ty=t.y}
    if(x===tx&&y===ty)return [];
    if(clear(x,y,tx,ty,sub))return [{x:tx,y:ty}];
    if(sub){
      const bend={x:QPts.sub.x,y:QPts.sub.y+25/T};
      if(clear(x,y,bend.x,bend.y,true)&&clear(bend.x,bend.y,tx,ty,true))return [bend,{x:tx,y:ty}];
      return [];
    }
    const tag=++search;
    let count=0,goal=-1;
    function insert(i){
      let p=found[i]===tag?ix[i]:++count;
      found[i]=tag;
      while(p>1&&f[heap[p>>1]]>f[i]){
        const other=heap[p>>1];heap[p]=other;ix[other]=p;p>>=1;
      }
      heap[p]=i;ix[i]=p;
    }
    function take(){
      const n=heap[1],v=heap[count--];let a=1;
      while((a<<1)<=count){
        let b=a<<1;
        if(b<count&&f[heap[b+1]]<f[heap[b]])b++;
        if(f[v]<=f[heap[b]])break;
        heap[a]=heap[b];ix[heap[a]]=a;a=b;
      }
      heap[a]=v;ix[v]=a;
      return n;
    }
    const sx=Math.floor((x+QW/2)/step),sy=Math.floor((y+QH/2)/step);
    // Seed from a visible group around the actual start, never a snapped
    // node on the far side of the barrier.
    for(let r=1;r<=4&&!count;r++)
      for(let j=Math.max(0,sy-r);j<=Math.min(rows-1,sy+r);j++)
        for(let i=Math.max(0,sx-r);i<=Math.min(cols-1,sx+r);i++){
          const n=j*cols+i,X=wx(n),Y=wy(n);
          if(!room(x,y,X,Y,true))continue;
          prev[n]=-1;g[n]=Math.hypot(x-X,y-Y);f[n]=g[n]+1.06*Math.hypot(tx-X,ty-Y);insert(n);
        }
    while(count>0){
      const n=take(),X=wx(n),Y=wy(n),col=n%cols;
      closed[n]=tag;
      if(Math.abs(X-tx)<=160&&Math.abs(Y-ty)<=160&&room(X,Y,tx,ty,false,true)){goal=n;break}
      for(let k=0;k<8;k++){
        const m=n+dir[k];
        if(m<0||m>=size||closed[m]===tag||Math.abs(m%cols-col)>1)continue;
        const d=g[n]+(k&1?step*Math.SQRT2:step);
        if(found[m]===tag&&g[m]<=d+.0001)continue;
        const U=wx(m),V=wy(m),mask=1<<k;
        if(!(cached[n]&mask)){
          const ok=room(X,Y,U,V),reverse=1<<((k+4)&7);
          cached[n]|=mask|(ok?mask<<8:0);cached[m]|=reverse|(ok?reverse<<8:0);
        }
        if(!(cached[n]&(mask<<8)))continue;
        prev[m]=n;g[m]=d;f[m]=d+1.06*Math.hypot(U-tx,V-ty);insert(m);
      }
    }
    if(goal<0)return [];
    const raw=[{x:tx,y:ty}];
    for(let n=goal;n>=0;n=prev[n])raw.push({x:wx(n),y:wy(n)});
    let i=raw.length-1;
    const out=[];
    while(i>=0){
      while(i>0&&room(x,y,raw[i-1].x,raw[i-1].y,!out.length,i===1))i--;
      const u=raw[i--];
      if(u.x!==x||u.y!==y)out.push(u);
      x=u.x;y=u.y;
    }
    return out;
  }
  return {water,base,height,coast,free,snap,move,clear,path};
})();
