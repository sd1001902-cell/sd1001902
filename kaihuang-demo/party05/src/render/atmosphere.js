/* 主城天色。游戏时钟每 20 分钟转过一天，两地同时日出，山间的雨来得更早。
   全部由墙钟和场景推算，不启动定时器，不消耗游戏随机数，也不进入存档。 */
const khAtmosphere=(()=>{
  const hours=[6,12,18,23],names=['清晨','白昼','黄昏','夜晚'];
  const sky={hour:0,rain:0,dawn:0,dusk:0,night:0,phase:0,fac:'',key:0};
  let pinned=null,next=0,buttons,lamps;
  const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
  const band=(h,a,b,c,d)=>smooth((h-a)/(b-a))*(1-smooth((h-c)/(d-c)));
  function sample(fac,ms=Date.now()){
    if(fac===sky.fac&&ms<next&&ms>=next-250)return sky;
    next=ms+250;
    const east=fac==='star',h=pinned?pinned.hour:(ms/50000)%24;
    const v=(ms*.001+(east?101:0))%267;
    sky.fac=fac;sky.hour=h;
    sky.rain=pinned?+(pinned.weather==='rain'):band(v,0,18,east?92:67,east?110:85);
    sky.dawn=band(h,4.3,6,6.4,9.1);
    sky.dusk=band(h,15.5,17.9,18.3,20.6);
    sky.night=1-band(h,4.4,6.5,18,20.7);
    sky.phase=h<5||h>=20?3:h<9?0:h<16?1:2;
    // 只在可见色阶发生变化时更新街景底片。
    sky.key=Math.round(sky.night*96)+128*Math.round(sky.dusk*76)+16384*Math.round(sky.dawn*58)+2097152*Math.round(sky.rain*40);
    if(buttons&&buttons.box.parentNode.classList.contains('tour')){
      const text=names[sky.phase]+' '+String(Math.floor(h)).padStart(2,'0')+':'+String(Math.floor(h*60)%60).padStart(2,'0');
      const w=sky.rain>.32?(east?'山雨':'细雨'):'晴朗';
      if(buttons.hr.textContent!==text)buttons.hr.textContent=text;
      if(buttons.wx.textContent!==w)buttons.wx.textContent=w;
      buttons.auto.disabled=!pinned;
    }
    return sky
  }
  function state(){
    const s=sample(typeof CH!=='undefined'&&CH?.fac||sky.fac||'seal');
    return {hour:s.hour,phase:names[s.phase],weather:s.rain>.32?'rain':'clear',rain:s.rain,auto:!pinned}
  }
  function set(hour,weather='clear'){
    if(!Number.isFinite(hour)||!['clear','rain'].includes(weather))return state();
    pinned={hour:((hour%24)+24)%24,weather};next=0;return state()
  }
  function reset(){pinned=null;next=0;return state()}
  function bind(sc){
    if(buttons)return;
    const box=document.createElement('div');box.id='khSky';sc.appendChild(box);
    function btn(id,title,fn){
      const b=document.createElement('button');b.id=id;b.title=title;b.onclick=fn;
      box.appendChild(b);return b
    }
    const hr=btn('khHour','切换时辰',()=>set(hours[(sky.phase+1)%4],state().weather));
    const wx=btn('khWeather','切换晴雨',()=>set(sky.hour,sky.rain>.32?'clear':'rain'));
    const auto=btn('khAutoSky','跟随游戏时间',reset);auto.textContent='自动';
    buttons={box,hr,wx,auto}
  }

  // 取原画的灯笼、窗格与炉膛作为遮罩内的亮部，门框和木格仍有原来的纹理。
  const lights={
    seal:[[179,468,84],[366,242,30],[515,270,28],[547,413,54],[689,389,40],[787,211,52],[961,399,41],[1055,422,46],[1091,285,34],[1228,351,32],[1530,329,32]],
    star:[[211,437,85],[423,384,43],[668,346,64],[831,379,40],[942,379,56]]
  };
  function glow(c,x,y,w,h,col,alpha,core=0){
    c.save();c.translate(x,y);c.scale(w,h);c.globalAlpha=alpha;
    const g=c.createRadialGradient(0,0,core,0,0,1);
    g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');
    c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
  }
  function lightMap(img,fac){
    if(lamps?.img===img)return lamps.cv;
    const cv=document.createElement('canvas'),k=FX.low?.5:.8;
    cv.width=Math.round(1881*k);cv.height=Math.round(836*k);
    const c=cv.getContext('2d');c.scale(cv.width/1881,cv.height/836);
    const east=fac==='star';
    for(const [x,y,r] of lights[fac])glow(c,x,y,r*1.5,r*1.6,'#ffffff',1,.27);
    glow(c,east?1522:1591,east?371:408,57,83,'#ffffff',.94,.44);
    if(!east)glow(c,1024,161,61,58,'#ffffff',.67,.48);
    c.globalCompositeOperation='source-in';c.drawImage(img,0,0);
    c.globalCompositeOperation='source-over';
    for(const [x,y,r] of lights[fac]){
      glow(c,x,y,r*2.3,r*2.5,east?'#ff7632':'#ffac48',.21);
      glow(c,x,y,r*.53,r*.55,'#fff2a5',.33);
    }
    if(east){
      glow(c,733,516,363,79,'#ff9851',.31);
      glow(c,1521,377,91,96,'#ff9c4c',.29);
    }else{
      glow(c,763,553,356,78,'#ffac50',.27);
      glow(c,1387,464,182,47,'#f3af64',.21);
      glow(c,1591,408,95,110,'#6edbfa',.24);
    }
    glow(c,200,539,191,86,'#ff8635',.31);
    lamps={img,cv};return cv
  }
  const stars={
    seal:[[1071,22],[1110,57],[1157,34],[1181,60],[1209,17],[1226,101],[1248,64],[1289,86],[1301,11],[1335,29],[1349,65],[1364,18]],
    star:[[1257,121],[1307,81],[1335,108],[1367,27],[1382,87],[1431,102],[1452,32],[1467,68],[1501,18],[1517,75],[1554,44],[1580,13],[1609,56],[1631,19]]
  };
  function grade(c,img,fac,r,W,H,s){
    if(!s?.key)return;
    const east=fac==='star',night=s.night,dusk=s.dusk,dawn=s.dawn,rain=s.rain;
    const x=r.x,y=r.y,k=r.k;
    c.save();
    function wash(op,alpha,top,mid,ground){
      if(alpha<.003)return;
      const g=c.createLinearGradient(0,y,0,y+836*k);
      g.addColorStop(0,top);g.addColorStop(.53,mid);g.addColorStop(1,ground);
      c.globalCompositeOperation=op;c.globalAlpha=alpha;c.fillStyle=g;c.fillRect(0,0,W,H);
    }
    wash('multiply',dawn,'#f1bfdd','#efcacc','#c2c2e5');
    wash('screen',dawn*.44,'#ffc48b','#efb48d','#453f76');
    wash('multiply',dusk,'#e47891','#fa9c77','#b8799d');
    wash('screen',dusk*.34,'#ff8540','#ef612f','#562849');
    wash('multiply',rain*.87,'#667990','#8896bf','#697da5');
    wash('source-over',rain*.59,'#78899e','#9cacbc65','#7695bc38');
    wash('multiply',night,east?'#282956':'#162755','#3a497d','#334672');
    wash('screen',night,east?'#141737':'#091733','#080f23','#0a1031');
    c.globalCompositeOperation='source-over';
    c.translate(x,y);c.scale(k,k);
    const light=Math.min(1,night+.59*dusk+.22*dawn+.34*rain);
    if(light>.003){
      c.globalAlpha=light;c.drawImage(lightMap(img,fac),0,0,1881,836);
    }
    if(rain>.03&&!FX.low){
      // 暖色反光落在灯笼下方，石缝间留出断口。
      c.globalAlpha=rain*(.15+.21*night);c.fillStyle='#ffc783';c.beginPath();
      for(let i=0;i<29;i++){
        const u=(east?(i%2?666:936):(i%2?687:962))+i*53%71-36;
        const v=(east?515:556)+i*67%133;
        const w=6+i*3%18;
        c.moveTo(u+w,v);c.ellipse(u,v,w,1+i%3*.49,0,0,Math.PI*2)
      }
      c.fill()
    }
    const clear=1-rain;
    if((dawn+dusk)*clear>.02){
      const cx=east?67:221;
      glow(c,cx,124,640,450,dusk>dawn?'#ff9334':'#fff4a2',clear*(dawn+dusk)*.51);
      glow(c,east?1300:1380,east?175:133,419,180,dusk>dawn?'#ff9862':'#ffe2ca',clear*(dawn+dusk)*.41);
    }
    if(night*clear>.04){
      const mx=east?1412:1234,my=east?58:51;
      glow(c,mx,my,103,99,'#c2e0ff',.31*night*clear);
      c.globalAlpha=night*clear;c.fillStyle='#fff4cd';c.beginPath();
      c.arc(mx,my,22,.75,4.8);c.bezierCurveTo(mx-8,my-4,mx-3,my+10,mx+16,my+15);c.fill();
      c.fillStyle='#d2ebff';
      for(const [u,v] of stars[fac]){
        c.fillRect(u-1,v-1,3,3);
        if(u%3===0){c.fillRect(u,v-4,1,9);c.fillRect(u-4,v,9,1)}
      }
    }
    c.restore()
  }

  // 一次描边合并整层雨丝；粒子轨迹取决于时间与序号，不需要逐帧创建粒子对象。
  function animate(c,fac,r,t,V,s,mode){
    const W=V.w,H=V.h,k=r.k,east=fac==='star',rain=s.rain,low=FX.low;
    if(low&&rain<.03)return;
    c.save();
    if(mode){c.beginPath();c.rect(r.x,r.y,1881*k,836*k);c.clip()}
    if(rain>.03){
      c.strokeStyle='#d5efff';
      for(let layer=0;layer<(low?1:2);layer++){
        c.beginPath();c.globalAlpha=rain*(layer?.48:.29);
        c.lineWidth=layer?1:.72;
        const n=low?42:layer?48:98;
        for(let i=0;i<n;i++){
          const v=layer?1.44:1,y=((t*(353+i%6*31)*v+i*93.1)%(H+23))-13;
          const wind=east?.097:.229,x=((i*137.71+71*layer+W*2-y*wind)%W);
          const len=(5+i%6)*v;
          c.moveTo(x,y);c.lineTo(x-wind*len,y+len);
        }
        c.stroke()
      }
      if(!low){
        c.translate(r.x,r.y);c.scale(k,k);c.lineWidth=1.65;c.beginPath();c.globalAlpha=rain*.49;
        for(let i=0;i<24;i++){
          const a=t*1.92+i*1.264,step=Math.floor(a),v=a-step;
          if(v>.74)continue;
          const x=193+(i*571+step*83)%1530,y=564+(i*233+step*131)%251;
          c.moveTo(x+2+v*14,y);c.ellipse(x,y,2+v*14,1+v*3,0,0,Math.PI*2)
        }
        c.stroke()
      }
    }else{
      // 风稍有转折，钟塔城落金叶，扶桑营落红枫。收在街面人物后层。
      c.translate(r.x,r.y);c.scale(k,k);
      for(let i=0;i<9;i++){
        const a=t*(.073+.009*(i%3))+i*.351,v=a%1;
        const x=(i*459+Math.floor(a)*179+v*266+45*Math.sin(v*11+i))%1840;
        const y=-30+v*806+15*Math.sin(v*14+i);
        c.globalAlpha=Math.sin(v*3.1416)*(.82-.28*s.night);
        c.fillStyle=east?(i%2?'#dd6a2c':'#ffad49'):(i%2?'#b8a94e':'#edbe66');
        c.beginPath();c.ellipse(x,y,7+i%4,2.8+1.4*Math.sin(a*34),a*14+i,0,Math.PI*2);c.fill()
      }
    }
    c.restore()
  }
  return {sample,grade,animate,bind,set,reset,state}
})();
