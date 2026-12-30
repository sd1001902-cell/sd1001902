// 手工路线取自实走的路口、岸脚和冰道坐标。每段顺着脚点铺开，细节不承担碰撞或交互。
const trails=(()=>{
  function survey(key,nodes){
    const sites=[];
    const add=(kind,p,data={})=>sites.push({kind,x:p.x,y:p.y,...data});
    const at=name=>nodes.find(n=>n.id==='field23_'+key+'_'+name);
    // 不用画面坐标猜方向，端点沿实际投影取切线。每条岔路只在转弯和路肩留痕。
    function trail(style,goal,...points){
      const n=at(goal),posts=points.map(v=>typeof v==='string'?at(v):{x:v[0],y:v[1]});
      const approach=style==='ford'||style==='bank'||style==='roots'||style==='copper'||style==='chips';
      if(n)posts.push(n);
      let len=0,next=53,i=0;
      for(let j=1;j<posts.length;j++){
        const a=posts[j-1],b=posts[j],u=(b.x-a.x)*zx,v=(b.y-a.y)*zy;
        const d=Math.hypot(u,v),angle=Math.atan2(v,u);
        if(d<1)continue;
        for(;next<len+d;next+=style==='sled'?91:approach?108+(i*31)%47:135){
          const f=(next-len)/d;
          const p={x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f};
          if(nodes.some(k=>Math.hypot((p.x-k.x)*zx,(p.y-k.y)*zy)<51))continue;
          if(key==='marsh'&&!QGeo.free(p.x,p.y)||key==='snow'&&!Summit.QGeo.free(p.x,p.y))continue;
          const water=key==='marsh'&&QGeo.water(p.x,p.y);
          const phase=Math.abs(p.x*.024+p.y*.035)%6.28;
          // 草药浅滩在水面延续同色花，不能一入水就切成鱼群。普通路肩仍按地形切换。
          const kind=approach?style:water?'wake':style;
          add(kind,p,{n,phase,angle,water,approach,variant:i%5,skip:!approach&&i%3===1});
          i++
        }
        len+=d
      }
    }

    if(key==='marsh'){
      // 长桥西头向上是潜口，向西通水寨。东头沿滩石取矿、沿渔船绳结到渡口。
      trail('chips','bridge_wood',[-40,2848],[-436,2828],[-555,2746],[-574,2672]);
      // 船右侧和栏杆之间上不了桥。借西桥头花瓣、浅水浮叶和芦苇缺口往返。
      trail('ford','reed_herb',[-62,2745],[-555,2746],[-553,2492],[-553,2110]);
      trail('bark','seal_wood','bridge_wood',[-1520,2480],[-1872,2320],[-2352,2160]);
      trail('copper','star_mine',[239,2850],[611,2852],[1002,2825]);
      trail('bank','star_fish',[131,2740],[639,2760],[1264,2768],[1520,2576],
        [1610,2420],[1820,2150],[1887,2044],[1872,1808],[1840,1776]);
      trail('petals','village_herb','star_fish',[1584,1520],[1712,1072],[1872,784],[1872,624]);
      trail('net','shoal_fish','reed_herb',[-1440,1240]);
      trail('shale','deer_mine','seal_wood',[-2704,1520],[-2704,1008],[-2768,944]);
      trail('petals','deer_herb','deer_mine');
      trail('bark','reed_wood','reed_herb');
      trail('petals','village_herb','reed_wood',[-272,1360],[1328,304]);
      trail('petals','bamboo_herb','village_herb',[2384,-528],[2928,-528],[2960,-560]);
      trail('bark','bamboo_wood','bamboo_herb');
      trail('shale','bamboo_mine','bamboo_wood',[3312,-1136],[3344,-1328],[3024,-1584]);
      trail('shale','fog_mine','gate_fish');
      trail('bark','fog_wood','fog_mine');
      trail('shale','east_mine','snake_mine',[2768,-2800],[2576,-3056],[2544,-3120]);
      trail('bark','east_wood','east_mine');
      // 北岸不必沿来路返回。从雾隐岛接黑水关，绕祭坛后下谷回竹林。
      trail('bark','fog_wood','deer_herb',[-2096,-1360]);
      trail('petals','pass_herb','fog_wood');
      trail('shale','pass_mine','pass_herb',[-1072,-3152],[-1168,-3280]);
      trail('net','altar_fish','pass_mine',[-176,-3376],[-80,-3472]);
      trail('petals','east_herb','altar_fish',[944,-3472],[1424,-2960]);
      trail('bark','east_wood','east_herb',[2096,-3088],[2128,-3280]);
      trail('petals','snake_herb','east_mine',[2544,-3056],[2736,-2864]);
      trail('shale','bamboo_mine','snake_herb',[2672,-2192],[2928,-1872]);
      // 浮圈放在潜口 90 以内。石盘和祭坛中心没有近水，改在实际下潜处盘绳。
      const ports=[['reed',168,321,-49,29],['shoal',477,293,50,17],['gate',432,202,-111,99],
        ['bamboo',108,333,33,-7],['pool',450,255,-42,22],['altar',437,225,144,114]];
      ports.forEach(([id,u,v,a,b],i)=>{
        const p=QL.smooth(id,u,v);
        add('well',p,{i,a,b,dry:Math.hypot(a/zx,b/zy)>=90})
      });
      // 挡水木、旧渡船和浅滩的草甸在岸脚收束，水越深石子越稀。
      for(const [id,u,v,angle] of [['shoal',85,153,.9],['shoal',93,303,.65],['reed',210,342,.13],
        ['reed',111,240,1.9],['deer',646,345,-.35],['fog',544,333,.11],['bamboo',150,337,.37],
        ['village',175,320,1.2],['star',167,178,1.65],['seal',716,244,1.4]]){
        add('strand',QXY(id,u,v),{angle})
      }
    }else if(key==='snow'){
      // 旧雪橇辙从驿站南口绕过右岸石脊，沿黑水滩分成渔路、药坡和北上冰镜湖的长路。
      trail('sled','s02_fish',[3550,2700],[3509,3068],[3430,3369],[3410,3540],[3365,3668],[3108,3667],[2850,3548]);
      trail('shale','s02_mine',[3344,3664]);
      trail('copper','s01_mine','s01_wood',[3856,2472],[3856,2053],[3467,2010],[3376,2096]);
      trail('roots','s02_herb','s02_fish',[2559,3574],[2350,3618],[1930,3495],[1764,3334]);
      // 沿松树南侧绕到林隙，再从两处石脊的东侧上山。保持转弯处在窄屏可见。
      trail('roots','s04_herb',[1832,3413],[1764,3334],[1610,3310],[1430,2950],
        [1120,2620],[926,2470],[935,2192],[819,2192],[660,2105],[431,1670]);
      trail('sled','s02_fish','s10_fish',[2384,656],[2384,1264],[2448,2544],[2256,2736],[2256,3536],[2320,3600],[2576,3568]);
      // 冰孔向西沿松皮去寒松岭，跨到溪边取冰鳟，再循灌丛去翻车坳。
      trail('bark','s04_wood','s10_fish',[2128,624],[1168,1008],[816,1232]);
      trail('creek','s06_fish','s04_wood',[336,976],[176,944],[-208,1136],[-1168,1168],[-1584,1296],[-1584,1520]);
      trail('petals','s06_herb','s06_fish');
      trail('bark','s05_wood','s04_herb',[-176,2096],[-336,2256],[-336,2736],[-432,2832],[-592,2896],[-656,2928],[-720,2864]);
      trail('petals','s05_herb','s05_wood');
      trail('shale','s08_mine','s06_herb',[-2864,1840]);
      trail('shale','s07_mine','s08_mine',[-3536,2000],[-3760,2256],[-4208,2896],[-4176,3632],[-4144,3664],[-4048,3664],[-3920,3632],[-3888,3600]);
      // 玄豹岭两条路，循冬果西去蜂崖，循岩脉北绕悬冰桥回东天口。
      trail('bark','s09_wood','s10_fish');
      trail('bark','s14_wood','s09_wood',[3792,240],[2928,-368],[2096,-1200],[1904,-1232]);
      trail('petals','s13_herb','s14_wood',[1168,-1104],[912,-1072],[240,-592]);
      trail('petals','s11_herb','s13_herb');
      trail('petals','s12_herb','s11_herb',[-2992,-752]);
      trail('shale','s15_mine','s14_wood',[1456,-1264],[1360,-1552],[1296,-1648],[976,-1648]);
      trail('shale','s17_mine','s15_mine',[912,-2352],[976,-2448]);
      trail('petals','s16_herb','s15_mine');
      trail('petals','s18_herb','s16_herb',[2448,-2384]);
      trail('bark','s18_wood','s18_herb',[3088,-2800]);
      // 染红的旧布结只系在入门渔路的关键折角。绳梢随驿道转向。
      add('rack',Summit.QXY('s01',465,299),{dir:-1,gear:true});
      add('rack',Summit.QXY('s02',658,265),{dir:-1});
      add('rack',Summit.QXY('s02',153,242),{dir:-1});
      for(const [x,y,dir] of [[3516,3150,-1],[3376,3590,-1],[2308,3216,1],[2493,2150,-1],[2320,1330,1],[2470,943,-1]]){
        add('rack',{x,y},{dir})
      }
      add('rack',Summit.QXY('s10',284,332),{dir:-1,gear:true});
    }else if(key==='lake'){
      trail('creek','s10_fish',[0,80]);
      trail('bark','s04_wood','s10_fish',[-304,80],[-416,112]);
      trail('petals','s04_herb','s04_wood');
      add('rack',{x:-386/zx,y:76/zy},{dir:-1,high:true});
    }else if(key==='deck'){
      trail('bark','s13_wood',[-3140/zx,-432/zy]);
      add('timber',{x:-3245/zx,y:-337/zy});
    }else if(key==='wharf'){
      add('timber',{x:1426/zx,y:1004/zy});
    }else if(key==='street'){
      trail('petals','street_herb',[-1808/zx,1121/zy]);
    }else if(key==='forge'){
      trail('shale','forge_mine',[-291/zx,1043/zy]);
    }else if(key==='deep'){
      // 绳子沿暗渠一侧穿过灯井。旧街到钟楼要绕开钟座，船坞侧渠在贯通前断开。
      function cable(short,...points){
        for(let j=1;j<points.length;j++){
          const a=points[j-1],b=points[j],u=(b[0]-a[0])*zx,v=(b[1]-a[1])*zy;
          const parts=Math.max(1,Math.ceil(Math.hypot(u,v)/132));
          for(let i=0;i<parts;i++){
            const p={x:a[0]+(b[0]-a[0])*i/parts,y:a[1]+(b[1]-a[1])*i/parts};
            add('cable',p,{u:u/parts,v:v/parts,short,weight:(i+j)%3===0})
          }
        }
      }
      const r=i=>QDeep.point(i),upper=r(0).y+81,lower=r(3).y+73;
      const anchor=[r(0).x-58,r(1).x-61,r(2).x-68,r(3).x-128,r(4).x-61,r(5).x-87];
      cable(false,[anchor[0],upper],[r(0).x+503,upper-38],[anchor[1],upper],
        [r(1).x+620,upper-31],[anchor[2],upper],[anchor[2],-200],[-75,10],[-90,248],
        [anchor[3],lower],[r(4).x+738,lower-42],[anchor[4],lower],[r(5).x+602,lower-65],[anchor[5],lower]);
      cable(true,[anchor[1],upper],[anchor[4],lower]);
      for(let i=0;i<6;i++){
        add('moor',{x:anchor[i],y:i<3?upper:lower},{i})
      }
    }
    for(const n of nodes){
      add('resource',n,{n,phase:Math.abs(n.x*.12+n.y*.03)%6.28})
    }
    return sites
  }

  function shape(c,fill,edge,...pts){
    c.beginPath();c.moveTo(pts[0],pts[1]);
    for(let j=2;j<pts.length;j+=2)c.lineTo(pts[j],pts[j+1]);
    c.closePath();c.fillStyle=fill;c.fill();
    if(edge){c.strokeStyle=edge;c.lineWidth=1;c.stroke()}
  }
  function bend(c,color,w,x,y,m,n,u,v){
    c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(m,n,u,v);
    c.strokeStyle=color;c.lineWidth=w;c.stroke()
  }
  // 竹篾缝与箍绳，沿圆口收窄。湿筐压在岸上，浮漂置于鱼影外侧。
  function basket(c,x,y,cold){
    c.save();c.translate(x,y);
    oval(c,1,1,17,5,'#14232f65',-.05);
    shape(c,'#8c542d','#392b24',-10,-18,9,-18,13,-9,11,-2,6,1,-7,1,-12,-3,-13,-10);
    for(let j=-9;j<10;j+=3){
      bend(c,j<2?'#d69b5c':'#b87b43',1.35,j,-17,j*1.47,-10,j*1.07,-1)
    }
    for(let y=-13;y<-1;y+=4){
      const w=y===-5?11.8:12;
      bend(c,'#4e301f',2,-w,y,w*.09,y+4,w,y);
      bend(c,'#e9af67',.8,-w,y-.6,-3,y+2.8,7,y+.2)
    }
    oval(c,0,-17,10.3,4.4,'#432718');oval(c,0,-17.7,9.8,3.7,'#efc07d');
    oval(c,0,-17.4,8.1,2.8,cold?'#392f29':'#53422b');
    if(!cold)line(c,'#abced3',1.5,-6,-17,-1,-16,3,-18);
    bend(c,'#4f301c',2,-10,-16,-1,-35,10,-16);bend(c,'#d8ad67',.8,-10,-16,-1,-36,10,-16);
    c.restore()
  }
  function timber(c){
    oval(c,2,2,34,7,'#32211c50');
    for(const [x,y] of [[-15,-5],[-21,0],[-18,-11]]){
      line(c,'#483023',10,x,y,x+37,y-4);
      line(c,'#885536',8,x,y,x+37,y-4);
      line(c,'#b37b49',2.1,x,y-2,x+37,y-6);
      line(c,'#58311f',.84,x+5,y+1,x+29,y-1);
      oval(c,x,y,5,5.2,'#432b1f');oval(c,x-.3,y-.3,4,4.3,'#daa064');
      wash(c,x,y,2.6,2.5,'#814429',.8,6.5)
    }
    for(const x of [-10,9]){
      bend(c,'#4e3223',4,x-1,-16,x+5,-13,x,2);
      bend(c,'#d5b176',2,x-1,-16,x+5,-13,x,2)
    }
  }
  function rack(c,dir,t,high,gear){
    c.save();c.scale(dir,1);
    oval(c,-1,1,23,5,'#30344447');
    // 靠在一起的两根撑竿和压在杆梢的风绳。
    for(const k of [-1,1]){
      line(c,'#473328',4.3,10*k,1,4*k,-17,-4*k,-35);
      line(c,'#c0915a',1.9,10*k-1,0,4*k-1,-17,-4*k-1,-35);
      line(c,'#e2c998',.68,10*k-1.5,-1,4*k-1.5,-17,-4*k-1.5,-35)
    }
    const tail=Math.sin(t*1.82)*1.8;
    shape(c,high?'#397885':'#ac3927','#51352d',0,-28,13,-24,26,-24+tail,20,-20+tail,26,-18+tail,11,-18,0,-22);
    line(c,high?'#9edcd5':'#f49c66',1,2,-27,12,-23,20,-23+tail);
    line(c,'#f5d08d',1.8,8,-24,7,-21);
    for(let i=0;i<3;i++)line(c,i===2?'#684322':'#e1c292',1.6,-3,-25+i*1.7,3,-26+i*1.7);
    bend(c,'#66432b',1,1,-20,8,-11,14,-12);
    oval(c,14,-11,2.6,4,'#813820');oval(c,14,-13,2.6,2.4,'#f1d899');
    for(let i=0;i<3;i++)oval(c,[-10,8,14][i],[1,0,2][i],6-i,2.3,'#eff6ff');
    if(gear){
      // 驿站和冰镜湖南口各留一处收网架，红绳与黑水滩钓竿呼应。
      for(let i=0;i<6;i++){
        const z=i/5;
        bend(c,'#805633a3',1,4+z*34,-16-z*8,19+z*22,-4,12+z*27,2);
        bend(c,'#946040b8',1,5+z*6,-15+z*16,28,-13+z*19,38,-22+z*24)
      }
      line(c,'#4f3727',3.6,40,1,37,-32);line(c,'#cba16e',1.4,39,1,36,-32);
      bend(c,'#63422f',2,2,-17,21,-12,37,-25);
      for(let i=0;i<4;i++){
        const x=8+i*8,y=-16+(2-i)*i;
        oval(c,x,y,2.4,3.5,'#754026');oval(c,x,y-1,2,2.6,i%2?'#d84d2a':'#ffdb95')
      }
      basket(c,39,5,true);
      line(c,'#9f3322',3,37,-30,49,-27,52,-28)
    }
    c.restore()
  }
  function fishing(c,d,t,cold){
    const {dx,dy,tier}=d.n,x=dx*zx,y=dy*zy;
    const side=x>=0?-1:1;
    const a=side*39,b=-4;
    // 冰镜湖两张原画都有渔夫留下的钓竿。沿用原孔，仅加冰缘与浮漂。
    const hole=d.n.id.endsWith('_s10_fish');
    if(!hole)basket(c,a,b,cold);
    const u=x*.49+side*13,v=Math.min(-26,y-7);
    const bx=x+side*19,by=y+Math.sin(t*1.92)*1.25;
    if(!hole){
      bend(c,'#39291c',2.8,a+side*5,-2,a-side*9,-41,u,v);
      bend(c,'#e4b770',1.2,a+side*5-1,-3,a-side*9-1,-42,u,v);
      line(c,tier===1?'#a73c25':'#43647a',2,a,-15,a-side*4,-22);
      bend(c,'#f6e9bbab',.85,u,v,u+side*5,(v+by)*.5+6,bx,by)
    }
    wash(c,bx,by,7.5,2.8,'#d2f0f0a9',.25,5.1);
    oval(c,bx,by-2.5,1.9,4.3,'#563023');oval(c,bx,by-3,1.5,3.3,'#eeead1');
    oval(c,bx,by-5,1.75,2,'#d44428');
    if(!cold){
      wash(c,x,y,23+2*Math.sin(t),8,'#effcec9c',.25,2.83);
      wash(c,x,y+1,27,10,'#9eddd898',3.52,5.65)
    }
    if(hole)for(const k of [-1,1]){
      line(c,'#3a607b8c',1.7,x+k*21,y+3,x+k*32,y+7,x+k*44,y+6,x+k*53,y+10);
      line(c,'#e0f5ffcc',1,x+k*22,y+2,x+k*32,y+6,x+k*44,y+5);
      line(c,'#e9fcff9f',.9,x+k*32,y+6,x+k*33,y+12,x+k*39,y+15)
    }
  }
  // 潜水用的系绳和压绳石。水面有木浮圈，井下按原路延续双股绳。
  function well(c,d,t,low){
    const {a,b}=d;
    const x=a*.22,y=b*.21;
    bend(c,'#0e343d99',4,x,y+2,a*.71,b*.41+7,a,b+3);
    bend(c,'#6c4526',3,x,y,a*.71,b*.41+6,a,b);
    bend(c,'#e2ba78',1.25,x,y-1,a*.71,b*.41+5,a,b-1);
    oval(c,x,y,6.1,3.4,'#443626');oval(c,x,y-2,5.5,3.1,'#957452');
    oval(c,x,y-3,3,1.4,'#504741');
    if(d.dry){
      // 远端只系小浮子，避免引向没有交互的外岸。
      oval(c,a,b,4.6,2.8,'#533421');
      oval(c,a,b-1,3.8,2.4,'#a5ccb6');
      c.translate(x,y);
      for(let j=1;j<4;j++){
        wash(c,0,0,5+j*3.4,2+j*1.9,'#47311d',.1,6.2);
        wash(c,0,-1,5+j*3.4,2+j*1.9,'#e0bc84',.1,6.2)
      }
      line(c,'#285751',4,-10,-5,-15,-2,-15,2);
      line(c,'#91e0d4',1.6,-10,-6,-15,-3,-15,1);
      return
    }
    c.translate(a,b+Math.sin(t*1.43));
    for(let j=0;j<3;j++)wash(c,0,1,22+j*6,9+j*2,'#c0ede78c',.41+j*2,2.6+j*2);
    oval(c,0,2,21,9,'#132e39ac');oval(c,0,0,17,7,'#0e444ae6');
    for(let i=0;i<12;i++){
      const z=i*Math.PI/6,px=Math.cos(z)*17,py=Math.sin(z)*6.8;
      oval(c,px,py,4.9,2.94,'#5c402d',z+1.57);
      oval(c,px,py-1,4.35,2.4,i%3?'#c59051':'#418c87',z+1.57);
      oval(c,px-1,py-2.3,2,1,i%3?'#f4cf90':'#a7f1d4')
    }
    if(!low)drift(c,'air',t,d.i*1.9)
  }
  function cable(c,d){
    const {u,v}=d,m=u*.5,n=v*.5;
    const sx=Math.abs(v)>Math.abs(u)?5:1,sy=sx===1?7:2;
    bend(c,'#0d303e80',5,0,3,m+sx,n+sy+4,u,v+3);
    bend(c,'#183d40',3.6,0,0,m+sx,n+sy,u,v);
    bend(c,'#9c9062',2.1,0,-.4,m+sx,n+sy-.4,u,v-.4);
    bend(c,'#dbca89a8',.75,0,-1,m+sx,n+sy-1,u,v-1);
    if(d.weight){
      oval(c,1,3,12,3.9,'#09394488');
      oval(c,-6,3,7,1.7,'#527f78');
      shape(c,'#507774','#253e43',-7,1,-6,-5,2,-7,8,-3,6,2,-3,3);
      line(c,'#8fa897',1.4,-5,-4,1,-6,6,-4);
      bend(c,'#16373c',3.3,-1,1,2,-8,6,-4);
      bend(c,'#cfbb83',1.6,-1,1,2,-8,6,-4);
      line(c,'#6cb1a7',1.3,-7,2,-2,3,5,2,10,3);
      leaf(c,-8,-5,7.3,1.7,-1.1,'#225f5a','#8bc4a1');
      leaf(c,-12,-3,6,1.8,.65,'#1a5650','#609879')
    }
    c.rotate(Math.atan2(v,u));
    for(let k=0;k<3;k++)line(c,k===1?'#d9dab0':'#448b7e',2,k*2,-2.9,k*2-1,1.9)
  }
  function moor(c,i,t,low){
    oval(c,0,3,19,6,'#082d3e70');
    for(const d of [-1,1]){
      const x=d*(12+(i%3)*1.7);
      oval(c,x,4,6.5,2.5,'#164952');
      oval(c,x,3,5.8,2.1,'#588482');
      oval(c,x-1,2,3.1,.9,'#8abbab')
    }
    shape(c,'#375f5b','#113840',-12,1,-11,-5,-6,-9,6,-9,12,-5,12,2,5,4,-6,4);
    line(c,'#af9a68',1.8,-11,-3,0,0,11,-3);
    line(c,'#62918a',1.4,-12,0,0,3,10,0);
    bend(c,'#578f87',2.4,-14,4,2,6,12,3);
    bend(c,'#8cc4ae',1,-10,3,0,5,7,3);
    oval(c,0,-9,9,4,'#18383c');oval(c,0,-10,8,3.6,'#b4a371');oval(c,0,-10,6,2.3,'#124342');
    for(let k=-1;k<=1;k+=2){
      bend(c,'#2a4646',3,k*6,-10,k*11,-25,k*2,-28);
      bend(c,'#b3a978',1.4,k*6,-10,k*11,-25,k*2,-28)
    }
    oval(c,0,-17,4.2,6,['#c3e797','#ffdb84','#8ee7cb','#6bc3ea','#6cf6ee','#ffca79'][i]);
    oval(c,-1,-19,1.6,2,'#eefff4');
    if(!low){c.translate(8,-15);drift(c,'air',t,i)}
  }

  function rock(c,x,y,r,snow,ore){
    c.save();c.translate(x,y);c.scale(r,r);
    oval(c,0,1,8,3,'#0b213c45');
    shape(c,snow?'#636979':'#726a59','#423f3b',-7,0,-4,-6,1,-8,6,-4,7,1,0,2);
    shape(c,snow?'#a7b5c7':'#a99b7b',null,-7,0,-4,-6,1,-8,2,-5,-3,-3);
    line(c,ore,1.35,-4,-4,-.5,-4.8,1,-2,4,-2.5);
    if(snow)line(c,'#eef5fc',1.9,-5,-6,-1,-8,3,-7);
    c.restore()
  }
  function sprig(c,x,y,tint,wet){
    for(let j=-2;j<=2;j++){
      const a=j*.63;
      leaf(c,x+j*3,y-6+Math.abs(j)*1.6,6.5,1.9,a-1.57,wet?'#29665a':'#495934',wet?'#78b8a5':'#94a457')
    }
    for(let j=-1;j<=1;j++){
      const u=x+j*3,v=y-10+Math.abs(j)*2;
      oval(c,u,v,2.5,2.2,'#4f493e');oval(c,u,v-.7,2.1,1.85,tint);oval(c,u-.55,v-1.25,.8,.7,'#fff1cc')
    }
  }
  function flank(c,d,snow,deep,cold){
    const {skill,tier,dx,dy}=d.n;
    c.translate(dx*zx,dy*zy);c.scale(dx>=0?1:-1,1);
    const tone=deep?'#82b9a0':tier===1?'#ce894a':snow?'#a0d8ef':'#a7b18d';
    if(skill==='mine'){
      // 小脉石向主矿收拢。矿芯由采集层负责，冷却只留灰色脉脚。
      const col=cold?'#86857c':tone;
      line(c,snow?'#4454766b':'#3f3b305c',1.7,1,7,25,4,38,-4,46,-2,59,-4);
      rock(c,43,-2,.56,snow,col);rock(c,31,3,.84,snow,col);
      rock(c,21,6,1.22,snow,col);rock(c,13,10,.56,snow,col);
      if(!cold)line(c,tone,1,27,-1,36,-5,42,-4)
    }else if(skill==='wood'){
      oval(c,16,7,18,4,'#342a204e');
      // 斧痕和散落的树皮，水下为浸水的旧船肋。
      c.translate(23,3);c.rotate(deep?-.48:-.23);
      for(let i=0;i<2;i++){
        const y=i*5;
        line(c,deep?'#204442':'#493024',6,0,y,15-i*6,y);
        line(c,deep?'#537262':'#9c6b43',3.6,0,y-.6,15-i*6,y-.6);
        line(c,deep?'#83a58b':'#deb677',1,1,y-1.6,12-i*6,y-1.6);
        oval(c,0,y,2.5,2.9,deep?'#818668':'#ddaa69');oval(c,.3,y,1.45,1.7,'#715333')
      }
      if(!cold)line(c,'#bd9961',1.8,4,-3,5,7)
    }else{
      oval(c,17,5,13,3,'#3246324b');
      leaf(c,14,5,6,2,-.56,deep?'#155a55':'#56643e','#a7ae6c');
      if(!cold)sprig(c,22,5,tier===1?'#f2c36e':deep?'#b1dcc0':snow?'#d67053':'#aaa3d3',deep);
      else leaf(c,23,3,7,2.6,-.86,'#565d3d','#929466')
    }
  }
  function strand(c){
    for(let j=-3;j<=3;j++){
      const x=j*11,y=3*Math.sin(j*4);
      oval(c,x,y,5.6,2.9,'#32676672');oval(c,x,y-.8,4.7,2.4,j%2?'#928664':'#b2ac87');
      line(c,'#e7d5a4b3',1,x-3,y-2,x+1,y-3)
    }
    bend(c,'#def5d580',1,-45,5,-18,2,4,6);
    bend(c,'#cff7eb8c',1,8,7,29,4,48,5)
  }
  // 西桥头是捆药时落下的花，东桥头是收网用的软木浮子。水里的花叶与岸边呼应。
  function approach(c,d,snow){
    const {phase:a,angle,kind,water,variant}=d;
    const left=Math.sin(a*3)>0?-1:1;
    // 湿靴印在桥面渐干，积雪里只留凹痕。拐角处才放成套渔具和冬果。
    if(!water&&(kind==='bank'&&(variant===1||variant===3)||kind==='roots'&&variant===2)){
      const shade=snow?'#50688b66':'#36473962';
      c.rotate(angle);
      for(let i=-1;i<=1;i++){
        const x=i*16,y=(i?1:-1)*left*3.4+Math.cos(a+i)*1.5;
        oval(c,x,y+1,5.8,2.85,snow?'#fffefdcc':'#b7b28450');
        oval(c,x+1,y,4.1,2.55,shade);oval(c,x-4.5,y,1.65,2,shade);
        line(c,snow?'#718db058':'#263a355c',1,x+1,y-1.8,x+4,y-1)
      }
      return
    }
    if(kind==='ford'&&water){
      const x=left*9;
      wash(c,0,1,24,7,'#c9f6d899',.55,2.41);
      wash(c,x,0,15,6,'#90d5c299',3.58,5.75);
      for(let i=-1;i<=1;i++){
        const u=x+i*9,v=4*Math.sin(a+i*2),r=i?6:9;
        oval(c,u,v+1,r,3.7,'#173e36');oval(c,u,v,r,3.2,i?'#628544':'#96aa56');
        line(c,'#b4cf80',1,u-r*.8,v-.8,u-1,v-2,u+3,v-1.6)
      }
      for(let j=-2;j<=2;j++)oval(c,x+j*2,-5+Math.abs(j),1.9,4,j%2?'#ffba88':'#fff1c5',j*.6);
      oval(c,x,-4,2.5,1.5,'#db822b');
      return
    }
    if(kind==='roots'||kind==='ford'){
      const frost=kind==='roots';
      if(frost){
        // 红果落枝从雪石背风面探出。枝影伏地，果柄与小枝相接，避免树下浮着一串红点。
        const dir=Math.sin(a*3)<0?-1:1,dy=Math.sin(angle)*5+Math.sin(a*2)*4;
        c.scale(dir,1);
        c.scale(.84+.18*Math.cos(a),.96+.23*Math.sin(a));
        oval(c,1,3,18,4,'#47558038');
        bend(c,'#53576959',3,-13,3,-4,2,17,dy+4);
        bend(c,'#594839',1.6,-13,2,-3,-1,17,dy);
        for(let j=variant===3?1:0;j<3;j++){
          const x=j*8-4,y=dy*(x+13)/30,h=6+4*Math.sin(j+a);
          const k=j===1?-1:1;
          line(c,'#524934',1.1,x-3,y,x,y-h,x+3*k,y-h-1.5);
          leaf(c,x-2,y-h*.66,4.5,1.84,.44,'#485338','#aab376');
          leaf(c,x+3,y-1,4.1,1.65,-.4,'#475433','#b7bd88');
          if(j===1&&variant===3)continue;
          oval(c,x+3*k,y-h-1,2.45,2.25,'#783c29');
          oval(c,x+3*k,y-h-1.5,1.84,1.76,'#cd4826');
          oval(c,x+3*k-.6,y-h-2.3,.82,.71,'#ffedcd')
        }
        rock(c,-12,1,.79+Math.cos(a)*.18,true,'#a2b8cf');
        line(c,'#f3f6ffb8',1.6,-10,3,-4,2,1,2.6);
        return
      }
      c.rotate(angle);
      for(let i=variant===3?0:-2;i<=2;i++){
        const x=i*9+Math.sin(a*i)*4,y=Math.sin(a+i*2)*4;
        oval(c,x,y+1.2,5,2,'#493c2f40');
        leaf(c,x,y,4.7,1.9,.54*Math.sin(a*2+i),'#557035','#c4c581');
        if(i%2===0){
          oval(c,x-3,y-1,2.6,2,'#78411f');
          oval(c,x-3,y-2,2.1,1.8,'#ffaf54');
          oval(c,x-3.4,y-2.8,.96,.72,'#fff1c4')
        }
      }
      c.rotate(-angle);
      // 桥面不长草。
      if(d.x< -496){
        const x=left*13,y=5*Math.cos(a);
        if(a<4.6&&variant!==1)sprig(c,x,y,'#ffcf70',false);
        else leaf(c,x,y,8,2.8,-.7,'#506241','#bbca85')
      }
      return
    }
    if(kind==='bank'&&!water&&variant===4){
      oval(c,4,4,14,4,'#4337224b');
      for(let r=4;r<12;r+=3){
        wash(c,0,1,r,r*.53,'#52361e',.2,6.25);
        wash(c,0,0,r,r*.53,'#d7ae6d',.2,6.25)
      }
      bend(c,'#8e5930',1.8,10,2,19,-4,24,1);
      oval(c,17,-.8,4.2,3,'#813415');oval(c,17,-2,3.8,2.2,'#d95431');
      line(c,'#ffeca9',1.6,16,-4,17,-.6);
      return
    }
    if(kind==='chips'){
      c.rotate(angle+Math.sin(a)*.26);
      for(let i=-2;i<=2;i++){
        const x=i*8,y=6*Math.cos(a+i*2.1),k=3+Math.sin(a*2+i)*2;
        line(c,'#54311c88',3.7,x-k,y+2,x+k,y);
        line(c,'#995732',2.8,x-k,y+1,x+k,y-1);
        line(c,'#f2bf75',1.3,x-k,y,x+k-1,y-1.5)
      }
      if(variant%2===0)bend(c,'#c0864a',2,-7,-1,-3,-10,7,-7);
      return
    }
    if(kind==='copper'){
      c.scale(.85+.2*Math.cos(a),.85+.2*Math.cos(a));
      c.translate(0,Math.sin(a)*3);
      rock(c,-15,3,.76,snow,'#b4784b');
      if(variant%2===1)rock(c,10,4,.87,snow,'#cf793c');
      rock(c,0,-1,variant===2?1.5:1.18,snow,'#f6a858');
      line(c,'#734222',2.6,-5,-1,-1,-4,5,-4,8,-6);
      line(c,'#ffd290',1.15,-5,-2,-1,-5,4,-5);
      return
    }
    c.rotate(angle);
    const y=left*(variant===0?6:3);
    if(variant===2&&!water){
      line(c,'#5e4130b8',2,-17,0,0,7,18,-2);
      for(let j=-2;j<=2;j++){
        const x=j*6,v=6-Math.abs(j)*2;
        line(c,'#735035b3',1,x,v,x+4,v+4,x+8,v-1);
        line(c,'#dbc98db0',1,x,v+1,x-2,v+4,x+5,v+8);
      }
    }
    if(water)wash(c,0,2,24,6,'#d6f2d982',.2,2.71);
    bend(c,'#22393360',3,-21,2,-6,y*1.8+3,22,-1);
    bend(c,'#73502f',1.8,-21,0,-6,y*1.8,22,-3);
    bend(c,'#edcb90',.85,-21,-.7,-6,y*1.8-.7,22,-3.7);
    for(let i=-1;i<=(variant===2?0:1);i++){
      const x=i*11,v=(i?y*.66:y*.9)-1-i;
      oval(c,x,v+.8,4.8,3.6,'#4f3923');
      oval(c,x,v,4.2,2.9,i?'#e5bb76':'#b74029');
      line(c,'#ffebbe',1.4,x-1,v-2.4,x,v+2);
      oval(c,x+1.5,v-1,1,.75,'#fff1ce')
    }
  }
  function marks(c,d,t,snow,rest){
    const {kind,phase:a,angle}=d;
    c.rotate(angle);
    if(kind==='sled'){
      const r=Math.sin(a)*4;
      for(const s of [-1,1]){
        const y=7*s;
        bend(c,'#8f9db033',5.1,-36,y+r,0,y-r,37,y+r);
        bend(c,'#54617a56',1.6,-34,y+r,0,y-r,34,y+r);
        bend(c,'#fbfdffb5',1,-30,y+r*.8+1.4,0,y-r*.88+1.4,32,y+r*.86+1.4)
      }
      if(!rest)for(let j=0;j<3;j++){
        const y=j%2?2:-2,x=j*12-12;
        oval(c,x,y,3.6,1.6,'#53637d61',j%2 ? .21 : -.2);
        oval(c,x+4,y,1.4,1.32,'#53637d75')
      }
    }else if(kind==='wake'){
      // 暗水上只留细涟漪与小鱼，顺游向过渡到下一处滩头。
      const v=Math.sin(t*1.5+a)*2;
      for(let i=0;i<3;i++){
        const x=i*10-12,y=4*Math.cos(a+i)+v;
        oval(c,x,y,6-i,1.8,'#183e4294');line(c,'#acd2bcad',1,x-1,y-1,x+3,y-1);
        line(c,'#29594dad',1,x-7,y-2,x-4,y,x-7,y+2)
      }
      bend(c,'#d5f4e280',1,-24,-7,32,-13,26,0)
    }else if(kind==='shale'){
      rock(c,-14,2,.53,snow,'#a9b3ac');rock(c,2,-1,1,snow,'#b19572');rock(c,11,2,.7,snow,'#b9b8a2')
    }else if(kind==='bark'){
      for(let i=0;i<6;i++){
        const x=i*7-17,y=Math.sin(i*3+a)*5;
        line(c,'#55381e95',2.8,x-3,y,x+3,y-1);
        line(c,snow?'#cd9256':'#deb46f',1.4,x-4,y-1,x+3,y-2)
      }
    }else if(kind==='creek'||kind==='net'){
      bend(c,'#6d654783',1.3,-19,2,1,10,17,-4);
      for(let j=-1;j<2;j++){
        oval(c,j*9,3-j*1.5,3,2.6,'#6d533d');
        oval(c,j*9,2-j*1.5,2.65,2,j?'#e2c388':'#ae4328')
      }
    }else{
      for(let i=0;i<5;i++){
        const x=i*8-15,y=Math.sin(a+i*4)*4;
        leaf(c,x,y,4.6,1.64,.5*Math.cos(a+i),snow?'#766f48':'#687442','#c1b970');
        if(i%2===0)oval(c,x+3,y-1,2,1.2,snow?'#b45536':'#f2c977')
      }
    }
  }

  function draw(c,g,key,layer,quiet,hw,hh){
    const sites=layer.sites??(layer.sites=survey(key,layer.nodes));
    const snow=key==='snow'||key==='lake',deep=key==='deep';
    const book=khEco.read(CH).gather,now=Math.max(khEco.now(),book.at||0);
    const progress=khEco.get('gather')?.progress;
    let seen;
    const scale=VIEW.z/zx,combat=g.zones?.length||g.player?.combat;
    for(const d of sites){
      if(Math.abs(d.x-CAM.x)>hw+180||Math.abs(d.y-CAM.y)>hh+280)continue;
      const {kind,n}=d;
      // 18 级起祭坛中央优先响应凶水泽组队，不能把副本门口画成可直接下潜。
      if(kind==='well'&&(d.i===3&&QL.state.main<15||d.i===4&&!QL.state.extras.w_zhenyuan||d.i===5&&(QL.state.main<18||CH.lv>=18)))continue;
      if(d.short&&!QL.state.depths[4])continue;
      const cold=n&&book.ready?.[n.id]>now;
      if(quiet&&(d.skip||kind==='wake')||cold&&d.skip)continue;
      const [x,y]=W2S(d.x,d.y);
      const margin=scale*(kind==='cable'||kind==='well'?163:kind==='resource'?127:57);
      if(x< -margin||y< -margin||x>LW+margin||y>LH+margin)continue;
      // 每帧每种可见资源只读一次导师进度，尊重旧档保级。未装配导师的分支仅按已学技能显示。
      let other=false,locked=false;
      if(n){
        seen??={};
        const level=progress&&(seen[n.skill]??=progress(CH,n.skill));
        other=level?!level.learned:!book.skills?.includes(n.skill);
        locked=level&&n.tier>level.tier
      }
      const t=quiet?0:g.t;
      c.save();c.translate(x,y);c.scale(scale,scale);c.lineJoin='round';c.lineCap='round';
      c.globalAlpha*=combat ? .33 : cold ? .44 : .94;
      // 只调整路肩痕迹的强弱，学习门槛与可采判定仍完全由采集模块处理。
      if(other)c.globalAlpha*=d.approach ? .26 : .58;
      else if(locked)c.globalAlpha*=.32;
      if(kind==='resource'){
        const rest=cold||locked||other;
        if(n.skill==='fish')fishing(c,d,t,rest);
        else flank(c,d,snow,deep,rest)
      }else if(d.approach)approach(c,d,snow);
      else if(kind==='well')well(c,d,t,quiet);
      else if(kind==='cable')cable(c,d);
      else if(kind==='moor')moor(c,d.i,t,quiet);
      else if(kind==='timber')timber(c);
      else if(kind==='rack'){
        if(g.player&&Math.abs(g.player.x-d.x)<42&&Math.abs(g.player.y-d.y)<78)c.globalAlpha*=.35;
        rack(c,d.dir,t,d.high,d.gear)
      }else if(kind==='strand'){c.rotate(d.angle);strand(c)}
      else marks(c,d,t,snow,quiet||cold);
      c.restore()
    }
  }
  return {draw}
})();
