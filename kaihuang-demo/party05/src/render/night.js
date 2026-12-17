/* 永夜王庭。地面和首领场地用世界坐标，立面由已有深度队列排序。
   每个区域只保留一张石板和一张圆形地花，黑龙另有一张破损桥面。镜头移动或缩放都不分配整屏离屏图。 */
Object.assign(KH_DUTIES,{
  nt_gargoyle:['双坦分拉，别让两只靠近共鸣','照看双坦，躲开脚下的崩石','绕到石像背后，锁线侧闪引撞'],
  nt_wolf:['主坦拉狼王，副坦接住幼狼','把血痕目标抬到八成血止血','先杀幼狼，被追时依次穿索跑远'],
  nt_count:['撕裂两层换坦，拉离血池','血池往外放，盛宴前抬满全团','外排血池，打断虹吸，先杀血蝠'],
  nt_witch:['稳住朝向，躲碎片，光线避开队友','留意反伤，回响前补满全团','先打化身，引光穿镜，打断回响'],
  nt_rider:['躲幽骑，冲锋点你就绕到金柱后','避开红道，照顾被冲锋点名的人','引冲锋撞金柱，落马转火头颅'],
  nt_siren:['拉住修女，打断祷词，合唱进青圈','合唱前抬过半血，进青圈群疗','打断祷词，先杀修女，合唱进青圈'],
  nt_king:['让王斩劈中影卫，锁线就侧闪','躲斩痕，影卫读条时协助打断','先杀影卫，打断或控住它也能破招'],
  nt_dragon:['拉稳龙头，借落鳞避息，打本侧翼根','借鳞避息，接光后群疗，龙心前抬满','先破颚鳞，再打本侧翼根，留爆发打龙心']
});
const ntCourt=(()=>{
  const ink='#0c111b', stone='#394761', bronze='#b68a48', gold='#ead498', red='#813148', cold='#9adbf0';
  const themes=[
    null,
    {base:[43,53,68],light:'#9fc9de',rim:'#809eba',shade:'#172536',key:'#a7d2d6',glass:'#6996c4',glow:'cyan'},
    {base:[55,44,53],light:'#efb9ad',rim:'#b07884',shade:'#301d30',key:'#e1a288',glass:'#ce4959',glow:'fire'},
    {base:[44,44,63],light:'#c2c9ec',rim:'#908fbc',shade:'#1b1c37',key:'#95cbd9',glass:'#8377ce',glow:'violet'},
    {base:[51,41,42],light:'#e3b588',rim:'#b88453',shade:'#2f191e',key:'#efc882',glass:'#e58843',glow:'gold'}
  ];
  const TA=Math.PI*2;
  // 缓存严格按图块命名，光照变化仅切换已有图，不随时间、位置或分辨率增加 key。
  function tile(w,h,ax,ay,zoom,fn){
    const cv=mkCv(w*zoom,h*zoom),c=cv.getContext('2d');
    c.setTransform(cv.width/w,0,0,cv.height/h,0,0);c.translate(ax,ay);c.lineCap='round';c.lineJoin='round';
    fn(stKit(c,mkRng(99073+Math.floor(w*2+h))));
    return {cv,ax,ay,w,h};
  }
  function path(c,d,f,l=0,b=ink){
    const a=new Path2D(d);
    if(f){c.fillStyle=f;c.fill(a)}
    if(l){c.strokeStyle=b;c.lineWidth=l;c.stroke(a)}
  }
  function glow(c,x,y,r,color){
    const g=c.createRadialGradient(x,y,r*.03,x,y,r);
    g.addColorStop(0,color+'d0');g.addColorStop(.4,color+'41');g.addColorStop(1,color+'00');
    c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
  }
  function brick(k,x,y,w,h,face,hi,lo){
    const c=k.c;c.fillStyle=face;c.fillRect(x,y,w,h);
    k.line([x+.6,y+h-.6,x+.6,y+.6,x+w-.6,y+.6],hi,1.4);
    k.line([x+w-.6,y+.6,x+w-.6,y+h-.6,x+.6,y+h-.6],lo,1.5);
    c.strokeStyle=ink;c.lineWidth=1;c.strokeRect(x,y,w,h);
  }
  function gem(k,x,y,w,h,f,edge){
    k.poly([x,y-h,x+w,y,x,y+h,x-w,y],f,1.6,edge||ink);
    k.poly([x-w+1,y,x,y-h+1,x,y+1],'#fff8e049');
  }
  function floor(id,bs){
    const a=themes[id],T=400;
    return tile(T,320,0,0,bs*.83,k=>{
      const c=k.c,R=k.R;
      c.fillStyle=ink;c.fillRect(0,0,T,320);
      for(let j=0;j<4;j++){
        const y=j*80,off=(id===3?0:j%2)*50;
        for(let i=-1;i<4;i++){
          const x=i*100+off,v=R()*11-5|0;
          const f='rgb('+a.base.map(n=>n+v).join(',')+')';
          brick(k,x,y,100,80,f,'rgba(214,219,237,.16)','rgba(0,0,0,.24)');
          if(id===3){
            k.poly([x+50,y+5,x+93,y+40,x+50,y+75,x+7,y+40],i%2===j%2?'#bbb7e20c':'#0c112117',1.25,'#9c9acd20');
            gem(k,x+50,y+40,5,5,'#8e8ca243','#00000026');
          }else if(id===4){
            k.line([x+8,y+34,x+8,y+8,x+34,y+8],'#e6b66d22',1.6);
            k.line([x+92,y+46,x+92,y+72,x+66,y+72],'#e6b66d22',1.6);
          }else if(id===1 && (i+j)%2===0){
            for(const u of [9,91]) k.ell(x+u,y+9,2.3,2.3,'#a1a9bc5b',1,'#0e111735');
          }
          if(R()<.33)k.line([x+23,y+1,x+30,y+14,x+26,y+20,x+43,y+34],'#0d101b58',1.35);
          for(let j2=0;j2<7;j2++){
            c.fillStyle=j2%2?'#0809161c':'#ffebce15';c.fillRect(x+R()*96,y+R()*77,1+R()*6,1.2);
          }
        }
      }
      if(id===2){
        for(let i=0;i<21;i++){
          const x=10+R()*380,y=8+R()*303;
          k.ell(x,y,2+R()*3,1.9,i%3?'#a6415975':'#d2849275',0,null,R()*TA);
        }
      }
    }).cv;
  }

  // 长桥首尾有相同的交叠石阶。回程才看清桥下的龙鳞和断崖。
  function causeway(k,dragon){
    const c=k.c,R=k.R,tint=dragon?'#d8885d':'#8daabc';
    c.save();c.beginPath();c.arc(0,0,436,0,TA);c.clip();
    for(let side of [-1,1]){
      c.save();c.scale(side,1);
      for(let j=-6;j<7;j++){
        c.save();c.translate(0,j*70);
        for(let i=5;i>=0;i--){
          const x=i*90+(j&1)*45;
          c.save();c.translate(x,0);
          if(dragon){
            path(c,'M0 -52L57 -44L104 0L57 44L0 52L29 0Z',R()<.4?'#392d31':'#302931',3,ink);
            k.line([8,-43,55,-36,94,0,55,36,8,43],R()<.18?'#c67e5f5a':'#d2956c29',3);
            k.poly([42,-26,59,-22,86,0,68,-8],'#ed97621d');
          }else{
            path(c,'M0 -35L90 -35L116 0L90 35L0 35L26 0Z',R()<.4?'#283242':'#2e3848',3,'#161d2c');
            k.line([7,-30,87,-30,108,0],'#8aa39c42',2.7);
          }
          c.restore();
        }
        c.restore();
      }
      for(const y of [-239,239]){
        c.save();c.translate(0,y);
        brick(k,0,-12,462,24,dragon?'#493638':'#304057',tint+'7f',ink);
        for(let i=1;i<=5;i++){const x=i*75;k.line([x-30,-8,x+30,-8,x+30,7,x-30,7,x-30,-8],tint+'35',2);gem(k,x,0,6,6,tint+'a1')}
        c.restore();
      }
      if(dragon){
        c.translate(0,side<0?130:-96);
        path(c,'M456 -81L347 -57L304 -23L210 -11L176 23L117 22L170 29L222 3L264 -2L244 42L253 67L239 108L261 69L257 46L282 3L323 -3L358 -36L456 -43Z',ink,3,'#8e493b');
        k.line([185,17,217,-4,312,-12,352,-46,430,-62],'#753c36',5);
        k.line([322,-7,365,-27,429,-32],'#b57c51',3);
      }
      c.restore();
    }
    c.restore();
  }
  function mosaic(id,bs,dragon=false){
    const a=themes[id];
    return tile(1000,1000,500,500,bs*.57,k=>{
      const c=k.c;
      k.ell(0,0,498,498,'#0c0d1b70',4,ink);
      // 拱券状的双层石边，内圈压低对比度，让位给战斗预警。
      for(let i=0;i<48;i++){
        c.rotate(TA/48);
        k.poly([-32,-494,32,-494,29,-452,-29,-452],i%2?a.shade:'#252636',2.6,ink);
        k.line([-26,-462,0,-485,26,-462],a.rim+'80',2.2);
        gem(k,0,-465,i%4?4:7,i%4?6:11,i%4?a.rim:a.key,ink);
      }
      k.ell(0,0,499,499,null,3,a.key+'61');k.ell(0,0,452,452,null,3,a.rim+'b0');
      k.ell(0,0,436,436,null,2,a.key+'65');k.ell(0,0,324,324,null,2,a.key+'26');
      if(dragon||id===1)causeway(k,dragon);
      else if(id===3){
        // 尖拱和菱格彩玻璃的投影，保持低饱和给战斗标记留色。
        c.save();c.beginPath();c.arc(0,0,435,0,TA);c.clip();
        for(let i=-2;i<=2;i++){
          c.save();c.translate(i*181,15);c.transform(1,0,-.19,1,0,0);
          path(c,'M-76 -422H76V152Q64 233 0 296Q-64 233 -76 152Z','#6a74b71b',7,'#13162d9f');
          for(let j=0;j<4;j++){
            const x=35*j-52;
            c.save();c.translate(x,-60);
            for(let l=-3;l<3;l++){
              c.save();c.translate(0,88*l);
              k.poly([0,-41,15,0,0,41,-15,0],['#9fc7ea27','#665ea849','#c896d230'][(l+j+4)%3],2.2,'#11112457');
              c.restore();
            }
            c.restore();
          }
          c.save();c.translate(0,184);
          k.ell(0,0,46,46,'#1c2134d7',4,'#8986ae74');
          for(let j=0;j<8;j++){c.rotate(TA/8);path(c,'M0 0Q-21 -21 0 -39Q21 -21 0 0Z',(j&1)?'#7168a68a':'#53889887',2,'#00000062')}
          k.ell(0,0,11,11,'#cdb39399',3,ink);c.restore();c.restore();
        }
        c.restore();
      }else if(id===4){
        for(let i=0;i<12;i++){
          c.rotate(TA/12);
          k.poly([0,-420,66,-292,0,-158,-66,-292],i%2?'#81394939':'#bf825015',3,a.key+'41');
          path(c,'M0 -392L13 -348L44 -365L18 -316L0 -299L-18 -316L-44 -365L-13 -348Z',a.rim+'52');
          k.line([-40,-290,0,-202,40,-290],a.rim+'5b',4);
        }
      }else for(let i=0;i<16;i++){
        c.rotate(TA/16);
        path(c,'M0 -422Q-84 -337 -56 -270Q-25 -197 0 -168Q25 -197 56 -270Q84 -337 0 -422Z',i%2?a.rim+'0b':a.rim+'13',2.6,a.key+'21');
        if(i%2===0)k.line([0,-410,17,-370,0,-336,-17,-370,0,-410],a.key+'42',2.4);
      }
      k.ell(0,0,168,168,a.shade+'c9');
      for(let i=0;i<8;i++){c.rotate(TA/8);k.poly([0,-243,32,-88,0,-65,-32,-88],a.rim+'24',2,a.key+'33')}
      for(const radius of [170,157,98])k.ell(0,0,radius,radius,null,3,a.key+'44');
      c.globalAlpha=.31;
      if(id===1)path(c,'M-24 -84A87 87 0 1 0 79 28A77 77 0 0 1 -24 -84Z',a.key);
      if(id===2)for(let i=0;i<6;i++){c.rotate(TA/6);path(c,'M0 0Q58 -38 31 -73L0 -91L-31 -73Q-58 -38 0 0Z',a.glass,4,a.key)}
      if(id===3)path(c,'M0 -87L14 -28L72 -29L86 -12L72 5L13 0L9 60L0 88L-9 60L-13 0L-72 5L-86 -12L-72 -29L-14 -28Z',a.key);
      if(dragon){
        for(let i=0;i<12;i++){c.rotate(TA/12);k.poly([0,-145,14,-77,0,-61,-14,-77],a.key)}
        k.ell(0,0,58,58,a.key,4,ink);
      }else if(id===4)path(c,'M-78 -41L-43 -11L-26 -39L0 -69L26 -39L43 -11L78 -41L58 27L-58 27ZM-56 37H56V52H-56Z',a.key);
      c.globalAlpha=1;
    }).cv;
  }
  function rose(k,x,y,s){
    const c=k.c;c.save();c.translate(x,y);c.scale(s,s);
    k.ell(0,0,12,10,'#5b1c39',2,ink);
    path(c,'M-11 -2L-5 -10L4 -11L11 -3L8 5L1 10L-6 6L-3 2L4 3L5 -4L-3 -4L-4 -1Z','#bc3850',1.4,'#451433');
    path(c,'M-8 -5L-3 -10L3 -9L7 -6L1 -7Z M-1 -2L3 -3L1 2Z','#ee9b86'); c.restore();
  }
  function arch(k,id,tall){
    const c=k.c,a=themes[id],H=tall?198:131;
    k.ell(0,0,54,15,'#0208128c');
    c.save();c.scale(1,H/175);
    path(c,'M-39 -11V-91L-31 -129L0 -173L31 -129L39 -91V-11Z',a.shade,3);
    path(c,'M-33 -25V-100Q-29 -125 0 -156Q29 -125 33 -100V-25Z',a.glass,4,ink);
    path(c,'M-32 -82L-10 -113L0 -151L10 -113L32 -82L12 -43L-6 -54L-23 -33Z','#fff0cb40');
    c.save(); c.translate(0,-104);
    k.ell(0,0,26,26,a.shade,2,bronze);
    for(let i=0;i<8;i++){
      c.rotate(TA/8);
      path(c,'M0 0Q-14 -15 0 -23Q14 -15 0 0Z',i%2?a.glass:a.key,1.9,ink);
    }
    k.ell(0,0,6,6,gold,1.8,ink);c.restore();
    for(let i=-1;i<2;i++){
      const x=i*20;
      k.line([x-10,-22,x-10,-66,x,-78,x+10,-66,x+10,-22],ink,3);
      gem(k,x,-51,7,13,i%2?a.key:gold,ink);
    }
    for(const side of [-1,1]){
      c.save();c.scale(side,1);
      brick(k,32,-114,12,103,stone,a.rim,ink);
      for(const h of [22,88,119])brick(k,28,-h,20,8,'#604a43',bronze,ink);
      k.poly([31,-119,38,-154,46,-119],a.rim,2,ink);
      k.line([33,-122,0,-166],a.light,2);
      c.restore();
    }
    brick(k,-49,-18,98,13,stone,a.rim,ink);
    brick(k,-55,-8,110,13,a.shade,stone,ink);
    gem(k,0,-168,5,10,gold);c.restore();
  }
  function lamp(k,on){
    const c=k.c;
    k.ell(0,1,25,8,'#02071285');
    brick(k,-16,-11,32,16,stone,'#9093a5',ink);
    brick(k,-11,-38,22,27,'#2c354e','#5b7091',ink);
    gem(k,0,-23,5,9,bronze);
    brick(k,-16,-44,32,8,stone,'#778da7',ink);
    k.poly([-14,-45,14,-45,20,-56,-20,-56],'#6b4b2b',2,ink);
    k.line([-17,-54,17,-54],gold,1.5);
    if(on){
      glow(c,0,-63,39,'#e8ac3b');
      path(c,'M-12 -56Q-16 -63 -10 -75L-7 -66Q1 -77 -3 -85Q11 -78 9 -65L14 -70L13 -57Z','#ef8741',1.3,'#9e5529');
      path(c,'M-7 -56L-8 -65L-4 -62L2 -74L7 -57Z','#fff3b4');
    }else{
      glow(c,0,-65,18,'#6caad5');
      gem(k,0,-65,6,11,cold,'#456080');
    }
  }
  function tower(k,id,on){
    const c=k.c,a=themes[id];
    k.ell(0,0,70,17,'#0508169d');
    brick(k,-47,-171,94,169,a.shade,a.rim,ink);
    for(let i=0;i<5;i++){
      brick(k,-40,-26-22*i,80,21,stone,'#5c6982',ink);
      k.line([i%2?-10:13,-26-22*i,i%2?-10:13,-6-22*i],ink,1.3);
    }
    for(const side of [-1,1]){
      c.save();c.scale(side,1);
      brick(k,35,-169,17,167,'#3d465d','#7588a4',ink);
      brick(k,30,-172,27,11,stone,a.rim,ink);
      k.poly([34,-172,43,-221,52,-172],a.glass,2,ink);
      k.line([36,-175,43,-215],a.light,1.5);
      c.restore();
    }
    path(c,'M-40 -165L0 -247L40 -165Z',a.shade,3);
    path(c,'M-32 -170L0 -238L-6 -168Z',a.glass);
    k.line([-34,-168,1,-244,32,-168],a.rim,2.6);
    for(let i=0;i<4;i++){const x=i*6+8;k.line([-x,-228+i*14,x,-228+i*14],ink,1.8)}
    gem(k,0,-244,6,14,gold);
    brick(k,-40,-171,80,12,stone,bronze,ink);
    brick(k,-56,-15,112,17,stone,a.rim,ink);
    path(c,'M-27 -15V-45Q-27 -63 0 -78Q27 -63 27 -45V-15Z',ink,3,a.rim);
    path(c,'M-16 -28L-11 -36L-9 -55L-3 -61L4 -61L10 -54L12 -36L17 -28Z',on?gold:'#927141',2,ink);
    k.ell(0,-27,17,4,bronze,2,ink);
    k.ell(0,-23,4,5,on?gold:'#996e37',1.4);
    c.save();c.translate(0,-125);
    k.ell(0,0,39,39,ink,2.5,bronze);k.ell(0,0,34,34,on?'#8c512d':a.shade,1.6,a.rim);
    for(let i=0;i<12;i++){c.rotate(TA/12);k.line([0,-31,0,i%3?-27:-23],gold,i%3?1.8:3)}
    k.line([0,-22,0,0,on?14:-14,-14],gold,2.5);
    k.ell(0,0,4,4,'#ffebae',1.2,ink);
    if(on)glow(c,0,0,43,'#e1a837'); c.restore();
  }
  function banner(k,id){
    const a=themes[id],c=k.c;
    k.ell(0,0,35,10,'#080c1877');
    brick(k,-17,-9,34,12,stone,a.rim,ink);
    brick(k,-10,-21,20,12,bronze,gold,ink);
    k.line([0,-19,0,-152],ink,9);k.line([0,-19,0,-152],bronze,4);
    k.line([-32,-137,32,-137],ink,7);k.line([-32,-137,32,-137],gold,2.6);
    gem(k,0,-150,6,12,gold);
    k.poly([-24,-135,24,-135,24,-53,11,-60,0,-37,-13,-60,-24,-52],id===4?'#8c2636':a.glass,2.7,ink);
    k.poly([-8,-135,3,-135,11,-60,0,-37,-2,-80],'#160e2338');
    k.line([-20,-134,-20,-60,-10,-66,0,-47,10,-66,20,-60,20,-134],gold,1.5);
    path(c,'M-17 -112L-4 -106L0 -118L4 -106L17 -112L6 -99L5 -89L0 -79L-5 -89L-6 -99Z',gold,1.2,ink);
    gem(k,0,-99,3.5,8,a.shade);
  }
  function bush(k){
    const R=k.R;k.ell(0,0,45,13,'#05091688');
    k.poly([-28,-19,28,-19,21,2,-21,2],'#354351',1.7,ink);
    brick(k,-31,-22,62,8,stone,'#a4897c',ink);
    for(let i=0;i<35;i++)k.ell(R()*52-26,-15-R()*26,12,6,i%3?'#214548':'#436455',1.4,'#13202d',R()*TA);
    for(const [x,y,s] of [[-26,-33,.8],[-7,-44,.96],[15,-39,.75],[1,-22,.78],[25,-25,.53],[-19,-19,.45]])rose(k,x,y,s);
  }
  function throne(k){
    const c=k.c;
    k.ell(0,0,102,25,'#06071377');
    for(const s of [-1,1]){
      c.save();c.scale(s,1);
      path(c,'M37 -49L62 -170L76 -183L75 -159L89 -165L80 -142L93 -139L70 -89L63 -46Z','#5a3b35',3);
      path(c,'M48 -92L66 -164L71 -171L69 -151L82 -158L62 -120L82 -135L64 -98Z',bronze);
      c.restore();
    }
    path(c,'M-47 -42V-144L-22 -161L0 -196L22 -161L47 -144V-42Z','#532136',5,bronze);
    path(c,'M-39 -55V-138L0 -166L39 -138V-55Z','#841f38',2,gold);
    path(c,'M-25 -112L-10 -103L0 -120L10 -103L25 -112L18 -85H-18Z',gold,2,ink);
    gem(k,0,-95,5,8,'#be3d29');
    for(let i=0;i<3;i++)brick(k,-94+i*9,-11-i*12,188-i*18,13,'#514251','#a5816b',ink);
    brick(k,-61,-65,122,28,bronze,gold,ink);brick(k,-48,-70,96,20,red,'#be5663',ink);
    for(const s of [-1,1]){
      brick(k,s*61-10,-84,20,44,'#695042',gold,ink);gem(k,s*61,-83,10,13,bronze);gem(k,s*61,-84,5,6,gold);
    }
  }
  function eye(k){
    const c=k.c;
    path(c,'M-99 -4L-56 -14L-28 -26L-6 -23L22 -29L47 -14L98 -16L65 -1L51 1L23 20L1 20L-23 16L-44 10L-69 11L-46 4Z','#090d17',2.5,'#3d5570');
    k.line([-79,-6,-109,-25,-139,-27,-159,-39],ink,3);
    k.line([54,0,91,17,107,16,139,32],ink,3);
    k.line([20,-22,44,-39,62,-34,85,-46],ink,3.6);
    path(c,'M-49 -5Q-10 -42 51 -7Q-9 37 -49 -5Z','#ae541e',2,ink);
    path(c,'M-43 -6Q-12 -31 42 -8Q-12 23 -43 -6Z','#e49a31');
    k.ell(0,-5,18,16,'#eec33b');k.poly([0,-22,6,-5,0,13,-5,-5],ink,1,ink);
    k.ell(-6,-11,3,2,'#fff7b1');
    path(c,'M-58 -4Q-15 -43 52 -9Q5 -22 -14 -18Z','#162637',1.5,ink);
    path(c,'M-48 -4Q-3 36 60 -9Q9 17 -48 -4Z','#354e67',1.5,ink);
    k.line([-35,14,-10,24,20,26,50,13],stone,3);
  }
  function prepare(G){
    const m=G.map,bs=Math.min(1.3,sceneBS()[0]),key='ntCourt_'+bs;
    if(SCENE.key===key)return;
    SCENE.kind='big'; SCENE.key=key; SCENE.g=SCENE.tint=null;
    SCENE.lim={x0:-m.w/2-80,x1:m.w/2+80,y0:-m.h/2-115,y1:m.h/2+90};
    const S=SCENE.tiles={bs,fields:{},bells:[],lit:-1},P=[];
    const assets={};
    const get=(id,w,h,ay,fn)=>assets[id]||(assets[id]=tile(w,h,w/2,ay,bs,fn));
    const put=(x,y,sp,sc=1)=>{const p={k:'tree',x,y,sp,sc};P.push(p);return p};
    function post(x,y,id,high=false,sc=1){
      const getLamp=on=>high?get('tower'+id+on,152,292,264,k=>tower(k,id,on)):get('lamp'+on,90,106,94,k=>lamp(k,on));
      const a=getLamp(false),b=getLamp(true),p=put(x,y,a,sc);
      S.bells.push({id,p,a,b});
    }
    const flag=(x,y,id,sc=1)=>put(x,y,get('ban'+id,86,192,171,k=>banner(k,id)),sc);
    const window=(x,y,id,sc=1)=>put(x,y,get('win'+id,136,238,214,k=>arch(k,id,true)),sc);
    const plant=(x,y,sc=1)=>put(x,y,get('rose',105,87,65,bush),sc);
    for(const reg of m.regions){
      const [x,y]=reg.cp;
      post(x-126,y,reg.id);post(x+126,y,reg.id);
      if(reg.id===4){flag(x-334,y+72,4,.8);flag(x+334,y+72,4,.8)}
      else{flag(x-210,y-154,reg.id,.78);flag(x+210,y-154,reg.id,.78)}
    }
    for(const a of m.arenas){
      const id=a.reg,b=a.boss,r=a.r+18;
      for(const side of [-1,1]){
        const px=a.x+side*r*.79, py=a.y-r*.66;
        if(id===1)flag(px,py,id,.76);
        if(id===2){plant(px,py,1.1);plant(px+side*65,py+98,.85);window(a.x+side*r*.45,a.y-r*.95,id,.7)}
        if(id===3){window(px,py,id,.96);window(a.x+side*r*.5,a.y-r*.91,id,.83);window(a.x+side*r*.97,a.y-r*.28,id,.78)}
        if(id===4)flag(px,py,id,.98);
        post(a.x+side*r*.59,a.y-r*.86,id,false,.81);
        post(a.x+side*r*.86,a.y+r*.56,id,false,.7);
        if(id!==3)post(a.x+side*r,a.y-r*.24,id);
      }
      if(b==='nt_count')for(let i=-2;i<=2;i++)plant(a.x+i*105,a.y-r+Math.abs(i)*17);
      if(b==='nt_king')put(a.x,a.y-r,get('throne',220,239,209,throne));
      if(b==='nt_siren'||b==='nt_witch')window(a.x,a.y-r,id,1.14);
    }
    for(const id of [1,2,3]){
      const W=m.walls[id-1],h=W.a==='h',x=h?W.gate.c:0,y=h?0:W.gate.c;
      post(x+(h?-234:0),y+(h?0:-245),id,true,.94);
      post(x+(h?230:0),y+(h?0:235),id,false,.9);
    }
    post(1880,802,4,true,.95);
    for(const x of [-2530,-1840,-1270]){
      plant(x,-1450,.91);plant(x-125,-774,.8);
      if(x!==-1270)flag(x-180,-1402,2,.8);
    }
    for(let i=0;i<4;i++){window(2240+i*86,-1540,3,.77);post(2270+i*85,-785,3,false,.62)}
    for(const x of [-2780,-2320,-1870,-1050,-725,-258,270,1080,1600]){
      flag(x,438,x<0?1:4,.75);post(x,1620,x<0?1:4,false,.83);
    }
    for(let i=0;i<3;i++){
      flag(2725+i*455,515,4,.85);flag(2725+i*455,1580,4,.87);
    }
    S.eye=get('eye',334,126,60,eye);
    S.route=new Path2D();
    m.route.forEach(([x,y],i)=>i?S.route.lineTo(x,y):S.route.moveTo(x,y));
    S.edges=[
      {a:'h',at:-1920,from:-4000,to:4000},{a:'h',at:1920,from:-4000,to:4000},
      {a:'v',at:-4000,from:-1920,to:1920},{a:'v',at:4000,from:-1920,to:1920}
    ].concat(m.walls);
    SCENE.props=P.sort((a,b)=>a.y-b.y);
  }
  function illuminate(G,s){
    let lit=0;for(let i=1;i<4;i++)if(G.gates[i])lit|=1<<i;
    if(!G.bossU.some(u=>u.mob==='nt_king'&&u.alive))lit|=16;
    if(s.lit===lit)return;
    s.lit=lit;
    for(const {p,a,b,id} of s.bells){
      const on=lit&(1<<id);p.sp=on?b:a;
      p.glow=on?['gold',(b.ay===264?120:64)*p.sc,90*p.sc,.65]:null;
    }
  }
  function walls(c,G,W,x0,y0,x1,y1){
    const h=W.a==='h',v=W.at;
    if(v<(h?y0:x0)-85||v>(h?y1:x1)+180)return;
    const l=Math.max(W.from,(h?x0:y0)-28),r=Math.min(W.to,(h?x1:y1)+28);
    if(l>=r)return;
    function seg(x,y){
      if(y<=x)return;
      c.fillStyle=ink;
      if(h){
        c.fillRect(x,v-59,y-x,81);
        c.fillStyle='#34384d';c.fillRect(x,v-41,y-x,58);
        c.fillStyle='#575c72';c.fillRect(x,v-57,y-x,21);
        c.fillStyle='#888496';c.fillRect(x,v-57,y-x,3);
      }else{
        c.fillRect(v-20,x,40,y-x);
        c.fillStyle='#4f5264';c.fillRect(v-17,x,31,y-x);
        c.fillStyle='#878293';c.fillRect(v-17,x,3,y-x);
      }
      c.fillStyle=ink;
      for(let t=Math.ceil(x/83)*83;t<y;t+=83)if(h)c.fillRect(t,v-57,3,75);else c.fillRect(v-18,t,38,3);
    }
    if(!W.gate){seg(l,r);return}
    const Q=W.gate,p=Q.c-Q.w/2,q=Q.c+Q.w/2;
    seg(l,Math.min(p,r));seg(Math.max(q,l),r);
    if(q<l||p>r)return;
    c.save();
    if(h)c.translate(Q.c,v);else {c.translate(v,Q.c);c.rotate(Math.PI/2)}
    const a=Q.w/2;
    if(!G.gates[Q.r]){
      c.fillStyle='#221c2c';c.fillRect(-a,-17,Q.w,35);
      for(let i=-a;i<=a;i+=20){
        c.fillStyle='#895b38';c.fillRect(i-3,-55,7,78);
        c.fillStyle='#e4bd7d';c.fillRect(i-2,-55,2,78);
        c.beginPath();c.moveTo(i-7,-50);c.lineTo(i,-73);c.lineTo(i+7,-50);c.fill();
      }
      c.fillStyle=ink;c.fillRect(-a,-45,Q.w,13);
      c.fillStyle=bronze;c.fillRect(-a,-43,Q.w,6);
      c.fillStyle='#b3763d';c.beginPath();c.arc(0,-15,22,0,TA);c.fill();
      c.fillStyle='#3e2837';c.beginPath();c.arc(0,-15,16,0,TA);c.fill();
      c.fillStyle=gold;c.fillRect(-3,-19,6,14);
    }else{
      c.fillStyle='#e9c98435';c.fillRect(-a,-16,Q.w,28);
      c.fillStyle=gold;c.fillRect(-a,-16,Q.w,3);
    }
    c.restore();
  }
  // 脚下的两枚小箭头只在脱战时引向同区首领。跨区先指门，避免误导玩家穿墙。
  function guide(c,G){
    if(!G.player.alive||G.seal||raidFighting(G))return;
    const r=G.region, b=G.bossU.find(e=>e.alive&&e.arena.reg===r.id);
    let target=b;
    if(!target && G.gates[r.id]){
      const next=G.map.regions[r.id],w=next&&gateBetween(G.map,r,next);
      if(!w)return;
      target={x:w.a==='h'?w.gate.c:w.at,y:w.a==='v'?w.gate.c:w.at};
      if(dist(G.player,target)<100)target={x:next.cp[0],y:next.cp[1]};
    }
    if(!target||dist(G.player,target)<300&&b)return;
    const P=G.player,ang=Math.atan2(target.y-P.y,target.x-P.x);
    c.save();c.translate(P.x,P.y);c.rotate(ang);c.lineCap='round';c.lineJoin='round';
    for(let j=0;j<2;j++){
      const x=124+j*15;
      c.beginPath();c.moveTo(x-12,-12);c.lineTo(x,0);c.lineTo(x-12,12);
      c.lineWidth=7;c.strokeStyle='#0e1420bf';c.stroke();
      c.lineWidth=3.3;c.strokeStyle=j?'#ffdcae':'#c69759';c.stroke();
    }
    c.restore();
  }
  function draw(c,G,hw,hh){
    const S=SCENE.tiles,M=G.map,Z=VIEW.z;
    const x0=CAM.x-hw-3,x1=CAM.x+hw+3,y0=CAM.y-hh-4,y1=CAM.y+hh+4;
    illuminate(G,S);
    c.save();c.translate(LW/2+CAM.sx-CAM.x*Z,LH/2+CAM.sy-CAM.y*Z*KY);c.scale(Z,Z*KY);
    for(const r of M.regions){
      if(r.x0>x1||r.x1<x0||r.y0>y1||r.y1<y0)continue;
      const f=S.fields[r.id]||(S.fields[r.id]={ground:floor(r.id,S.bs),seal:null});
      const l=Math.max(r.x0,Math.floor(x0/400)*400),u=Math.max(r.y0,Math.floor(y0/320)*320);
      const ri=Math.min(r.x1,x1),bo=Math.min(r.y1,y1);
      for(let x=l;x<ri;x+=400)for(let y=u;y<bo;y+=320)c.drawImage(f.ground,x,y,400+.6/Z,320+1/Z);
    }
    c.lineCap='round';c.lineJoin='round';
    for(const [width,col] of [[197,'#0b0e1942'],[166,'#ba986225'],[159,'#1c192c62'],[130,'#090c1333'],[123,'#9f7b5921']]){
      c.strokeStyle=col;c.lineWidth=width;c.stroke(S.route);
    }
    for(const a of M.arenas){
      const x=a.x,y=a.y,r=a.r;
      if(x+r<x0||x-r>x1||y+r<y0||y-r>y1)continue;
      const f=S.fields[a.reg];if(!f)continue;
      const dragon=a.boss==='nt_dragon', slot=dragon?'bridge':'seal';
      if(!f[slot])f[slot]=mosaic(a.reg,S.bs,dragon);
      c.drawImage(f[slot],x-r,y-r,r*2,r*2);
    }
    for(const r of M.regions){
      const [x,y]=r.cp;if(x<x0-85||x>x1+85||y<y0-85||y>y1+85)continue;
      c.lineWidth=2.6;c.strokeStyle='#e2be7199';c.beginPath();c.arc(x,y,77,0,TA);c.stroke();
      c.lineWidth=1.7;c.strokeStyle='#ffe7a766';c.beginPath();c.arc(x,y,67,0,TA);c.stroke();
      c.fillStyle='#f2c2751f';c.fill();
    }
    for(const w of S.edges)walls(c,G,w,x0,y0,x1,y1);
    if(x0<-255&&x1>-666&&y0<945&&y1>683&&!G.gates[4]){
      const e=S.eye;
      const f=Math.max(.07,Math.min(1,3.9-(G.t||0)));
      c.drawImage(e.cv,-457-e.ax,804-e.ay*f,e.w,e.h*f);
    }
    guide(c,G);
    c.restore();
    if(G.gates[4]){
      c.fillStyle='rgba(255,204,130,.09)';c.fillRect(0,0,LW,LH);
      c.save();c.globalAlpha=.38;c.drawImage(GLOW.gold,-LW*.5,-LH,LW*1.8,LH*2);c.restore();
    }
  }
  return {prepare,draw};
})();
function ntScene(G){ntCourt.prepare(G)}
function ntGround(c,G,hw,hh){ntCourt.draw(c,G,hw,hh)}

