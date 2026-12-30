// 南境按本地路网落脚，涿鹿按地标原画落脚。水中偏移只给画面，寻路目标始终在岸上。
// sites 的前两位是永久点号（不要重排编号），后两位是工种和材料阶。
// traces 是独立的环境细节，不生成奖励。草穗 b、落叶 l、桃花 f、蹄印 t、碎岩 s、残陶 r、夜蛾 m。
(()=>{
  const atlas={
    pine:{ // 松风村
      sites:[
        ['01h1',584,634],['02w1',323,822],['03m1',520,961],['04h1',690,883],
        ['05f1',950,486,21,0],['06w1',1096,568],['07m1',1314,262],['08f1',1032,178,-21,0],
        ['09h1',652,268],['10w1',459,130]
      ],
      traces:[['b',537,737],['l',348,696],['b',728,511],['b',1169,771],['l',1178,258],['l',695,107]]
    },
    peach:{ // 桃溪村
      sites:[
        ['01h1',1194,697],['02w1',1290,858],['03m1',1327,660],['04f1',747,622,-21,0],
        ['05h1',727,387],['06w1',341,251],['07h1',385,711],['08f1',601,360,21,0],
        ['09m1',157,584],['10w1',340,912]
      ],
      traces:[['f',1088,821],['l',1016,744],['f',1490,427],['f',892,173],['l',428,578],['f',232,813]]
    },
    waste:{ // 陨星荒原
      sites:[
        ['01m1',888,1324],['02h1',1146,1327],['03w1',1416,1413],['04w1',603,1300],
        ['05h1',286,1154],['06m1',205,877],['07w1',590,653],['08m1',742,658],
        ['09h1',898,872],['10m1',1055,784],['11h1',1152,1040],['12w1',1367,910],
        ['13m1',1718,904],['14h1',1844,1098],['15w1',2049,901],['16m1',2118,560],
        ['17w1',1814,446],['18m1',1438,473],['19h1',1147,321],['20h1',518,362],
        ['21f1',225,349,0,-21],['22f1',792,292,0,-21],['23f1',1309,226,0,21],['24f1',1981,277,0,-21]
      ],
      traces:[['r',992,1362],['s',1195,1488],['b',476,1148],['l',1531,1198],['r',336,497],['s',769,739],
              ['s',1476,953],['r',1726,660],['r',1294,531],['s',2046,829],['b',1088,381],['r',1974,1146]]
    },
    hollow:{ // 倒悬星河
      sites:[
        ['01h1',711,937],['02m1',885,916],['03w1',360,324],['04f1',300,352,0,38],
        ['05m1',621,153],['06h1',950,165],['07w1',339,576],['08h1',206,650],
        ['09m1',1161,407],['10m1',1421,376],['11w1',1321,764],['12f1',1088,826,0,39]
      ],
      traces:[['r',710,853],['m',936,871],['m',1361,354],['r',365,266],['m',188,554],['m',755,208]]
    },
    g01:{ // 南风坡
      sites:[
        ['01w1',607,296],['02h1',482,132],['03m1',349,411]
      ],
      traces:[['l',434,136],['b',508,334],['l',741,89]]
    },
    g02:{ // 逐水营
      sites:[
        ['01w1',478,130],['02h1',532,328],['03f1',740,137,31,0]
      ],
      traces:[['b',342,144],['t',604,278],['l',857,137]]
    },
    g03:{ // 裂蹄谷
      sites:[
        ['01m1',151,213],['02h4',612,124],['03m4',717,417]
      ],
      traces:[['t',350,132],['s',512,290],['b',745,85]]
    },
    g04:{ // 长角原
      sites:[
        ['01m4',526,148],['02h4',742,190],['03w4',144,66]
      ],
      traces:[['t',354,200],['b',548,294],['t',821,85]]
    },
    g05:{ // 饮马滩
      sites:[
        ['01f1',113,417,0,-24],['02f4',665,396,22,17],['03h4',518,347],['04w4',300,70]
      ],
      traces:[['t',358,136],['b',552,282],['b',741,141]]
    },
    g06:{ // 白瀑湾
      sites:[
        ['01f4',346,145,30,-23],['02w4',155,163],['03h4',645,351]
      ],
      traces:[['b',366,212],['b',524,286],['l',681,133]]
    },
    g07:{ // 风蚀林
      sites:[
        ['01w4',27,161],['02w4',801,127],['03h4',524,443]
      ],
      traces:[['l',342,168],['b',544,206],['t',745,-75]]
    },
    g08:{ // 巨骨坡
      sites:[
        ['01m4',724,197],['02m4',38,316],['03h4',429,116]
      ],
      traces:[['s',370,192],['t',552,290],['t',877,85]]
    },
    g09:{ // 虎踞岩
      sites:[
        ['01m4',330,232],['02h4',926,280],['03w4',486,357]
      ],
      traces:[['s',366,224],['t',576,394],['b',837,-51]]
    },
    g10:{ // 金穗海
      sites:[
        ['01h4',306,115],['02w4',190,347],['03f4',636,80,39,23]
      ],
      traces:[['b',374,168],['b',556,330],['t',713,37]]
    },
    g11:{ // 独木丘
      sites:[
        ['01f4',289,203,-38,-19],['02w4',673,132],['03h4',517,230]
      ],
      traces:[['l',494,220],['l',508,522],['t',769,121]]
    },
    g12:{ // 望海崖
      sites:[
        ['01f4',686,125,0,-31],['02h4',361,156],['03m4',109,338]
      ],
      traces:[['b',438,108],['s',588,330],['l',713,189]]
    },
    g13:{ // 鸣石峡
      sites:[
        ['01m4',244,353],['02m4',792,361],['03f4',446,-64,0,24]
      ],
      traces:[['s',338,148],['r',548,230],['s',685,125]]
    },
    g14:{ // 猿栖涧
      sites:[
        ['01f4',716,-60,22,17],['02h4',435,329],['03w4',311,-60]
      ],
      traces:[['l',294,212],['t',568,290],['l',641,149]]
    },
    g15:{ // 万蹄渡
      sites:[
        ['01f4',542,465,0,-24],['02f4',512,-23,-30,20],['03h4',924,58]
      ],
      traces:[['t',378,160],['t',636,138],['b',745,-99]]
    },
    g16:{ // 断戟门
      sites:[
        ['01w4',750,174],['02m4',158,365],['03h4',377,408]
      ],
      traces:[['r',354,220],['b',556,310],['r',817,145]]
    },
    g17:{ // 伏雷原
      sites:[
        ['01h4',148,119],['02m4',499,371],['03w4',842,168]
      ],
      traces:[['s',318,192],['r',520,282],['b',593,85]]
    },
    g18:{ // 归牧谷
      sites:[
        ['01w4',148,287],['02h4',454,108],['03h4',720,286]
      ],
      traces:[['t',366,208],['b',536,326],['t',745,149]]
    }
  };
  const jobs={h:'herb',w:'wood',m:'mine',f:'fish'};
  const plains=Object.keys(atlas).filter(k=>k[0]==='g');
  const cache=new Map(),empty=[];
  function region(g){
    if(g?.kind!=='field'||g.ks||g.ql||g.rideQuest)return;
    const d=g.pine;
    if(d){
      if(d.voyage||d.loadingHollow||g.ridge||!(d.K>0&&d.KY>0))return;
      const k=d.zone;
      if(k==='pine'||k==='peach'||k==='waste'||k==='hollow')return k;
    }else if(g.zone?.id==='zhuolu'&&!g.ridge?.sub&&plains.includes(g.ridge?.id))return 'zhuolu';
  }

  function field(g){
    const key=region(g);
    if(!key)return;
    if(cache.has(key))return cache.get(key);
    const sites=[],traces=[],d=g.pine;
    // 涿鹿是连续地表。越过地标分界时前后的点仍在同一张表中。
    for(const id of d?[key]:plains){
      const project=d?(x,y)=>({x:x*d.K,y:y*d.KY}):(x,y)=>Ridge.QXY(id,x,y);
      const trace=(type,p,seed,site=false,tier=0)=>{
        traces.push({type,x:p.x,y:p.y,seed,site,tier,zone:id});
      };
      const {sites:rows,traces:marks}=atlas[id];
      for(const [tag,x,y,u=0,v=0] of rows){
        const p=project(x,y),q=project(x+u,y+v),skill=jobs[tag[2]];
        sites.push({id:'field14'+id+tag.slice(0,2),skill,tier:Number(tag[3]),
          x:p.x,y:p.y,dx:q.x-p.x,dy:q.y-p.y});
        // 节点外观、显隐和交互归采集组。这里仅留周围的自然痕迹。
        const type=skill==='fish'?'water':skill==='mine'?'s':id==='hollow'?'m':
          skill==='wood'?'l':id==='peach'?'f':'b';
        trace(type,q,x*7+y*23,true,Number(tag[3]));
      }
      for(const [type,x,y] of marks)trace(type,project(x,y),y*19+x*11);
    }
    const data={sites,traces};
    cache.set(key,data);
    return data;
  }
  function nodes(g){return field(g)?.sites||empty}

  // 所有笔触均在地面与战斗预警之间。固定种子只取自地标，不消费游戏随机数。
  function oval(c,color,x,y,w,h,a=0){
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,a,0,Math.PI*2);c.fill();
  }
  function blade(c,color,x,y,u,v,w){
    c.fillStyle=color;c.beginPath();c.moveTo(x,y);
    c.quadraticCurveTo(x+u*.38-w,y+v*.79,x+u,y+v);
    c.quadraticCurveTo(x+u*.38+w,y+v*.68,x,y);c.fill();
  }
  function grass(c,zone,t,low){
    const dry=zone==='waste'||zone==='g03'||zone==='g08'||zone==='g16'||zone==='g17';
    const gold=dry||zone==='g10'||zone==='g01'||zone==='g04';
    const shade=dry?'#604331':'#434429',mid=gold?'#8f754a':'#6b713e',tip=gold?'#d4b787':'#bec184';
    oval(c,'#281d1238',3,1,16,2.7,-.1);
    const wind=low?0:Math.sin(t*1.58)*2;
    for(let j=0;j<(low?6:12);j++){
      const x=(j*7%21)-10,h=5+j*11%12;
      const u=x*1.15+wind+(gold?9:2);
      blade(c,j%3===0?shade:mid,x,0,u,-h,1.42);
      if(!low){
        blade(c,tip,x-1,-1,u*.88,-h*.86,.65);
        if(j===4||j===7||j===9){
          for(let k=0;k<5;k++){
            const a=u/22+.23*(k%2?1:-1);
            oval(c,k%2?mid:tip,x+u+k*u*.056+(k%2?1:-1)*.65,-h-k*.93,.67,1.7,a);
          }
        }
      }
    }
  }
  function litter(c,p,t,low){
    const blossom=p.type==='f',pasture=p.zone[0]==='g',dry=p.zone==='waste';
    const edge=blossom?'#ffdfcd':dry?'#d7ae75':'#c8b86a';
    const base=blossom?'#ba6968':pasture?'#826337':'#746237';
    if(!blossom){
      // 分叉枯枝和附着的小叶片。
      blade(c,'#47301fba',-18,4,32,-10,2.5);
      blade(c,'#47301fa8',-5,-2,4,-9,1.4);
      blade(c,'#bb8e5d',-14,1,24,-6,.72);
    }
    for(let j=0;j<(low?4:8);j++){
      const x=(j*17+p.seed)%39-19,y=(j*7+p.seed)%13-6,a=j*2.2;
      oval(c,'#30281554',x+1,y+1,4,1.6,a);
      oval(c,base,x,y,3.8,1.6,a);
      oval(c,edge,x-.5,y-.6,3,.85,a);
    }
    if(!low&&(blossom||pasture)){
      const f=(t*.19)%1;
      c.globalAlpha*=Math.sin(f*Math.PI);
      oval(c,edge,34*(f-.5)+Math.sin(t*2)*7,40*(f-1),3.6,1.4,t*1.85);
    }
  }
  function chips(c,p,low){
    const clay=p.type==='r',cool=p.zone==='hollow'||p.zone==='waste'&&!clay;
    const mid=clay?'#995738':cool?'#655d68':'#786147';
    const edge=clay?'#dd9a60':cool?'#ada4a2':'#c3a47a';
    for(let j=0;j<(low?3:6);j++){
      const x=(j*19+p.seed)%41-20,y=(j*7+p.seed)%15-7,w=j===0?7:1.6+(j*7)%4;
      oval(c,'#231b1859',x+1,y+1,w*1.38,w*.54);
      c.fillStyle=mid;c.beginPath();c.moveTo(x-w,y);c.lineTo(x-w*.4,y-w*.87);
      c.lineTo(x+w,y-w*.47);c.lineTo(x+w*.63,y+w*.18);c.lineTo(x-w*.42,y+w*.3);c.fill();
      blade(c,edge,x-w*.48,y-w*.62,w*1.39,w*.15,1.6);
      if(clay&&j===0)blade(c,'#d9b78a',x-w*.72,y-w*.22,w*1.45,w*.18,1.2);
    }
  }
  function hoof(c,low){
    // 两瓣蹄窝，背光一侧留下浅泥边。
    for(let i=0;i<(low?2:4);i++){
      const x=i*12-17,y=-i*4+(i%2?6:-2);
      for(let side=-1;side<=1;side+=2){
        const u=x+side*1.6,v=y+side*1.4,a=-.8-side*.32;
        oval(c,'#e7cb945c',u,v+1,3.9,1.6,a);
        oval(c,'#3a261889',u,v,3.8,1.5,a);
      }
    }
  }
  function moth(c,t,cave){
    const x=14*Math.sin(t*1.4),y=-14+6*Math.cos(t*2.1),w=1+2.4*Math.abs(Math.sin(t*10));
    oval(c,'#27180e45',x+2,1,3.6,1.4);
    for(let side=-1;side<=1;side+=2){
      oval(c,cave?'#acc9c4':'#f5d698',x+w*side,y-2,w,3.4,side*.53);
      oval(c,cave?'#74a2a7':'#a47331',x+w*.7*side,y+1,w*.75,2,side*.83);
    }
    oval(c,'#483b2e',x,y,.84,2.8);
  }
  function water(c,p,t,low){
    const red=p.tier===4,x=low?0:Math.sin(t*.77)*8,y=low?0:Math.sin(t*1.54)*2.3;
    const sign=low||Math.cos(t*.77)>0?1:-1;
    oval(c,'#152b2e87',x,y,6.6,2.1,.08);
    blade(c,'#1d36398c',x-sign*4,y,-sign*6,2,3.5);
    oval(c,red?'#c97f569e':'#bad7cf96',x+sign,y-.85,4,.83);
    if(low)return;
    const alpha=c.globalAlpha;c.lineWidth=.9;
    for(let j=0;j<2;j++){
      const f=(t*.32+j*.5)%1,r=3+f*14;
      c.globalAlpha=alpha*.6*Math.sin(f*Math.PI);
      c.strokeStyle='#d2e6da';c.beginPath();c.ellipse(0,0,r,r*.42,-.08,.2,2.7);
      c.stroke();c.beginPath();c.ellipse(0,0,r,r*.42,-.08,3.5,5.5);c.stroke();
    }
  }
  function draw(c,g){
    const data=field(g);
    if(!data)return;
    const z=VIEW.z,low=FX.low||g.pine?.weak||g.player?.combat||g.pine?.nativeArt?.battle;
    const w=(LW*.5+84+Math.abs(CAM.sx))/z,h=(LH*.5+84+Math.abs(CAM.sy))/(z*KY);
    const clock=low?0:g.t||0;
    for(const p of data.traces){
      if(Math.abs(p.x-CAM.x)>w||Math.abs(p.y-CAM.y)>h)continue;
      const [sx,sy]=W2S(p.x,p.y),wet=p.type==='water',side=p.seed%2?1:-1;
      const scale=z*(.86+p.seed%7*.045);
      const x=sx+(!wet&&p.site?side*35*scale:0),y=sy+(!wet&&p.site?(p.seed%27-13)*scale:0);
      if(x<-36||x>LW+36||y<-20||y>LH+55)continue;
      const t=clock+(p.seed%193)*.19;
      c.save();c.translate(x,y);c.scale(side*scale,scale);
      c.globalAlpha*=low ? .54 : .78;
      switch(p.type){
        case 'water':water(c,p,t,low);break;
        case 't':hoof(c,low);break;
        case 's':case 'r':chips(c,p,low);break;
        case 'l':case 'f':litter(c,p,t,low);break;
        case 'm':if(!low)moth(c,t,true);break;
        case 'b':
          grass(c,p.zone,t,low);
          if(!low&&p.seed%3===0&&p.zone!=='waste')moth(c,t,false);
          break;
      }
      c.restore();
    }
  }
/* @include economy/field14/trails.js */
  khEco.add('field14',{nodes,draw,ground});
})();
