/* 永夜王庭。地面和首领场地用世界坐标，立面由已有深度队列排序。
   每个区域缓存一张石板，每座战场一张地花。镜头移动或缩放都不分配整屏离屏图。 */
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
        if(b==='nt_siren'){window(px,py,id,.96);window(a.x+side*r*.5,a.y-r*.91,id,.83);window(a.x+side*r*.97,a.y-r*.28,id,.78)}
        if(id===4)flag(px,py,id,.98);
        post(a.x+side*r*.59,a.y-r*.86,id,false,.81);
        post(a.x+side*r*.86,a.y+r*.56,id,false,.7);
        if(id!==3)post(a.x+side*r,a.y-r*.24,id);
      }
      if(b==='nt_count')for(let i=-2;i<=2;i++)plant(a.x+i*105,a.y-r+Math.abs(i)*17);
      if(b==='nt_king')put(a.x,a.y-r,get('throne',220,239,209,throne));
      if(b==='nt_siren'||b==='nt_witch')window(a.x,a.y-r,id,1.14);
    }
    for(const W of m.walls){
      const id=W.gate.r,h=W.a==='h',x=h?W.gate.c:W.at,y=h?W.at:W.gate.c;
      post(x+(h?-245:0),y+(h?0:-245),id,true,.86);
      post(x+(h?245:0),y+(h?0:245),id,false,.84);
    }
    // 入口薄雾与林地。侧景避开战斗地面，由现有深度序列排序。
    const dead=get('elm',198,228,211,k=>{
      const c=k.c;
      k.ell(0,0,67,13,'#06091e66');
      for(const [x,y,q] of [[3,-10,1],[-22,-36,.73],[17,-67,.6]]){
        c.save();c.translate(x,y);c.scale(q,q);
        path(c,'M-53 14L-16 -9L-8 -71L-41 -99L-72 -99L-91 -123L-69 -109L-36 -110L-60 -152L-27 -112L-11 -94L0 -130L-12 -168L-32 -188L-7 -176L8 -148L37 -199L24 -156L47 -171L23 -139L10 -95L40 -111L58 -148L52 -113L86 -128L48 -101L11 -75L18 -10L40 12L0 0Z','#141921',3,'#090d18');
        k.line([-38,4,-10,-12,0,-78,-30,-103],'#524454',3);k.line([11,-44,4,-85,39,-105],'#434b60',2);c.restore();
      }
    });
    for(const x of [-3880,-3590,-1730,-1530,-1220,-375]){
      for(const s of [-1,1]){const y=1060+s*(582+Math.abs(x%140));put(x,y,dead,1+(x%7)*.045);put(x+82,y+41,dead,.63)}
    }
    for(const side of [-1,1]){
      for(let x=-3230;x<=-2050;x+=230)post(x,1080+side*377,1,false,.72);
      for(let x=1730;x<2190;x+=190)post(x,-1000+side*205,4,false,.74);
      for(let i=0;i<5;i++){
        const x=-1640-i*182;plant(x,-962+side*51,.88);
        flag(1705+i*170,737+side*25,3,.7);
        if(i%2===0)window(x,-1590,2,.85);
      }
      for(let i=0;i<4;i++){
        const x=671+i*235;flag(x,955+side*434,3,.76);
        window(3050+side*429,780+i*198,3,1);
      }
      for(let i=0;i<6;i++)flag(934+side*(343+i*47),-1344+i*117,4,.74);
    }
    for(let i=0;i<5;i++){
      put(-860+(i-2)*131,-1545,get('can',102,112,87,k=>lamp(k,true)),.79);
      put(-3090+(i-2)*212,-1480+Math.abs(2-i)*57,get('mirror',136,238,214,k=>arch(k,2,true)),.93);
    }
    // 王庭中央的两处实体地形。泉池旁有蔷薇树篱，石冢入口以青灯引路。
    for(const p of m.islands){
      const west=p.reg===2;
      const island=get('isle'+p.reg,432,428,214,k=>{
        const c=k.c,t=themes[p.reg],r=p.r;
        k.ell(0,0,r,r,t.shade,10,ink);k.ell(0,0,r-6,r-6,'#182137',5,t.rim);
        for(let i=0;i<24;i++){
          c.rotate(TA/24);
          const a=r-19;
          brick(k,-16,-a-11,32,25,west?'#674452':'#3c385a',t.key,ink);
          if(i%3===0)gem(k,0,-a,6,9,t.key);
        }
        if(west){
          for(let i=0;i<5;i++)k.ell(0,0,134-i*17,134-i*17,i%2?'#264552':'#2c535e',3,'#8ed6d04c');
          for(let i=0;i<12;i++){
            c.rotate(TA/12);
            path(c,'M0 0Q23 -98 0 -120Q-23 -98 0 0Z','#73bfd93a',2,'#92e3f36a');
            rose(k,0,-141,.82);
          }
          k.ell(0,0,46,46,'#45354a',4,bronze);rose(k,0,0,2.1);
        }else{
          path(c,'M-46 -93L46 -93L69 -49L36 92H-36L-69 -49Z','#4c4e67',9,ink);
          path(c,'M-39 -81L39 -81L58 -45L28 81H-28L-58 -45Z','#272b44',4,'#a1a2be');
          path(c,'M-8 -68H8V-38H40V-22H8V48L0 63L-8 48V-22H-40V-38H-8Z','#8f90aa',2,ink);
          gem(k,0,-30,11,14,cold);
          for(const s of [-1,1]){glow(c,s*91,0,49,'#36cbd9');gem(k,s*91,0,9,17,cold)}
        }
      });
      // 直接铺在地面，避免立面排序盖过从后方经过的队员。
      if(west)S.pool=island;else S.crypt=island;
    }
    S.fork=get('fork',408,408,204,k=>{
      const c=k.c;
      k.ell(0,0,166,166,'#182337bb',7,'#141625');
      k.ell(0,0,159,159,null,3,'#c59c68');
      for(let i=0;i<16;i++){
        c.rotate(TA/16);
        k.poly([0,-149,23,-106,0,-65,-23,-106],i%2?'#495573':'#35405a',3,'#272537');
        gem(k,0,-129,6,11,i%2?'#9ac9e0':bronze);
      }
    });
    for(const s of [-1,1]){
      put(-785+s*237,375,get('statue'+s,86,192,171,k=>banner(k,s<0?2:3)),1);
      for(let i=0;i<3;i++){
        const grave=get('grave',86,113,100,k=>{
          path(k.c,'M-28 0V-56Q0 -95 28 -56V0Z','#454c65',4,ink);
          brick(k,-37,-15,74,17,'#494862','#7886a2',ink);
          k.line([0,-66,0,-27],'#a19bbf',6);k.line([-14,-52,14,-52],'#a19bbf',6);
        });
        put(244+i*105,903+s*241,grave,.87);
      }
    }
    const chain=get('chandelier',187,177,155,k=>{
      const c=k.c;
      k.line([0,-149,0,-35],bronze,4);
      for(const s of [-1,1]){
        c.save();c.scale(s,1);
        path(c,'M0 -40Q45 -12 76 -59L79 -46Q48 -7 0 -22Z',bronze,2,ink);
        for(let i=1;i<4;i++){
          const x=i*25,y=-35-i*i*3;
          brick(k,x-4,y-20,8,22,gold,'#f4e5d3',ink);glow(c,x,y-24,34,'#dd882f');gem(k,x,y-24,4,10,'#ffebbf');
        }
        c.restore();
      }
      gem(k,0,-18,13,17,'#c85147',gold);
    });
    for(const s of [-1,1])put(-860+s*247,-1494,chain,.93);
    S.eye=get('eye',334,126,60,eye);
    S.route=new Path2D();
    for(const road of m.roads)road.forEach(([x,y],i)=>i?S.route.lineTo(x,y):S.route.moveTo(x,y));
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
    if(!ntGateOpen(G,Q)){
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
  // 岔口给玩家两支箭头，清掉一翼后指向下一座未清翼。
  function guide(c,G){
    if(!G.player.alive||G.seal||raidFighting(G))return;
    const r=G.region, b=G.bossU.find(e=>e.alive&&e.arena.reg===r.id);
    const P=G.player;
    const arrow=(x,y,label,col)=>{
      const a=Math.atan2(y-P.y,x-P.x);
      c.save();c.translate(P.x,P.y);c.rotate(a);c.lineCap='round';c.lineJoin='round';
      for(let j=0;j<2;j++){
        const v=(label?126:97)+j*15;
        c.beginPath();c.moveTo(v-12,-12);c.lineTo(v,0);c.lineTo(v-12,12);
        c.lineWidth=7;c.strokeStyle='#0e1420bf';c.stroke();
        c.lineWidth=3.3;c.strokeStyle=col;c.stroke();
      }
      c.restore();
      if(label){
        const [px,py]=W2S(P.x+166*Math.cos(a),P.y+179*Math.sin(a)+(Math.sin(a)>.25?18:-15));
        c.save();c.setTransform(PXS,0,0,PXS,0,0);txt(c,label,px,py,'700 12px '+FONT,col,'center',3);c.restore();
      }
    };
    if(b){if(dist(P,b)>300)arrow(b.x,b.y,'','#ffda92');return}
    if(G.gates[4]||ntShortcut(G))return;
    const wings=[2,3].filter(i=>!G.gates[i]);
    for(const id of wings){
      const wall=ntFirstGate(G,r.id,id);if(!wall)continue;
      const h=wall.a==='h',x=h?wall.gate.c:wall.at,y=h?wall.at:wall.gate.c;
      const near=len2(x-P.x,y-P.y)<114,cp=G.map.regions[id-1].cp;
      arrow(near?cp[0]:x,near?cp[1]:y,id===2?'蔷薇内庭':'墓穴马场',id===2?'#ffa9ba':'#9ddcf3');
    }
  }
  // 保留旧徽章作为中央暗纹，外轮廓、地材和陈设按实际场地绘制。每座场地仅首次进入视野时烘焙。
  function courtFloor(a,bs){
    const b=a.boss,t=themes[a.reg],r=a.r;
    const {w,h}=a;
    return tile(w*2,h*2,w,h,.55*bs,k=>{
      const c=k.c,R=k.R;
      const rim=q=>{c.beginPath();ntArenaPath(c,a,0,0,q,q)};
      const stripe=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)};
      const step=(x,y,w,n)=>{for(let i=0;i<n;i++)brick(k,x,y+i*15,w,16,'#4a4149','#9a7e6a',ink)};
      const runner=(x,y,w,h,f)=>{
        stripe(x,y,w,h,f);
        for(const j of [9,17,w-9,w-17])stripe(x+j,y,2,h,'#d9b17188');
      };
      rim(1);c.save();c.clip();
      stripe(-w,-h,2*w,2*h,t.shade+'75');
      const size=b==='nt_witch'?440:r*1.48;
      c.globalAlpha=b==='nt_gargoyle'||b==='nt_dragon'?.88:.62;
      c.drawImage(mosaic(a.reg,bs,b==='nt_dragon'),-size,-size,2*size,2*size);
      c.globalAlpha=1;
      if(b==='nt_gargoyle'){
        for(const s of [-1,1]){
          for(let i=-6;i<6;i++)brick(k,i*81,s*309-13,80,26,'#384965','#90a5be',ink);
          for(let i=-4;i<=4;i++)gem(k,i*104,s*308,9,11,'#cba65a');
          for(const j of [148,155,280])stripe(-w,s*j,w*2,3,'#8ba0b778');
        }
      }else if(b==='nt_wolf'){
        stripe(-w,-h,w*2,h*2,'#203e3dc5');
        for(let i=0;i<440;i++){
          const x=R()*2*w-w,y=R()*2*h-h;
          k.ell(x,y,4+R()*24,1+R()*7,i%3?'#111f284c':'#779c723c',0,null,R()*TA);
        }
        glow(c,18,-68,420,'#516b85');
        path(c,'M-11 -182A175 175 0 1 0 168 18A163 163 0 0 1 -11 -182Z','#9dcfe545',4,'#a6ebf048');
        for(const [x,y] of a.rim)for(let i=0;i<3;i++)brick(k,x*.86-64+i*44,y*.85,43,28,'#465463','#728377',ink);
      }else if(b==='nt_count'){
        runner(-116,-h,232,2*h,'#671a30a6');
        for(const s of [-1,1]){
          step(s*271-117,-389,234,6);
          const x=s*373;
          brick(k,x-39,-246,78,507,'#451b28','#c49766',ink);
          runner(x-36,-243,72,498,'#872638a9');
          for(let i=-4;i<=4;i++){
            const y=i*53;
            for(const j of [-20,20])k.ell(x+j,y,11,14,'#84675d',2,'#d0b18d');
            if(i%2===0){glow(c,x,y,45,'#ce7031');gem(k,x,y,5,10,gold)}
          }
        }
      }else if(b==='nt_witch'){
        for(let i=0;i<8;i++){
          c.rotate(TA/8);
          stripe(-47,-510,94,357,'#677bbc32');
          for(const x of [-47,47])stripe(x,-488,3,348,'#bcb7e273');
          path(c,'M-79 -437L-56 -463H56L79 -437L32 -393H-32Z','#473952',4,'#bdadce');
          path(c,'M-64 -437L-48 -453H48L64 -437L28 -403H-28Z','#6595ae');
          path(c,'M-36 -449H-7L-42 -422L-54 -437ZM25 -449H39L-6 -406H-20Z','#9ce8ee96');
        }
        for(const radius of [145,213,328,384])k.ell(0,0,radius,radius,null,3,'#b5b5ed5a');
      }else if(b==='nt_rider'){
        stripe(-w,-h,w*2,h*2,'#5f4737dc');
        for(let i=0;i<840;i++)stripe(R()*2*w-w,R()*2*h-h,3+R()*14,2,i%2?'#b8885642':'#381a2345');
        for(let i=-2;i<=2;i++){
          stripe(-w,148*i-2,w*2,4,'#ceb18357');
          for(const s of [-1,1])k.line([s*352,i*148-50,s*407,i*148,s*352,i*148+50],'#ddac755c',5);
        }
        for(const s of [-1,1]){
          for(let i=0;i<3;i++)for(let j=-6;j<6;j++)brick(k,j*92,s*(318+i*22)-11,91,22,'#393746','#96888a',ink);
          stripe(s*452,-296,4,592,'#d9b3717a');
        }
      }else if(b==='nt_siren'){
        runner(-98,-h,196,2*h,'#28255d94');
        step(-140,-391,280,5);brick(k,-115,-433,230,55,'#645983','#d7c89c',ink);
        for(const s of [-1,1]){
          for(let i=0;i<8;i++){
            const y=-222+i*88;
            brick(k,s*303-48,y,96,26,'#43374b','#a48a64',ink);
            k.poly([s*377,y-6,s*360,y+55,s*131,y+211,s*139,y+101],['#81c4e634','#e89dd622','#9e8df639'][i%3]);
          }
        }
        k.ell(0,0,162,162,'#1921384d',5,'#8d8ababb');
        for(let i=0;i<12;i++){c.rotate(TA/12);path(c,'M0 0Q-65 -79 0 -151Q65 -79 0 0Z',i%2?'#4974b344':'#b46f9e47',4,'#9483976b')}
      }else if(b==='nt_king'){
        runner(-144,-495,288,986,'#6a1f339a');
        for(const s of [-1,1]){
          step(s*194-77,-418,154,14);
          stripe(s*194-43,-418,86,209,'#75193080');
          for(let i=0;i<7;i++)gem(k,s*292,i*95-179,13,20,'#99703f');
        }
        path(c,'M-121 -75L-38 -43L0 -125L38 -43L121 -75L76 52H-76Z','#ad713834',6,'#bd985c73');
        gem(k,0,-17,23,36,'#ab713676','#cca37e86');
      }else{
        for(const [x,y] of a.rim){
          const p=[x,y,.77*x+44,.79*y,.72*x-2,.71*y,.52*x+18,.54*y];
          k.line(p,ink,14);k.line(p,'#db7b3b9b',4);
          k.poly([x-68,y+57,.85*x,.86*y,x+82,y-52],ink);
          glow(c,x*.9,y*.87,86,'#a84422');
        }
      }
      c.restore();
      for(const [q,color,n] of [[1,ink,11],[1,t.rim,3],[.962,t.key+'70',2.5]]){
        rim(q);c.lineWidth=n;c.strokeStyle=color;c.stroke();
      }
      for(const [x,y] of a.rim)gem(k,x*.991,y*.99,9,13,t.key);
    }).cv;
  }
  // 深渊轮廓取自碰撞数据。屋顶吊桥落下前，齿闸后方可望见城中灯火。
  function chasm(c,d,locked){
    const {x0,x1,y,half,ramp}=d;
    c.save();c.beginPath();c.rect(x0,y>0?0:-1920,x1-x0,1920);c.clip();
    for(const s of [-1,1]){
      c.save();c.translate(0,y);c.scale(1,s);
      c.beginPath();c.moveTo(x0,1120);c.lineTo(x0+ramp,half);c.lineTo(x1-ramp,half);c.lineTo(x1,1120);
      const fog=c.createLinearGradient(0,half,0,1100);
      fog.addColorStop(0,'#070c1b');fog.addColorStop(1,d.reg===4?'#6d4145':'#314b69');
      c.fillStyle=fog;c.fill();c.strokeStyle='#6e778e';c.lineWidth=11;c.stroke();c.clip();
      c.fillStyle='#141929';
      for(let i=0;i<18;i++){
        const x=x0+93+i*94,v=half+93+((i*67)%201);
        c.fillRect(x-34,v,68,850);c.beginPath();c.moveTo(x-47,v);c.lineTo(x,v-107);c.lineTo(x+47,v);c.fill();
        if(d.reg===4){c.fillStyle='#e29b60';for(let j=0;j<3;j++)c.fillRect(x-19+j*17,v+12,6,13);c.fillStyle='#141929'}
      }
      c.restore();
    }
    if(locked){
      c.fillStyle=ink;c.fillRect(x0+90,y-half,155,2*half);c.fillStyle=bronze;c.fillRect(x0+84,y-half,7,2*half);
      for(let i=-4;i<=4;i++){c.fillStyle='#8e745d';c.fillRect(x0+77,y+i*44-4,29,9)}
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
      const f=S.fields[r.id]||(S.fields[r.id]={ground:floor(r.id,S.bs)});
      const l=Math.max(r.x0,Math.floor(x0/400)*400),u=Math.max(r.y0,Math.floor(y0/320)*320);
      const ri=Math.min(r.x1,x1),bo=Math.min(r.y1,y1);
      for(let x=l;x<ri;x+=400)for(let y=u;y<bo;y+=320)c.drawImage(f.ground,x,y,400+.6/Z,320+1/Z);
    }
    c.lineCap='round';c.lineJoin='round';
    for(const [width,col] of [[197,'#0b0e1942'],[166,'#ba986225'],[159,'#1c192c62'],[130,'#090c1333'],[123,'#9f7b5921']]){
      c.strokeStyle=col;c.lineWidth=width;c.stroke(S.route);
    }
    const stamp=(x,y,i)=>{
      if(x>x1+i.ax||x<x0-i.ax||y>y1+i.ay||y<y0-i.ay)return;
      c.drawImage(i.cv,x-i.ax,y-i.ay,i.w,i.h);
    };
    for(const p of M.islands)stamp(p.x,p.y,p.reg===2?S.pool:S.crypt);
    stamp(...M.fork,S.fork);
    for(const d of M.decks)if(d.x0<=x1&&d.x1>=x0)chasm(c,d,d.reg===4&&!(S.lit&16));
    for(const a of M.arenas){
      const {w,h}=a;
      if(a.x+w<x0||a.x-w>x1||a.y+h<y0||a.y-h>y1)continue;
      const f=S.fields[a.reg];if(!f)continue;
      if(!f[a.boss])f[a.boss]=courtFloor(a,S.bs);
      c.drawImage(f[a.boss],a.x-w,a.y-h,w*2,h*2);
    }
    for(const r of M.regions){
      const [x,y]=ntCheckPoint(G,r);if(x<x0-85||x>x1+85||y<y0-85||y>y1+85)continue;
      c.lineWidth=2.6;c.strokeStyle='#e2be7199';c.beginPath();c.arc(x,y,77,0,TA);c.stroke();
      c.lineWidth=1.7;c.strokeStyle='#ffe7a766';c.beginPath();c.arc(x,y,67,0,TA);c.stroke();
      c.fillStyle='#f2c2751f';c.fill();
    }
    for(const w of S.edges)walls(c,G,w,x0,y0,x1,y1);
    if(x0<-3550&&x1>-3890&&y0<945&&y1>683&&!G.gates[4]){
      const e=S.eye;
      const f=Math.max(.07,Math.min(1,3.9-(G.t||0)));
      c.drawImage(e.cv,-3680-e.ax,804-e.ay*f,e.w,e.h*f);
    }
    c.restore();
    if(G.gates[4]){
      c.fillStyle='rgba(255,204,130,.09)';c.fillRect(0,0,LW,LH);
      c.save();c.globalAlpha=.38;c.drawImage(GLOW.gold,-LW*.5,-LH,LW*1.8,LH*2);c.restore();
    }
  }
  return {prepare,draw,guide};
})();
function ntScene(G){ntCourt.prepare(G)}
function ntGround(c,G,hw,hh){ntCourt.draw(c,G,hw,hh)}


// 王庭地图以可走的廊道和每个首领的实地轮廓标注进度。两翼互不锁门。
function ntCartography(c,g,m,big,t){
  const M=g.map,kx=m.w/M.w,ky=(m.h-(big?28:11))/M.h;
  const X=x=>m.x+(x+4000)*kx,Y=y=>m.y+(y+1920)*ky;
  const dot=(x,y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()};
  const stroke=(x1,y1,x2,y2,w,color)=>{
    c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(X(x1),Y(y1));c.lineTo(X(x2),Y(y2));c.stroke();
  };
  c.save();
  if(big){c.fillStyle='#070912c9';c.fillRect(0,0,LW,LH)}
  else{
    // 字与箭头在景物之后、地图之前绘制，经过树冠时仍能看清。
    const z=VIEW.z;
    c.save();c.translate(LW/2+CAM.sx-CAM.x*z,LH/2+CAM.sy-CAM.y*z*KY);c.scale(z,z*KY);
    ntCourt.guide(c,g);c.restore();
  }
  rr(c,m.x-3,m.y-3,m.w+6,m.h+6,4);
  c.fillStyle='#0c101bf5';c.fill();c.strokeStyle='#987450';c.lineWidth=1.5;c.stroke();
  const label=(s,x,y,v,k=11)=>txt(c,s,x,y,'600 '+k+'px '+FONT,v,'center',2.6);
  const col=['','#acd2e1','#f1a8b9','#b0b8fb','#f4c788'];
  for(const r of M.regions){
    const open=ntRegionOpen(g,r.id);
    c.fillStyle=col[r.id]+(open?'29':'10');
    c.fillRect(X(r.x0)+1,Y(r.y0)+1,(r.x1-r.x0)*kx-2,(r.y1-r.y0)*ky-2);
    if(big)label((g.gates[r.id]?'✓ ':'')+['','雾林 · 前庭','西翼 · 蔷薇内庭','东翼 · 墓穴与教堂','王宫 · 穹顶'][r.id],X((r.x0+r.x1)/2),Y(r.y0)+14,open?col[r.id]:'#97888b',12);
  }
  for(const [i,line] of M.roads.entries()){
    const open=i===7?!g.bossU.some(u=>u.alive&&u.mob==='nt_king'):i>=5?ntRegionOpen(g,4):!i||g.gates[1];
    c.beginPath();
    line.forEach(([x,y],j)=>j?c.lineTo(X(x),Y(y)):c.moveTo(X(x),Y(y)));
    c.strokeStyle=open?'#857864':'#3e3644';c.lineWidth=big?6:1.4;c.stroke();
    if(big){c.strokeStyle=open?'#f3d6a7':'#8b7b71';c.lineWidth=1.1;c.setLineDash([5,4]);c.stroke();c.setLineDash([])}
  }
  for(const p of M.islands){
    const x=X(p.x),y=Y(p.y);
    dot(x,y,p.r*kx+1,col[p.reg]);dot(x,y,p.r*kx,'#16162a');
    if(big)label(p.reg===2?'泉':'冢',x,y+3,col[p.reg],9);
  }
  if(big)for(const [i,tag] of [['2','血蝠侧廊'],['4','修女侧廊']]){
    const [x,y]=M.roads[i][1];label(tag,X(x+(i==='2'?-351:375)),Y(y)+(i==='2'?14:10),'#cfbea3',10);
  }
  for(const w of M.walls){
    const v=w.a==='h',q=w.gate,color=ntGateOpen(g,q)?'#89e0af':'#c55b61',r=big?4.1:2;
    if(v)stroke(w.from,w.at,w.to,w.at,big?3:1.5,'#090b12');
    else stroke(w.at,w.from,w.at,w.to,big?3:1.5,'#090b12');
    dot(X(v?q.c:w.at),Y(v?w.at:q.c),r+1,'#0d101a');dot(X(v?q.c:w.at),Y(v?w.at:q.c),r,color);
  }
  if(big){
    for(const p of M.packs)if(p.pat&&g.units.some(u=>u.alive&&u.pk===p)){
      c.setLineDash([2,3]);stroke(...p.pat[0],...p.pat[1],1.5,'#f8a877');c.setLineDash([]);
    }
    for(const u of g.units)if(u.alive&&u.pk)dot(X(u.x),Y(u.y),1.6,'#eb9b7c');
  }
  for(const a of M.arenas){
    const b=g.bossU.find(b=>b.arena===a&&b.alive),on=b&&ntUnlocked(g,b);
    const x=X(a.x),y=Y(a.y),v=b?(on?'#ffad8f':'#ab8b89'):'#8ec7af';
    c.beginPath();ntArenaPath(c,a,x,y,kx,ky);c.fillStyle=on?'#60363e':'#171b2b';c.fill();c.strokeStyle=v;c.lineWidth=big?1.7:1;c.stroke();
    if(on||big)dot(x,y,big?4:2,v);
    if(big){
      label((!b?'✓ ':'')+MOB[a.boss].n,x,y+15,v);
      label(a.n,x,y-14,on?'#f8dfb6':'#aeaba5',10);
    }
  }
  if(big){
    const [cx,cy]=ntCheckPoint(g,g.region);
    dot(X(cx),Y(cy),4.5,'#f6d370');
    for(const u of g.party)if(u.alive&&u!==g.player)dot(X(u.x),Y(u.y),1.9,'#88dfad');
  }
  const x=X(g.player.x),y=Y(g.player.y),size=big?5:2.7;
  dot(x,y,size+1.5,'#151628');dot(x,y,size,'#fff8d6');
  if(big){
    const status=g.gates[4]?'王庭已清':ntRegionOpen(g,4)?'两翼已清 · 进入王宫':g.gates[1]?(g.gates[2]?'走近路前往东翼':g.gates[3]?'走近路前往西翼':'先打任意一翼 · 清完两翼开王宫'):'跨过长桥 · 过狼王开两翼';
    txt(c,(g.heroic?'英雄 · ':'')+'永夜王庭',m.x+9,m.y+m.h-12,'700 13px '+FONT,'#f6dfb2','left',3);
    label(status,m.x+m.w*.56,m.y+m.h-12,'#f4deb7',12);
    txt(c,'点按收起',m.x+m.w-8,m.y+m.h-12,'11px '+FONT,'#b7bfd3','right',2);
  }else label((g.heroic?'英雄 · ':'')+g.region.n,m.x+m.w/2,m.y+m.h-5,'#f3e4c7',g.heroic?8.5:9);
  c.restore();
}
