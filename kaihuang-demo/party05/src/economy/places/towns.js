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
  // 立在摊毯一侧的小秤，不占接待员头顶的名牌位置。
  c.translate(-11,-3.7);c.scale(.75,.75);
  path(c,'M-4 6L0 4 4 6 4 7 -4 7Z','#a87938','#422616',.9);
  path(c,'M0 5V-10M-7 -6Q0 -10 7 -6',null,'#422818',2.2);
  path(c,'M0 5V-10M-7 -6Q0 -10 7 -6',null,'#f3ce74',.95);
  dot(c,0,-10,1.3,1.3,'#ffe594');
  for(const x of [-6,6]){
    c.save();c.translate(x,-6);
    path(c,'M-3 6L0 0 3 6',null,'#4a321c',1.1);
    path(c,'M-3 6L0 0 3 6',null,'#f6d58c',.48);
    path(c,'M-3.4 5.7H3.4Q0 11 -3.4 5.7Z','#bd8130','#41271c',.8);
    path(c,'M-3 5.7H3',null,'#ffe9a2',.9);c.restore()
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
function town(v,zone){
  const {c,t,low}=v,east=zone==='sun',loc=DT.maps[zone].points;
  const n=Capital.locals(zone).find(p=>p.kind==='market');
  const {plaza:p,market:m,port:b}=loc;
  stamp(v,n.x,n.y+2,27,16,zone+'-scales',a=>counter(a,east),4);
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
