// 地表的脚印、草梢和碎屑随实景绘制，位于房屋、地标、目标、技能与角色之前。
const ground=(()=>{
/* @include economy/field14/legs.js */
  const scenes=new Map(),span=384;
  // 各处路肩原画。第一列为脚点，第二列为空间走向，最后两列为主体与衬景。
  // 两村取林下和田埂，废土取风蚀岩与干草，井下重点是码头系缆及回程灯。
  const stops={
    pine:[
      [351,700,12,'prop9','tree10'],[492,635,-26,'tree9','tree10'],[520,817,78,'tree8','tree9'],
      [277,683,161,'tree6','tree10'],[172,635,22,'tree9','tree8'],[630,613,69,'tree5','tree10'],
      [730,492,86,'tree9','tree8'],[766,369,42,'prop6','tree11'],[918,388,24,'tree10','tree9'],
      [1077,481,-46,'tree6','tree10'],[1152,372,-37,'tree5','tree11'],[1386,340,21,'prop9','tree11'],
      [718,862,-7,'tree9','tree8'],[427,241,49,'tree10','tree6']
    ],
    peach:[
      [1010,757,-27,'tree8','tree9'],[1228,811,45,'prop7','tree9'],[1098,693,-28,'tree9','tree10'],
      [1412,829,56,'tree10','tree7'],[1483,428,147,'tree8','tree7'],[914,609,134,'tree10','tree8'],
      [794,561,-58,'tree9','tree8'],[755,323,134,'tree8','tree10'],[575,412,163,'tree10','tree9'],
      [497,767,-19,'tree7','tree8'],[222,567,144,'tree5','tree10'],[120,524,-135,'prop7','tree8'],
      [377,305,48,'tree9','tree7'],[440,839,-66,'tree9','tree10']
    ],
    waste:[
      [470,1298,-46,'rim3','props2'],[397,1420,-143,'props0','props2'],
      [1661,1397,-19,'rim1','props2'],[1764,1286,-44,'props2','props0'],
      [996,1440,129,'rim3','props2'],[1207,1435,-34,'props2','rim1'],
      [1094,1280,-63,'props0','props2'],[966,1419,16,'rim1','props2'],[1111,1322,9,'harbor5','props2'],[633,1188,-83,'props2','rim3'],
      [375,982,-46,'rim2','props0'],[560,822,-27,'rim0','props2'],
      [959,920,-16,'props4','props0'],[1335,1008,25,'rim1','props2'],
      [1577,1077,-58,'props2','rim2'],[1786,969,-53,'props4','props0'],
      [1207,617,62,'rim0','props2'],[1330,374,-19,'props0','rim1'],
      [1946,407,42,'rim2','props2'],[674,443,-84,'props0','props2'],
      [314,375,164,'props2','rim3'],[1537,217,39,'props0','rim0']
    ],
    hollow:[
      [621,861,6,'harbor5',null],[910,865,171,'props4',null],
      [588,956,-6,'props4',null],[960,946,167,'harbor5',null],
      [199,321,89,'harbor5',null],[536,185,-41,'props4',null],
      [1197,407,98,'props4','harbor5'],[1318,780,-22,'harbor5','props4']
    ],
    // 涿鹿脚点为每处原画的局部坐标，线索却在同一片连续地面上，跨界不换组。
    g01:[[338,263,-35,9,1],[556,274,29,1,1],[646,137,12,1,null]],
    g02:[[306,129,-11,16,1],[595,225,34,44,1]],
    g03:[[248,257,-23,3,1],[614,168,17,9,3]],
    g04:[[316,145,45,1,16],[569,304,10,3,1]],
    g05:[[304,248,38,44,16],[568,161,2,1,44]],
    g06:[[328,270,-23,16,44],[518,148,37,44,9]],
    g07:[[262,145,29,13,16],[543,239,-16,16,16]],
    g08:[[337,271,-6,24,3],[600,158,13,3,24]],
    g09:[[317,130,25,9,16],[593,311,-36,16,16]],
    g10:[[303,191,-24,1,1],[493,114,36,1,1],[589,290,-16,44,1],
         [771,60,19,44,1],[985,-51,-35,16,1],[1251,-2,7,44,16],[1355,-135,-28,16,null]],
    g11:[[343,271,-41,44,null],[206,355,-16,16,44],[557,141,22,13,44],[626,186,10,44,null]],
    g12:[[268,260,-28,3,16],[553,180,12,9,44]],
    g13:[[242,265,-17,3,9],[564,127,10,3,1]],
    g14:[[289,173,-14,16,16],[543,293,31,16,13]],
    g15:[[339,252,-34,44,1],[565,149,13,9,44]],
    g16:[[332,267,-27,3,1],[538,147,19,9,3]],
    g17:[[298,170,-13,3,24],[568,309,-41,1,9]],
    g18:[[284,241,-23,16,16],[574,132,21,13,16]]
  };
  // 罗盘边的嵌铜与两岸回井方向的缆绳。外环没有活动桥，两种机关状态均可循此回井。
  const bankSide=[1,1,-1,-1,1,1,-1,-1,-1];
  const cartways={
    pine:[[372,721,[[-131,-17,-79,6,-27,7],[-23,6,52,7,102,-14]]],
          [1383,390,[[-123,51,-52,15,7,8],[10,7,93,-6,163,-40]]]],
    peach:[[992,778,[[-166,15,-93,30,-41,16],[-38,16,21,7,99,-38]]],
           [159,429,[[-159,-5,-61,3,-25,29],[-22,29,57,67,126,74]]]],
    waste:[[978,1402,[[-137,39,-64,23,-17,4],[-14,3,75,-6,148,-20]]],
           [1201,1384,[[-145,6,-24,13,19,-1],[28,-3,101,-11,155,-39]]],
           [502,1363,[[-135,-12,-64,-7,-22,-1],[-14,1,61,22,149,13]]],
           [1666,1340,[[-144,-46,-108,-21,-46,-2],[-41,-1,13,16,112,30]]]]
  };
  function index(key,table,d){
    const buckets=new Map(),sites=new Map(),s=d?d.K*.85:1;
    function add(row){
      const k=Math.floor(row.x/span)+Math.floor(row.y/span)*128;
      if(!buckets.has(k))buckets.set(k,[]);
      row.seed=Math.abs(Math.round(row.x*3+row.y*7));
      buckets.get(k).push(row);
    }
    for(const n of table){
      const id=n.id.slice(d?7+key.length:7);
      sites.set(id,n);
      const x=n.x*.85,y=n.y*.527;
      const angle=n.skill==='fish'?Math.atan2(n.dy*.62,n.dx):((x+y)%5)*.55-.9;
      add({x,y,angle,n});
    }
    for(const [a,b,...triples] of legs[key]){
      const from=sites.get(a),to=sites.get(b);
      for(let i=0;i<triples.length;i+=3)
        add({x:triples[i],y:triples[i+1],angle:triples[i+2]*Math.PI/180,from,to,track:true});
    }
    for(const id of d?[key]:plains){
      for(const [u,v,angle,main,accent] of stops[id]){
        const p=d?{x:u*s,y:v*s}:Ridge.QXY(id,u,v);
        add({x:d?p.x:p.x*.85,y:d?p.y:p.y*.527,angle:angle*Math.PI/180,main,accent,id});
      }
    }
    if(key==='zhuolu'){
      // 金穗海阶道两侧的芦穗渐稀，瀑脚有浸水的石缝。独木丘沿残轮回流。
      for(const [id,u,v,angle,count] of [
        ['g10',1189,-88,2.58,6],['g10',961,86,-.2,3],
        ['g11',281,149,-.52,4],['g11',616,278,-.32,3]
      ]){
        const p=Ridge.QXY(id,u,v);
        add({x:p.x*.85,y:p.y*.527,angle,eddy:count});
      }
    }
    if(key==='hollow'){
      for(const [i,[x0,y0,a0,b0,w]] of HollowLand.spans.entries()){
        const dx=a0-x0,dy=b0-y0,length=Math.hypot(dx,dy)*s,parts=Math.ceil(length/114);
        const offset=w*.406*bankSide[i]*s/length;
        const x=x0-dy*offset,y=y0+dx*offset,a=a0-dy*offset,b=b0+dx*offset;
        for(let k=0;k<parts;k++)add({x:(x+(a-x)*(k+.5)/parts)*s,y:(y+(b-y)*(k+.5)/parts)*s,
          angle:Math.atan2(b-y,a-x),rail:length/parts,joint:k===([0,7,8].includes(i)?0:parts-1)});
      }
      add({x:772*s,y:900*s,dial:true});
    }
    // 入村轮辙接上石道，到草坡消失。井台和桥上不铺车辙。
    for(const [x,y,lines] of cartways[key]||[])add({x:x*s,y:y*s,ruts:lines});
    scenes.set(key,buckets);
    return buckets;
  }
  // 细线高光只沿受光一侧，避免和可点击描边、锁敌圈混淆。
  function thread(c,ink,w,x,y,u,v,a,b){
    c.strokeStyle=ink;c.lineWidth=w;c.beginPath();c.moveTo(x,y);
    c.quadraticCurveTo(u,v,a,b);c.stroke();
  }
  function rail(c,row){
    const a=row.rail/2;
    c.rotate(row.angle);
    thread(c,'#21141199',6,-a,1,0,7,a,1);
    thread(c,'#68482f',4,-a,0,0,6,a,0);
    thread(c,'#c1985bb8',1.1,-a,-1.2,0,4.8,a,-1.2);
    for(let i=0;i<(row.joint?3:1);i++){
      const x=i*3-a;
      thread(c,'#422818',3.4,x,-3,x-2,1,x,4);
      thread(c,'#e2b667',1.3,x-1,-3,x-3,1,x-1,3);
    }
    if(row.joint){
      oval(c,'#452e1d',11,.5,6,5);
      oval(c,'#b9853c',11,-1,4.8,4.1);
      oval(c,'#ffdb94',10,-2,2.5,2);
      oval(c,'#ffbd5f26',11,-1,11,8);
    }
  }
  function dial(c,low){
    // 沿井台原石刻嵌入断续青铜，两端对接外环，不压住回井梯。
    c.scale(1,.50);
    for(let i=0;i<12;i++){
      c.rotate(Math.PI/6);
      for(const [r,w,ink] of [[153,4,'#21190991'],[152,1.7,'#cca96f9c'],[139,1,'#c59a68ad']]){
        c.strokeStyle=ink;c.lineWidth=w;c.beginPath();c.arc(0,0,r,.04,.48);c.stroke();
      }
      if(!low)for(let j=-3;j<=3;j++){
        const a=.26+j*.058;
        const m=j===0?133:141;
        blade(c,'#a78650bc',Math.cos(a)*m,Math.sin(a)*m,Math.cos(a)*(150-m),Math.sin(a)*(150-m),j===0?2.4:1);
      }
      oval(c,'#382a1bc2',146,0,6,6);
      oval(c,i%3?'#967748':'#d4b476',146,0,4.6,4.6);
      oval(c,'#ebd19daa',145,-1,2,2);
    }
  }
  function scatter(c,kind,seed,high,small){
    const rock=kind==='mine',twig=kind==='wood',wet=kind==='fish',plant=kind==='herb';
    if(rock||twig||!kind){
      for(let i=0;i<(twig?2:1);i++){
        const y=i*6;
        thread(c,rock?'#36231ca1':'#32201565',1.8,-29,y-2,-6,y+5,19,y-1);
        thread(c,rock?'#edcb8e88':'#e4c59465',.87,-23,y,-3,y+6,15,y+1);
      }
    }
    for(let j=0;j<(small?4:8);j++){
      // 自然形成疏密梯度，末端留岔口，不使用浮标。
      const x=j*7-24+(seed+j*3)%5,y=(seed*j+13*j)%17-8,size=1.1+j*.34;
      if(wet){
        oval(c,'#2427286e',x,y,2*size,size*.78,-.28);
        oval(c,high?'#c59570bd':'#96b4a7cd',x-1,y-.6,1.5*size,.61*size,-.28);
        oval(c,'#e2e3c5c2',x-2,y-1,size*.7,.48);
      }else if(plant){
        const tint=high?'#a34d31':'#9ea858';
        oval(c,'#342e1c73',x,y+1,1.8*size,size,-.48);
        oval(c,tint,x,y,1.8*size,.77*size,-.48);
        blade(c,high?'#da8662':'#d6cb85',x-size,y+.6,2*size,-size,.6);
      }else if(twig){
        blade(c,'#35291cb8',x-4,y+1,4*size,-size,1.8);
        blade(c,high?'#ac7547':'#cea265',x-4,y,4*size,-size,1.5);
      }else{
        oval(c,'#34231681',x,y+1,size*1.52,size*.86,.25);
        oval(c,rock?(high?'#a25d3f':'#9b7559'):'#91775691',x,y,1.3*size,size*.73,.25);
        blade(c,rock?'#eac48e':'#d4c191a8',x-size,y-size*.7,1.5*size,.4,.91);
      }
    }
  }
  function piece(c,sprite,art,x,y,w,flip=false){
    if(art==null)return;
    c.save();c.translate(x,y);if(flip)c.scale(-1,1);
    oval(c,'#25140729',1,0,w*.57,w*.118);
    oval(c,'#20130943',0,-.5,w*.36,w*.087);
    sprite(c,art,w);c.restore();
  }
  function base(c,row,key,sprite,low){
    const {n,angle,seed}=row;
    const north=key==='zhuolu',dry=key==='waste',cave=key==='hollow';
    const side=seed%2?1:-1,fish=n.skill==='fish',rich=n.tier===4;
    if(fish){
      // 水花留给水面。渔线、坠子和收拢的小网只占内岸。
      c.rotate(angle);c.translate(-16,0);
      oval(c,'#29180952',0,1,14,5);
      for(let i=0;i<4;i++){
        thread(c,'#402e1fbd',2,-12,i*3-7,i-7,-i,11,5-i*3);
        thread(c,'#cdad73d9',.84,-12,i*3-8,i-7,-i-1,11,4-i*3);
        oval(c,rich?'#b56840':'#ceac69',9,5-i*3,1.85,1.26);
      }
      if(!low)thread(c,'#b99a6bca',1,4,3,-3,14,-21,5);
      return;
    }
    const type=n.skill;
    const art=type==='mine'?(north?3:dry?'rim1':cave?'props4':'tree5'):
      type==='wood'?(north?1:dry?'props2':cave?'harbor5':'tree10'):
      north?(rich?1:16):dry?'props2':cave?null:key==='peach'?'tree8':'tree9';
    c.translate(side*28,7);
    piece(c,sprite,art,0,0,26+seed%10,side===1);
    if(!low&&type==='mine'){
      for(let j=0;j<3;j++){
        const x=-side*(12+j*7);
        oval(c,'#33251577',x,1+j,5-j,2.6);
        blade(c,rich?'#df9966':'#bc9374',x-3,j,5,-1,2);
      }
    }
  }
  function vignette(c,row,sprite,low){
    const {id,main,accent,seed,angle}=row;
    const width=44+seed%18,dir=Math.cos(angle)<0?-1:1;
    const prairie=id[0]==='g',cave=id==='hollow',dry=id==='waste';
    if(cave){
      piece(c,sprite,main,14,0,main==='props4'?33:42,dir<0);
    }else{
      piece(c,sprite,main,0,0,width,dir<0);
      if(!low){
        piece(c,sprite,accent,dir*width*.46,3,width*.53,dir>0);
        if(prairie||dry){
          c.translate(-dir*width*.43,1);c.scale(.75,.75);grass(c,dry?'waste':id,0,true);
        }
      }
    }
  }
  function eddy(c,row,time){
    // 水线顺原画的溪流，固定在岸线内侧。静止档只保留断开的白沫。
    c.rotate(row.angle);
    for(let i=0;i<row.eddy;i++){
      const y=(i*17)%26-13,x=i*11-23,phase=time*.88+i*2.8;
      const shift=3*Math.sin(phase);
      thread(c,'#3143426e',2.4,x-10,y+1,x,y+shift+5,x+12,y+4);
      thread(c,'#dae4d58c',1,x-10,y,x,y+shift+4,x+12,y+3);
      oval(c,'#e3eddda6',x+shift,y+shift*.42+3,2.6,.86,.16);
      oval(c,'#bac8c5a6',x+shift+6,y+5,1,.7);
    }
  }
  function ruts(c,lines,low){
    for(const [x,y,u,v,a,b] of lines){
      for(const edge of [-1,1]){
        const dy=edge*8;
        thread(c,'#3a21132d',4,x,y+dy,u,v+dy,a,b+dy);
        thread(c,'#47281446',1.35,x,y+dy-1,u,v+dy-1,a,b+dy-1);
        if(!low)thread(c,'#f7d2944f',1.2,x,y+dy+1,u,v+dy+1,a,b+dy+1);
      }
    }
  }
  function paint(c,g,l,t,r,b,sprite){
    const key=region(g);
    if(!key)return;
    const d=g.pine,map=scenes.get(key)||index(key,nodes(g),d);
    const f=d?d.K*.85:1,lo=FX.low||d?.weak||khSamplePerf.step>=2;
    const battle=!!(g.player?.combat||d?.nativeArt?.battle||(!d&&g===G&&Ridge.QL.locked()));
    const book=khEco.read(CH).gather,now=Math.max(book.at||0,khEco.now());
    // 仅在本次绘制内按工种查一次。等级、拜师、旧档保级都由采集模块判定。
    // 资源本身和沿路环境仍会绘制，只有指向可采点的痕迹随资格和冷却变化。
    const gather=khEco.get('gather'),ranks=Object.create(null);
    function open(n){
      if(!n||book.ready?.[n.id]>now)return false;
      if(ranks[n.skill]===undefined){
        const state=gather?.progress?.(CH,n.skill);
        ranks[n.skill]=state?.learned?state.tier:0;
      }
      return ranks[n.skill]>=n.tier;
    }
    l=l*f-200;r=r*f+200;t=t*f-124;b=b*f+124;
    const px=g.player.x*.85,py=g.player.y*.527;
    c.save();c.scale(1/f,1/f);c.lineCap='round';
    for(let j=Math.floor(t/span);j<=Math.floor(b/span);j++)for(let i=Math.floor(l/span);i<=Math.floor(r/span);i++){
      const batch=map.get(j*128+i);
      if(!batch)continue;
      for(const q of batch){
        if(q.x<l||q.x>r||q.y<t||q.y>b||battle&&q.track)continue;
        const {from,to,seed}=q;
        let tip,reverse=false;
        if(q.track){
          if(open(to))tip=to;
          else if(open(from)){tip=from;reverse=true}
          else if((to||from)&&(lo||seed%3!==0))continue;
        }
        c.save();c.translate(q.x,q.y);
        const distance=Math.hypot(px-q.x,py-q.y);
        if(!q.rail&&!q.dial&&!q.ruts)c.globalAlpha*=Math.min(1,.30+Math.max(0,distance-13)/49);
        if(battle)c.globalAlpha*=.52;
        if(q.track){
          c.rotate(q.angle+(reverse?Math.PI:0));
          if(key==='hollow'&&!tip){
            c.globalAlpha*=.44;scatter(c,'fish',seed,false,true);
          }
          else{
            c.globalAlpha*=tip ? .94 : .44;
            scatter(c,tip?.skill,seed,tip?.tier===4,lo);
          }
        }else if(q.eddy)eddy(c,q,lo||battle?0:g.t);
        else if(q.rail)rail(c,q);
        else if(q.dial)dial(c,lo);
        else if(q.ruts)ruts(c,q.ruts,lo);
        else if(q.n)base(c,q,key,sprite,lo||battle);
        else vignette(c,q,sprite,lo||battle);
        c.restore();
      }
    }
    c.restore();
  }
  return paint;
})();
