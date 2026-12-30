// 在海床上、障碍与技能预警下方绘制。以图面位置固定相位，不取战斗随机数。
const liuboWaves=(()=>{
 const stride=LIUBO_W/2+1;
 const ripples=[],foam=[],tracks=new WeakMap();
 // 海面碎光随风漂移，岸边用海床法线转向。落干的沙脊也保留涨潮后可能出现的浪花。
 for(let y=2,n=0;y<LIUBO_H;y+=4)for(let x=2;x<LIUBO_W;x+=4,n++){
   const i=x/2+y/2*stride,z=liuboBeds[i],r=liuboRanges[i];
   if(z>=r)continue;
   const seed=(n*.754877666)%1;
   if(seed<.113)ripples.push({x:x+3*Math.sin(n),y:y+5*Math.cos(n*3),phase:n*2.31,speed:.28+.24*((n*.618034)%1)});
   if(z< -13||seed>.57)continue;
   foam.push({x,y,z,r,angle:n*2.41,a:liuboBeds[i-1]-liuboBeds[i+1],b:liuboBeds[i-stride]-liuboBeds[i+stride],
     da:liuboRanges[i-1]-liuboRanges[i+1],db:liuboRanges[i-stride]-liuboRanges[i+stride]})
 }
 // 碎光、浪脊和泡沫按亮度合批，一屏最多 15 次描画。
 const bins=()=>Array.from({length:5},()=>new Path2D());
 function batch(c,paths,style,alpha,w=0,dw=0){
   if(w)c.strokeStyle=style;else c.fillStyle=style;
   for(let i=0;i<paths.length;i++){
     c.globalAlpha=(i+.55)/5*alpha;
     if(w){c.lineWidth=w+dw*i;c.stroke(paths[i])}else c.fill(paths[i])
   }
 }
 function glints(c,t,x0,y0,x1,y1,low){
   const lights=bins();
   for(let j=0;j<ripples.length;j+=low?3:1){
     const p=ripples[j];
     if(p.x<x0||p.x>x1||p.y<y0||p.y>y1)continue;
     const age=(t*p.speed+p.phase)%1;
     if(age>.46)continue;
     const pulse=Math.sin(age*6.83),x=p.x-5*age,y=p.y+.84*Math.sin(p.phase+t*1.3),w=.29+pulse*(1.18+.67*Math.sin(p.phase));
     const path=lights[Math.min(4,Math.floor(5*pulse*pulse))];
     path.moveTo(x-w,y);path.quadraticCurveTo(x,y-.48,x+w,y-.11);
     if(pulse>.73){path.moveTo(x+w*.14,y+.86);path.lineTo(x+w*.78,y+.76)}
   }
   batch(c,lights,'#dffff6',.51,.33)
 }
 function surf(c,t,k,x0,y0,x1,y1,low){
   const lines=bins(),pearls=bins();
   for(let j=0;j<foam.length;j++){
     const p=foam[j],{x,y}=p;
     if(low&&j%2)continue;
     if(x<x0||x>x1||y<y0||y>y1)continue;
     const d=p.r*k-p.z;
     if(d<0||d>12)continue;
     const dx=p.a-k*p.da,dy=p.b-k*p.db,len=Math.sqrt(dx*dx+dy*dy);
     if(len<.2)continue;
     const nx=dx/len,ny=dy/len;
     const phase=1.86*t+x*.13+y*.057+.61*Math.sin(x*.13-y*.19);
     const crest=4.6+3.1*Math.sin(phase),amount=Math.max(0,1-Math.abs(d-crest)*.35);
     const light=(.82+.18*nx)*(.89+.11*Math.sin(p.angle));
     const glow=light*(.66*Math.max(0,1-d*.31)+.46*amount);
     if(glow<.04)continue;
     const off=1.32*Math.sin(p.angle+t*.69),tangent=Math.sin(p.angle*1.37)*2.1;
     const a=x+off*nx-tangent*ny,b=y+off*ny+tangent*nx,w=2.15+1.43*Math.cos(p.angle);
     const arc=.24+.52*Math.sin(p.angle*.43);
     const bin=Math.min(4,Math.floor(glow*7)),line=lines[bin];
     line.moveTo(a-w*ny,b+w*nx);line.quadraticCurveTo(a-arc*nx,b-arc*ny,a+w*ny,b-w*nx);
     if(!low&&glow>.3){
       const x=a+nx*1.27,y=b+ny*1.27,r=.12+.25*glow;
       pearls[bin].moveTo(x+r,y);pearls[bin].arc(x,y,r,0,Math.PI*2)
     }
   }
   batch(c,lines,'#e2fffa',.56,.27,.06);
   if(!low)batch(c,pearls,'#efffff',.71)
 }
 // 记录巡游实际通过的水面。转向后旧波留在原处，拉入战斗和回位时停止生成。
 function trails(c,g,t,x0,y0,x1,y1){
   c.strokeStyle='#acf9f3';c.lineWidth=.52;
   for(const u of g.units){
     if(!u.xgPath||xiongFlying.has(u.mob))continue;
     if(!u.alive||u.reset||u.combat){tracks.delete(u);continue}
     const [x,y]=xiongUV(u.x+SX,u.y*KY+SY);
     if(x<x0||x>x1||y<y0||y>y1||!xiongWet(x,y,t)){tracks.delete(u);continue}
     let trail=tracks.get(u);
     if(!trail||trail.time>t||t-trail.time>.48){
       trail={x,y,time:t,marks:[]};tracks.set(u,trail)
     }
     const dt=t-trail.time;
     if(dt>.13){
       const dx=x-trail.x,dy=y-trail.y,d=Math.hypot(dx,dy);
       if(d>.08&&d<dt*52)trail.marks.push({x,y,t,dx:dx/d,dy:dy/d});
       trail.x=x;trail.y=y;trail.time=t
     }
     while(trail.marks.length&&t-trail.marks[0].t>1.6)trail.marks.shift();
     for(const p of trail.marks){
       const age=(t-p.t)/1.6,w=u.r*.22+age*4.7;
       c.globalAlpha=.38*(1-age);c.beginPath();
       for(const side of [-1,1]){
         const a=p.x-p.dx*3.4-side*p.dy*w,b=p.y-p.dy*3.4+side*p.dx*w;
         c.moveTo(a,b);c.lineTo(a-p.dx*1.1-side*p.dy*.45,b-p.dy*1.1+side*p.dx*.45)
       }
       c.stroke()
     }
   }
 }
 return function liuboWaves(c,g,t,x0,y0,x1,y1){
   // 普通本在吃力的手机上（画质已自动降过两档）不裁水岸、不画碎光，只留岸边浪线。浪线的点本来就都在水里。
   const clock=g.t,weak=g.tk?.lite&&(FX.low||typeof khSamplePerf!=='undefined'&&khSamplePerf.step>=2),low=FX.low||g.pull||weak;
   c.save();c.lineCap='round';
   if(weak){surf(c,t,liuboTide(clock),x0-6,y0-6,x1+6,y1+6,low);c.restore();return}
   liuboWetClip(c,x0,y0,x1,y1,clock);
   glints(c,t,x0-8,y0-8,x1+8,y1+8,low);
   surf(c,t,liuboTide(clock),x0-6,y0-6,x1+6,y1+6,low);
   if(!FX.low)trails(c,g,clock,x0-20,y0-20,x1+20,y1+20);
   c.restore()
 }
})();
