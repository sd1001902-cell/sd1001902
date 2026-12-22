/* 两处岔路的地面一次烘好。裂隙来自实际碰撞框，动态层只画指路灯和断壁状态。 */
// 石堤、礁石等按碰撞范围一次烘焙，画完分区原画后只重贴不可走的部分。
// 原画未就绪或弱网下，底层仍是一张带相同道路、材质与边界的完整地图。
const KS_FORK_PALETTE={
  xiong:['#615042','#8c7251','#312b29','#41332d','#211917','193,125,74'],
  xuangong:['#466263','#769493','#23333b','#304244','#10212a','108,189,171'],
  liubo:['#425968','#7993a0','#242f41','#354555','#132235','103,170,197'],
  tiangui:['#596b87','#96aec5','#2b3b5b','#3e485d','#1e2033','160,184,226']
};
function ksDistrictFloor(k,f){
  const {c,hw,hh,R,Y,rnd}=k,id=f.biome,p=KS_FORK_PALETTE[id],split=f.lanes.length===2;
  stGround(k,{out:p[4],outTex:[[p[5],.05]],base:p[3],tex:[['9,12,16',.2],[p[5],.06]],edge:[8,12],rim:.9,
    decor(){
      for(const a of f.lanes){
        const road=[-1,1];
        for(const side of road){
          const dx=side*66;
          k.line([dx,Y(482),a.x+dx,Y(402),a.x+dx,Y(-402),dx,Y(-482)],p[4]+'99',6);
          k.line([dx,Y(478),a.x+dx,Y(398),a.x+dx,Y(-398),dx,Y(-478)],p[1]+'66',2);
        }
      }
      stCracks(k,80,.42,-hw,hw,-hh,hh);
      stPebbles(k,145,p,-hw,hw,-hh,hh,1,3.3);
    }});
  stCliff(k,-hw-90,hw+90,Y(-hh),114,p,170);
  for(const [l,a,r,b] of f.blocks){
    const t=Y(a),d=Y(b),w=r-l;
    c.save();c.beginPath();c.rect(l,t,w,d-t);c.clip();
    k.vgrad(l,t,w,d,[[0,p[2]],[.27,p[4]],[1,p[2]]]);
    if(id==='xiong'&&!split){
      for(let y=t+56;y<d+45;y+=58)for(let x=l+41;x<r;x+=79)
        k.at(x+rnd(-16,16),y+rnd(-12,12),()=>stPine(k,rnd(.68,1.06),R()<.5?-1:1));
      c.fillStyle='#50241466';c.fillRect(l,t,w,d-t);
      for(let j=0;j<43;j++)k.ell(rnd(l,r),rnd(t,d),1.75,1.12,'#efac6dab');
    }else if(id==='tiangui'){
      for(let y=t+58;y<d+65;y+=55)for(let x=l+16;x<r;x+=42)
        k.at(x+rnd(-13,13),y+rnd(-12,12),()=>stSpire(k,rnd(60,128),rnd(18,32),p,rnd(-1,.6)));
      if(split)for(const x of [l+58,r-58])for(let y=t;y<d;y+=20){
        k.ell(x,y,5,13,null,6,p[2]);k.ell(x-1,y-1,5,13,null,1.7,p[1]);
      }
    }else{
      for(let j=0;j<64;j++){
        const x=rnd(l,r-30),y=rnd(t,d),s=rnd(6,29);
        k.line([x,y,x+s*.5,y-2,x+s,y-1],p[1]+'68',1.5);
      }
      for(let y=t+33;y<d;y+=68){
        if(id==='liubo')k.at(rnd(l+35,r-35),y,()=>stRock(k,rnd(.8,1.45),p,8,'#618980'));
        if(id==='xiong')for(const side of [l+30,r-30])k.at(side,y,()=>stReeds(k,rnd(.8,1.3)));
        if(id==='xuangong')for(const side of [l+36,r-36]){
          k.ell(side,y,11,6,'#31423e',1.4,p[1]);k.ell(side,y-4,4,6,'#84c6a7');
          k.glow(side,y-3,28,p[5],.34,1);
        }
      }
    }
    c.restore();
    for(const side of [l,r])for(let y=t+12;y<d;y+=19){
      if(id==='xuangong')k.poly([side-12,y-11,side+12,y-10,side+12,y+9,side-12,y+8],p[0],1.4,p[2]);
      else k.at(side,y,()=>stRock(k,rnd(.38,.67),p,7));
    }
    for(const y of [t+9,d-2])for(let x=l;x<r;x+=21)k.at(x,y,()=>stRock(k,rnd(.38,.63),p,7));
  }
  stVignette(k,'rgba(6,8,14,');
}
function ksDistrictEdges(c,tile,f,dy){
  const {cv,ox,oy,bs}=tile,zoom=VIEW.z;
  for(const [l,t,r,b] of f.blocks){
    const [x,y]=W2S(l,dy+t),w=r-l,h=(b-t)*KY;
    // 保留石沿最外侧的手绘轮廓。
    c.drawImage(cv,(ox+l-5)*bs,((oy+t)*KY-5)*bs,(w+10)*bs,(h+10)*bs,
      x-5*zoom,y-5*zoom,(w+10)*zoom,(h+10)*zoom);
  }
}
function ksStarFloor(k,s){
  if(s.fork.biome)return ksDistrictFloor(k,s.fork);
  const {c,R,Y,hw,hh}=k,f=s.fork,cave=!!f.wall;
  const stone=cave?['#29424c','#446274','#12232e']:['#494455','#716374','#25202e'];
  const cyan=cave?'64,237,237':'155,149,255';
  stGround(k,{out:'#090c17',outTex:[[cyan,.065],['12,17,29',.5]],base:cave?'#253441':'#35313f',
    tex:[['8,8,12',.2],[cyan,.034],['170,132,79',.04]],edge:[7,14],rim:.8,n:215,
    decor(){
      // 破损的菱格与手凿石板。
      for(let j=-7;j<7;j++)for(let i=-12;i<12;i++){
        const a=i*98+(j%2)*49,b=j*60;
        k.poly([a,b+3,a+94,b+3,a+96,b+58,a+2,b+58],'rgba(5,6,12,'+R()*.18+')',1.8,'#1c1c27');
        k.line([a+4,b+51,a+3,b+5,a+92,b+5],'#cbdcf018',1.6);
      }
      stCracks(k,120,.45,-hw,hw,-hh,hh);
      const astro=(x,y,r,p)=>{
        k.at(x,Y(y),()=>{
          c.scale(1,KY);
          for(const a of [r,r*.95,r*.74,r*.69,r*.26])k.ell(0,0,a,a,null,2.5,p);
          for(let i=0;i<24;i++)k.at(0,0,()=>k.line([0,r*.78,0,r*(i%3?.83:.93)],p,3),1,i*PI/12);
          for(let i=0;i<8;i++)k.at(0,0,()=>k.poly([0,r*.18,-.08*r,r*.28,0,r*(i%2?.47:.63),r*.08,r*.28],p),1,i*PI/4);
        });
      };
      if(cave){
        // 外廊会车道，铜轨实际通向北侧汇合口。
        for(const side of [-1,1]){
          const x=-730+side*42;
          k.line([-160,288,x+210,288,x,205,x,-205,x+210,-288,-160,-288],'#151b22',10);
          k.line([-160,287,x+210,287,x,204,x,-206,x+210,-289,-160,-289],'#998165',3);
        }
        for(let j=-6;j<=6;j++)k.line([-788,j*31,-670,j*31],'#18191b88',7);
        astro(0,0,184,'#95dbe633');
      }else{
        astro(-730,0,235,'#be9fdf48');astro(730,0,213,'#e5986848');
        for(const side of [-1,1]){
          k.line([side*140,-268,side*140,268],'#b6936652',4);
          k.line([side*148,-272,side*148,272],'#b6936652',1);
          for(let j=-3;j<=3;j++)k.poly([side*155,j*68,side*162,j*68-6,side*169,j*68,side*162,j*68+6],'#cca97475');
        }
        astro(0,0,122,'#dab5784a');
      }
      for(const y of [456,-456])astro(0,y,107,cave?'#87e8d55e':'#e6c78752');
      stPebbles(k,180,stone,-hw,hw,-hh,hh,1,3.3);
    }});
  // 深井底部残存星空，开采面向下逐层变暗。
  for(const [l,t,r,b] of f.blocks){
    const w=r-l,h=Y(b-t);
    c.save();c.beginPath();c.rect(l,Y(t),w,h);c.clip();
    k.vgrad(l,Y(t),w,Y(b),[[0,'#262943'],[.32,'#090b18'],[.76,'#101832'],[1,cave?'#21475c':'#2b2843']]);
    for(let i=0;i<w*.48;i++)k.ell(k.rnd(l,r),k.rnd(Y(t),Y(b)),R()*1.6,.9,'#afddff98');
    for(let x=l;x<r;x+=33){
      const d=Y(t)+41+R()*46;
      k.poly([x,Y(t),x+33,Y(t),x+33,d-18,x+15,d+6,x,d],stone[2],2,'#12111b');
      k.line([x+1,Y(t)+4,x+1,d-3],stone[0],3);
    }
    k.glow((l+r)/2,Y(b)-50,Math.min(215,w*.7),cyan,.32,1.3);
    if(cave&&w>500){
      // 巨型斜生晶簇与远处的断轨，标出不可通行的东矿坑。
      for(let j=0;j<20;j++){
        const x=k.rnd(l+50,r-50),y=k.rnd(30,Y(b)+35),a=k.rnd(16,50),h=2*a+R()*110;
        k.at(x,y,()=>{
          k.poly([-a,0,-a*.8,-h*.71,0,-h,a*.8,-h*.71,a,0],'#286190',2,'#101a33');
          k.poly([-a*.8,-h*.71,0,-h,a*.8,-h*.71,0,-h*.54],'#87e8f4');
          k.poly([-a,0,-a*.8,-h*.71,0,-h*.54,0,0],'#45aac6');
          k.line([0,-h,0,-h*.55,-a*.8,-h*.71],'#c8f8ff',1.5);
        },1,k.rnd(-.34,.4));
      }
    }
    c.restore();
    for(const side of [l,r]){
      k.limb([side,Y(t),side,Y(b)],11,stone[0],stone[1]);
      for(let y=Y(t);y<Y(b);y+=31+R()*13)k.at(side,y,()=>stRock(k,.33+R()*.44,stone,7));
    }
    for(const side of [t,b]){
      k.line([l,Y(side),r,Y(side)],'#b6b1ba70',2);
      for(let x=l;x<r;x+=21+R()*16)k.at(x,Y(side),()=>stRock(k,.4+R()*.26,stone,6));
    }
  }
  stCliff(k,-hw-90,hw+90,Y(-hh),114,stone,170);
  stVignette(k,'rgba(6,8,14,');
}
function ksStarProps(_,add,B,s){
  const f=s.fork,cave=!!f.wall;
  const crystal=stSpr('sr_blue',94,167,47,150,q=>stStarShard(q,1.1),8163);
  const candle=stSpr('sr_lamp',60,55,30,45,q=>stCandles(q),8137);
  const pl=stSpr('sr_ruin',84,142,42,131,q=>stRuinPillar(q,110,true),8148);
  for(const [l,t,r,b] of f.blocks){
    for(const x of [l+34,r-34])for(const y of [t+35,b-30]){
      if(x>1070)continue;
      if(cave)add('p',x,y,crystal,{glow:['cyan',69,109,.5],ph:x});
      else{
        add('p',x,y,pl);
        add('p',x-4,y+13,candle,{glow:['gold',24,70,.6],ph:y});
      }
    }
  }
  for(const side of [-1,1])for(let i=-2;i<=2;i++)add('p',side*1100,i*210,cave?crystal:pl);
}
STAGE_SCENE.starFork={seed:14567,bake:ksStarFloor,props:ksStarProps};

// 第二厅已经失效的技能不再列作威胁。路线面板、路牌和行进提示共用。
function ksDistrictTip(k,i,l){
  const a=KS_FORKS[k.dg][i].lanes[l];
  const link=ksStarRelay(k,i);
  if(!link)return a.sub;
  switch(link.mob){
    case 'd_ranyi':return l?a.sub:'先清远程';
    case 'd_shuima':return l?'先断水箭':a.sub;
    case 'xg_yong':return l?'净化疫气':a.sub;
    case 'xg_fei':return l?a.sub:'打断旱啼';
    case 'lb_ge':return l?'打断潮音':a.sub;
    case 'lb_ran':return l?a.sub:'分批断电';
    case 'tg_suanyu':return l?'打断赤羽':a.sub;
    case 'tg_feiyi':return l?a.sub:'打断怪笑';
    default:return a.sub;
  }
}
function ksStarOverlay(c,g){
  const i=g.stageI;
  if(!g.stage.fork)return;
  const f=g.stage.fork,k=g.ks,s=k.star;
  const z=VIEW.z, [cx,cy]=W2S(0,0);
  c.save();c.translate(cx,cy);c.scale(z,z);
  if(f.wall){
    const [l,,r,b]=f.wall,top=b*KY;
    const q=stKit(c,mkRng(680));
    if(!s.open){
      for(let j=0;j<3;j++)for(let x=l;x<r;x+=62){
        const y=top-j*17,h=q.R()*4;
        q.poly([x,y,x+61,y,x+61,y-16,x+4,y-14-h],j===2?'#71634e':'#504742',1.5,'#1b1722');
        q.line([x+2,y-13-h,x+58,y-15],'#e4c99988',1.3);
      }
      for(let j=-2;j<=2;j++){
        const x=j*88;
        q.line([x,top,x-11,top-20,x+6,top-26,x+14,top-53],'#ffbd6866',7);
        q.line([x,top,x-11,top-20,x+6,top-26,x+14,top-53],'#ffe5a9',1.3);
      }
      txt(c,'引并封撞开断壁',0,top-59,'700 16px '+FONT,'#ffe1a4','center',3);
    }else{
      for(let j=0;j<15;j++)q.at((q.R()>.5?1:-1)*(145+q.R()*85),top-q.R()*40,()=>stRock(q,.42+q.R()*.6));
      txt(c,'捷径已开',0,top-15,'600 14px '+FONT,'#ade7cc','center',3);
    }
  }
  if(!g.pull&&!g.cleared){
    const next=ksStarSelect(g);
    if(next){
      const x=next.hx,y=next.hy*KY+30;
      c.strokeStyle='#ffe3a4';c.lineWidth=3.3;c.lineJoin='round';
      for(let j=0;j<2;j++){
        const v=y+9*j+3*Math.sin(NOW*4);
        c.beginPath();c.moveTo(x-12,v+7);c.lineTo(x,v);c.lineTo(x+12,v+7);c.stroke();
      }
    }
    if(!ksStarArmed(k,i)&&Math.abs(cy+z*268*KY-74)>26)f.lanes.forEach((a,l)=>{
      const col=s.plan[i]===l?'#ffe397':a.col;
      txt(c,a.n+' · '+ksDistrictTip(k,i,l),a.x,268*KY,'600 15px '+FONT,col,'center',4);
      if(a.x){
        const side=Math.sign(a.x);
        txt(c,side<0?'‹ '+a.n:a.n+' ›',side*146,272*KY,'700 16px '+FONT,col,'center',4);
      }
    });
  }
  c.restore();
}

// 点选与绘制共用矩形。触控以游戏逻辑像素计，竖屏旋转后也沿用同一布局。
function ksStarChart(box,big){
  const {x,y,w,h}=box;
  const cx=x+w*(big?.186:.5),y0=y+(big?48:5),mh=h-(big?98:11),dx=big?61:26;
  const yStage=i=>y0+mh*[.83,.60,.40,.195,.025][i];
  const xm=(i,l)=>cx+dx*(l-(i===0?1:.5));
  return {cx,y0,mh,dx,yStage,xm};
}
function ksStarPanel(g){
  const w=Math.min(596,LW-36),h=Math.min(354,LH-22),x=(LW-w)/2,y=(LH-h)/2;
  const list=[],frac=h/354,{xm,yStage}=ksStarChart({x,y,w,h},true);
  for(const i of [0,2]){
    const here=i===g.stageI&&!g.cleared,done=g.five.done>i,gate=ksStarArmed(g.ks,i);
    const f=g.dg.stages[i].fork,lane=g.ks.star.plan[i];
    f.lanes.forEach((a,l)=>{
      const fail=f.wall&&l===1&&!g.ks.star.open&&ksStarComplete(g.ks,i,1,0);
      const selected=lane===l, toGate=gate&&ksStarPassed(g.ks,i,l);
      const locked=g.pull||done||fail||gate&&!toGate;
      const n=a.packs.filter((_,p)=>!ksStarComplete(g.ks,i,l,p)).length;
      const state=done?(ksStarPassed(g.ks,i,l)?'已通过':'已绕行'):fail?'走外廊':gate?(toGate?'拉守卫':'已绕行'):g.pull?'交战中':here?'拉下一群':selected?'已预选':'预选';
      list.push({i,l,a,selected,toGate,here,locked,n,state,mx:xm(i,l),my:yStage(i),x:x+w*.424,y:y+frac*((i?234:70)+l*43),w:w*.546,h:39*frac});
    });
  }
  return {x,y,w,h,list};
}
function ksStarTap(g,p){
  const b=ksStarPanel(g).list.find(b=>
    p.x>=b.x&&p.x<=b.x+b.w&&p.y>=b.y&&p.y<=b.y+b.h ||
    Math.abs(p.x-b.mx)<29&&Math.abs(p.y-b.my)<29);
  if(b&&!b.locked)ksStarOrder(g,b.i,b.l);
}
function ksStarMap(c,g,big){
  const box=big?ksStarPanel(g):HUD.map,{x,y,w,h}=box;
  const k=g.ks,s=k.star,accent='#e8c688';
  c.save();
  const block=(x,y,w,h,fill,col,r=6)=>{
    rr(c,x,y,w,h,r);c.fillStyle=fill;c.fill();
    if(col){c.strokeStyle=col;c.lineWidth=1;c.stroke()}
  };
  const label=(t,x,y,col,size=13,align='left')=>txt(c,t,x,y,'600 '+size+'px '+FONT,col,align,2);
  if(big){c.fillStyle='#050815b9';c.fillRect(0,0,LW,LH)}
  block(x,y,w,h,'#131620f7','#987852',8);
  const {cx,y0,mh,dx,yStage,xm}=ksStarChart(box,big);
  const dot=(x,y,r,col)=>{
    c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=col;c.fill();c.lineWidth=1;c.strokeStyle='#140f15';c.stroke();
  };
  const path=(pts,col,width)=>{
    c.beginPath();pts.forEach(([x,y],j)=>{if(j)c.lineTo(x,y);else c.moveTo(x,y)});
    c.strokeStyle=col;c.lineWidth=width;c.stroke();
  };
  path([[cx,y0],[cx,y0+mh]],'#655941',3);
  for(const i of [0,2]){
    const f=g.dg.stages[i].fork,ym=yStage(i),pad=mh*.136;
    c.fillStyle='#131620';c.fillRect(cx-4,ym-pad,8,pad*2);
    f.lanes.forEach((a,l)=>{
      const x=xm(i,l),picked=s.plan[i]===l,passed=ksStarPassed(k,i,l);
      const col=passed?'#79c594':picked?accent:'#5b5661';
      path([[cx,ym-pad],[x,ym-pad*.62],[x,ym+pad*.62],[cx,ym+pad]],col,big?picked?3:2:1.4);
      a.packs.forEach((_,p)=>dot(x,ym+(p-(a.packs.length-1)/2)*pad*.87,big?4.5:1.9,ksStarComplete(k,i,l,p)?'#7add98':a.col));
      if(big)label(a.n,x,ym+4,passed||picked?col:'#bab5bf',12,'center');
    });
    dot(cx,ym-pad,big?4:1.8,g.five.done>i?'#73cc99':'#cb8462');
  }
  for(const i of [1,3,4]){
    const cleared=g.five.done>i;
    const ym=yStage(i);
    dot(cx,ym,big?8:3.7,cleared?'#73cc99':'#e68a71');
    if(big)label(g.dg.stages[i].n,cx+15,ym+4,cleared?'#7ac793':'#efddd2',13);
  }
  const i=g.stageI,a=g.stage.fork,px=cx+(a?(a.wall?dx*.5:0)+g.player.x/(i===2&&!a.wall?1020:730)*dx:g.player.x/580*dx*.34);
  const py=yStage(i)+clamp(g.player.y/608,-1,1)*mh*(a?.133:.057);
  dot(px,py,big?7:3.3,'#fffbee');dot(px,py,big?4:1.8,'#31cde4');
  if(!big){c.restore();return}
  label(g.dg.n,x+17,y+28,accent,18);
  label('镇压 '+Math.min(100,k.sup/100).toFixed(1)+'%',x+w*.39-8,y+27,'#c6e7d7',13,'right');
  path([[x+w*.397,y+17],[x+w*.397,y+h-18]],'#524b46',1);
  const head=x+w*.424;
  label('秘境路线',head,y+28,'#f3e9d2',17);
  label(k.aff.map(a=>KS_AFF[a].n).join(' · '),head+84,y+27,'#cead87',12);
  label('轻点空白收起',x+w-17,y+27,'#abacbb',12,'right');
  for(const j of [0,2]){
    const top=y+(j?224:61)*h/354;
    label(g.dg.stages[j].n,head,top,accent,14);
    label('任选一路 30%  ＋  守卫 20%',x+w-18,top,'#c5bdad',12,'right');
  }
  for(const b of box.list){
    const {a,locked,selected,toGate}=b,X=b.x,Y=b.y+b.h/2;
    block(X,b.y,b.w,b.h,locked?'#1c1e26':selected?'#3a3025':'#232630',locked?'#393842':selected?'#af8a54':'#4b4f5b',4);
    dot(X+14,Y,4,locked?'#777784':a.col);
    const preview=b.i===0&&s.relay==null,base=preview?Y-7:Y;
    label(a.n,X+26,base+5,locked?'#9c9daa':'#f1e6ce',14);
    if(preview)label('→ '+KS_RELAY[k.dg][b.l].n,X+26,Y+14,'#9ac6b7',11);
    label(toGate?'出口守卫':ksDistrictTip(k,b.i,b.l),X+82,base+4,locked?'#898a9a':'#c3c6d1',12);
    const n=toGate?1:b.n;
    if(!locked)label(toGate?'20%':(30/a.packs.length)+'% × '+n,X+b.w-80,Y+4,'#aeb6c8',12,'right');
    label(b.state,X+b.w-12,Y+4,locked?'#828494':b.here?'#a6e3c4':accent,13,'right');
  }
  const relay=s.relay??s.plan[0],lane=g.dg.stages[0].fork.lanes[relay];
  label((s.relay==null?'预选':'已生效')+' · '+lane.n+' → '+g.dg.stages[2].n,cx,y+h-30,accent,12,'center');
  label(s.relay==null?'按最先打通的路线改变下一区驻防':KS_RELAY[k.dg][relay].n,cx,y+h-12,'#b1e7d6',12,'center');
  label(g.pull?'战斗中 · 脱战后可换路线':'点选路线，坦克领队开下一群。推摇杆可接管。',head,y+h-14,'#c8c9da',12);
  c.restore();
}
