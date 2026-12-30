// 钟塔城用蓝帆、铜秤和麦穗，扶桑营用朱锦、果篮和绛灯。服务点读真实接待员脚点。
function counter(c,east){
  const dark=east?'#571f26':'#142b40',cloth=east?'#9f4233':'#2a5377',gold='#e4b963';
  dot(c,0,3,22,10,'#311e18a8');
  path(c,'M-15 -8H15L21 8 0 13 -21 8Z',dark,'#442d20',1);
  path(c,'M-14 -7H14L19.5 7 0 11 -19.5 7Z',cloth,gold,.65);
  path(c,'M-12 -5H12L17 6 0 9 -17 6Z',null,'#fbe49a99',.4);
  for(let i=-12;i<=12;i++)path(c,'M'+i+' -4l'+i*.33+' 10',null,'#22191c2c',.35);
  for(let i=-9;i<=9;i++){
    const x=i*2,y=12.7-Math.abs(x)*.237;
    path(c,'M'+x+' '+y+'l'+x*.04+' 1.7',null,i%3?'#cf9f56':'#ffdf90',.6)
  }
  for(const s of [-1,1]){
    c.save();c.scale(s,1);
    path(c,'M8 7L11 4 14 6 11 6Z M13 2L12 -2 15 0 16 4Z',gold);
    c.restore()
  }
}
function wares(c,east){
  c.scale(.86,.86);
  dot(c,1,5,20,7,'#2119106e');dot(c,-2,5,15,5,'#251b1269');
  const ink='#392317',rim='#d4ae73';
  // 麻绳扎住木板箱，箱边堆当地货物。
  path(c,'M-14 -6L-10 -10 3 -9 7 -6 7 4 3 6 -14 5Z','#6b452b',ink,.9);
  path(c,'M-14 -6H3V6L-14 5Z','#9e6e43',ink);
  path(c,'M-14 -6L-10 -10 3 -9 7 -6 3 -5Z','#cb995d',ink);
  path(c,'M-13 -3L2 -2 M-13 1L2 2 M-13 -5L2 5',null,'#55321e',.9);
  path(c,'M-13 -4L2 6 M-11 5V-6L-7 -9 M0 6V-5L3 -9',null,rim,1.1);
  for(let i=0;i<13;i++){
    const y=i*.72-4;
    path(c,'M-13 '+y+'l'+(6+i*7%10)+' .4',null,i%3?'#30191383':'#ffd59d70',.36)
  }
  path(c,'M-12 -6L-12 5M-.8 -5V5M3 -4V5',null,'#40240e',.54);
  path(c,'M-11 -9H4 M-12 -5L1 -4',null,'#ecc88e',.47);
  for(const x of [-12.6,1.7])for(const y of [4.2,-4])dot(c,x,y,.53,.51,'#382416');
  c.translate(10,2);
  path(c,'M-7 -1Q-6 7 0 6Q6 7 7 -1Z','#97633f',ink,.8);
  path(c,'M-6 2Q0 5 6 2M-5 4Q0 6 5 4',null,rim,.6);
  dot(c,0,-1,7.5,3.1,rim);dot(c,0,-1,6.6,2.5,ink);
  for(let i=-4;i<5;i++)path(c,'M'+(i*1.52)+' 0l'+(-i*.42)+' 4',null,'#4a2819',.34);
  if(east){
    for(let j=0;j<6;j++){
      const x=(j%3-1)*3.7+(j<3?-.65:.65),y=j<3?-4:-1;
      dot(c,x,y,2.2,1.95,'#80391b');dot(c,x,y-.3,1.85,1.7,'#e98838');dot(c,x-.6,y-1,.75,.45,'#ffe2a1')
    }
    path(c,'M0 -5Q-7 -8 -6 -12Q-1 -11 0 -5Q1 -9 6 -9Q5 -5 0 -5Z','#80964c',ink)
  }else{
    for(let i=-1;i<=1;i++){
      c.save();c.translate(i*3.2,-2);c.rotate(i*.36);
      path(c,'M-1 -1L-2 -11Q0 -14 2 -11L1 -1Z','#d39539',ink);
      path(c,'M-1 -5L1 -7 M-1 -8L1 -10 M0 -11L1 -15',null,'#ffdb7b',.75);
      for(let n=1;n<5;n++)path(c,'M0 '+(-n*2-1)+'l-1.4 -1.5 M0 '+(-n*2)+'l1.5 -1.4',null,'#77411b',.47);
      c.restore()
    }
    path(c,'M-5 -1Q0 2 5 -1M-6 1Q0 4 6 1',null,'#dcb075',.55)
  }
}
function sparrow(c,x,y,phase){
  const jump=4*Math.max(0,Math.sin(phase))**9;
  dot(c,x,y,4,.95,'#2d252563');
  c.save();c.translate(x,y-jump);
  path(c,'M-1 -2L-6 -4 -4 -1 0 0Z','#3b414f');
  dot(c,0,-2,3.2,2.1,'#46424a');dot(c,1,-1.7,2.1,1.5,'#e0c7a2');
  dot(c,-1,-2.5,2.5,1.1,'#868d94',-.32);
  c.translate(2.1,Math.sin(phase*2)<-.79?-.6:-3.5);
  dot(c,0,0,1.8,1.7,'#364158');dot(c,.65,-.25,.45,.45,'#ffdf9c');
  path(c,'M1 0L3.4 .55 1 1Z','#b9753b');
  c.restore()
}
// 所有陈设都沿接待员身后布置，位于角色纵深队列之前，不拿走触摸。
// 一份小图只烘一种器具。阴影压在物件底沿，轮廓用环境里的棕黑墨线。
function stall(c,kind,east){
  const ink='#34202a',rim='#482e21',dark=east?'#54232a':'#59342a',
    wood=east?'#9f3930':'#975e39',light=east?'#e37943':'#dea765',
    silk=east?'#bb382b':'#285680',shade=east?'#782536':'#1b364c',trim=east?'#f3bb54':'#dba35b',
    brass='#ffe4a1',iron='#48505a',steel='#83949c',gleam='#ecf5ec';
  const p=(d,k,b=ink,w=.76)=>path(c,d,k,b,w),f=(d,k)=>path(c,d,k,null),
    l=(d,k,w=.65)=>path(c,d,null,k,w),o=(x,y,w,h,k,a)=>dot(c,x,y,w,h,k,a);
  function at(x,y,fn,r=0){
    c.save();c.translate(x,y);if(r)c.rotate(r);fn();c.restore()
  }
  function studs(x,y){
    o(x,y,.82,.8,rim);o(x-.1,y-.22,.49,.43,brass)
  }
  function bar(x,y,h){
    at(x,y,()=>{
      p('M-1 0V-'+h+'H1V0Z',dark);
      l('M-.42 -.5V-'+(h-.6),light,.55);
      l('M-1 -2H1M-1 -4H1',trim,1)
    })
  }
  function awning(y){
    at(0,y,()=>{
      p('M-14 -7L-1 -10 14 -7 18 0 -18 0Z',shade);
      for(let i=-2;i<=2;i++)at(i*6.8,0,()=>{
        const pale=i%2!==0;
        p('M-2.6 -7H2.6L3.4 -.2Q3.2 3.6 0 3.5Q-3 3.6 -3.4 -.2Z',pale?'#d5af78':shade,ink,.59);
        f('M-2.3 -6.7L2.3 -6.7 3 -.5 -3 -.5Z',pale?'#ffdfa0':silk);
        l('M-2 -.7L-1.6 -5.3',pale?'#fff3cd':east?'#f0734d':'#619bb2',1);
        l('M-3 -.2Q0 4.7 3 -.2',trim,.65)
      });
      l('M-14 -7.6Q0 -6.1 14 -7.6',brass,.9);
      if(east){
        p('M-18 -9Q-10 -6 0 -12Q9 -7 18 -9L15 -6Q0 -5 -15 -6Z',wood);
        l('M-16 -8Q-8 -7 0 -11Q8 -7 16 -8',trim,.8)
      }
    })
  }
  function desk(){
    p('M-13 -10L14 -10 14 2 10 4 -14 2Z',dark);
    p('M-14 -9L10 -7V4L-14 2Z',wood);
    l('M-12 -6L9 -5 M-12 -2L9 -.5',dark,1);
    l('M-12 -5.4L8 -4.4 M-12 -1.45L8 0',light,.48);
    p('M-16 -9L-12 -14 12 -14 16 -10 11 -7 -16 -8Z',light);
    f('M-15 -9L11 -8 15 -10 11 -7 -15 -8Z',dark);
    l('M-13 -9.6L10 -9.1 13 -10.2 M0 -12L7 -12',brass,.5);
    for(const x of [-13,9]){
      l('M'+x+' -8v10',rim,2.7);l('M'+(x-.4)+' -7.8v10',light,.8);studs(x,-6.7);studs(x,1)
    }
    p('M-9 -9L6 -8V0L-1 3 -9 -.5Z',silk);
    l('M-8 -8L-7.8 -1 -1 1.8 5 -.8V-7',trim,.68);
    if(east)p('M-6 -3L-4 -6 -2 -4 0 -6 3 -3 -2 0Z',trim,shade,.55);
    else p('M-6 -4H-2L-1 -7 0 -4H4L0 -3 -1 0 -2 -3Z',trim,shade,.45)
  }
  function lantern(x,y){
    at(x,y,()=>{
      l('M0 -9V7',rim,1);
      o(0,0,3.3,4.8,ink);o(0,0,2.9,4.4,east?'#f24929':'#dd8e31');
      o(0,.3,1.9,3.6,'#ffc35b');o(-.5,.1,.85,2.9,'#fff3b4');
      l('M-2 -4H2M-2 4H2',rim,1.5);l('M-1 -4H1M-1 4H1',trim,.65);
      l('M0 5V8',silk,1.6)
    })
  }
  function blade(x,y,r,k){
    at(x,y,()=>{
      p('M-1 0L-2 -15 0 -21 2 -15 1 0Z',steel);
      f('M0 -.5L-1.5 -15 0 -20Z',gleam);
      p('M-1 7V0H1V7Z',k);p('M-4 -1L0 -2 4 -1 3 1H-3Z',trim);
      o(0,6.5,1.4,1.25,brass)
    },r)
  }
  o(1.6,1.6,18.7,6.3,'#261a1848');o(1.2,1.3,15.4,4.7,'#24172562');o(1,.9,12.5,4,'#2c201cb0');
  switch(kind){
    case 'market':{
      // 拍卖台、铜制衡器、红印契券、成叠筹码。
      bar(-11,-9,22);
      p('M-14 -32H-6V-18L-10 -21 -14 -18Z',silk);
      l('M-13 -31H-7V-20L-10 -22 -13 -20Z',trim,.66);
      o(-10,-27,2,2,trim);o(-10,-27,1,1,shade);
      desk();
      for(let i=0;i<3;i++)for(let j=0;j<[2,4,2][i];j++){
        const x=-11+i*3.2,y=-11-j*.92;
        o(x,y,2,1,rim);o(x,y-.45,1.88,.76,j%2?trim:brass)
      }
      p('M-3 -10L1 -14 9 -13 7 -9Z','#fff3c2',rim,.46);
      l('M1 -12L5 -11.4M0 -11L4 -10.7',rim,.55);o(6,-10.6,.91,.8,'#c2452e');
      at(3,-13,()=>{
        p('M-5 0L-2 -2H2L5 0 4 1 -4 1Z','#ad7431');
        l('M0 -1V-17 M-9 -12Q0 -17 9 -12',ink,2.4);l('M0 -1V-17 M-9 -12Q0 -17 9 -12',trim,1.35);
        o(0,-16.5,1.7,1.7,rim);o(-.2,-16.8,1.15,1.2,brass);
        for(const x of [-8,8])at(x,-12,()=>{
          l('M-3.9 7L0 0 3.9 7',ink,1.1);l('M-3.9 7L0 0 3.9 7',brass,.56);
          p('M-4.6 6.8H4.6Q3 12 -3 9.5Z','#d39739');
          l('M-4 7H4',brass,1)
        })
      });
      break
    }
    case 'shop':{
      if(east)for(const x of [-13,13])bar(x,-5,22);
      if(east)p('M-12 -25H12V-8H-12Z',shade);
      desk();
      for(const x of [-8,0,8])at(x,-11,()=>{
        p('M-4 -2L4 -2 3 2 -3 2Z',wood);l('M-4 -1H4 M-3 1H3',trim,.75);
        const k=x===0?'#ba382f':x===8?'#769a42':east?'#ef9240':'#da973c';
        for(let j=0;j<5;j++){
          const u=(j%3-1)*2.5+(j>=3?1.2:0),v=j>=3?-4.2:-2.3;
          o(u,v,1.7,1.75,ink);o(u,v-.15,1.35,1.4,k);o(u-.4,v-.7,.64,.5,'#ffedad')
        }
        f('M-1 -5Q-5 -6 -4 -8Q-1 -8 0 -5Q0 -8 4 -8Q3 -5 -1 -5','#83a44d')
      });
      if(east){awning(-25);lantern(-13,-18)}break
    }
    case 'smith':{
      // 砖砌火膛，右侧的砧座错开半个身位。
      p('M-16 0L-16 -14 -10 -24 -10 -35H-1L0 -25 7 -13 7 -2 -7 2Z','#594545');
      p('M-14 -35L-11 -38 2 -38 3 -34 0 -32 -13 -32Z',steel);
      f('M-12 -35L-10 -37 1 -37 -1 -35Z',ink);
      p('M-15 -15Q-11 -22 -10 -29H-2L3 -16 3 -4 -14 -3Z',east?'#a04d38':'#736465');
      for(let i=0;i<4;i++){
        const y=-27+3*i;
        l('M'+(-10-i)+' '+y+'h'+(8+i*1.82),ink,.85);
        l('M'+(-9-i)+' '+(y+.74)+'h'+(6+i*1.6),east?'#ed8252':'#ae9a87',.55);
        l('M'+(-8+3*(i%2))+' '+y+'v3',ink,.84)
      }
      p('M-15 -5V-11Q-8 -26 2 -13L4 -6Z',iron);
      p('M-13 -5Q-14 -16 -7 -16Q0 -16 0 -5Z','#42171a');
      l('M-10 -31H0 M-12 -23H-1 M-13 -19H1',rim,1.31);
      l('M-10 -31H0 M-12 -23H-1 M-13 -19H1',trim,.55);
      for(let j=0;j<7;j++){
        const a=j*.46+.15;
        o(-6+8.5*Math.cos(a),-9-8.6*Math.sin(a),1.7,1.9,ink,a);
        o(-6+8.5*Math.cos(a),-9-8.6*Math.sin(a)-.4,1.42,1.5,steel,a)
      }
      f('M-1 -29L0 -25 4 -15 7 -13 6 -6 3 -7 0 -18Z','#3422319a');
      p('M-17 -5L-14 -8 1 -8 5 -5 2 -2 -17 -2Z','#a44e2b');
      haze(c,-7,-9,13,'#ff652896');
      f('M-13 -6Q-15 -10 -10 -14L-10 -10 -6 -17 -4 -10 -1 -13Q2 -7 -3 -5Z','#ff7421');
      f('M-12 -6L-8 -11 -8 -8 -5 -13 -4 -8 -1 -10 -3 -5Z','#ffde52');
      o(-7,-6,4,1.3,'#fff6a4');
      p('M3 5L4 -5H14L16 5Q11 8 3 5Z',wood);
      l('M5 -4L4 5 M9 -4V6 M12 -4L13 6',dark,.88);
      l('M3 3Q9 5 16 3 M4 -3H14',iron,1.3);
      p('M-2 -13H16L18 -10 13 -9 11 -7 15 -4H2L6 -8 2 -9Z',iron);
      l('M5 0L14 1M4 5L15 5',iron,.9);studs(9,1);
      l('M5 -3L5 4 M12 -3V4',trim,.6);
      f('M-1 -12H16L17 -11H2Z',gleam);l('M7 -9L5 -5H13',steel,.9);
      break
    }
    case 'reforge':{
      // 浇铸台与红热剑坯。暗部把炉口从铺地上分离出来。
      for(const x of [-12,12]){
        bar(x,0,27);at(x,-29,()=>{
          p('M-3 4L0 -4 3 4Z',trim);f('M0 -2L2 3H0Z',brass)
        })
      }
      p('M-16 -14L-12 -18 11 -18 16 -14 13 0 7 4 -12 2Z',iron);
      p('M-16 -14L-10 -19 10 -19 16 -14 9 -9 -9 -9Z',east?'#af6035':steel);
      f('M-16 -14L-9 -9H9L16 -14 14 -10 9 -7 -9 -7Z','#252636');
      l('M-15 -14L-9 -18H9L15 -14',gleam,.75);
      p('M-13 -14L-9 -17 8 -17 13 -14 8 -11 -8 -11Z','#ff7e28');
      o(-1,-14,10,1.8,'#ffe579');o(-3,-14,4.3,1.1,'#fffbc3');
      haze(c,0,-16,18,'#ffa9496b');
      l('M-14 -11L-10 -8H10L14 -11 M-11 0L6 2 13 -1',steel,1);
      for(const x of [-10,0,10])at(x,-6,()=>{
        p('M-3 -3H3L2 5H-2Z',dark);p('M0 -2L1.7 1 0 3 -1.7 1Z','#ffba46',trim,.56)
      });
      for(const x of [-6,5]){studs(x,-7);studs(x,0)}
      at(0,-14,()=>{
        p('M-1 4L-2 -16 0 -23 2 -16 1 4Z','#f68939');
        f('M0 -21L-.5 3 -1.6 -16Z','#fff9be');l('M-2 1H2',brass,1.1);
        l('M-3 -8L-11 -14 M3 -8L11 -14',ink,2.8);
        l('M-3 -8L-11 -14 M3 -8L11 -14',steel,1.65);
        o(-3,-8,1.6,1.8,trim);o(3,-8,1.6,1.8,trim)
      });break
    }
    case 'quarter':{
      for(const x of [-11,11])bar(x,1,29);
      p('M-15 -25H15V-22H-15Z',wood);l('M-14 -24H14',trim,.86);
      for(const x of [-8,0,8])blade(x,-13,x*.016,dark);
      p('M-15 -15L14 -14 16 -10 -14 -11Z',wood);
      l('M-13 -13.8L13 -13',trim,.78);studs(-11,-13);studs(11,-12.5);
      for(const x of [-10,-7,6,9])studs(x,-23.3);
      l('M-11 -10L-10 -4 M10 -10L10 -4',light,.95);
      p('M-16 0L-13 -5H12L15 1Z',dark);
      at(-6,-5,()=>{
        p('M-9 -7Q0 -13 9 -7Q9 3 0 10Q-9 6 -9 -7Z',trim);
        p('M-7 -6Q0 -10 7 -6Q6 4 0 8Q-7 5 -7 -6Z',silk);
        if(east){o(0,-1,4.6,4.6,trim);o(1,-2,3.6,3.6,shade)}
        else p('M-5 -2L-1 -3 0 -7 1 -3 5 -2 2 0 3 4 0 2 -3 4 -2 0Z',brass,shade,.56)
      },-.19);
      p('M4 3V-5Q6 -11 13 -10L17 -6 16 3Z',wood);
      l('M6 -6L16 -5M8 -8V3M14 -8V3',trim,1.2);studs(11,-4);
      for(const x of [-7,7])for(const y of [-5,0])studs(-6+x,-5+y);
      l('M-10 -8L-11 -4 -9 -1 M-2 -7L-1 -6',brass,.72);break
    }
    case 'style':{
      // 衣样有自己的木模和挂衣架，与接待员手中的折扇成套。
      bar(-6,1,34);
      p('M-11 2L-6 -1 -1 2 -6 4Z',wood);
      p('M-17 -33Q-9 -32 5 -33L7 -30 -16 -30Z',dark);
      l('M-16 -32H5',trim,.67);
      const silk2=east?'#de5579':'#8863ac',pearl='#ffe1cc';
      p('M-10 -28L-6 -31 -1 -28 7 -25 5 -14 -1 -18 2 -3 -14 -4 -11 -18 -15 -14 -18 -24Z',silk2);
      f('M-9 -29L-5 -24 -2 -29 0 -28 -5 -22 -10 -28Z',pearl);
      f('M-4 -19L-1 -5 -7 -5Z','#f2acbc');
      l('M-11 -19L-1 -19M-17 -18L-15 -17 M2 -17L5 -16 M-12 -6L0 -5',brass,1.05);
      f('M-17 -23L-15 -18 -11 -19 -12 -23 -10 -20 -5 -22 -8 -18 -10 -7 -13 -6 -11 -18 -15 -14Z',east?'#9f3454':'#664072');
      l('M-9 -19L-9 -13 -12 -10 M-10 -14L-6 -11 -3 -12 M-4 -18L-2 -9',pearl,.75);
      for(const x of [-10,-5])at(x,-10,()=>{
        for(let j=0;j<5;j++)o(Math.cos(j*1.26),Math.sin(j*1.26),.86,.85,pearl);
        o(0,0,.8,.8,trim)
      });
      o(-8,-19,1.8,1.5,rim);o(-8,-19,1.2,1,trim);
      l('M-14 -31V-28L-11 -22M-6 -29L-2 -27',brass,.6);
      at(10,-18,()=>{
        p('M-6 17L0 11 6 17Z',trim);o(0,-2,7.2,12.5,ink);o(0,-2,6.6,11.8,trim);
        o(0,-2,5,10,'#71a7b2');o(-1,-4,3.8,7.4,'#b4d6d8');
        l('M-4 -1L3 -8 M-2 2L4 -4','#ffffffcc',1.22);o(0,-14.6,1.55,1.8,brass)
      },.09);break
    }
    case 'keystone':{
      const glow=east?'#5df1cc':'#81dffc';
      p('M-16 0L-10 -7 10 -7 16 0 7 5 -8 5Z',iron);
      f('M-14 0L7 1 14 -3 13 0 7 4 -9 3Z','#35313f');
      l('M-11 0L-8 2 8 2 14 -1',trim,.76);
      p('M-14 -5L-8 -11 8 -11 14 -5 7 -1 -8 -1Z',steel);
      o(0,-5,10,3.7,ink);o(0,-5,9,2.8,glow);o(0,-5,6,2,shade);
      for(const side of [-1,1]){
        c.save();c.scale(side,1);
        p('M10 -3Q16 -18 7 -33L16 -29 18 -15 15 -4Z',shade);
        l('M13 -5Q18 -20 10 -30',trim,1.55);l('M11 -8L12 -17',glow,1.4);c.restore()
      }
      haze(c,0,-21,17,east?'#56eab373':'#57c0fc7a');
      for(const x of [-14,14]){studs(x,-19);studs(x,-13);studs(x,-8)}
      o(0,-20,11.8,10.8,trim);o(0,-20,10.5,9.8,shade);
      for(let a=0;a<6.25;a+=Math.PI/6)o(8.95*Math.cos(a),-20+8.55*Math.sin(a),.55,.55,brass);
      p('M0 -34L7 -21 0 -10 -7 -21Z',glow);
      f('M0 -32L0 -20 -6 -21Z','#edfffc');f('M0 -20L6 -21 0 -12Z','#277ba0');
      for(const x of [-9,9])o(x,-20,1,1,brass);
      l('M-9 -4L7 -35',brass,.67);break
    }
  }
}
// 每列为左右两城的侧向距离、前后距离和尺寸。地毯和落客位沿用正式脚点。
// 钟塔鱼摊前只摆矮货台，铸炉避让巡守官。扶桑衣架在鼓手斜前方，炉火让开灯柱。
const furniture={
  market:   [[22,-8,.82],[22,-8,.82]],
  shop:     [[24, 6,.78],[24,-3,.86]],
  smith:    [[23,-10,.80],[22,10,.83]],
  reforge:  [[24, 5,.78],[24,-4,.85]],
  quarter:  [[24,-4,.83],[24,-4,.83]],
  style:    [[24,-4,.83],[23,21,.75]],
  keystone: [[ 1, 18,.51],[22, 3,.76]]
};
function stations(v,zone,east){
  const {c,low,t}=v;
  for(const n of Capital.locals(zone)){
    const k=n.kind,layout=furniture[k];
    if(!layout||!visible(v,n.x,n.y,60,54))continue;
    const [back,dy,scale]=layout[+east];
    const x=n.x+(n.face<0?back:-back),y=n.y+dy;
    if(k==='market'||k==='shop'||k==='style')stamp(v,n.x,n.y+2,24,16,zone+'-rug',a=>counter(a,east),3);
    stamp(v,x,y-14,19,23,zone+'-stall-'+k,a=>{
      a.translate(0,14);a.scale(scale,scale);stall(a,k,east)
    },4);
    if(low||khSamplePerf.step>=2)continue;
    if(k==='smith'||k==='reforge'){
      const fx=x-(k==='smith'?7:0)*scale,fy=y-(k==='smith'?8:14)*scale;
      haze(c,fx,fy,9+1.3*Math.sin(t*8),'#ff902849');
      for(let j=0;j<4;j++){
        const u=(j*.29+t*.72)%1;
        dot(c,fx+Math.sin(8*u+j)*3.5,fy-12*u,.56,1.23-u,'#fff399de',u-.4)
      }
    }else if(k==='keystone'||k==='style'||k==='market'){
      const r=.84+.79*Math.sin(t*2.55+n.x);
      const px=x+(k==='style'?11:k==='market'?3:0)*scale,py=y-(k==='style'?24:k==='market'?28:25)*scale;
      haze(c,px,py,5+r,k==='keystone'?'#77fff479':'#fff8bf88');
      dot(c,px,py,.44,r*1.8,'#fffbd9');dot(c,px,py,r*1.4,.36,'#ffffe8')
    }else if(k==='shop'&&east)haze(c,x-13*scale,y-18*scale,9+Math.sin(t*2),'#ffd76966')
  }
}
function town(v,zone){
  const {c,t,low}=v,east=zone==='sun',loc=DT.maps[zone].points;
  const {plaza:p,market:m,port:b}=loc;
  stations(v,zone,east);
  // 商铺和码头是风物点，不是假入口。
  const crates=a=>wares(a,east);
  stamp(v,m.x+(east?83:66),m.y-(east?32:24),22,17,zone+'-loads',crates,3);
  stamp(v,b.x+(east?-42:37),b.y+15,22,17,zone+'-loads',crates,3);
  if(low)return;
  if(visible(v,p.x,p.y,194,107)){
    if(east){
      // 落英顺着日晷东南边缘向西飘落，避开中央的站位。
      for(let j=0;j<13;j++){
        const age=(t*.104+j*.387)%1;
        const x=p.x+159-86*age+8*Math.sin(t+j),y=p.y-42+j%3*15+age*97;
        dot(c,x,y,1.8,.78,'#ffb5b3bc',age*8+j)
      }
    }else{
      // 喷泉水珠，只落在塔前池中。
      for(let j=0;j<15;j++){
        const a=(t*.61+j*.317)%1;
        dot(c,p.x+(j%2?1:-1)*(9+j*2.1+a*6),p.y-90-16*Math.sin(a*PI),.6,1.4,'#cbf7ffaf',a-.5)
      }
    }
    sparrow(c,p.x+28+5*Math.sin(t*.7),p.y+39,t*3);
    sparrow(c,p.x+38,p.y+36+2*Math.sin(t*.48),t*3.4+.83)
  }
  if(visible(v,m.x,m.y,129,96)){
    sparrow(c,m.x+29,m.y+11,t*2.2);
    if(east){
      haze(c,m.x-69,m.y-47,17,'#ffba535c');
      haze(c,m.x+69,m.y+3,17,'#ffba535c')
    }
  }
  if(visible(v,b.x,b.y,195,120)){
    // 码头两侧水面上的短波，随潮缓慢浮动。
    for(let j=0;j<14;j++){
      const x=b.x+(j%2?-1:1)*(65+j*7)+Math.sin(t*.8+j)*6;
      const y=b.y+86+j%4*6+Math.cos(t+j*2)*2;
      dot(c,x,y,2+Math.sin(t*2+j)*1.6,.45,'#cfece07c')
    }
  }
}
