// 青岚泽和幽都山。只提供地物与站位，交互、刷新和采集物本体由 gather / art 负责。
khEco.add('field23',(()=>{
  const empty=Object.freeze([]),cache=new Map();
  const zx=.85,zy=.85*.62;

  // 同一连续地图共用一张表。切换地名不卸载邻区，云上分离的院落则各自索引。
  function scene(g){
    if(g?.kind!=='field'||g.ks||g.pine)return '';
    if(!g.ridge)return g.ql&&g.zone?.id==='marsh'?(g.ql.sub?'deep':'marsh'):'';
    if(g.zone?.id!=='youshan'||g.ridge.passing||Ridge.Flight.active)return '';
    if(!g.ridge.cloud)return 'snow';
    switch(g.ridge.id){
      case 's10':case 's04':return 'lake';
      case 's13':return 'deck';
      case 'street':case 'forge':case 'wharf':return g.ridge.id;
      default:return ''
    }
  }

  // 地表按 864×400 底图脚点标注。水下按房间中心的世界偏移，云上按画稿全局坐标。
  // 最后两列都是装饰相对站位的画稿偏移。命名与数组顺序、场景创建次数、角色进度无关。
  function make(key){
    const nodes=[],details=[];
    function place(area,u,v){
      if(key==='marsh')return QXY(area,u,v);
      if(key==='snow')return Summit.QXY(area,u,v);
      if(key==='deep'){
        const p=QDeep.point(area);
        return {x:p.x+u,y:p.y+v}
      }
      return {x:u/zx,y:v/zy}
    }
    function spot(area,skill,tier,u,v,du=0,dv=0){
      const {x,y}=place(area,u,v);
      nodes.push(Object.freeze({id:'field23_'+key+'_'+area+'_'+skill,skill,tier,x,y,dx:du/zx,dy:dv/zy}))
    }
    function habitat(area,...groups){
      for(const [kind,u,v,scale=1] of groups){
        const {x,y}=place(area,u,v);
        details.push({kind,x,y,scale,phase:Math.abs(x*.039+y*.057)%6.28})
      }
    }

    if(key==='marsh'){
      // 长桥和古城在栏内下竿，水寨与渡口留出人流。深水湾、龙眠潭只留游鱼。
      // 鱼漂与提竿触点一起移到灯柱右前方的水面，站位保留在栏内。
      spot('bridge','fish',1,352,146,-23,-65);
      spot('seal','wood',1,217,318,-18,12);
      spot('star','fish',1,194,122,-41,-6);
      spot('reed','herb',1,264,302,40,12);
      spot('reed','wood',2,261,108,-23,-48);
      spot('village','herb',2,245,96,-8,-10);
      spot('shoal','fish',2,75,263,39,6);
      spot('deer','mine',1,214,153,-20,-12);
      spot('deer','herb',1,566,335,14,9);
      spot('bamboo','wood',2,513,126,-29,-32);
      spot('bamboo','herb',2,215,286,-14,8);
      spot('fog','wood',2,256,112,-13,-10);
      spot('fog','mine',2,694,294,14,7);
      spot('gate','fish',2,205,168,-4,-61);
      // 蛇首压住旧矿像，下颌正逢玄蛇巡逻。矿露在西北碎石带，保留原站位。
      spot('snake','mine',2,573,148,-38,-44);
      spot('snake','herb',2,296,340,-10,10);
      spot('pass','mine',2,691,166,20,-13);
      spot('east','wood',1,231,144,-19,-10);
      spot('east','mine',2,620,146,37,-25);
      spot('altar','fish',2,599,278,6,60);

      // 桥西引道、两渡间的碎石滩、竹林背坡与北岸，脚点延伸到底图之外。
      spot('bridge','wood',1,-194,95,-40,-10);
      spot('star','mine',1,-280,698,-51,-19);
      spot('pass','herb',2,846,558,15,-10);
      spot('east','herb',2,-284,479,-15,-10);
      spot('bamboo','mine',2,401,-170,60,-24);

      habitat('bridge',['shoal',514,58],['lotus',190,349,.83],['fly',655,73]);
      habitat('seal',['chips',253,123],['lotus',803,285],['shoal',786,65]);
      habitat('star',['shoal',78,339],['fly',136,72],['leaves',291,321,.85]);
      habitat('reed',['rush',145,227],['fly',191,291],['lotus',557,370],['rush',758,292,.68]);
      habitat('village',['lotus',76,319,.84],['fly',81,249],['finch',362,108],['leaves',579,270]);
      habitat('shoal',['shoal',350,274],['lotus',657,91,.8],['fly',512,86],['rush',91,338]);
      habitat('deer',['rush',231,101,.8],['finch',391,289],['leaves',621,122],['rush',719,298,.75]);
      habitat('bamboo',['leaves',324,130],['leaves',586,257,.7],['fly',155,327],['rush',673,112]);
      habitat('fog',['shoal',71,162],['rush',553,91],['fly',208,252],['lotus',730,367]);
      habitat('bay',['lotus',633,126],['shoal',361,147],['shoal',515,313,.72],['fly',286,327]);
      habitat('gate',['shoal',551,336],['lotus',156,94,.83],['relic',666,252,.78]);
      habitat('snake',['leaves',521,274],['rush',702,166,.7],['relic',328,111,.86]);
      habitat('pool',['shoal',321,180],['lotus',124,308],['shoal',596,304,.74],['fly',167,255]);
      habitat('pass',['finch',318,259],['chips',728,186,.8],['leaves',183,283]);
      habitat('east',['leaves',361,292],['rush',695,149,.8],['finch',515,137]);
      habitat('altar',['lotus',211,98,.75],['shoal',656,98],['relic',192,279,.85]);
    }else if(key==='deep'){
      // 避开通气点、六件遗物、闸心和可变的近路。沉船残木与旧街石材都落在外圈。
      spot(0,'herb',2,-269,-218,-9,-14);
      spot(0,'wood',2,304,252,16,9);
      spot(1,'wood',2,328,-186,-34,7);
      spot(1,'mine',1,-209,-151,-10,-14);
      spot(2,'mine',2,-197,238,-12,10);
      spot(3,'mine',2,275,283,14,9);
      spot(4,'herb',2,-279,-231,-9,-15);
      spot(4,'mine',2,342,-211,12,-13);
      spot(5,'herb',2,310,233,10,9);
      habitat(0,['weed',-370,164],['weed',194,-271,.8],['air',-189,-240],['fry',266,105]);
      habitat(1,['chips',207,-231],['weed',-351,163,.83],['air',327,-164],['fry',-188,-116]);
      habitat(2,['relic',-211,-209],['relic',270,168,.73],['weed',245,-171],['air',-323,84]);
      habitat(3,['air',150,-146],['fry',-228,130],['weed',-353,242],['relic',290,-103]);
      habitat(4,['weed',-325,-206],['air',287,-164],['fry',-177,212],['weed',403,96,.81]);
      habitat(5,['relic',-337,169],['weed',290,-230,.77],['air',-205,-206],['fry',228,132]);
    }else if(key==='snow'){
      spot('s01','wood',1,455,141,49,-19);
      spot('s02','fish',1,392,161,-54,-57);
      spot('s02','mine',1,617,293,36,14);
      spot('s03','mine',3,421,290,16,13);
      spot('s04','wood',3,344,155,13,-15);
      spot('s04','herb',1,202,249,45,13);
      spot('s05','wood',1,355,87,42,-23);
      spot('s05','herb',3,609,310,16,10);
      spot('s06','fish',3,351,182,-44,-49);
      spot('s06','herb',3,119,216,-15,13);
      spot('s07','mine',3,151,291,-14,13);
      spot('s08','mine',1,220,147,24,-25);
      spot('s10','fish',3,67,267,47,-46);
      spot('s12','herb',3,201,279,-11,13);
      spot('s13','herb',1,253,224,-27,-47);
      spot('s14','wood',3,281,226,-17,-10);
      spot('s14','herb',3,454,332,14,11);
      spot('s15','mine',3,675,300,35.5,63.75);
      spot('s16','herb',3,665,292,17,10);
      spot('s18','wood',3,218,304,-16,-8);

      // 驿道两侧的松根、碎石和向阳坡，避开滑翔起落带。
      spot('s01','mine',1,177,-53,15,-10);
      spot('s02','herb',1,-490,66,49,-28);
      spot('s08','wood',3,676,-173,-15,-10);
      spot('s09','wood',3,849,605,15,-10);
      spot('s11','herb',3,56,-165,15,-10);
      spot('s17','mine',3,1400,285,15,-10);
      spot('s18','herb',3,-133,520,-15,-10);

      habitat('s01',['finch',333,262],['winter',561,106],['chips',199,226]);
      habitat('s02',['ice',537,99],['tracks',261,254],['rime',692,213],['shoal',338,66,.82]);
      habitat('s03',['chips',582,235],['rime',423,78],['tracks',304,159]);
      habitat('s04',['winter',582,134],['finch',345,195],['rime',199,203],['tracks',557,285]);
      habitat('s05',['chips',524,108],['winter',231,130,.8],['tracks',361,198],['rime',686,264]);
      habitat('s06',['winter',177,279],['ice',540,227],['shoal',470,123],['rime',673,108]);
      habitat('s07',['ember',105,221],['relic',322,302],['ember',739,211,.8]);
      habitat('s08',['ember',317,114,.78],['chips',584,134],['finch',360,268]);
      habitat('s09',['rime',191,258],['relic',589,289],['rime',697,161,.74]);
      habitat('s10',['ice',115,221],['tracks',348,155],['rime',700,312]);
      habitat('s11',['bees',376,135],['chips',187,230],['bees',600,248,.79]);
      habitat('s12',['bees',333,137],['winter',169,310,.76],['bees',565,104],['rime',670,227]);
      habitat('s13',['finch',551,274],['winter',489,154,.73],['chips',198,235]);
      habitat('s14',['tracks',335,135],['winter',673,216],['rime',256,171],['finch',436,290,.8]);
      habitat('s15',['rime',216,122],['chips',357,232,.72],['tracks',731,243]);
      habitat('s16',['tracks',714,132],['rime',316,86],['finch',275,279]);
      habitat('s17',['finch',361,265],['ember',729,155,.75],['chips',212,201]);
      habitat('s18',['tracks',407,151],['rime',240,260],['winter',697,214,.72]);
    }else if(key==='lake'){
      spot('s10','fish',3,-245,21,-61,0);
      spot('s04','wood',3,-792,117,17,-15);
      spot('s04','herb',3,-962,243,-14,10);
      habitat('s10',['ice',-308,21],['ice',229,145,.7],['tracks',-82,111],['rime',294,-83]);
      habitat('s04',['winter',-915,137],['tracks',-731,138],['finch',-825,209]);
    }else if(key==='deck'){
      spot('s13','wood',3,-3166,-352,-18,8);
      habitat('s13',['chips',-3000,-424],['finch',-3287,-388],['rime',-2736,-346]);
    }else if(key==='street'){
      spot('street','herb',3,-1584,1119,15,9);
      habitat('street',['finch',-1830,1111],['chips',-1963,1017],['winter',-1972,1193,.78]);
    }else if(key==='forge'){
      spot('forge','mine',3,-540,1018,59,-7);
      habitat('forge',['ember',-428,941],['chips',-286,986],['rime',-70,1177]);
    }else if(key==='wharf'){
      spot('wharf','herb',3,1074,1018,6,-13);
      habitat('wharf',['leaves',1051,1033],['finch',1282,1106],['chips',1424,999,.75]);
    }
    const layer={nodes:Object.freeze(nodes),details};
    cache.set(key,layer);
    return layer
  }
  function nodes(g){
    const key=scene(g);
    return key?(cache.get(key)||make(key)).nodes:empty
  }

  // 按原图上树、石的脚点补驿道边缘，固定取样一次，不改变碰撞索引和游戏随机序列。
  function roadside(layer,snow){
    const plants=snow?Summit.QLand.getWorld('s').plants:QProps;
    const cells=new Set();
    for(const p of plants){
      if(p.t>6||p.w<74)continue;
      const x=p.x+(p.flip?-1:1)*(p.rx+12),y=p.y+p.ry+15;
      const col=Math.floor(x/540),row=Math.floor(y/480),cell=col+128*row;
      if(cells.has(cell)||Math.abs(Math.round(x+3*y))%4!==0)continue;
      if(layer.nodes.some(n=>Math.abs(n.x-x)<90&&Math.abs(n.y-y)<85))continue;
      if(!snow&&QGeo.water(x,y))continue;
      cells.add(cell);
      const phase=Math.abs(x*.033+y*.024)%6.28;
      const kind=snow?(p.t>=4?'rime':phase<2?'finch':'winter'):(p.t>=4?'rush':phase<2?'finch':'leaves');
      layer.details.push({kind,x,y,scale:.74+phase*.043,phase})
    }
  }

  // 小笔触全部相对于地面脚点，不加入单位、特效、光源或可点击对象。
  function oval(c,x,y,w,h,color,a=0){
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,a,0,Math.PI*2);c.fill()
  }
  function line(c,color,width,...points){
    c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(points[0],points[1]);
    for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
    c.stroke()
  }
  function wash(c,x,y,w,h,color,start,end){
    c.strokeStyle=color;c.lineWidth=.9;c.beginPath();c.ellipse(x,y,w,h,0,start,end);c.stroke()
  }
  function leaf(c,x,y,w,h,tilt,shade,light){
    oval(c,x,y,w,h,shade,tilt);
    line(c,light,.7,x-w*.75*Math.cos(tilt),y-h*.18-w*.75*Math.sin(tilt),x+w*.8*Math.cos(tilt),y-h*.18+w*.8*Math.sin(tilt))
  }
  function pond(c,kind,t,ph,low){
    if(kind==='ice'){
      // 原画已有钓孔和浮冰，只点亮水纹与碎冰边。
      wash(c,0,0,17,5.1,'#24516a88',.3,2.8);
      wash(c,0,.7,18,5.2,'#d7fbffbb',.5,2.1);
      line(c,'#d5f4ffbb',1.2,-19,-1,-24,-3,-30,-2,-34,-4);
      line(c,'#47738b99',.9,17,-1,22,-4,29,-3);
      if(!low)wash(c,0,0,9+2*Math.sin(t*1.8),3,'#c7f8ff99',3.6,5.8);
      return
    }
    if(kind==='lotus'){
      oval(c,-1,2,18,5,'#17342b66');
      for(let i=0;i<3;i++){
        const x=[-10,6,1][i],y=[1,0,-5][i]+.5*Math.sin(t+i),a=i===0?-.12:.13;
        oval(c,x,y+1,8,4,'#223c2e',a);oval(c,x,y,7.6,3.8,i===2?'#758749':'#556e46',a);
        line(c,'#aeb46a',.8,x-6,y-1,x-2,y-3,x+3,y-2.7);
        line(c,'#294e3b',.9,x+6,y+1,x,y,x+4,y-2)
      }
      for(let i=-2;i<=2;i++)oval(c,5+i*1.25,-4+Math.abs(i)*.65,1.3,3.3,i%2?'#e8bba4':'#fff4cd',i*.58);
      oval(c,5,-3,1.7,1,'#dc952e');wash(c,0,0,21,7,'#c0e0c280',.52,2.46);
      return
    }
    const deep=kind==='fry',s=Math.sin(t*.64+ph);
    c.translate(25*s,5*Math.sin(t*1.28+ph*2));
    c.scale(Math.cos(t*.64+ph)<0?-1:1,1);
    for(let i=0;i<(low?1:3);i++){
      const x=[3,-9,-16][i],y=[0,-6,4][i]+.8*Math.cos(t*3+i),w=6-i*.85;
      const a=Math.sin(t*5+i);
      line(c,'#112f3f99',1.4,x-w-2,y-2+a,x-w+1,y,x-w-2,y+2+a);
      oval(c,x,y,w,1.95-i*.21,deep?'#234856cd':'#10364399',.08*a);
      line(c,deep?'#a4dbddd9':'#93c7bd9c',1,x-2,y-.6,x+2,y-1,x+w-1,y-.3);
      oval(c,x+w-1.5,y,.6,.6,'#172d39')
    }
    if(!deep&&!low){
      wash(c,1,2,16,5,'#cfebdc75',4.25,6.48);
      wash(c,1,2,21,6.6,'#c0e7dd66',.35,1.78)
    }
  }
  function tuft(c,kind,t,ph,low){
    const wet=kind==='weed',red=kind==='winter';
    oval(c,0,1,14,3,wet?'#06353f80':'#28312d50');
    const shift=(wet?3:1.4)*Math.sin(t*(wet?1.12:1.8)+ph);
    for(let i=-3;i<=3;i++){
      const x=i*2.3,h=6+Math.sin(i*5+ph)*2.5+(3-Math.abs(i))*(wet?4:2),k=x*1.9+shift;
      c.beginPath();c.moveTo(x,1);
      c.quadraticCurveTo(x+shift,-h*.64,k,-h);
      c.quadraticCurveTo(x+3+shift,-h*.58,x+2,0);
      c.fillStyle=wet?(i%2?'#1c6461':'#358975'):red?'#435349':i%2?'#525931':'#727441';c.fill();
      if(!low)line(c,wet?'#94dcb58f':red?'#b7c8bd':'#caba7cba',.7,x+1,-1,x+shift*.6,-h*.47,k,-h)
    }
    if(red){
      line(c,'#533632',1.5,0,0,2,-8,8+shift,-13);
      line(c,'#5c4136',1.2,2,-8,-4+shift,-14);
      for(let i=0;i<5;i++){
        const x=[-5,-2,6,9,6][i]+shift,y=[-14,-13,-11,-14,-15][i];
        oval(c,x,y,1.9,1.9,'#6c3129');oval(c,x,y-.5,1.45,1.5,'#c15339');
        oval(c,x-.4,y-1,.65,.53,'#ffdbad')
      }
      oval(c,-6,-4,5.8,1.9,'#dfe8ef',.24)
    }else if(!wet){
      line(c,'#726437',1.1,3,1,3,-8,7+shift,-16);
      oval(c,7+shift,-16,1.2,3.1,'#b09256',.48)
    }
  }

  function ground(c,kind,ph){
    if(kind==='tracks'){
      for(let i=0;i<5;i++){
        const x=i*9-18,y=(i%2)*4-2-i*2;
        oval(c,x,y+1,3.4,2.1,'#ffffff94',-.4);
        oval(c,x,y,2.8,1.8,'#4055756b',-.4);
        oval(c,x+2,y-2.5,1,.95,'#394c6655');oval(c,x+3.7,y-1.2,1,.95,'#394c6655')
      }
      return
    }
    if(kind==='leaves'||kind==='chips'){
      const wood=kind==='chips';
      for(let i=0;i<7;i++){
        const x=Math.cos(i*2.32+ph)*(5+i*2.6),y=5*Math.sin(i*4+ph),a=Math.sin(i*2+ph);
        oval(c,x,y+1,4,1.4,'#30201442',a);
        if(wood){
          const u=3.6*Math.cos(a),v=3.6*Math.sin(a);
          line(c,'#754932',1.9,x-u,y-v,x+u,y+v);
          line(c,'#e2b47a',.93,x-u,y-v-.7,x+u,y+v-.7)
        }else leaf(c,x,y,5,1.55,a,i%2?'#887135':'#676336','#d8b962')
      }
      return
    }
    const snow=kind==='rime';
    for(let i=0;i<4;i++){
      const x=[-12,0,8,14][i],y=[0,-1,2,-2][i],r=[3,8,4,2.4][i];
      oval(c,x,y+1,r+1,r*.39,'#16253758');
      c.fillStyle=snow?'#5c667e':'#405655';c.beginPath();
      c.moveTo(x-r,y);c.lineTo(x-r*.55,y-r*.89);c.lineTo(x+r*.35,y-r*.83);
      c.lineTo(x+r,y-.45);c.lineTo(x+r*.35,y+1);c.closePath();c.fill();
      line(c,snow?'#acbdcf':'#75847a',r*.38,x-r*.78,y-r*.26,x-r*.42,y-r*.62,x+r*.37,y-r*.55);
      line(c,snow?'#f3f7fd':'#a0b299',r*.19,x-r*.64,y-r*.76,x+r*.32,y-r*.8)
    }
    if(!snow)line(c,'#b5a679',.78,-3,-4,1,-4.5,2,-2,-1,-2)
  }
  function flier(c,kind,t,ph){
    if(kind==='finch'){
      const step=Math.max(0,Math.sin(t*2.9))**5;
      c.translate(6*Math.sin(t*1.45),0);c.scale(Math.cos(t*.61)>0?1:-1,1);
      oval(c,0,1,7.5,2,'#19243659');c.translate(0,-step*4);
      line(c,'#463429',1,0,-3,-.5,0,1,.2);line(c,'#463429',1,3,-3,3,0,4,0);
      line(c,'#342c2c',2.5,-3,-5,-11,-8);line(c,'#b59671',1,-5,-6,-10,-8);
      oval(c,0,-5.4,6.5,4.25,'#483833');oval(c,1,-5,5.1,3.56,'#d9c6a4');
      leaf(c,-2,-5.8,4.8,2.5,-.18,'#79513a','#b28c60');
      const h=-8.1+Math.max(0,Math.sin(t*3.8))**9*3;
      oval(c,4.1,h,3.76,3.35,'#513931');oval(c,4.1,h+.9,2.8,1.95,'#e7ddc4');
      line(c,'#352f2a',1.15,6,h,9,h+.4);oval(c,5.3,h-.25,1.12,1.15,'#151e24');
      oval(c,5.65,h-.6,.43,.43,'#f9f8da');return
    }
    const bee=kind==='bees';
    for(let i=0;i<(bee?3:1);i++){
      const a=t*(bee?1.83:1.27)+i*2.2,x=14*Math.sin(a),y=-8+5*Math.sin(2*a+ph);
      oval(c,x,y+12,4,1.4,'#162a333b');
      c.save();c.translate(x,y);c.scale(Math.cos(a)>0?1:-1,1);
      if(bee){
        oval(c,0,0,3.2,1.92,'#4d3428');line(c,'#eeb84e',1.6,-.8,-1,-.6,1.1);
        oval(c,-1,-2,2,1.22,'#f8f5dcaf',Math.sin(a*12))
      }else{
        line(c,'#253a43',1.7,-8,.5,3,0);line(c,'#72b0ab',.72,-8,-.2,1,-.5);
        const flap=.35+.38*Math.sin(t*19);
        for(let j=-1;j<=1;j+=2)oval(c,-1,j*(2+flap),5.4,1.35,'#d7eeeaad',-j*flap);
        oval(c,2.8,0,1.9,1.7,'#254945')
      }
      c.restore()
    }
  }
  function drift(c,kind,t,ph){
    const fire=kind==='ember';
    for(let i=0;i<5;i++){
      const v=(t*.39+i*.21)%1,x=10*Math.cos(i*4+ph)+3*Math.sin(v*6+i),y=-(fire?30:43)*v;
      const w=Math.sin(v*Math.PI);
      if(fire){
        oval(c,x,y,1.68*w,2.1*w,'#ef6c2247');
        oval(c,x,y,.79*w,1.42*w,'#ffd898')
      }else{
        const r=(1.8+i*.26)*w;
        oval(c,x,y,r,r,'#c5fffa2e');wash(c,x,y,r,r,'#d0fff88f',3.2,5.8);
        oval(c,x-r*.26,y-r*.35,r*.24,r*.24,'#f3fff8')
      }
    }
  }

/* @include economy/field23/trails.js */
  function draw(c,g){
    const key=scene(g);
    if(!key)return;
    const layer=cache.get(key)||make(key);
    if(!layer.edged&&(key==='marsh'||key==='snow')){
      roadside(layer,key==='snow');
      layer.edged=true
    }
    const z=VIEW.z,scale=z/zx,low=FX.low,quiet=low||g.zones?.length>0||g.player?.combat;
    const hw=(LW*.5+70*scale+Math.abs(CAM.sx))/z,hh=(LH*.5+70*scale+Math.abs(CAM.sy))/(z*KY);
    trails.draw(c,g,key,layer,quiet,hw,hh);
    for(const d of layer.details){
      if(Math.abs(d.x-CAM.x)>hw||Math.abs(d.y-CAM.y)>hh)continue;
      const {kind,phase}=d,animal=kind==='finch'||kind==='bees'||kind==='fly';
      if(quiet&&(animal||kind==='air'||kind==='ember'||kind==='shoal'||kind==='fry'))continue;
      const fade=g.player?Math.min(1,((d.x-g.player.x)**2+(d.y-g.player.y)**2-35**2)/(95**2-35**2)):1;
      if(fade<=0)continue;
      const [x,y]=W2S(d.x,d.y),s=scale*d.scale,t=quiet?phase:NOW+phase;
      c.save();c.translate(x,y);c.scale(s,s);c.lineCap='round';c.lineJoin='round';
      c.globalAlpha*=fade*(g.zones?.length ? .38 : .9);
      if(animal)flier(c,kind,t,phase);
      else if(kind==='ember'||kind==='air')drift(c,kind,t,phase);
      else if(kind==='weed'||kind==='rush'||kind==='winter')tuft(c,kind,t,phase,quiet);
      else if(kind==='lotus'||kind==='shoal'||kind==='ice'||kind==='fry')pond(c,kind,t,phase,quiet);
      else ground(c,kind,phase);
      c.restore()
    }
  }
  // 地物先画，单位后画。只取本屏的交战者、近身巡逻和刚倒下的目标，
  // 以地面脚点判定树丛前后。两层雪松复用同一份列表，不为每棵树遍历全图。
  function sight(g){
    const list=[],p=g.player;
    if(!p||!g.units)return list;
    const hw=LW/(2*VIEW.z)+100,hh=LH/(2*VIEW.z*KY)+130;
    for(const u of g.units){
      if(u===p||Math.abs(u.x-CAM.x)>hw||Math.abs(u.y-CAM.y)>hh)continue;
      if(!u.alive&&(u.team!==1||u.sumBy||u.deadT>8))continue;
      if(u.alive&&u.team===1&&!u.combat&&p.target!==u.id&&g.input?.target!==u.id&&
         Math.hypot(u.x-p.x,u.y-p.y)>235)continue;
      list.push(u)
    }
    return list
  }
  function cover(list,prop){
    let alpha=1;
    for(const u of list){
      const depth=(prop.y-u.y)*zy;
      if(depth<=0||depth>=prop.h)continue;
      const side=prop.w*.44+8-Math.abs(prop.x-u.x)*zx;
      if(side<=0)continue;
      const edge=Math.min(1,side/16,(prop.h-depth)/Math.max(12,prop.h*.26));
      alpha=Math.min(alpha,1-edge*(u.alive?.66:.72))
    }
    return alpha
  }
  return {nodes,draw,sight,cover}
})());
