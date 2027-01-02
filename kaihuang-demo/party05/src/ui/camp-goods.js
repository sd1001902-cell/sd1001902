// 摆在地上的补给：山海大宴、百味暖锅、百草药鼎、野营火盆。跟修理机器人一个画法，脚下一圈是剩余时间，
// 小地图上有点。摆在哪、剩多久由 economy/craft50/kit.js 的 camped 给（2027-01-02）。
const khCampShort={banquet4:'大宴',soup4:'暖锅',pot4:'药鼎',brazier4:'火盆'};
const khCampInk={banquet4:'#e9a24c',soup4:'#e27a4a',pot4:'#6cc08a',brazier4:'#ff9a3c'};
function khCampOn(g){return g&&g===G&&CH?.khEco?.gather?.work?khEco.get('craft').camped(g):[]}
function khCampDraw(c,g){
  for(const o of khCampOn(g)){
    const [X,Y]=W2S(o.x,o.y),z=VIEW.z;
    if(X<-90||X>LW+90||Y<-30||Y>LH+90)continue;
    const soon=o.left<(o.id==='brazier4'?20:60),t=NOW;
    c.save();c.translate(X,Y);c.scale(z,z);c.lineJoin=c.lineCap='round';
    const R=o.id==='banquet4'?50:33;
    c.beginPath();c.ellipse(0,0,R,R*KY,0,0,TAU);c.fillStyle='rgba(30,20,10,.34)';c.fill();
    c.lineWidth=2;c.strokeStyle='rgba(255,222,150,.28)';c.stroke();
    if(!soon||Math.sin(t*5)>-.2){
      c.beginPath();c.ellipse(0,0,R,R*KY,0,-PI/2,-PI/2+TAU*o.part);c.strokeStyle=soon?'#ff8a5c':'#ffd98a';c.stroke()
    }
    const shape=(fill,d,w=1.6)=>{const p=khMendBotPath(d);if(fill){c.fillStyle=fill;c.fill(p)}if(w){c.lineWidth=w;c.strokeStyle='#2a1a0e';c.stroke(p)}};
    const line=(color,d,w)=>{c.lineWidth=w;c.strokeStyle=color;c.stroke(khMendBotPath(d))};
    khCampArt[o.id](c,shape,line,t);
    c.restore();
    txt(c,khCampShort[o.id],X,Y-(o.id==='brazier4'?62:54)*z,'600 12px '+FONT,'#ffe3a4','center',3)
  }
}
// 几缕热气。高低错开，飘到顶就淡掉。
function khCampSteam(c,t,list,color){
  for(const [x,y,s] of list){
    const f=(t*.38+s)%1,a=Math.sin(f*PI)*.5;
    c.globalAlpha=a;c.lineWidth=2.6;c.strokeStyle=color;c.beginPath();
    c.moveTo(x,y-f*9);c.quadraticCurveTo(x+4*Math.sin(t*1.7+s*9),y-8-f*9,x,y-15-f*9);c.stroke()
  }
  c.globalAlpha=1
}
const khCampArt={
  // 长案铺布，当中一条整鱼，两边各一只碗，案头一坛酒。
  banquet4(c,shape,line,t){
    shape('#6b4326','M-34 -6H-28V7H-34ZM28 -6H34V7H28Z');
    shape('#8a5a33','M-42 -19H42L38 -5H-38Z');
    shape('#a8392c','M-30 -20H30L33 -3Q24 1 16 -3Q8 1 0 -3Q-8 1 -16 -3Q-24 1 -33 -3Z',1.3);
    line('#e8b964','M-31 -7Q-24 -3 -16 -7Q-8 -3 0 -7Q8 -3 16 -7Q24 -3 31 -7',1.4);
    shape('#b98450','M-43 -24Q0 -33 43 -24L42 -17Q0 -24 -42 -17Z');
    shape('#e9dcc0','M-20 -27A20 6.5 0 1 0 20 -27A20 6.5 0 1 0 -20 -27Z',1.4);
    shape('#d9763a','M-15 -28Q-4 -37 9 -30L16 -34L15 -25L9 -27Q-4 -22 -15 -28Z',1.4);
    line('#ffd9a0','M-5 -32L-3 -26M0 -33L2 -26M5 -32L6 -27',1.2);line('#2a1a0e','M-11 -29H-10.6',2);
    for(const x of [-31,31]){shape('#dfe6df',`M${x-7} -29H${x+7}Q${x+6} -21 ${x} -21Q${x-6} -21 ${x-7} -29Z`,1.3);shape('#f2cf86',`M${x-7} -29A7 2.4 0 1 0 ${x+7} -29A7 2.4 0 1 0 ${x-7} -29Z`,1.1)}
    khCampSteam(c,t,[[-31,-32,0],[-3,-37,.35],[31,-32,.7]],'#fff3da')
  },
  // 铜锅架在炭上，当中一根烟囱。
  soup4(c,shape,line,t){
    shape('#5b3a22','M-20 4L-15 -10H15L20 4H14L11 -4H-11L-14 4Z');
    shape('#ff8a35','M-10 -2Q-8 -9 -4 -5Q-1 -12 2 -6Q6 -10 10 -2Z',0);
    shape('#b9783a','M-25 -25H25Q24 -8 0 -7Q-24 -8 -25 -25Z');
    line('rgba(255,233,176,.55)','M-20 -21Q-18 -12 -8 -10',2.4);
    shape('#8f5a28','M-31 -24H-25V-18H-29ZM31 -24H25V-18H29Z',1.3);
    shape('#d9713c','M-25 -25A25 7.5 0 1 0 25 -25A25 7.5 0 1 0 -25 -25Z');
    shape('#f3ead2','M-16 -26A4 2 0 1 0 -8 -26A4 2 0 1 0 -16 -26Z',1);shape('#7fae5b','M9 -24Q13 -29 18 -26Q14 -21 9 -24Z',1);shape('#e7c46a','M-9 -21Q-5 -24 -1 -21Q-5 -18 -9 -21Z',1);
    shape('#c98a45','M-6 -25V-37Q0 -40 6 -37V-25Q0 -22 -6 -25Z',1.4);shape('#4a2413','M-6 -37A6 2.2 0 1 0 6 -37A6 2.2 0 1 0 -6 -37Z',1.1);
    khCampSteam(c,t,[[-15,-30,.1],[0,-40,.45],[15,-30,.8]],'#ffe9cf')
  },
  // 三足两耳，青绿药汤，几片叶子。
  pot4(c,shape,line,t){
    shape('#7c5527','M-17 -12L-21 5H-15L-9 -8ZM17 -12L21 5H15L9 -8ZM-3 -8V7H3V-8Z');
    shape('#b5803c','M-22 -24Q-27 -6 0 -5Q27 -6 22 -24Z');
    line('#e9c477','M-21 -16Q0 -9 21 -16',1.8);line('rgba(255,240,200,.5)','M-18 -21Q-18 -12 -10 -9',2.2);
    shape('#b5803c','M-22 -25V-37H-15V-27ZM22 -25V-37H15V-27Z',1.4);
    shape('#3f8a68','M-23 -25A23 7 0 1 0 23 -25A23 7 0 1 0 -23 -25Z');
    shape('#8fce62','M-10 -25Q-9 -33 -1 -33Q-1 -25 -10 -25Z',1.1);shape('#6fb453','M3 -24Q6 -32 14 -30Q12 -23 3 -24Z',1.1);
    c.fillStyle='#c9f5cf';for(const [x,s] of [[-13,0],[2,.4],[13,.75]]){const f=(t*.6+s)%1;c.globalAlpha=1-f;c.beginPath();c.arc(x,-24-f*4,1.2+f*1.6,0,TAU);c.fill()}
    c.globalAlpha=1;khCampSteam(c,t,[[-9,-32,.2],[9,-32,.65]],'#bff0cf')
  },
  // 铁盆三脚，火苗两层。
  brazier4(c,shape,line,t){
    shape('#3b3430','M-13 -16L-20 5H-15L-7 -13ZM13 -16L20 5H15L7 -13ZM-2.5 -13V7H2.5V-13Z');
    shape('#5a504a','M-23 -24Q-20 -9 0 -9Q20 -9 23 -24Z');line('#9a8a78','M-18 -20Q-15 -13 -6 -12',2);
    shape('#2a211d','M-23 -24A23 6.5 0 1 0 23 -24A23 6.5 0 1 0 -23 -24Z');
    const a=Math.sin(t*7)*2.4,b=Math.sin(t*9.3+1)*2,h=Math.sin(t*5.1)*2.6;
    c.beginPath();c.moveTo(-15,-23);c.quadraticCurveTo(-17+b,-37,-8+a,-43-h);c.quadraticCurveTo(-7,-37,-3,-39);c.quadraticCurveTo(-3+a,-49,3+b,-55+h);c.quadraticCurveTo(4,-43,9,-41);c.quadraticCurveTo(10+a,-45,12+b,-46);c.quadraticCurveTo(18,-34,14,-23);c.quadraticCurveTo(0,-18,-15,-23);c.closePath();
    c.fillStyle='#f0702a';c.fill();
    c.beginPath();c.moveTo(-9,-23);c.quadraticCurveTo(-10+a,-32,-3+b,-35-h);c.quadraticCurveTo(-1,-31,2,-38+h);c.quadraticCurveTo(9+a,-31,8,-23);c.quadraticCurveTo(0,-20,-9,-23);c.closePath();
    c.fillStyle='#ffd15c';c.fill();
    shape('#6a3d22','M-15 -22L9 -26L11 -22L-13 -18ZM15 -22L-9 -26L-11 -22L13 -18Z',1.1)
  }
};
// 小地图和大地图上的小点。跟修理机器人同一处调用（khMendBotDot）。
function khCampDots(c,g,at,big,inside){
  for(const o of khCampOn(g)){
    const [x,y]=at(o),r=big?5:3.4;
    if(inside&&!inside(x,y))continue;
    c.save();c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=khCampInk[o.id];c.fill();c.lineWidth=1.3;c.strokeStyle='#3a2414';c.stroke();
    c.beginPath();c.arc(x,y,r*.34,0,TAU);c.fillStyle='#fff3d6';c.fill();c.restore()
  }
}
const khCampLayer={draw(c,g){khCampDraw(c,g);khDrumGlow(c,g)}};
