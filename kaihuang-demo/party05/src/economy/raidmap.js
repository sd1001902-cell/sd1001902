// 普通副本与团本的脚边小景。只用地表层，不改战斗、掉落、碰撞或采集。
khEco.add('raidmap',(()=>{
  // 前五行按长图的 zone 2–15 编排，含实际选中的两个岔路。后三行按团本分区编号。
  const themes={
    ruins:    'dial fern dial dial dial den shard shard chain chain den shard dial dial',
    xiong:    'cinder fern cinder den cinder cinder lotus fern lotus lotus den lotus fern lotus',
    xuangong: 'jade jade mist lotus jade mist mist fern jade jade mist lotus mist jade',
    liubo:    'reef reef spar reef spar spar coral reef coral coral coral spar reef coral',
    tiangui:  'frost frost shard den frost den snow shard snow frost frost snow frost snow',
    youdu:    'chain spore chain cinder den spore chain quill quill quill mirror mirror den cinder chain den',
    tianqing: 'fern fern quill snow lotus spore jade lotus cinder cinder chain cinder quill dial jade shard',
    night:    'quill chain fern spar rose rose rose mirror mirror chain den quill spore glass chain glass shard'
  };
  for(const id in themes)themes[id]=themes[id].split(' ');

  const companions={
    dial:['shard','quill'],fern:['spore','quill'],shard:['dial','chain'],den:['quill','chain'],
    cinder:['quill','den'],jade:['mirror','mist'],lotus:['fern','spore'],mist:['jade','mirror'],
    reef:['spar','coral'],coral:['reef','spar'],spar:['reef','quill'],frost:['quill','shard'],
    snow:['frost','quill'],chain:['spore','quill'],spore:['quill','fern'],quill:['chain','den'],
    mirror:['rose','glass'],rose:['glass','quill'],glass:['mirror','quill']
  };
  // 某些岔路有两个落脚平台。坐标来自本次配置的可走多边形，缩放和切换房间都不重新撒点。
  const cache=new WeakMap();
  function layout(g){
    const table=themes[g.dgId],pts=[];
    const put=(key,x,y,seed,size=1)=>{
      // 星陨山门和崖岸是非矩形。支路切换时，仍只落在本次实际可走的平面上。
      if(g.tw&&!footprints.some((_,i)=>twIn(i,x+SX,y*KY+SY)))return;
      pts.push({key,x,y,seed,size});
    };
    function edges(key,cx,cy,w,h,i){
      // w,h 为半宽和半高，均已投影到与画笔相同的比例。中央留给走道、拉怪和场地目标。
      const a=i*11,[sideKey,smallKey]=companions[key];
      const tilt=Math.sin(i*2.5)*.11;
      for(const side of [-1,1]){
        const x=cx+side*w*((side===1?.59:.54)+tilt*.51);
        put(side>0?sideKey:key,x,cy+((side>0?.42:.64)+tilt)*h/KY,a+(side>0?1:0),side>0?.94:1.15);
        if(h>142)put(side>0?smallKey:'dust',cx+side*w*.72,cy-(side>0?.64:.39)*h/KY,a+(side>0?4:3),.77);
      }
      if(w>550){
        put('dust',cx-w*.31,cy-h*.69/KY,a+5,.84);
        put(smallKey,cx+w*.32,cy+h*.68/KY,a+6,.87);
      }
    }
    if(g.tw){
      // 星陨遗迹部分走廊由多幅地画拼成。只选开阔多边形，不占用栈道和首领入口。
      const ruins=g.dgId==='ruins';
      for(const [i,p] of (ruins?footprints:twPlates).entries()){
        let {zone,x,y,w,h}=p;
        if(ruins){
          w=p.r-p.l;h=p.b-p.a;
          if(w<395||h<210)continue;
          x=(p.r+p.l)/2;y=(p.b+p.a)/2;
          zone=rooms.find(r=>r.gate>=i)?.zone;
        }
        if(!zone)continue;
        const center=unproj(x,y);
        edges(table[zone-2],center.x,center.y,w/2,h/2,i+1);
      }
    }else{
      const prison=g.dgId==='youdu',palace=g.dgId==='night';
      const zones=prison?ydRooms:g.map.zones;
      for(const [i,z] of zones.entries()){
        const key=table[i];
        if(palace){
          // 王庭长桥与穹顶外是深渊，饰物只在桥面两侧和穹顶内圈。
          if(z.id===2||z.id===17){
            const d=g.map.decks[z.id===2?0:1];
            for(let j=0;j<3;j++)put(key,d.x0+(d.x1-d.x0)*(.22+.28*j),d.y+d.half*(j%2?-.73:.73),i*5+j,.82);
            if(d.dome)edges(key,d.dome.x,d.y,d.dome.w*.9,d.dome.h*KY*.88,i);
          }else{
            edges(key,z.x,z.y,z.w*.43,z.h*.27*KY,i);
            for(const side of [-1,1])put(key,z.x+side*z.w*.18,z.y+side*718,i*13+(side>0?1:2),.83);
          }
          continue;
        }
        const [l,t,r,b]=z.box;
        edges(key,z.x+(l+r)/2,z.y+(t+b)/2,(r-l)/2,(b-t)*KY/2,i);
      }
      // 幽都狱的入口和各条栈道在房间之外，暗桥不得以地表装饰剧透路线。
      if(prison){
        const [x,y]=g.map.entry;
        put('chain',x-156,y-143,31,1.12);put('spore',x+160,y-55,16,.9);
      }
      if(palace){
        const [x,y]=g.map.entry;
        put('banner',x+80,y-234,22,1.15);
        put('rose',x+312,y+51,23,.87);
      }
      if(!palace)for(const [i,w] of (prison?ydWays:g.map.cragWays).entries()){
        if(w.hide||w.gate||w.l<480)continue;
        const x=(w.x+w.X)/2,y=(w.y+w.Y)/2,k=w.r*(i%2?.67:-.67)/w.l;
        if(prison&&zones.some(z=>x>z.x+z.box[0]-60&&x<z.x+z.box[2]+60&&y>z.y+z.box[1]-60&&y<z.y+z.box[3]+60))continue;
        put(prison?'quill':table[w.a-1],x+w.dy*k,y-w.dx*k,i,.72);
      }
    }
    return {pts,route:g.tw?footprints:g.map}
  }
  // 光从左上来。碎石、贝壳和残器都贴地，轮廓压暗，短边挑一层高光。
  function oval(c,color,x,y,w,h,a=0){
    c.beginPath();c.ellipse(x,y,w,h,a,0,TAU);c.fillStyle=color;c.fill()
  }
  function stroke(c,color,w,...p){
    c.beginPath();c.moveTo(p[0],p[1]);
    for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
    c.lineWidth=w;c.strokeStyle=color;c.stroke()
  }
  function shape(c,color,...p){
    c.beginPath();c.moveTo(p[0],p[1]);
    for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
    c.closePath();c.fillStyle=color;c.fill()
  }
  const ink='#151725',shade='#100e1c64';
  function stone(c,x,y,k,light){
    c.save();c.translate(x,y);c.scale(k,k);
    oval(c,shade,3,1,12,4);
    shape(c,ink,-10,0,-8,-6,-1,-10,6,-9,10,-2,7,2,-4,3);
    shape(c,'#404251',-9,0,-6,-6,4,-8,8,-3,5,0,-4,2);
    shape(c,light,-8,-4,-1,-9,5,-8,2,-5,-5,-3);
    c.restore()
  }
  function fern(c,t,green,lime,reach=1){
    for(let i=-3;i<=3;i++){
      const x=i*9+Math.sin(t*1.4+i)*1.5,y=(i*i*1.5-24+(i%2)*4)*reach;
      shape(c,ink,0,1,x*.52-5,y*.7,x-2,y-2,x*.55+3,y*.5);
      shape(c,green,0,0,x*.52-4,y*.7,x,y,x*.55+2,y*.5);
      stroke(c,lime,1,x*.33,y*.4,x*.53-1,y*.67,x-1,y);
    }
  }
  function root(c,hot){
    const bark=hot?'#673932':'#664934';
    stroke(c,ink,7,-23,4,-5,-7,1,-28,19,-39);
    stroke(c,bark,4,-23,3,-6,-8,0,-29,18,-39);
    stroke(c,hot?'#f6954d':'#c59957',1.4,-18,-1,-8,-8,-4,-22);
    stroke(c,ink,3,1,-17,13,-15,24,-25);
    stroke(c,hot?'#ae5737':'#90623f',1.5,0,-18,13,-16,24,-25);
    stroke(c,ink,2,5,-31,9,-44,6,-50);
    if(hot)stroke(c,'#ffbb64',1.5,7,-30,16,-36)
  }
  function crystal(c,x,y,rot,k,body,lit){
    c.save();c.translate(x,y);c.rotate(rot);c.scale(k,k);
    shape(c,ink,-9,-4,-7,-24,2,-36,10,-24,7,-3,-2,1);
    shape(c,body,-7,-5,-5,-24,2,-33,8,-23,5,-4,-2,-1);
    shape(c,lit,-7,-5,-5,-24,2,-33,0,-21,-3,-4);
    shape(c,'#ffffffb0',-5,-24,2,-33,7,-24,0,-21);
    stroke(c,'#ffffff70',1,-2,-3,0,-21,5,-19);
    c.restore()
  }
  function flower(c,x,y,k,a,b){
    c.save();c.translate(x,y);c.scale(k,k);
    for(let i=-2;i<=2;i++){
      const h=i%2?-15:-19,dx=i*7;
      shape(c,a,0,1,dx*.7-7,h*.42,dx,h+i*i*2,dx*.7+6,h*.4);
      stroke(c,b,1,dx*.7-6,h*.42,dx,h+i*i*2,dx*.7+3,h*.4);
    }
    oval(c,b,0,-3,7,3);oval(c,'#ffe7a9',-2,-5,3,1.5);
    c.restore()
  }
  function chain(c){
    stroke(c,shade,8,-26,-20,-2,1,41,-6);
    for(let i=0;i<7;i++){
      const x=i*10-24,y=i<2?i*9-22:-4+2*Math.sin(i);
      c.save();c.translate(x,y);c.rotate(i<2?.8:Math.cos(i)*.23);
      c.beginPath();c.ellipse(0,0,8,i%2?2.6:5,0,0,TAU);c.lineWidth=4;c.strokeStyle=ink;c.stroke();
      c.lineWidth=2;c.strokeStyle='#73655c';c.stroke();
      stroke(c,'#d5b279',1,-7,-2,-4,i%2?-3:-5,1,i%2?-3:-5);
      c.restore()
    }
  }
  function arc(c,r,start,end,color,w){
    c.beginPath();c.arc(0,0,r,start,end);c.strokeStyle=color;c.lineWidth=w;c.stroke()
  }
  function dial(c,t,mirror){
    c.save();c.scale(1,.56);c.rotate(.24);
    // 残缺的星盘和王庭碎镜。断口朝不同方向，和圆形战斗预警区分。
    const metal=mirror?'#8b92b6':'#9d784c',lit=mirror?'#cdc9fb':'#edc98a';
    arc(c,24,.7,4.93,ink,13);arc(c,24,.7,4.91,metal,9);
    arc(c,27,.7,4.9,lit,1.4);arc(c,23,.7,4.9,'#514439',1.5);
    for(let i=0;i<7;i++){
      c.rotate(.67);stroke(c,lit,1.8,20,0,26,0);
    }
    if(mirror){
      shape(c,'#668499',-17,-5,-5,-17,10,-12,2,1,12,10,-3,16);
      stroke(c,'#badbe9',2,-17,-5,-5,-17,10,-12);
    }
    c.restore();crystal(c,-7,0,-.37,.54,mirror?'#665180':'#27646b',mirror?'#ba9edd':'#85cfcd');
    oval(c,'#f9fcfff0',-12,-13,1+Math.sin(t)*.7,1.3)
  }
  function shore(c,t,coral){
    for(let i=0;i<3;i++){
      c.save();c.translate(4+i*5,6+i*4);c.scale(1,.23);
      arc(c,29+3*Math.sin(t*1.8+i),.55,2.7,'#86d9dc77',4);c.restore();
    }
    if(coral){
      for(const [x,y] of [[-19,-26],[7,-39],[27,-25]]){
        for(const [w,color] of [[6,'#482d3c'],[3.8,'#cb5a51'],[1.5,'#ffc590']]){
          stroke(c,color,w,1,-1,3,-10,x,-20,x+2,y);
          stroke(c,color,w,x,-20,x+10,-24,x+10,y+1);
        }
      }
    }else{
      // 半埋在湿沙里的白螺和褐色扇贝。
      for(const [x,y,k] of [[-4,-7,1],[14,-3,.58]]){
        c.save();c.translate(x,y);c.rotate(.3);c.scale(k,k);
        oval(c,ink,0,0,13,10);oval(c,'#e6b284',0,-1,12,9);
        arc(c,7,-2.1,1.7,'#a6644d',3);arc(c,4,1.45,5,'#a6644d',2);
        arc(c,9,3,5,'#fff2c0',2);c.restore()
      }
    }
    c.save();c.translate(-17,1);c.scale(.61,.6);fern(c,t,'#335c51','#87b27c');c.restore()
  }
  function crab(c,t){
    const step=Math.sin(t*7),d=11*Math.sin(t*.92);
    c.save();c.translate(40+d,7+Math.sin(t*2));
    oval(c,shade,0,1,13,3);
    for(const side of [-1,1]){
      c.save();c.scale(side,1);
      for(let i=0;i<3;i++)stroke(c,'#753e30',1.6,3,-4,8+i*2,-6+i*2,9+i*2+side*step*2,1+i*.7);
      oval(c,'#dd805e',10,-10+side*step*2,4.5,3.2,-.43);
      stroke(c,'#ffc397',1,8,-11+side*step*2,12,-13+side*step*2);
      c.restore()
    }
    oval(c,ink,0,-6,9,6);oval(c,'#b75139',0,-6,8,5);
    oval(c,'#eb8c56',-1,-8,6,2.5);
    for(const s of [-1,1])oval(c,ink,s*3,-10,1.4,2.6);
    c.restore()
  }
  function moth(c,t,color){
    const flap=.24+Math.abs(Math.sin(7*t))*.76;
    const x=18*Math.cos(t*1.37)+6*Math.sin(t*2.8),y=Math.sin(t*2.34)*7;
    oval(c,shade,x+4,4+y*.18,5,1.5);
    c.save();c.translate(x,y-35);c.rotate(Math.sin(t)*.42);
    for(const s of [-1,1]){
      c.save();c.scale(s*flap,1);
      shape(c,ink,0,1,2,-6,10,-10,9,0,5,4,1,2);
      shape(c,color,1,0,3,-5,9,-8,7,0,5,2);
      oval(c,'#ffe9bf',5,-4,1.4,1.4);
      c.restore()
    }
    stroke(c,ink,1.8,0,-4,0,4);c.restore()
  }
  function mouse(c,t){
    const x=41+9*Math.sin(t*1.4);
    c.save();c.translate(x,4);c.scale(Math.cos(t*1.4)<0?-1:1,1);
    oval(c,shade,-1,0,13,3);
    stroke(c,'#935b52',1.5,-5,-4,-14,-1,-22,-3,-25,0);
    oval(c,ink,-1,-5,10,6.5);oval(c,'#715147',-1,-5,9,5.6);
    oval(c,'#a28164',-3,-8,6,2);oval(c,ink,6,-11,3,3);
    shape(c,'#604644',3,-9,10,-7,14,-3,5,-2);
    oval(c,'#fff3bf',9,-6,1,1);c.restore()
  }
  function little(c,key,t,seed,lite){
    const frost=key==='frost'||key==='snow',hot=key==='cinder',reef=key==='reef'||key==='coral';
    const wet=key==='jade'||key==='lotus',wood=key==='fern'||key==='spore';
    const rock=frost?'#a6c9db':hot?'#bd8066':wood?'#8e9c65':'#88868a';
    oval(c,shade,1,1,29,7);
    stone(c,-16,1,.88,rock);stone(c,17,-3,.64,rock);
    if(!lite){
      for(let i=1;i<=5;i++){
        const d=seed*2+i*4.7,x=Math.sin(d)*(31+i*6),y=Math.cos(d*.6)*10;
        oval(c,shade,x,y+2,3+i*.45,1.8);
        oval(c,rock,x,y,2+i*.34,.9,d*.08);
      }
    }
    if(key==='dust'){
      stone(c,2,-3,.67,rock);
      stroke(c,'#261f2c77',1.4,-4,-8,-18,-20,-26,-17,-38,-19);
      stroke(c,'#261f2c77',1.2,-18,-20,-17,-25,-24,-29);
      return;
    }
    if(wood||hot||key==='den'){
      if(key!=='spore')root(c,hot);
      if(key==='spore'||key==='den'){
        for(const [x,h] of [[-12,12],[1,19],[14,10]]){
          stroke(c,'#c79571',3,x+2,0,x,-h);
          oval(c,ink,x,-h,9,5);oval(c,wood?'#6ba587':'#a45035',x,-h,8,4);
          oval(c,wood?'#b3e5a2':'#ffbf7c',x-2,-h-2,4,1.5);
        }
      }else fern(c,t,hot?'#aa4e38':'#47714c',hot?'#efad56':'#bac36e')
    }else if(frost||key==='shard'){
      const a=frost?'#447399':'#6b5484',b=frost?'#9accde':'#a999dc';
      crystal(c,-6,1,-.57,.7,a,b);crystal(c,6,-1,.1,1.13,a,b);crystal(c,14,0,.68,.6,a,b);
      if(frost)oval(c,'#d4e7ee',-9,1,22,3,-.04)
    }else if(reef)shore(c,t,key==='coral');
    else if(wet||key==='rose'){
      if(wet){
        oval(c,'#0d323c80',-3,1,44,11);
        oval(c,'#43828455',-1,0,36,8);
        oval(c,'#153c43a8',18,-6,24,6);
        stroke(c,'#81c9c6a1',1.1,-29,7,-17,9,15,9,24,7);
        oval(c,'#46877c',-12,0,12,5,.1);
        oval(c,'#549383',12,-4,10,4,-.25)
      }else fern(c,t,'#425c4a','#91a25a',.77);
      flower(c,-2,-1,1.12,wet?'#7a849d':'#c4475d',wet?'#fff1bf':'#ffb893')
    }else if(key==='chain')chain(c);
    else if(key==='spar'){
      shape(c,ink,-35,0,30,-24,34,-16,-26,8);
      shape(c,'#996345',-33,1,30,-22,33,-17,-25,7);
      stroke(c,'#ddae72',1,-26,0,23,-18);
      for(let i=-2;i<=2;i++)stroke(c,'#baa47e',2,i*3-2,-12-i,2+i*3,-4-i)
    }else if(key==='banner'){
      // 关卡外的旧王旗，鎏金双翼和散落的蜡印。
      shape(c,ink,-24,-6,-12,-29,7,-27,32,-17,13,1,-4,5);
      shape(c,'#742944',-21,-7,-11,-27,9,-24,29,-16,11,-1,-3,4);
      shape(c,'#ac4760',-13,-7,-5,-23,9,-22,14,-17,1,-14);
      stroke(c,'#dfaf65',1.5,-18,-7,-4,1,12,-3,22,-14);
      shape(c,'#d3a253',0,-7,-10,-17,-5,-16,-6,-19,1,-15,8,-20,7,-16,13,-17,5,-8);
      oval(c,'#b3433c',2,-13,2,3);
      stroke(c,ink,4,-26,3,-9,-31);stroke(c,'#b78a53',1.6,-26,3,-9,-31);
      oval(c,'#aa344d',29,1,6,3);oval(c,'#f5b85f',29,1,2,1);
    }else if(key==='quill'){
      const a=seed%2?'#8096bd':'#a68182';
      shape(c,ink,-21,5,-8,-12,14,-20,28,-21,13,-7,-2,-2);
      shape(c,a,-18,3,-7,-10,12,-18,26,-20,8,-8,0,-5);
      stroke(c,'#ddccad',1,-28,8,-2,-6,20,-17);
      for(let j=0;j<4;j++)stroke(c,ink,1,-3+j*5,-8-j*2,1+j*5,-4-j*2)
    }else dial(c,t,key!=='dial');
    if(lite)return;
    if(seed%3!==0){
      if(reef)crab(c,t);
      else if(key==='chain'||key==='spar'||key==='den')mouse(c,t);
      else if(wood||hot||wet||key==='rose'||key==='mist'||key==='snow'||key==='banner')
        moth(c,t,hot||key==='rose'?'#ffc076':wet||frost?'#90d9ec':'#aadb73')
    }
    if(key==='quill'||key==='banner'){
      // 飘落的小羽沿砖缝略作翻转，不画标记圈。
      const f=(t*.23)%1,x=Math.sin(t*1.8)*17,y=f*44-46;
      c.globalAlpha*=Math.sin(Math.PI*f);
      oval(c,'#adb4d1',x,y,6,1.6,Math.cos(t)*1.2)
    }
    if(key==='mist'||hot||frost||key==='spore'||key==='glass'||key==='shard'){
      for(let i=0;i<5;i++){
        const f=(t*.38+i*.2)%1;
        oval(c,hot?'#ffbd71':key==='spore'?'#dbff9d':'#c5dbf7',Math.sin(t+i*3.4)*22,hot||wood?-f*43:43*f-37,1.35*Math.sin(f*Math.PI),.85)
      }
    }
  }
  function draw(c,g){
    if(g?.kind!=='dungeon'||g.tk||g.ks||!themes[g.dgId]||(!g.tw&&!g.big))return;
    let plan=cache.get(g);
    if(!plan||plan.route!==(g.tw?footprints:g.map)){
      plan=layout(g);cache.set(g,plan)
    }
    const z=VIEW.z,combat=g.player?.combat||g.boss?.combat,lite=FX.low||combat;
    const time=FX.low?0:NOW;
    const hw=LW/(2*z)+104,hh=(LH/(2*z)+98)/KY;
    for(const p of plan.pts){
      if(Math.abs(p.x-CAM.x)>hw||Math.abs(p.y-CAM.y)>hh)continue;
      const [x,y]=W2S(p.x,p.y),k=p.size*z;
      if(x< -68*k||x>LW+68*k||y< -21*k||y>LH+65*k)continue;
      const dx=p.x-g.player.x,dy=(p.y-g.player.y)*KY;
      // 让出脚底标记和指路箭头。预警与实体在此层之后绘制。
      const near=dx*dx+dy*dy;
      c.save();c.translate(x,y);c.scale(p.seed%2?-k:k,k);
      c.lineJoin='round';c.lineCap='round';
      c.globalAlpha*=near<12544?.22:combat?.46:.9;
      little(c,p.key,time+p.seed,p.seed,lite);
      c.restore()
    }
  }
  return {draw}
})());
