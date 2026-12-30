// 正式秘境的近景层。点位沿用各图地表坐标，全部是贴地小物或掠过地面的生物。
// 场景已提供高大的可遮挡物、雪、秋叶及灯火。这里不再摆一套立件，也没有交互和产出。
khEco.add('north',(()=>{
  // 每组为 [横坐标, 纵坐标, 尺度]。负尺度只翻转构图，落点不变。
  const snow={
    // 砾滩、沉船和回水湾。冰鳟只在有足够水深的水道巡游。
    trout:[[628,1827],[933,1816,-.87],[517,1689],[1060,1708],[1245,1556,-1],[249,1598,-.87]],
    sedge:[[716,1884,.86],[809,1845,-.63],[866,1876],[372,1777,-1],[424,1603,.79],
      [718,1682],[812,1699,-.81],[957,1643],[1196,1782,-.92],[1356,1477],[310,1452,-.87],[887,1558]],
    // 破冰沿冰牙、洞口和背阴坡分布，谷心的索桥、祭坛和阶面保持原样。
    ice:[[321,1537,-1],[643,1474],[731,1575,-.8],[911,1440,.9],
      [289,1160,-.9],[443,1102],[535,1111,-.78],[178,1078],[124,882,-.8],[313,815],[407,848,-.83],
      [257,749,.66],[413,752,-1],[552,725],[634,794,-.68],[796,642,-.87],[893,710],[978,752,-.82],
      [1028,1099],[1161,1077,-1],[1378,1079],[1307,812,-.81],[1275,773,.68],[355,382,-1],
      [457,471,-.87],[508,299,.7],[712,561,.73],[1058,467,-.83]],
    // 兽迹从松下斜穿积雪。碎羽留在天门、凤台外沿和风口。
    tracks:[[399,1324],[219,1234,-.92],[492,754,-.8],[671,704],[1112,1347,-1],[1057,733],
      [387,452,-.78],[523,410],[994,422,-.8],[1149,480]],
    feather:[[667,528],[842,472,-1],[940,455,-.86],[522,311],[1024,312,-1],[567,216,.9],[972,252,-1]],
    drift:[[405,1252],[552,1170],[982,1211],[1183,1259],[143,1032],[349,848],[552,805],[740,720],
      [985,722],[1157,836],[1412,1011],[740,546],[358,415],[1150,457],[614,298],[972,206]]
  };
  const ruins={
    // 外城两扇门里已有狮、火盆和立柱。树下的落叶只留在路肩和根旁。
    ginkgo:[[1067,1878,-.87],[1145,1938],[858,1861],[1245,1855,-1],[1053,1618],[977,1624,-.78],
      [689,1849],[541,1759,-.6],[471,1736,.63],[243,1538],[161,1490,-.74],[148,1232],[229,1265,-1],
      [262,1405,-.71],[469,1180],[513,1127,-.85],[1456,1794],[1497,1765,-.82]],
    maple:[[951,1906],[888,1927,-.73],[169,1449],[312,813,-1],[414,377,.47],[319,368,-.68],[246,360,.49],
      [591,900,-.94],[660,716],[833,1471,-1],[1786,1536,-.93],[1814,1153]],
    // 碎瓦顺着广场与旧石路的边缝延伸到观星殿。
    tile:[[963,1842],[1100,1817,-.78],[766,1766,-.88],[1289,1764],[936,1667,-.78],[634,1579],
      [489,1388,-1],[431,1230],[514,1033,-.84],[502,767],[419,841,-.82],[738,1422,-1],
      [1424,854],[1616,736,-.71],[883,1108],[1168,1105,-.88],[1103,1208],[971,1013,-.8],[1061,969]],
    // 苔草只在墙根、土肩和石缝生长，避开烛龛、砖心和刻纹。
    moss:[[874,1700],[330,1726,-.96],[160,1256],[111,1348,-.76],
      [294,1341,.62],[183,1115,-.91],[310,865],[419,715,-.73],[145,509,-1],[155,469,.72],
      [375,449,-.84],[605,759],[817,1024,-1],
      [1540,483],[1405,676,-.96],[1786,459,-1],[1698,849],[1703,1106,-.77]],
    // 留出矿车轨道、撞墙判定与吊桥桥面。晶片是暗色碎屑，没有采集光柱。
    amethyst:[[466,440],[514,356,-1],[665,358],[597,205,-.81],[736,238],[1317,130,-1],
      [1394,192],[785,442,-.86],[843,539],[912,450,-1],[1018,475,.78],[977,583,-1],[1103,561],
      [1366,465,-.74],[1444,316,-1],[1486,550],[696,570]],
    hoof:[[1830,487,-.94],[1674,476],[1797,1258,-.95],[1810,1410],[1573,1613,-1]],
    straw:[[1611,446],[1705,451,-1],[1809,456],[1901,450,-.9],[1730,887],[1776,978,-.82],
      [1753,1285],[1694,1391,-1],[1832,1388],[1371,1710,-.76]],
    moth:[[1058,1871],[1003,1630],[549,1752],[194,1257],[248,1419],[289,825],[296,364],[626,902],
      [1435,1781],[1776,1515],[1571,464],[1685,886],[1830,1170],[917,1137],[1121,1141]]
  };

  // 绘制一次就能复用的小块纹理。每类四种疏密，共用同一套日照方向。
  // 只在第一次入镜时建图，四倍采样与正式地图地表分片一致，不读战斗随机数。
  const stamps=new Map();
  function patch(kind,variant){
    const key=kind+variant;
    if(stamps.has(key))return stamps.get(key);
    const im=document.createElement('canvas');
    im.width=kind==='tracks'||kind==='hoof'?208:144;im.height=104;
    const b=im.getContext('2d');
    b.translate(im.width/2,60);b.scale(4,4);b.lineCap='round';b.lineJoin='round';
    let seed=421+variant*109+kind.charCodeAt(1);
    const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    function oval(x,y,w,h,color,angle=0){
      b.beginPath();b.ellipse(x,y,w,h,angle,0,TAU);b.fillStyle=color;b.fill()
    }
    function fill(color,...p){
      b.beginPath();b.moveTo(p[0],p[1]);
      for(let i=2;i<p.length;i+=2)b.lineTo(p[i],p[i+1]);
      b.closePath();b.fillStyle=color;b.fill()
    }
    function line(x,y,u,v,color,w=.24){
      b.beginPath();b.moveTo(x,y);b.lineTo(u,v);b.lineWidth=w;b.strokeStyle=color;b.stroke()
    }
    function shade(x,y,w,h){
      for(let i=1;i<=4;i++)oval(x+.35,y+.44,w*(.46+.14*i),h*(.46+.14*i),'#19132320')
    }
    // 压雪、分趾蹄印。印迹间距有缓急，下缘露一条受光的凹边。
    if(kind==='tracks'||kind==='hoof'){
      const frost=kind==='tracks';
      for(let i=0;i<6;i++){
        const x=-18+i*7.1+rnd(),y=(i-2.5)*(variant%2?1.25:-1.1)+Math.sin(i+variant)*1.2+(i%2?1.6:-1.6);
        b.save();b.translate(x,y);b.rotate(variant%2?.22:-.19);
        b.globalAlpha=.51+rnd()*.38;
        for(let j=0;j<(frost?4:2);j++){
          const u=frost?(j===3?-.6:.72):.04,v=frost?(j===3?0:(j-1)*.84):(j?-.78:.78);
          const w=frost?(j===3?.8:.5):1.64,h=frost?(j===3?.99:.37):.6;
          const a=frost?(j-1)*.18:(j?1:-1)*.22;
          // 兽栏硬地只沾泥迹，驿道松土与雪面才压出有亮边的凹痕。
          if(!frost&&variant<2){
            oval(u,v,w*.86,h,'#4533288b',a);
            oval(u+.32,v-.24,w*.66,h*.52,'#7757399e',a);
            continue
          }
          oval(u+.23,v+.27,w,h,frost?'#e2f5fb83':'#efc98e70',a);
          oval(u,v,w,h,frost?'#23395495':'#39251d94',a);
          oval(u-.12,v-.19,w*.8,h*.57,frost?'#2337527a':'#28161b77',a)
        }
        b.restore()
      }
    }else if(kind==='sedge'||kind==='straw'||kind==='moss'){
      const cold=kind==='sedge',green=kind==='moss';
      const lean=rnd()-.5;
      for(let j=0;j<5;j++){
        const x=(j-2)*(3+rnd()*1.3),y=rnd()*4-2+x*lean*.55;
        const s=(j===2?1:j===0||j===4?.4:.72)*(.7+rnd()*.38);
        shade(x,y,5*s,1.7*s);
        if(green)for(let i=0;i<37;i++){
          const u=x+(rnd()-.5)*9*s,v=y+(rnd()-.5)*3.3*s;
          oval(u,v,.8,.52,'#2d371f9b');
          oval(u-.21,v-.29,.62,.43,rnd()<.34?'#c7bc5d9f':'#738035da')
        }
        for(let i=0;i<17;i++){
          const dx=(rnd()-.45+lean*.36)*9*s,dy=green?-rnd()*3.6*s:cold?-(1+rnd()*6)*s:(rnd()-.5)*6;
          const u=cold||green?x+dx*.31+rnd()*1.6-1:(rnd()+rnd()-1)*10;
          const v=cold||green?y+rnd()*1.25:(rnd()+rnd()-1)*5+lean*u*.4;
          const tip=u+dx,top=v+dy;
          const mid=cold?(rnd()<.6?'#60787b':'#869c94'):green?'#77843a':(rnd()<.5?'#c39045':'#99673a');
          const lit=cold?'#e3efdf':green?'#ccd066':'#ffdc88';
          fill(green?'#263824af':'#39232891',u-.38,v+.3,u+.4,v+.3,tip+.17,top+.12);
          const mx=u+dx*.4,my=v+dy*.68;
          if(cold||green){
            fill(mid,u-.32,v,mx-.27,my,tip,top,mx+.25,my,u+.27,v);
            line(mx-.12,my,tip,top,rnd()<.6?lit:mid,.16)
          }else line(u,v,tip,top,rnd()<.22?lit:mid,.22);
          if(cold&&dy< -4.1&&i%3===0){
            oval(tip,top,.44,1.12,'#c7ae7f',Math.atan2(dx,-dy));oval(tip-.2,top-.44,.3,.65,'#e9deb1')
          }
          if(green&&dy< -1.9&&i%4===0){
            oval(tip,top,.72,.46,'#dac3bc');oval(tip-.2,top-.24,.32,.26,'#fff5d1')
          }
        }
      }
    }else if(kind==='maple'||kind==='ginkgo'){
      const fan=kind==='ginkgo';
      for(let i=0;i<27;i++){
        const x=(rnd()+rnd()-1)*14,y=(rnd()+rnd()-1)*5.5,k=.42+rnd()*.72;
        shade(x,y,1.97*k,.82*k);
        b.save();b.translate(x,y);b.scale(k,k*.59);b.rotate(rnd()*TAU);
        const top=fan?(rnd()<.4?'#df982d':'#eebd38'):(rnd()<.5?'#b7401c':'#df6b1c');
        const lit=fan?'#ffe57f':'#ffb43f';
        line(0,.4,0,1.76,'#926035',.19);
        fill(top,...(fan?[-.2,.46,-1.78,-.54,-1.45,-1.49,-.4,-1.93,0,-.87,.18,-1.85,1.27,-1.53,1.82,-.68,.07,.56]:
          [0,.71,-2,.31,-1.27,-.23,-1.79,-1.64,-.56,-1,0,-2.42,.6,-.99,1.78,-1.29,1.24,-.22,1.8,.26]));
        fill('#75332557',0,.65,.22,-1.77,1.4,-.42);
        line(0,.5,-1.22,-1.04,lit,.19);line(0,.4,.56,-1.58,lit,.14);b.restore()
      }
    }else if(kind==='feather'){
      // 纤细的羽轴和两侧错开的冰蓝、暗金覆羽。
      for(let i=0;i<3;i++){
        b.save();b.translate(i*7-7,rnd()*6-3);b.rotate(rnd()*.8-.5);
        const k=i===1?1:.61;b.scale(k,k);shade(0,0,6.3,1.5);
        for(let j=0;j<23;j++){
          const x=j*.37-4,h=Math.sin(j*.141)*1.85;
          line(x,0,x+1.5,-h,rnd()<.33?'#ffe596':'#deb46d',.46);
          line(x,0,x+1.7,h,rnd()<.45?'#77bcdb':'#467b9e',.49)
        }
        line(-6,0,5,0,'#fff1c1',.27);b.restore()
      }
    }else{
      // 板岩断面、薄冰和矿渣。嵌金残片的纹理嵌在断面内，避开亮色拾取提示。
      const ice=kind==='ice',gem=kind==='amethyst';
      const [dark,side,face,rim]=ice?['#293a53','#527293','#89b9cf','#d6f3fa']:
        gem?['#2f233f','#653f78','#9463ad','#d8abf4']:['#372831','#5d4742','#887364','#dfbb73'];
      const slope=rnd()*.38-.19;
      for(let i=0;i<27;i++){
        const big=i<3,x=big?(i-1)*5+rnd()*3-2:(rnd()-.5)*25,y=(rnd()-.5)*6+x*slope;
        const w=big?1.62+rnd()*1.85:.26+rnd()*.89;
        const h=w*(.37+rnd()*.4),t=w*(.14+rnd()*(gem?.66:.26));
        shade(x,y,w*1.25,h);
        b.save();b.translate(x,y);b.rotate((rnd()-.5)*.94);
        const a=w*(rnd()-.73),u=w*(rnd()-.36),edge=h*(.28+rnd()*.5);
        fill(dark,-w,-t,a,-h-t,w,-t,w*.73,h*.42,u,h,-w*.8,h*.51);
        fill(side,-w,-t,u,h-t-.1,u,h,-w*.8,h*.51);
        fill(face,-w,-t,a,-h-t,w,-t-edge*.55,w*.68,edge-t,u,h-t,-.72*w,edge-t);
        fill(rim+'68',-w,-t,a,-h-t,w*.46,-edge-t,u,h-t);
        if(gem||ice){
          fill(side+'ae',a,-h-t,w,-t-edge*.55,w*.68,edge-t);
          line(a,-h-t,u,h-t,rim+'a0',.14);
          line(-w,-t,a,-h-t,rim,.19);
          line(w*.7,edge-t,u,h-t,rim+'ac',.12)
        }else if(big){
          line(-.44*w,.21*h-t,a*.31,-.68*h-t,rim,.24);
          line(-.15*w,.48*h-t,.36*w,-.48*h-t,rim,.13)
        }
        if(big)for(let j=0;j<24;j++){
          const p=rnd()-.5;
          oval(p*w,(rnd()-.5)*h*.9-t,.08+rnd()*.23,.094,rnd()<.6?rim+'88':dark+'71',p)
        }
        b.restore()
      }
    }
    stamps.set(key,im);return im
  }

  function trout(c,t){
    for(let i=0;i<3;i++){
      const a=t*.45-i*.57;
      c.save();c.translate(Math.sin(a)*13,Math.sin(2*a)*3+(i-1)*3.2);
      c.rotate(Math.atan2(6*Math.cos(2*a),13*Math.cos(a)));
      const k=i===0?1:.7;c.scale(k,k);
      const tail=Math.cos(t*6+i)*.9;
      c.beginPath();c.moveTo(4,0);c.quadraticCurveTo(2,-2.4,-3,tail);
      c.lineTo(-5,tail-1.2);c.lineTo(-4.6,tail+1.4);c.lineTo(-3,tail+.25);
      c.quadraticCurveTo(2,2.34,4,0);c.fillStyle='#052338bd';c.fill();
      c.beginPath();c.moveTo(3.2,-.32);c.quadraticCurveTo(2,-1.01,-2,tail);
      c.lineWidth=.38;c.strokeStyle='#9adcc7ac';c.stroke();c.restore()
    }
    const r=t*.42%1;
    c.beginPath();c.ellipse(-6,2,2+r*8,.8+3*r,0,.14,2.48);c.strokeStyle='#b5eeec77';
    c.globalAlpha*=Math.sin(r*Math.PI);c.lineWidth=.31;c.stroke()
  }
  function moth(c,t){
    const x=Math.sin(t*.92)*9,y=Math.sin(t*1.93)*2.8;
    c.fillStyle='#24142040';c.beginPath();c.ellipse(x+1,y+2,1.5,.6,0,0,TAU);c.fill();
    c.translate(x,y-3+Math.cos(t*2.6)*.87);c.rotate(.53*Math.sin(t*1.1));
    const wing=.44+.55*Math.abs(Math.sin(t*8));
    c.scale(wing,1);
    for(let i=-1;i<=1;i+=2){
      c.beginPath();c.moveTo(0,.35);c.quadraticCurveTo(i*5,-4,2.7*i,.27);
      c.quadraticCurveTo(1.8*i,2.3,0,.35);c.fillStyle='#ffdd87';c.fill();
      c.lineWidth=.43;c.strokeStyle='#80411e';c.stroke()
    }
  }
  function drift(c,t){
    // 贴坡的薄雪只掠过几步，线条顺风消散。
    for(let i=0;i<7;i++){
      const a=(t*.29+.37*i)%1,x=15-a*30,y=Math.sin(2*i+a*4)*3+i*.7-3;
      c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x-3,y+.5,x-5-i*.67,y-.53);
      c.lineWidth=.2+.42*(i%3);c.strokeStyle='rgba(208,239,252,'+(.23*Math.sin(a*Math.PI))+')';c.stroke()
    }
  }

  const moving={trout,moth,drift};
  function prepare(map){
    const items=[];
    for(const [kind,points] of Object.entries(map))for(const [x,y,size=1] of points){
      const phase=(x*23+y*11)%97;
      items.push({kind,x,y,size,phase,animate:moving[kind]})
    }
    return items
  }
  const fields={tiangui:prepare(snow),ruins:prepare(ruins)};
  // 林床和岩缝依附原图的崖肩及立件，保留中间完整的路面。顺序为
  // 图块（银杏、红枫、积雪、层岩）、中心点、宽高和压色后的不透明度，负宽镜像。
  const banks={
    ruins:[
      // 祭坛弯道。用连续斜坡连起西北碎岩、银杏和东崖，留出灯前和树南的亮路。
      [3,460,1698,-101,79,.72],[3,515,1729,-117,49,.86],[0,518,1738,-107,61,.95],
      [0,584,1740,61,31,.52],[3,392,1755,47,27,.51],
      [1,653,1841,-56,32,.64],[3,287,1671,-48,37,.61],
      [0,201,1522,84,56,.81],[1,149,1436,67,41,.77],[0,193,1216,-168,70,.67],
      [3,501,1154,43,65,.58],
      // 西壁枫林沿旧矿口的裂隙连成一片，前缘深浅错开，不在每棵树下排同样的叶堆。
      [3,299,300,98,58,.64],[1,297,330,-111,62,.88],[1,363,337,149,93,.9],
      [3,379,354,-79,48,.48],[1,268,803,90,57,.89],[3,336,860,91,77,.57],
      [1,798,1453,-77,38,.84],
      // 外城留出门楼与石狮之间的视线，驿道从车轮往外过渡到荒草和石屑。
      [3,987,1586,113,63,.58],[0,1017,1597,-117,51,.72],
      [0,1465,1778,75,40,.72],[3,1332,1696,-68,38,.59],
      [3,1664,1510,70,49,.71],[1,1795,1509,81,38,.72],
      [3,1861,1376,-75,39,.43],[1,1840,1146,-75,50,.89],[3,1751,970,-54,49,.66],
      // 零散晶簇顺暗河的矿脉生长，避开矿车轨道和破墙线。
      [3,614,191,-86,38,.51],[3,718,113,99,52,.56],[3,764,242,-58,36,.50],
      [3,1301,115,-75,48,.53],[3,926,441,-64,29,.42],
      [3,1019,587,112,46,.49],[3,1031,463,65,32,.46],[3,1333,448,-69,41,.43],
      [3,1442,299,64,44,.61],[3,1420,671,-58,37,.56],[3,1785,355,79,48,.52]
    ],
    tiangui:[
      // 冰脊关。裸露岩面沿同一斜向延伸，积雪只在松根和坡背堆起。
      [3,178,1302,78,54,.61],[2,170,1305,-61,32,.60],[3,327,1319,74,57,.62],
      [2,322,1325,69,37,.69],[3,382,1274,-72,37,.62],[3,489,1334,129,80,.61],
      [2,470,1345,-100,51,.73],[3,523,1291,57,34,.62],[3,278,1194,-72,33,.55],
      [2,304,1147,78,32,.45],[3,451,1077,68,30,.48],[2,520,1088,-65,29,.49],
      // 冰窟外的风口、天门两侧山肩与阶下。
      [3,328,775,110,48,.59],[2,285,779,68,29,.46],[2,383,738,-83,41,.49],
      [3,520,707,-110,47,.63],[2,528,716,71,35,.68],[2,258,654,-48,35,.60],
      [3,638,666,-101,54,.56],[2,656,657,-70,36,.73],[2,820,636,67,29,.51],
      [3,987,733,114,64,.61],[2,1004,720,60,36,.65],[2,335,368,-77,33,.46],
      [3,432,472,80,39,.60],[2,428,480,-83,32,.64],
      // 东侧松林和海口潮线，沉船落在碎岸上，岸与小鱼之间保留浅色水线。
      [3,1234,1133,-126,62,.49],[2,1233,1131,104,49,.69],[3,1135,1348,-103,98,.59],
      [2,1126,1321,-68,34,.69],[2,1161,1371,87,40,.64],[3,934,1420,68,36,.65],
      [2,935,1422,-53,26,.57],[3,267,1449,-106,38,.52],[3,679,1585,104,36,.60],
      [3,354,1764,-63,32,.38],[3,694,1855,63,23,.31],[3,842,1857,-54,19,.24]
    ]
  };

  // 四种林床共用一张透明图。跟随秘境首次入镜解码，使用原图的俯视比例。
  // 背景与树冠分层，遮挡时只有前景树冠淡出。低画质也保留树根的依托。
  // 只在解码后做一次局部压色，让枯叶落在暖色土里，积雪受峡谷的冷色天光。
  function settle(img){
    const layer=document.createElement('canvas');
    layer.width=960;layer.height=640;
    const b=layer.getContext('2d');
    b.drawImage(img,0,0);
    for(let i=0;i<4;i++){
      const x=(i%2)*480,y=(i>>1)*320;
      b.save();b.translate(x,y);
      b.globalCompositeOperation='source-atop';
      b.fillStyle=['#59361321','#6035211c','#335e863f','#39353538'][i];
      b.fillRect(0,0,480,320);
      // 两段投影顺着岩脉排开，给立件和石缝之间留下软边。
      b.globalCompositeOperation='destination-over';
      for(const side of [-1,1]){
        b.save();
        b.translate(240+side*85,160-side*(i===3?54:i===1?28:14));
        b.scale(154,i===1?79:103);
        const shade=b.createRadialGradient(0,0,.1,0,0,1);
        shade.addColorStop(0,['#34261aad','#37221d99','#c2d9e583','#24293694'][i]);
        shade.addColorStop(1,i===2?'#afcadb00':'#30233400');
        b.fillStyle=shade;b.fillRect(-1,-1,2,2);b.restore()
      }
      b.restore()
    }
    return layer
  }
  let groundArt,groundLayer;
  function undergrowth(c,id,ox,oy,z,dest,X,Y){
    if(!groundArt){
      groundArt=new Image();
      groundArt.src='data:image/webp;base64,@@base64(economy/north/banks.webp)@@'
    }
    if(!groundArt.complete||!groundArt.naturalWidth)return;
    if(!groundLayer)groundLayer=settle(groundArt);
    c.save();
    const alpha=c.globalAlpha;
    if(dest){
      // 寻路环在基础地形上，不能被贴地纹理覆盖。
      c.beginPath();c.rect(0,0,LW,LH);
      const dx=ox+(dest.x-X)*VIEW.z,dy=oy+(dest.y-Y)*VIEW.z;
      c.moveTo(dx+12*z,dy);c.ellipse(dx,dy,12*z,8*z,0,0,TAU);c.clip('evenodd')
    }
    for(const row of banks[id]){
      const [kind,u,v,width,height,opacity]=row;
      const x=ox+u*z,y=oy+v*z,w=Math.abs(width)*z,h=height*z;
      if(x+w/2<0||x-w/2>LW||y+h/2<0||y-h/2>LH)continue;
      c.save();c.translate(x,y);
      if(width<0)c.scale(-1,1);
      c.globalAlpha=alpha*opacity;
      c.drawImage(groundLayer,kind%2*480,(kind>>1)*320,480,320,-w/2,-h/2,w,h);
      c.restore()
    }
    c.restore()
  }
  function draw(c,g){
    if(typeof Image!=='function'||!g?.tk||!g.tw||!g.player||(g.dgId!=='tiangui'&&g.dgId!=='ruins')||HUD.mapBig)return;
    const a=khAtlas(g);
    if(!a||a.loading)return;
    const [X,Y]=a.xy(0,0),[next]=a.xy(1,0),step=next-X;
    const [ox,oy]=W2S(X-SX,(Y-SY)/KY),z=VIEW.z*step;
    const left=-ox/z-28,right=(LW-ox)/z+28,top=-oy/z-17,bottom=(LH-oy)/z+17;
    const p=g.player,px=(p.x+SX-X)/step,py=(p.y*KY+SY-Y)/step;
    const dest=g.tw.destination,busy=g.pull||p.combat,low=FX.low;
    undergrowth(c,g.dgId,ox,oy,z,dest,X,Y);
    let budget=3;
    for(const item of fields[g.dgId]){
      const {x,y}=item;
      if(x<left||x>right||y<top||y>bottom)continue;
      const {animate,phase,size,kind}=item;
      if(animate&&(busy||low||!budget))continue;
      if(low&&phase%3===1)continue;
      // 目标环由底图绘制，须主动让开。人物和战斗预警在这一层之后绘制。
      if(dest&&Math.abs((dest.x-X)/step-x)<32&&Math.abs((dest.y-Y)/step-y)<23)continue;
      const d=(px-x)**2+(py-y)**2;
      if(animate&&d<32*32)continue;
      c.save();
      c.translate(ox+x*z,oy+y*z);
      c.scale(size*z,Math.abs(size)*z);
      if(animate){
        budget--;c.globalAlpha*=.88;animate(c,NOW+phase)
      }else{
        const im=patch(kind,kind==='hoof'?(y<700?0:2)+phase%2:phase%4);
        c.globalAlpha*=(busy?.39:.84)*(.45+.55*Math.min(1,d/625));
        c.drawImage(im,-im.width/8,-15,im.width/4,im.height/4)
      }
      c.restore()
    }
  }
  return {draw}
})());
