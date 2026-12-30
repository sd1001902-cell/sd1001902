/* 钟塔城和扶桑营的十个接待岗位。原点在双脚之间，默认面朝右。
   站立下摆、上身和持物手分别烘制。呼吸不拉伸脚，工具随手腕摆动。
   只按城与岗位建图，不持有角色、计时器或地图。 */
const CityArt=(()=>{
  const ink='#291e28',gold='#f3c569',cream='#fff0b9',blue='#9cddf2',coal='#372936';
  // 主布、暗褶、亮边、头发、发光面。左右两列依次为钟塔与扶桑。
  const dyes={
    market:[['#315990','#1b304f','#77b5df','#8c4931','#cc8142'],['#a53336','#5d2334','#f08049','#272035','#534456']],
    shop:[['#368d80','#235254','#91d6ad','#b9662f','#ffbf6b'],['#d96738','#8c2e31','#ffc057','#442331','#965053']],
    smith:[['#934e30','#4c2e28','#d78844','#57333a','#96553f'],['#733739','#3d2935','#c97237','#251f2e','#594054']],
    reforge:[['#3b778d','#254057','#90d7db','#b7c3ca','#fff7da'],['#87332c','#472738','#e37636','#ad9b92','#fff0d0']],
    quarter:[['#395084','#222e54','#82add7','#4a3030','#a46a39'],['#88332d','#502639','#d57c48','#302337','#6e4754']],
    style:[['#945293','#513364','#ed99c8','#57335e','#ae649b'],['#b44065','#642240','#ff9e9f','#291e3a','#685279']],
    keystone:[['#4753a0','#332957','#888df3','#99bfd6','#e9ffff'],['#226f80','#1c364e','#56d5c7','#203143','#6089a1']],
    arena:[['#276372','#20324a','#53b6b3','#48314a','#bc6c59'],['#724073','#3a2844','#ea7770','#d1c2d9','#fff5e7']],
    battle:[['#963b33','#522738','#e17b44','#954520','#ee9540'],['#384877','#202746','#7689bf','#40293a','#745153']],
    dungeon:[['#384d84','#292447','#8bc5fc','#c9bba0','#fff0c3'],['#992f50','#562747','#f08889','#622d4d','#ac596b']]
  };
  const bank=new Map(),w=68,h=84,res=3;
  function has(n){return !!n&&Object.hasOwn(dyes,n.kind)}
  function bake(job,east){
    const [cloth,fold,lit,hair,shine]=dyes[job][+east];
    const market=job==='market',shop=job==='shop',smith=job==='smith',master=job==='reforge',
      officer=job==='quarter',silk=job==='style',key=job==='keystone',blade=job==='arena',
      shield=job==='battle',guide=job==='dungeon',heavy=smith||shield||officer,
      lady=shop||silk||guide||blade||key&&!east,fox=east&&(shop||silk||blade||guide),
      long=silk||key||guide||master,short=!east&&(shop||market||shield);
    const skin=heavy?(east?'#b76a46':'#d88b58'):lady?'#ffe1bb':'#efb882',
      shade=heavy?'#8b4632':lady?'#e99b77':'#b56a4c',metal=east?'#be7744':'#879bb1',
      edge=east?'#ffe58a':'#e0eef1',ribbon=east?'#f6bb51':'#db4740',aura=east?'#60ffe6':'#79e8ff';
    const cv=mkCv(w*res*3,h*res),c=cv.getContext('2d');
    c.lineJoin='round';c.lineCap='round';
    function layer(i){
      c.setTransform(res,0,0,res,(i*w+w/2)*res,(h-5)*res);
      if(short)c.scale(1,.91);
      if((master||shield)&&east)c.scale(1.05,1.03)
    }
    function path(d,fill,stroke=ink,size=1.1){
      const p=new Path2D(d);
      if(fill){c.fillStyle=fill;c.fill(p)}
      if(stroke){c.strokeStyle=stroke;c.lineWidth=size;c.stroke(p)}
    }
    const line=(d,k,n=1)=>path(d,null,k,n);
    const fill=(d,k)=>path(d,k,null);
    function dot(x,y,a,b,k,border,r=0){
      c.beginPath();c.ellipse(x,y,a,b,r,0,Math.PI*2);c.fillStyle=k;c.fill();
      if(border){c.strokeStyle=border;c.lineWidth=.95;c.stroke()}
    }
    function place(x,y,r,fn){
      c.save();c.translate(x,y);c.rotate(r);fn();c.restore()
    }
    function gem(x,y,r,k){
      place(x,y,0,()=>{
        c.scale(r,r);
        path('M0 -1.35L1 0 0 1.3 -1 0Z',k,ink,.4);
        fill('M0 -1.15L0 .45 -.8 0Z','#ffffffae');fill('M0 1L0 .25 .75 0Z','#24144379')
      })
    }
    function plume(x,y,col,hi){
      place(x,y,-.25,()=>{
        path('M0 1Q-2 -6 -8 -4L-15 -1 -13 -5 -18 -4Q-11 -12 -5 -9Q1 -7 0 1Z',col);
        line('M-14 -6Q-5 -11 -1 -3M-8 -5L-4 -6',hi,1.2)
      })
    }
    function blossom(x,y){
      for(let j=0;j<5;j++){
        const a=j*1.257;
        dot(x+Math.sin(a)*2.1,y+Math.cos(a)*2.1,1.8,2,'#ffacc1','#853954',-a)
      }
      dot(x,y,1.5,1.5,gold)
    }
    function boots(){
      for(const side of [-1,1]){
        c.save();c.translate(side*(heavy?7:5),0);c.scale(side===1?1:-.93,1);
        path('M-4 -21L5 -20 5 -10 3 -5 -3 -5 -5 -14Z',side===1?fold:'#352432');
        path('M-4 -11L5 -12 5 -5Q10 -4 10 -1L9 0 -4 0 -3 -6Z',heavy?'#553931':'#452d32');
        fill('M-3 -9L3 -10 2 -4 6 -4 8 -2 1 -2Z',heavy?metal:'#84513a');
        line('M-3 -10L4 -11M-3 -5L2 -6',heavy?edge:gold,1.2);line('M-3 -1L9 -1',ink,1.15);c.restore()
      }
    }
    layer(0);
    if(long||officer||market||shield||blade){
      path('M-9 -33Q-13 -16 -23 -9L-15 -9 -18 -5Q-4 -3 6 -14L8 -33Z',fold);
      fill('M-9 -29Q-14 -14 -19 -10Q-9 -12 -3 -22Z',cloth);
      line('M-18 -8L-15 -8 -16 -6Q-11 -6 -6 -9',gold,1.05)
    }
    boots();
    if(long||shop){
      path('M-7 -25Q-8 -15 -15 -6Q-1 -1 14 -6L8 -24Z',fold);
      fill('M-5 -21L-10 -7 -4 -6 1 -20 1 -6 9 -7 5 -22Z',cloth);
      fill('M-1 -19L-5 -6 -2 -6 1 -18 3 -7 5 -7 5 -18Z',lit);
      line('M-13 -7Q-2 -3 12 -7',gold,1.35)
    }
    if(heavy||blade||market){
      path('M-10 -22L9 -22 13 -14 4 -12 0 -16 -4 -12 -13 -14Z',heavy?metal:cloth);
      line('M-11 -15L-5 -14 -3 -19M5 -14L11 -15',gold,1.3)
    }
    layer(1);
    if(silk||key||guide||blade||shop){
      path('M-6 -54Q-16 -50 -15 -41Q-15 -33 -24 -26L-17 -27 -20 -22Q-8 -23 -4 -34L0 -50Z',hair);
      fill('M-11 -47Q-16 -31 -20 -29Q-12 -30 -9 -43Z',shine);
      if(silk||blade)path('M-8 -43Q-17 -37 -24 -46Q-24 -39 -18 -36L-26 -33Q-14 -30 -7 -38Z',lit)
    }
    if(fox){
      path('M-8 -16Q-23 -11 -24 -29Q-31 -14 -19 -9L-26 -11Q-19 -3 -6 -12Z','#f6d4c5');
      fill('M-23 -18Q-18 -12 -7 -16Q-16 -10 -20 -13Z',lit)
    }
    // 躯干、交领、肩线和腰间各自反光。
    if(heavy)c.scale(1.15,1);
    path('M-5 -42L6 -41 12 -35 10 -23 7 -18 -8 -19 -12 -34Z',fold);
    fill('M-6 -39L3 -36 10 -36 7 -26 0 -23 -7 -25 -9 -33Z',cloth);
    path('M-5 -44H6L7 -38 2 -32 -4 -37Z',skin);
    if(!smith){
      path('M-6 -40L6 -30 8 -26 4 -27 -10 -37Z',east?cream:lit);
      path('M8 -40Q6 -33 -5 -24L-8 -27Q4 -34 6 -40Z',east?lit:'#f1dfbb');
      line('M-7 -36L-1 -31M5 -34L1 -29',gold,1.25)
    }
    if(market||master||officer||shield||guide){
      path('M-11 -37L-5 -32 3 -30 11 -34 8 -24 2 -22 -8 -25Z',heavy?metal:fold);
      line('M-8 -32L2 -29 9 -32M-6 -28L2 -25 8 -28',gold,1.4);
      gem(2,-29,2.9,guide?aura:ribbon)
    }
    if(smith||shop||master){
      path('M-7 -38L-5 -39 -2 -33 5 -33 7 -38 9 -37 7 -30 8 -16 10 -10 0 -9 -7 -13 -5 -25Z',shop?'#f1deb1':master?cloth:'#6c3929');
      fill('M-3 -31L4 -31 3 -14 -4 -15Z',shop?'#fff0ca':master?lit:'#a8653f');
      line('M-5 -14L0 -12 7 -13M-3 -30L4 -30',gold,.95);
      if(smith||master)path('M-1 -18H6L5 -14 -1 -14Z',fold,ink,.7)
    }
    path('M-10 -24Q-2 -21 9 -24L9 -20Q-1 -17 -10 -20Z',market||silk?ribbon:'#5c3731');
    path('M-1 -23L4 -23 4 -19 -1 -19Z',gold);
    dot(1.4,-21,1.1,1.1,fold);
    if(heavy||master){
      for(const x of [-8,-5,7])dot(x,-21.1,.61,.6,gold);
      if(!smith){
        line('M-11 -16L-6 -15 -4 -19M6 -18L8 -15 11 -16','#392a31',1.8);
        line('M-10 -17L-6.5 -16M8 -16L10 -17',edge,.8)
      }
    }
    if(silk||key)path('M-4 -20Q-2 -11 -8 -6L-7 -11 -11 -9Q-6 -17 -8 -21Z',lit);
    if(shop||market){
      path('M-11 -24L-5 -24 -4 -17Q-7 -14 -12 -17Z','#a45b39');
      line('M-11 -22L-8 -20 -5 -22',gold,1.5)
    }
    // 后手扶腰，披肩和护臂随职业变化。
    path('M-9 -37Q-17 -36 -16 -26L-10 -21 -6 -25 -11 -28 -7 -32Z',smith?skin:cloth);
    fill('M-14 -31L-15 -27 -10 -23 -9 -26Z',smith?shade:lit);
    path('M-12 -25L-9 -27 -6 -24 -7 -21 -11 -21Z',smith?'#58362e':skin,ink,.85);
    if((heavy&&!smith)||master){
      path('M-17 -32Q-17 -40 -8 -40L-4 -36 -7 -31 -12 -30Z',metal);
      fill('M-15 -35Q-12 -40 -6 -36L-11 -36Z',edge);
      line('M-16 -33L-11 -31 -7 -33',gold,1.3)
    }else if(!smith){
      path('M-15 -32L-12 -38 -7 -38 -5 -34 -9 -31Z',lit);
      line('M-14 -32L-9 -31 -6 -33',gold,.9)
    }
    if(heavy)c.scale(1/1.15,1);
    // 头部取四分之三侧面，眉、双眼、鼻梁和鬓发保留同一朝向。
    c.save();c.translate(0,-49);
    if(smith||market)c.scale(1.025,1);
    if(silk||master||east&&(market||key)){
      dot(-5,-11,7,6.5,hair,ink);
      line('M-10 -13Q-7 -17 -3 -15',shine,1.45);
      line('M-12 -12L0 -8',gold,2)
    }
    if(blade||silk)plume(-6,-7,fold,lit);
    path('M-11 0Q-14 -12 0 -13Q12 -13 12 -4L10 6 4 10 -3 8 -9 10 -9 5 -13 7Z',hair);
    if(fox){
      for(const s of [-1,1]){
        c.save();c.scale(s,1);
        path('M3 -9L12 -20Q15 -12 10 -4Z',hair);
        fill('M6 -10L11.8 -17 10 -7Z','#ef9e9b');
        line('M5 -10L11 -18',cream,1.15);c.restore()
      }
    }
    path('M-9 -2Q-8 -10 3 -10Q10 -10 11 -4L12 2Q13 6 8 9L4 11Q-5 11 -8 5Z',skin);
    fill('M-8 -2L-6 -7 3 -9 10 -6 11 -3 6 -4 3 -3 -1 -4 -5 3 -3 7 3 10Q-5 10 -8 4Z',shade);
    if(!east&&(silk||blade||key)){
      path('M-6 -1L-16 -5Q-13 5 -7 4Z',skin);
      line('M-12 -2L-9 2',shade,1.25);gem(-9,5,1.55,lit)
    }else{
      dot(-8,2.2,2.8,3.2,skin,ink,-.43);
      line('M-9.5 2L-7.8 3',shade,1.3);
      if(lady||market)dot(-8,5.3,1.2,1.45,gold,ink)
    }
    if(master||smith||market||shield||east&&officer){
      path(master?'M-6 3L1 6 7 7 11 5Q10 20 -2 20L0 17 -6 15 -8 7Z':'M-6 2L-1 6 4 7 11 5 10 11 5 14 -4 11 -7 7Z',hair);
      fill(master?'M-5 6L1 10 2 16 -1 12 -1 17 -5 12Z':'M-5 6L0 9 2 12 -3 10Z',shine);
      if(master)line('M8 9Q9 13 4 16',shine,1.45)
    }
    function eye(x,y,far){
      c.save();c.translate(x,y);
      c.scale(far ? .74 : 1,lady ? 1 : .77);
      path('M-2.9 -1.6Q.3 -3 2.7 -1.3Q3.5 3.5 .2 3.4Q-2.6 3.4 -2.9 -1.6Z','#fff8e7',ink,.62);
      dot(.6,.55,1.9,2.6,ink);
      dot(.7,1.65,1.41,1,heavy?'#cb7e39':silk?'#ab69b7':east?'#45989c':'#4a83b5');
      dot(.1,-.58,.78,.82,'#fff');
      line(lady?'M-4 -2.7L-2.5 -1.7Q-.5 -2.8 2.7 -1.6':'M-3 -2L2.6 -1.5',ink,1.16);
      const brow=lady?'M-2.7 -4Q-.5 -5 2 -4':far?'M-3 -3.4L2 -5':'M-3 -5L2 -3.4';
      line(brow,master?'#736270':'#453034',lady ? .91 : 1.65);c.restore()
    }
    eye(-.45,1.55,false);eye(8.5,1.23,true);
    fill('M5 2L6.5 4.1 4.7 4Z',shade);
    if(lady){
      dot(-3.6,4.65,2,.83,'#ea8a769e');dot(10.1,4.3,1.05,.62,'#ea8a769e');
      line('M3 6.3Q4.5 7.7 6.1 6.1','#8f493d',.84)
    }else if(master||market){
      path('M5 5Q-1 4 -5 9Q1 10 5 7 10 10 13 7Q10 5 5 5Z',hair,ink,.77);
      line('M-2 8L3 6M7 6L11 7',shine,.88)
    }else if(smith||shield)line('M2 6Q4 7.5 6 5.7',ink,.91);
    else line('M2 6Q4 7.5 6.6 5.7','#703c32',.9);
    if(blade)path('M-7 2L3 6 12 4 9 10 2 12 -5 9Z',fold);
    path('M-9 0Q-13 -10 -4 -11L5 -12Q11 -12 13 -4L8 -7 9 -4 3 -6Q0 -3 -4 -2L-3 -5 -6 0 -6 5Z',hair);
    fill('M-10 -5Q-6 -11 0 -10L-4 -8 -1 -8 -7 -5 -5 -7Z',shine);
    line('M1 -9L4 -8',shine,1.2);
    if(market){
      if(east){
        path('M-11 -6L-9 -15 6 -15 11 -7Z M-9 -10L-20 -14 -18 -10 -10 -8 M9 -10L17 -13 16 -10 10 -8',fold);
        line('M-9 -12L8 -12',ribbon,1.5)
      }else{
        path('M-11 -6Q-20 -14 -9 -16Q-1 -20 8 -14Q18 -13 11 -6Z',cloth);
        fill('M-13 -12Q-6 -17 3 -15L-6 -13 -5 -11Z',lit);plume(-8,-10,ribbon,'#ffb57a')
      }
      path('M-11 -9Q0 -12 11 -9L12 -6Q0 -8 -11 -5Z',gold);
      gem(4,-8,2.6,east?'#64ecc8':'#e5403b');
      dot(.1,1.8,3.85,3.9,'#f9d07e17','#a06828');
      line('M-3 4L-4 11 -8 13',gold,.7)
    }else if(shop){
      if(!east){
        path('M-14 -7Q-13 -18 0 -16Q11 -16 12 -7Z','#da9650');
        path('M-18 -6Q-9 -14 16 -9Q21 -6 12 -5Q1 -9 -18 -2Z','#ffdb82');
        line('M-11 -11Q-2 -14 10 -11',cloth,2.5)
      }else{line('M-11 -7Q-5 -14 8 -10',ribbon,1.9)}
      blossom(-9,-7);line('M-12 -5L-16 3M-10 -4L-12 5',cloth,1.7)
    }else if(smith){
      if(east)path('M-11 -4Q-18 -8 -16 -15L-10 -11 -12 -18 -3 -13 1 -18 7 -11 12 -9Z',hair);
      else path('M-9 -8Q-15 -19 -3 -16L0 -20 4 -16 11 -17 9 -9Z',hair);
      path('M-11 -3L-19 -2 -16 -7 -12 -8Q-3 -13 11 -9L12 -5Q0 -8 -11 -3Z','#b53b2a');
      line('M-9 -6Q1 -10 11 -7','#f07839',1);
      for(const x of [-3.8,5.6]){
        dot(x,-9,4.3,4.3,gold,ink);dot(x,-9,3.1,3.1,'#30424d',ink);
        line('M'+(x-2)+' -9l2.2 -1.9',blue,1.45)
      }
    }else if(officer||shield){
      plume(-3,-11,shield?lit:ribbon,cream);
      path('M-12 5Q-18 -10 -6 -14Q10 -19 13 -5L5 -8 -6 -5 -8 5Z',metal);
      path('M-13 -5L-9 -11 1 -14 6 -9 -7 -6 -10 4Z',cloth);
      fill('M-8 -10Q-4 -14 4 -13L0 -11Z',edge);
      line('M-13 -6L-5 -8 5 -10 13 -6',gold,1.9);
      if(east)path('M-8 -8Q-17 -9 -17 -16L-5 -10 5 -7 15 -17Q17 -9 6 -5Z',gold);
      gem(5,-8,2.8,ribbon)
    }else if(key||guide){
      if(!east){
        path(guide?'M-17 -4Q-9 -8 -6 -22L3 -17 16 -19 10 -13 12 -10 17 -8Q0 -9 -17 -4Z':'M-12 4Q-19 -10 -1 -22Q12 -19 14 -5L4 -9 -6 -5 -8 4Z',cloth);
        fill('M-11 -7Q-8 -14 -1 -18L-5 -11Z',lit)
      }
      path('M-11 -6L-13 -15 -5 -10 1 -13 5 -17 9 -11 13 -14 10 -7 5 -5 -2 -9Z',gold);
      gem(4,-10,3.25,aura);line('M-12 -7L-13 1',gold,1);gem(-13,2,1.8,aura)
    }else if(silk){
      line('M-15 -15L1 -8',gold,1.4);blossom(-8,-10);
      line('M-11 -8L-14 3M-9 -7L-11 1',cream,.9);
      gem(-14,4,1.65,lit);gem(-11,2,1.4,gold)
    }else{
      line('M-11 -5Q0 -11 11 -7',master?gold:cloth,2.3);gem(3,-8,2.55,master?aura:gold)
    }
    c.restore();
    // 右手画笔。肩为转轴，持物与手同层。手柄最细处在原图内仍有一条金色亮边。
    layer(2);
    path('M6 -34Q12 -38 14 -31L14 -27 19 -28 20 -23 12 -20Q7 -20 6 -34Z',smith?skin:cloth);
    line('M10 -31L11 -25 14 -24',smith?shade:lit,2.5);
    path('M11 -27L15 -29 18 -22 13 -20Z',heavy?metal:fold);
    line('M14 -27L16 -23',gold,1.65);
    if(market||smith){
      place(18,-25,market ? .35 : .29,()=>{
        path('M-1 6L-1 -16 1 -16 1 6Z','#91452e');
        c.translate(0,-13);
        if(smith)c.scale(1.35,1.35);
        path('M-7 -3L5 -4 8 -2 8 3 5 4 -7 3Z',smith?'#586272':'#9c5133');
        fill('M-7 -3L5 -4 7 -2 -5 -1Z',smith?edge:gold);
        path('M5 -3L8 -2 8 3 5 4Z',smith?metal:gold,ink,.72);
        line('M-5 -2V3 M2 -3V3',gold,1.4)
      })
    }else if(shop){
      path('M9 -27Q17 -46 25 -27',null,ink,3.3);line('M9 -27Q17 -46 25 -27',gold,1.8);
      fill('M18 -27Q19 -34 27 -36L24 -29 M15 -28L9 -37Q17 -35 17 -29Z','#649350');
      for(const [x,y,k] of [[14,-29,'#ce4131'],[19,-31,'#ef9631'],[23,-29,'#e94739']]){
        dot(x,y,3.2,3.3,k,ink);dot(x-1,y-1,.95,.85,cream)
      }
      path('M9 -28L27 -28 24 -20Q16 -17 12 -21Z','#b7783e');
      line('M10 -27H26M13 -23Q19 -21 24 -23',gold,1.55)
    }else if(silk){
      path('M18 -24L9 -37Q19 -47 30 -36L20 -24Z','#fff1ce');
      fill('M11 -35Q20 -42 29 -35L25 -30Q17 -35 14 -30Z',lit);
      for(let i=0;i<5;i++)line('M19 -25L'+(10+i*4.7)+' '+(-36-Math.sin(i*.77)*4),'#ac5f48',.88);
      blossom(21,-36)
    }else if(master||blade){
      place(18,-25,.28,()=>{
        path('M-1 6V-6H1V6Z',gold);
        path('M-3 -6L-3 -16 0 -25 3 -16 3 -6Z',master?'#ff923a':metal);
        fill('M0 -22L-2 -15 -2 -6 0 -8Z',master?'#fff6a0':edge);
        path('M-6 -8L0 -6 6 -8 5 -5 0 -3 -5 -5Z',gold);
        gem(0,-6,1.83,master?ribbon:aura)
      })
    }else if(shield){
      path('M5 -31L17 -36 29 -31 28 -19Q26 -12 17 -9Q5 -12 5 -31Z',metal);
      path('M7 -30L17 -34 27 -30 26 -20Q25 -15 17 -12Q8 -15 7 -30Z',cloth,gold,1.5);
      gem(17,-23,6,gold);gem(17,-23,3.1,fold)
    }else if(officer){
      path('M18 -5V-51H20V-5Z','#75462f');
      path('M15 -50L19 -62 23 -50 19 -46Z',metal);
      line('M19 -59V-50',edge,1.75);
      path('M18 -47Q9 -40 12 -33L15 -38 18 -34 20 -47Z',ribbon);
      line('M17 -47H21M17 -43H21',gold,1.8)
    }else if(key){
      path('M14 -8L17 -12V-38H20V-15H24V-11H20V-7H17V-10Z',gold);
      dot(19,-46,9,9,fold,ink);
      dot(19,-46,7.6,7.6,gold);
      dot(19,-46,6.4,6.4,'#1f3960');
      gem(19,-46,4.7,aura);gem(19,-56,1.8,cream);
      line('M14 -41L21 -51',cream,1.1)
    }else{
      path('M12 -29H26L24 -17 20 -13 14 -16Z',gold);
      path('M13 -28L20 -35 25 -27 19 -22Z',cloth);
      path('M15 -26L23 -26 21 -17 16 -18Z',edge);
      gem(19,-22,2.7,aura);line('M19 -14V-10',gold,1.2)
    }
    if(!shield){
      dot(17,-24.4,3.35,3.45,heavy?'#663932':skin,ink);
      fill('M14 -24Q17 -21 20 -24Q17 -19 14 -24Z',heavy?'#40242a':shade);
      line('M15 -25L17 -26',heavy?'#c2874b':'#fff0c9',1.35);
      line('M18 -25L20 -25M18 -23.5L19.8 -23.4',heavy?ink:shade,.74)
    }
    return cv
  }
  function portrait(c,n,zone,x,y,scale=1,t=0,face=n?.face){
    if(!has(n)||(zone!=='bell'&&zone!=='sun'))return false;
    const id=zone+'-'+n.kind;
    let cv=bank.get(id);
    if(!cv){cv=bake(n.kind,zone==='sun');bank.set(id,cv)}
    const draw=i=>c.drawImage(cv,i*w*res,0,w*res,h*res,-w/2,5-h,w,h);
    c.save();
    c.translate(x,y);c.scale(face<0?-scale:scale,scale);c.imageSmoothingEnabled=true;
    draw(0);
    c.translate(0,-.63*Math.sin(t*2.46));draw(1);
    c.translate(9,-32);c.rotate(Math.sin(t*2.15)*(n.kind==='market' ? .13 : .058));c.translate(-9,32);
    draw(2);c.restore();
    return true
  }
  function draw(c,d,actor,scale){
    return portrait(c,actor.post,d.zone,0,0,scale,FX.low?0:d.t+actor.ph)
  }
  return {has,draw,portrait}
})();
