/* 天倾墟、归墟 · 十四首领。每个部件都围绕自己的关节绘制。
   BART 的大小、脚点和原版动作坐标不变，固定笔触只解析一次。 */
const tx4=(()=>{
 const ink='#20151a',night='#170f16',cream='#fff1cf',ivory='#fff9ea',bone='#deb879',gold='#f5ad31',sun='#ffdd79',hot='#ff652c',blood='#b32126',rust='#7b2121',tongue='#f45b54';
 const paths=new Map(),tiles=new Map();
 let closeup=false,hit=false;
 // 局部缓存仅烘焙刚性部件，实际位置、朝向、关节和攻击帧仍由本帧算出。
 // 以三倍像素保存，大图直接用矢量。每种笔画对应固定键，不以帧时间作键。
 function tile(id,x,y,w,h,fn){
   if(closeup||hit)return fn();
   let cv=tiles.get(id);
   if(!cv) {
     cv=mkCv(w*3,h*3);const g=cv.getContext('2d');
     if(!g)return fn();
     g.scale(3,3);g.translate(-x,-y);g.lineCap=g.lineJoin='round';
     withCtx(g,fn);tiles.set(id,cv)
   }
   c.drawImage(cv,x,y,w,h)
 }
 const {min,max,sin,cos,PI,abs}=Math;
 function p(d,f,l=0,color=ink) {
   let k=paths.get(d); if(!k){k=new Path2D(d);paths.set(d,k)}
   if(f){c.fillStyle=hit&&(f===hot||f===gold||f===sun||f===tongue||f===blood||f===bone)?ivory:f;c.fill(k)}
   if(l){c.lineWidth=l;c.strokeStyle=color;c.stroke(k)}
 }
 const line=(d,f=ink,l=1.3)=>p(d,null,l,f);
 function e(x,y,w,h,f,l=0,a=0,col=ink){
   c.beginPath();c.ellipse(x,y,w,h,a,0,PI*2);
   if(f){c.fillStyle=hit&&(f===hot||f===gold||f===sun||f===tongue||f===blood||f===bone)?ivory:f;c.fill()}
   if(l){c.lineWidth=l;c.strokeStyle=col;c.stroke()}
 }
 function pin(x=0,y=0,r=0,w=1,h=w){
   c.save();c.translate(x,y);if(r)c.rotate(r);if(w!==1||h!==1)c.scale(w,h)
 }
 function un(){c.restore()}
 function start(s,k,dy=0) {
   hit=!!s.flinch;
   const m=typeof document!=='undefined'&&typeof c.getTransform==='function'?c.getTransform():null;
   closeup=!m||!Number.isFinite(m.a)||Math.max(Math.hypot(m.a,m.b),Math.hypot(m.c,m.d))>2.65*k;
   c.save();c.scale((s.face||1)/k,1/k);if(dy)c.translate(0,-dy);c.lineCap=c.lineJoin='round'
 }
 function mouth(s){return max(0,min(1,s.mouth||((s.st==='spit'||s.st==='roar'||s.st==='dive')?.74:0)))}
 function eye(x,y,r,a=0,flame=false){
   pin(x,y,a,r);
   tile(flame?'irisSun':'irisEmber',-8,-5,16,11,()=>{
   p('M-6.3 -3Q-1 -3 5.2 -.6L6.4 -1Q4.8 2.9 .3 3.5Q-4 3.3 -6.3 -3Z',ink,.85);
   p('M-4.6 -1.9Q-.5 -1.7 4.7 -.1Q3.2 3 .3 2.5Q-3.6 2.4 -4.6 -1.9Z',flame?gold:'#f34522');
   p('M-2.7 -.95Q.1 -.8 3.25 -.05Q2.55 2.4 .5 2.1Q-2 1.6 -2.7 -.95Z',flame?cream:sun);
   p('M.6 -1.7L2.2 .2L1 2.5L.1 .1Z',night);
   e(-.46,-.38,.95,.76,ivory);});un()
 }
 function creamHorn(x,y,a=0,w=1,h=1,base=bone,lit=cream){
   pin(x,y,a,w,h);tile('horn'+base+lit,-7,-25,18,31,()=>{p('M-4 1Q-5 -11 8 -22Q3.3 -14 3 1Q.6 4 -4 1Z',base,1.85);
   p('M-2.6 -3Q-1 -12 5 -18Q1.4 -10 .5 -3L-.5 -6Z',lit);
   line('M-3.5 -4L-.3 -2M-3 -8L-.6 -6.1','#81553c',1)});un()
 }
 function saber(x,y,a=0,w=1,h=1){
   pin(x,y,a,w,h);tile('saber',-5,-3,10,13,()=>{p('M-3 -1Q-1.5 6 2 8Q3 2.8 3 -1Z',cream,1.3);p('M-2.2 .1L1.8 .7L1.6 6Z',bone)});un()
 }
 function q(x0,y0,x1,y1,x2,y2,w,col){
   c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo(x1,y1,x2,y2);c.lineWidth=w;c.strokeStyle=col;c.stroke()
 }
 // 同一部件在动作中只改变旋转和位置。帧内不重新解析轮廓。

 const birds=[
   ['#271f22','#53433d','#937b68','#c8b59c','#e55432',5],
   ['#5b341a','#a96724','#e4a735','#ffe89b','#c12821',4],
   ['#362021','#774535','#bd8752','#f8db98','#ffb944',3],
   ['#221620','#5e1a29','#bc2b27','#f76b32','#edb63b',3],
   ['#161730','#26386a','#546aaf','#a6c1e9','#efb742',7]
 ];
 // 翼根扭转，主羽从翼尖到腕部由长入短。两层羽毛折向不同。
 function wing(k,fl,far,sz=1){
   const [d,m,h,l,g]=birds[k];
   const a=(fl-1)*.525+(far?.35:0);
   pin(far?0:k===2?-4:-8,far?-11:-8,a,(far?.77:1)*sz,sz*(far?.86:1));
   tile('wing'+k+(far?'b':'a'),-21,-51,42,62,()=>{
   p('M-3 5Q-17 2 -16 -15Q-19 -27 -8 -48L-6 -32L2 -46Q5 -38 3 -30L11 -40L9 -25L16 -32Q16 -8 3 1Z',far?d:m,2.1);
   p('M-14 -16Q-18 -27 -9 -43L-10 -29L-7 -34L-8 -20L-10 -11Z',far?m:h);
   p('M-8 -7Q-9 -23 .6 -42L-.1 -28L3 -30Q1 -22 -5 -12ZM-4 -8Q-.6 -20 9 -36L6 -26L9 -27Q7 -16 -1 -8Z',far?m:h);
   p('M-10 -4Q-13 -12 -15 -15L-13 -15Q-10 -18 -11 -26L-7 -17L-7 -23Q-1 -22 2 -28L1 -21L9 -27L6 -16L14 -22Q11 -6 4 -3Z',d);
   p('M-10 -7Q-9 -12 -12 -18Q-7 -15 -6 -9Q-7 -19 0 -22L-2 -9Q.4 -18 7 -21L3 -9Q8 -16 13 -18Q11 -9 4 -6Z',far?m:h);
   if(!far){
    p('M-13 -30L-9 -41L-10.6 -32L-9 -34L-12 -25ZM-5 -27L.6 -41L-.6 -32L.2 -32L-5 -23ZM3 -25L8 -34L6 -28L7 -29L2 -21Z',l);
    p('M-10 -8Q-5 -10 -3 -6L-3 -11Q1 -9 4 -11L3 -6L7 -8Q6 3 2 6Q-10 10 -13 -5Z',m,1.55);
    p('M-8 -.5L-10 -5L-5 -2L-2 -3L.3 -1L4 -4Q3 1 -2 3Z',h);
    if(k===3){
      p('M-12 -32L-8 -38L-11 -25L-5 -21L-5 -16L-10 -19ZM-1 -35L-1 -27L4 -19L-1 -20L-5 -22ZM8 -31L6 -22L11 -23L7 -19L3 -19Z',hot)
    }
    if(k===1||k===4)p('M-8 -10L-4 -13L-.6 -9L-1 -4ZM1 -7L5 -13L8 -14L5 -9Z',g)
   }
   });un()
 }
 function quills(k,fl){
   const [d,m,h,l,g,n]=birds[k];
   const len=[35,34,23,36,51][k];
   pin(-10,-3,fl*.05);tile('quills'+k,-56,-34,62,77,()=>{
   for(let i=0;i<n;i++){
    let b=i-(n-1)*.5;
    pin(0,0,b*(k===4?.176:.24)-.18,(len-abs(b)*1.75)/35,k===4?1.28:1);
    p('M1 -2Q-14 -9 -36 -1Q-27 8 -7 4L1 2Z',k===4?i%2?m:d:k===1?h:d,1.65);
    p('M-4 -.6Q-18 -3 -32 -1L-27 2L-20 1L-23 3Z',k===1?l:m);
    if(k===4){p('M-15 -.4Q-21 -5 -33 -1Q-28 4 -23 3Z',i%2?gold:l);e(-26,-.4,3,1.6,d)}
    else if(k===0||k===3){p('M-34 -.6L-24 -3L-27 1L-24 3Z',k===3?h:l);e(-28.6,-.17,1.4,1.2,k===3?gold:blood)}
    un()
   }
   });un()
 }
 function claw(x,y,a,r){
   pin(x,y,a,r);
   tile('claw',-9,-9,21,22,()=>{
   p('M-4 -3L.2 -2L3 -6L4 1Q10 2 7 7Q6 4 2 5Q3 8 .7 9L-2 5L-6 7Q-8 4 -4 2Z',gold,1.8);
   p('M4 1Q10 1 7 8L6 5L3 4.5ZM-2 6Q2 5 1.2 10L-2 8Z',cream,1.1)});un()
 }
 function hawk(k,open){
   const osprey=!k;
   p('M-6 -6Q-5 -12 5 -11Q13 -9 13 -1L10 6L7 6L6 11L1 10L-3 15L-6 10L-12 12L-10 7L-17 6L-12 -.3L-18 -4L-10 -6L-17 -12Z',cream,2.2);
   p('M-15 -10L-3 -6Q-5 -9 4 -10Q8 -10 11 -6L4 -7L5 -5L-3 -3Z',ivory);
   p('M-13 .5L-3 -3L-4 1L4 1L7 6L3 5L2 9L-1 7L-2 11L-5 7L-9 9L-7 6L-13 6L-8 3Z',osprey?'#ad8d74':'#e7ba5e');
   p('M-9 -4L4 -4L12 -.5L6 5L2 3L-1 6L-2 2L-8 2L-3 -.4Z',osprey?'#382629':'#863521');
   if(!osprey){
     p('M-2 -7Q-13 -8 -19 -16L-8 -14L-11 -22Q1 -14 5 -15L3 -19Q12 -14 9 -7L4 -9L1 -6Z',blood,1.8);
     p('M-16 -15L-5 -11L-9 -19L1 -13L4 -13L7 -10Z',hot)
   }
   eye(4,-1.3,1.12,-.07,!osprey);
   p('M-8 -7L4 -6L11 -2L8 -1.5L1 -3L-5 -3.2L-2 -4Z',ivory,1.1);
   if(open>.1){pin(8,3,0,1,open);p('M0 -1L8 -.7L6 4L2 5L-1 2Z',rust,1.4);un()}
   pin(8,3,.11+open*.53);
   p(osprey?'M0 -1L9 -2L5 3L0 3Z':'M0 -1L15 -4L3 3L-.5 2Z',osprey?rust:'#5f4140',1.6);un();
   if(osprey){
    p('M9 -2Q16 -4 20 1Q23 5 19 10Q19 5 13 4L8 3Z','#c9432c',1.9);
    p('M11 -1Q20 -2 20 4Q17 .5 11 1Z','#ff9060');
    e(13,.3,1.2,.58,ink);
   }else{
    p('M9 -3L25 0L9 4Z','#342226',1.8);p('M10 -2L21 0L10 .5Z','#a97747')
   }
 }
 function owl(open){
   p('M-16 -3L-17 -21L-7 -14L-3 -16L1 -13L11 -14L17 -21L15 -5Q20 5 11 12L11 16L5 15L-1 19L-6 15L-11 15L-10 11Q-20 7 -16 -3Z','#6e422e',2.25);
   p('M-14 -16L-6 -10L-12 -9ZM12 -8L8 -10L15 -16Z','#d27947');
   p('M-15 -6Q-13 -15 2 -9Q11 -14 15 -7L15 2Q14 10 6 11L0 16L-4 10L-14 9L-12 6Q-17 0 -15 -6Z','#deb16a',1.5);
   p('M-13 -8L-2 -7L3 -5L12 -9L10 -5L15 -3L12 1L14 6L9 9L2 6L-1 8L-9 10L-12 7L-10 2L-14 -.5Z','#412529');
   p('M-16 -13L-5 -10L2 -6L3 -3L-11 -8ZM15 -13L9 -8L3 -3L7 -8Z',cream);
   pin(2,4+open,.13+open*.29);p('M-2 -2L3 -3L4 3L-1 7Z','#b3652b',1.35);un();
   p('M-3 3L1 0L5 2L3 8Z',gold,1.55);p('M.4 2L3 2.5L2.8 5Z',sun);
   eye(-7.6,-5.9,.9,.05,true);eye(1.55,-1.58,.92,-.43,true);
   eye(9.14,3.78,.91,-.62,true);eye(-4.42,5.04,.98,-.06,true);
   line('M-12 9L-8 12M-9 10L-6 13M12 9L8 12','#8c4927',1.1)
 }
 function crow(open,upper){
   p('M-11 -6L-17 -12L-5 -9L-6 -14Q2 -10 7 -11L5 -9Q13 -6 11 3L8 5L6 10L0 9L-5 14L-5 10L-14 12L-10 7L-17 4L-10 2L-16 -1Z','#281623',2);
   p('M-14 -10L-5 -7L-4 -11L4 -7L9 -8L6 -6L9 -3L-3 -4L-7 -2L-5 -5Z',upper?'#bf2f21':'#a82128');
   p('M-12 3L0 2L9 2L7 7L2 5L.5 10L-1 6L-8 8L-4 4Z','#ba3429');
   eye(3,-1,1.16,0,true);
   line('M-6 -6L-1 -5L3 -6L8 -3','#ff9853',1.7);
   pin(8,2,.15+open*.71);p('M-1 0L9 -2L.7 4Z','#c5692b',1.6);un();
   p('M8 -3L19 1L7 3Z',gold,1.8);p('M9 -2L16 1L10 0Z',sun)
 }
 // 九凤八个侧首跟随长颈依次回望，正中为戴凤冠的人面。
 const fan=[[-38,-24,-.45],[-28,-42,-.42],[-15,-51,-.18],[-1,-55,-.03],[14,-54,.04],[30,-50,.08],[44,-40,.13],[52,-24,.18]];
 function phoenix(t,o){
   for(let i=0;i<8;i++){
    let [x,y,a]=fan[i],side=i<3?-1:1;
    x+=sin(2*t+i)*1.44;y+=cos(t*3+i)*1.56;
    const mx=x*.38+4,my=y*.7+4;
    q(4,-5,mx,my,x,y,8.4,ink);q(4,-5,mx,my,x,y,5.4,'#3b5093');
    q(4,-5,mx+1.4,my,x+1,y,1.3,'#9cafe1');
    pin(x,y,a,side,1);
    tile('sidePhoenix',-10,-12,23,22,()=>{
    p('M-5 -3L-8 -8L-2 -6L-3 -10L3 -6L2 -8L6 -2L5 3L0 7L-6 6L-4 4L-8 1Z','#2e427c',1.65);
    p('M-7 -7Q-5 -10 4 -6L7 -2L-.6 -4L-1 -2Z',gold,1.1);
    p('M3 -.6L10 2L4 4L2 3Z',gold,1.35);
    p('M-5 2L.2 1L4 3L.4 5Z','#94b5e3');
    eye(.1,-1,.7,-.2)});un()
   }
   pin(11,-17+sin(t*3),.02,1.04);
   pin(-8,6,.15*sin(t*4));
   p('M0 -3Q-3 9 -18 16L-14 12L-22 14L-11 7L-17 5L-4 1Z',gold,1.54);un()
   pin(15,6,-.15*sin(t*4),-1,1);
   p('M0 -3Q-3 9 -18 16L-14 12L-22 14L-11 7L-17 5L-4 1Z',gold,1.54);un()
   p('M-14 -2Q-15 -15 0 -14Q14 -13 14 -3L15 6L20 14L10 12L7 19L-2 16L-11 20L-11 16L-18 16L-13 7L-16 5Z','#263469',2.15);
   p('M-11 -5Q-5 -9 3 -9L11 -6L10 4Q7 10 2 11Q-3 11 -8 6Z',cream,1.8);
   p('M-12 -11L-18 -18L-6 -15L-2 -22L3 -15L8 -20L9 -14L16 -17L12 -8L4 -6L2 0L-2 -6L-13 -7Z',gold,1.8);
   p('M-5 -13L-1 -17L4 -12L1 -7Z',blood,1.32);
   p('M-11 -4L-3 -3L-.2 2L-5 2L-9 4L-7 1Z M4 1L7 -3L11 -4L8 2L9 4Z',blood);
   eye(-3.7,-.7,.68,-.16,true);
   pin(7,-1,.01,-1,1);eye(0,0,.56,-.28,true);un();
   pin(2,4);
   if(o>.03){e(.6,2.25,2.62,2.5*o,blood,.9);p('M-1 2L2 2L.5 6Z',gold,.86)}
   p('M-3 -1L1 -3L4 -1L1 4Z',gold,1.2);un();
   p('M-11 6L0 12L12 8L7 16L2 20L-8 16Z',gold,1.5);
   p('M-5 12L1 14L7 13L2 17Z','#547ac4');un()
 }
 function bird(s,t,k){
   const [d,m,h,l]=birds[k],o=mouth(s),f=sin(t*(s.st==='idle'?.7:1.3)*(s.st==='sw'?22:9));
   const dive=s.st==='dive'||s.st==='peck';
   start(s,.95);pin(0,-5-f*2.65);
   quills(k,f);
   wing(k,f,true,k===4?.81:.92);
   claw(-6,10,.34+f*.2,.72);claw(4,11,(dive?-.89:-.1)-f*.12,.78);
   tile('breast'+k,-23,-22,50,41,()=>{
   p('M-20 0Q-17 -18 7 -17L24 -19L18 -8Q20 1 11 8L12 10L5 10L2 15L0 12Q-12 15 -20 0Z',m,2.3);
   p('M-18 0L-9 2L0 -4L2 2L13 -6L18 -7Q16 4 10 7L10 9L5 8L2 12L1 9Q-10 14 -18 0Z',h);
   p('M-9 6L0 8L6 3L5 7L14 1L7 9L4 8L2 11L1 9Z',l);
   p('M-12 -6L-3 -2L0 5L-8 0ZM1 -8L7 -6L3 1L3 -3Z',d);
   });
   if(k===4){
     pin(-4,1,.22+.2*f,.52,.45);
     wing(k,-.8,false,.96);un();
     phoenix(t,o)
   }
   else {
    if(k===3){
     q(5,-10,-1,-23,11,-32,14,d);q(5,-10,-1,-23,11,-32,9,m);
     pin(14,-33+sin(t*2.6),-.1,.84);if(o)crow(o,true);else tile('crowTop',-20,-18,43,36,()=>crow(0,true));un()
    }
    if(k===3){
      pin(1,1,.08*f);
      p('M-7 -5L-1 -12L4 -8L12 -16L24 -7L13 -2L15 2L8 3L6 11L3 5L-2 8L-4 0Z','#b42e27',1.7);
      p('M0 3L4 -5L6 -3L8 -9L12 -8L10 -2L12 -3L5 6L4 2Z','#f07e30');un()
    }
    if(k===2){
     p('M-9 -5L1 -13L18 -6L12 2L12 7L8 6L6 11L2 9L-.5 12L-3 8L-6 9Z','#dfb76a',1.55);
     p('M-3 -5L.1 2L3 -2L1 7L-2 4L-4 6L-7 -.5ZM6 -.4L9 2L12 .5L8 6Z','#84532f')
    }
    wing(k,f,false,k===2?.86:.93);
    if(k===2){
      // 四目战斗技按眼距对齐原金光坐标。
      pin(21.7,-22.8+f*2.65,0,1);if(o)owl(o);else tile('owl',-20,-24,40,47,()=>owl(0));un()
    } else {
      pin(k===3?22:20,(k===3?-10:-15)-(dive?-3:0),dive?.19:sin(t*2.3)*.039,1.08);
      if(o){if(k===3)crow(o,false);else hawk(k,o)}
      else tile('head'+k,-22,-25,52,44,()=>{if(k===3)crow(0,false);else hawk(k,0)});
      un()
    }
   }
   un();un()
 }
 const api={
   qinpi:(s,t)=>bird(s,t,0),
   gu:(s,t)=>bird(s,t,1),
   yong:(s,t)=>bird(s,t,2),
   lei2:(s,t)=>bird(s,t,3),
   jiufeng:(s,t)=>bird(s,t,4)
 };

 function toe(x,y,k,a=0,w=1){
   pin(x,y,a,w);
   tile('toe'+k,-11,-9,26,17,()=>{
   p('M-7 -4L.7 -7L7 -3L11 3L6 3L5 5L.4 4L-2 5L-8 4Z',k,2);
   p('M-2 -3L.8 -5L2 -2L6 -2L5 1L1 .1L-1 .5L-5 2Z','#fff4af5c');
   p('M-7 4L-5 1L-2 1L0 5ZM1 4L3 .6L5 .7L7 5ZM6 .3L7 -2L9 -1L12 3Z',cream,1.2)});un()
 }
 function dragonFoot(x,y,back,phase,k,scale=1){
   const croc=k==='tuo', h=back?'#70211d':'#cb4230',dark=croc?'#273322':'#5a1b21',top=croc?back?'#34432d':'#688044':h;
   const a=phase*.38+(back?-.17:.14);
   pin(x,y,a,scale);
   tile('knee'+top,-14,-11,25,30,()=>{
   p('M-7 -7L4 -8Q8 -4 5 2L-.7 8L1 13L-6 15L-10 4L-8 1L-11 -3Z',top,2);
   p('M-8 3L-.4 -2L-3 7L.7 12L-4 15Z',dark);
   p('M-9 -.8L-5 -5L1 -5L-4 -2L-6 1Z',croc?'#92a65b':'#ef8652');
   });toe(-2.8,14.5,top,-a,.87);un()
 }
 function longWhiskers(t,a=0){
   const f=sin(4*t+a);
   pin(1,2,.14*f);
   p('M0 0Q8 -6 16 0Q8 -3 0 2Z',cream,.86);un();
   pin(1,5,-.09*f);
   p('M0 0Q11 7 21 -1Q15 9 0 2Z',cream,.86);un()
 }
 function fireHead(t,o,spirit=false){
   const d=spirit?'#91221a':'#411b20',m=spirit?'#f69927':'#a3291f',l=spirit?'#ffff93':'#f26d36';
   if(spirit){
    p('M-6 2Q-16 1 -22 -7L-13 -4L-24 -16L-11 -10L-13 -16L1 -11L6 -4Z','#fc5825',1.8);
    p('M-13 -9L-4 -6L-5 -10L4 -7L-1 -.5Z',sun)
   }else{
    p('M-7 -2L-27 -1L-21 -5L-25 -12L-13 -9L-18 -19L-2 -14L-3 -18L4 -12L8 -3L-4 12L-15 18L-14 10L-22 10L-17 6L-23 3Z',ink,1.95);
    p('M-12 -5L-18 -8L-11 -8L-12 -13L-4 -10L-1 -5ZM-15 2L-7 2L-9 8L-13 11L-11 5L-18 6Z','#643331')
   }
   creamHorn(-4,-8,-1.08,.91,1.12,spirit?gold:bone,ivory);
   creamHorn(3,-9,-.65,.9,.85,spirit?gold:bone,cream);
   pin(0,4,.03+o*.48);
   p('M-5 -2L7 0L18 -1Q14 10 4 9L-9 5Z',d,1.7);
   p('M-3 .3L12 1L17 -.9L13 5L5 6Z',tongue);
   saber(8,6,3,.72,.9);saber(1,6,3,.66,.65);un();
   tile(spirit?'ember':'drake',-21,-16,46,34,()=>{
   p('M-12 -6L-8 -10L1 -12L10 -6L11 -2L18 -2L20 3L16 6L4 5L.6 9L-8 6L-11 10L-9 3L-17 2L-11 -2Z',m,2.15);
   p('M-14 -.8L-6 -9L5 -9L1 -8L10 -5L6 -1L11 1L4 1L2 5L-4 5L-9 7L-7 1Z',d);
   p('M-16 -.3L-10 -6L-12 -9L-2 -8L5 -5L-3 -5L-4 -2L-7 -5Z',l);
   p('M.1 -11L5 -10L11 -4L6 -5L5 -7L2 -7Z',l);
   p('M9 1L14 -1L18 .1L18 3L7 4Z',spirit?'#ffe98b':'#e45632');
   p('M-11 2L-3 1L1 4L-4 6L-2 3Z',spirit?cream:gold);
   line('M16 1L17 2',ink,2);
   eye(3,-2.6,1.28,-.035,spirit);
   saber(13,5,.22,.92,.94);saber(5,4,.12,.62,.55)});
   pin(14,1);longWhiskers(t,spirit?2:0);un();
   if(!spirit){pin(17,5,-.22+.12*sin(t*12),.71);line('M-1 0Q5 -1 10 1L15 -2M10 1L16 5',blood,1.95);un()}
 }
 // 猰貐。龙首、赤鳞、白须。足、脊、头颈与长尾采用反向摆动。
 function yayu(s,t){
   const speed=s.st==='idle'?3.1:8.7,x=sin(t*speed),y=cos(t*speed),o=mouth(s);
   start(s,.8,4);
   dragonFoot(-2,-1,true,-x,'yayu',.89);dragonFoot(30,-9,true,x,'yayu',.88);
   pin(-5,6,y*.17);
   p('M5 -8Q-8 -7 -16 4Q-24 13 -39 .3Q-32 13 -17 13Q-9 13 5 5Z',rust,2.15);
   p('M.2 -5L-8 2L-9 -2L-18 8L-17 3Q-24 9 -34 6Q-26 13 -13 9L-1 3Z','#ef5e38');
   p('M-24 7L-29 -.5L-21 3L-17 -6L-14 -1L-8 -10L-3 -4L-9 4L-15 7L-16 5Z','#30161c',1.6);un();
   pin(3,-4+y, .06*x);
   tile('redScales',-22,-43,70,66,()=>{
   p('M-10 2L-18 -4L-9 -5L-16 -14L-2 -11L-5 -24L3 -19L2 -30L14 -23L10 -35L25 -28L24 -34L32 -31L35 -39L41 -28L35 -12L15 -11L8 2Z','#342025',2);
   p('M-10 -9L.2 -8L-1 -18L7 -15L8 -23L15 -19L14 -28L22 -22L6 -10L2 -5Z','#874132');
   p('M-19 11Q-9 5 -.5 -10Q13 -30 40 -22L43 -3L34 2Q16 -7 3 12Q-6 18 -19 17Z','#c64229',2.15);
   p('M-16 15Q-8 14 3 4Q18 -14 41 -9L39 -4L35 .4Q19 -6 4 10Q-6 17 -16 15Z','#f19c5e');
   p('M-8 8L-4 -2L-2 4L2 1L1 -9L7 -4L9 -6L9 -16L14 -11L19 -13L20 -22L26 -15L34 -15L39 -12Q22 -15 6 1L3 4Z','#7f2220');
   p('M-5 .5L-.4 -5L-.2 -1ZM5 -10L10 -16L9 -11ZM16 -17L22 -22L21 -18Z',sun)});un();
   dragonFoot(-6,6,false,x,'yayu',.97);dragonFoot(21,-6,false,-x,'yayu',1);
   pin(42,-15+y*1.65,-.07+x*.09-o*.16);fireHead(t,o);un();un()
 }
 // 巴蛇。白腹红斑，暗红三角头，张嘴时下颌压低，侧颈随之鼓起。
 function dashe(s,t){
   const v=sin(t*(s.st==='idle'?2.6:5.4)),w=cos(t*3.4),o=mouth(s);
   start(s,.8,4);
   pin(-7,6,v*.15);
   tile('whiteSnakeTail',-40,-21,56,36,()=>{
   p('M8 -6Q-18 -1 -24 -8Q-32 -13 -36 -18Q-24 8 -.2 8L11 4Z','#a89f99',2);
   p('M-30 -11Q-21 -1 -12 -2L7 -6L5 2Q-12 8 -30 -11Z',cream);
   p('M-20 -2L-15 4L-12 -.3ZM-9 -.7L-4 5L-2 -3Z','#be4a37')});un();
   pin(0,1+w*.78,-.038*v);
   tile('whiteSnakeUpper',-23,-27,82,45,()=>{
   p('M-18 4C-4 -10 1 -24 24 -23L43 -20Q55 -15 54 1Q42 -4 28 -1Q21 -5 13 2Q2 13 -11 10Z','#d0bfb1',2.1);
   p('M-17 5Q4 -8 5 -14Q23 -30 44 -17L45 -9Q27 -13 14 -6Q-3 5 -17 5Z',cream);
   p('M-10 6Q-1 6 10 -2Q22 -11 40 -7L37 -4Q23 -5 14 .6Q1 11 -10 8Z','#a39089');
   p('M-9 1L-7 -3L.2 1L-2 5ZM.1 -8L6 -14L9 -4L5 -1ZM11 -18L16 -21L23 -10L17 -7ZM25 -22L31 -21L36 -11L32 -10Z','#bb382d',1.25,'#7e2c25');
   line('M.1 5L3 8M7 1L11 3M15 -3L17 -.3M24 -6L25 -3','#765b58',1.3)});un();
   pin(42,-10-3*o+1.9*v,.04+.055*w);
   // 巴蛇张颌时，颈部的赤纹鳞扇随之展开。
   if(s.royal){
     pin(-8,-5,-.08+o*.14,1,.88+.29*o);
     p('M-4 6Q-23 6 -30 -4L-23 -5L-33 -13L-21 -12L-26 -23L-15 -18L-16 -25L-4 -18L2 -8Z','#932932',1.9);
     p('M-23 -19L-14 -14L-6 -6L-13 -9Z M-28 -11L-12 -6L-16 -4Z M-24 -3L-11 -2L-14 1Z M-14 -20L-12 -18L-8 -11Z',cream);
     p('M-21 -4L-15 -3L-17 -1Z M-25 -11L-20 -9L-19 -7Z','#ee9f4b');
     un()
   }
   pin(-8,6,.15+o*.31);
   p('M-7 -5L18 -6Q24 -4 19 2Q4 11 -12 4Z','#6d2426',2);
   p('M-2 -2L18 -3L16 .5L4 4L-6 1Z',tongue);
   saber(14,2,3.3,.57,.7);un();
   tile('whiteSnakeHead',-25,-20,48,37,()=>{
   p('M-18 -5L-22 -14L-13 -12Q-3 -19 7 -12L17 -3L20 3L17 6L5 5L1 9L-11 8L-20 2Z','#c43b2c',2);
   p('M-16 -9L-9 -9L-.6 -13L10 -8L.4 -9L5 -5L-5 -9L-11 -5Z','#fc7442');
   p('M-16 -5L-9 -1L-11 -7L2 -6L8 -2L12 1L4 4L-2 .5L-1 4Z','#622126');
   p('M-16 1L-5 5L.4 6L7 3L18 3L17 5L6 5L1 8L-11 6Z',cream);
   p('M-17 -9L-4 -6L2 -5L-3 -4L-7 -1L-8 -5Z',cream);
   eye(2,-2.5,1.24,-.06);
   e(14,0,1.6,1,ink,0,.18);
   saber(10,5,.2,.87,.78);saber(5,5,.4,.67,.6)});
   pin(16,6,-.1+.14*sin(t*9),.95+sin(t*4)*.16,1);
   line('M.6 0Q8 -2 10 0L16 -4M10 0L15 5',blood,1.8);un();un();un()
 }
 // 鼍：低矮腹甲，锯齿脊，鳄吻双层牙。
 function tuo(s,t){
   const brood=!!s.brood,a=sin(t*(s.st==='idle'?3:8.2)),o=mouth(s);
   start(s,.95,6);
   dragonFoot(-14,11,true,-a,'tuo',.76);dragonFoot(23,9,true,a,'tuo',.73);
   pin(-11,7,a*.17);
   p('M6 -8L-6 -9L-13 -15L-13 -8L-22 -11L-20 -6L-34 -11Q-23 7 7 9Z',brood?'#503327':'#31482b',2.1);
   p('M-28 -7L-16 -3L-17 -6L-8 -3L-10 -11L-1 -5L1 -8L4 2L-10 3Z',brood?'#af834c':'#7d9253');un();
   pin(3,5+.73*a,0,1,.86);
   p('M-26 -3L-27 -13L-21 -9L-20 -17L-11 -11L-12 -22L-3 -16L4 -25L9 -16L16 -22L23 -9L21 1Z',brood?'#493125':'#33402a',2.1);
   p('M-25 -9L-20 -.6L-18 -12L-14 -4L-9 -17L-2 -10L4 -21L7 -10L15 -18L16 -10L-.3 -6L-9 -.6Z',brood?'#a36d3c':'#717e43');
   p('M-27 3Q-13 -17 10 -14Q30 -14 39 4L29 11Q8 19 -12 12Z',brood?'#80592f':'#516337',2.2);
   p('M-20 5L-11 1L-5 -7L1 -1L9 -8L17 -2L23 -7L31 1Q11 11 -20 5Z',brood?'#3e261f':'#2c3524');
   p('M-19 -2Q-9 -14 13 -11L-1 -10L-9 -7L-5 -6L-13 -.5L-14 -5Z',brood?'#c49258':'#94a05c');
   p('M-15 7Q7 12 26 5L22 11Q3 16 -15 7Z',brood?'#d9ab6a':'#a69f5f');un();
   dragonFoot(-12,9,false,a,'tuo',.98);dragonFoot(16,9,false,-a,'tuo',1);
   pin(28,.6-.7*a-o*4,-.04+.04*a);
   if(o>.04){pin(-5,3,0,1,.2+.8*o);p('M-6 0L17 -2L20 14Q10 16 4 14L1 11L-3 12Z','#631c21',1.9);un()}
   pin(-2,7,.09+o*.36);
   p('M0 -4L30 -3Q38 1 27 7Q8 10 -3 5Z',brood?'#916139':'#747848',2.05);
   p('M2 -2L31 -2Q23 8 3 4Z','#501d20');p('M1 0L24 1L15 4Z',tongue);
   for(let j=0;j<4;j++) saber(9+j*5.6,4.3,3.15,.67,.69); un();
   tile(brood?'broodHead':'crocHead',-15,-21,55,42,()=>{
   p('M-9 -6L-11 -14L-4 -12L1 -17L6 -13L11 -14L16 -8L22 -6L27 -9L33 -6L36 .6L32 5L17 4L11 7L3 5L-7 11L-5 4L-12 2Z',brood?'#694328':'#45562d',2.25);
   p('M-9 -11L-.8 -7L4 -13L12 -11L16 -7L22 -4L15 -4L13 -2L3 -4L-1 1L-4 -5Z',brood?'#b17c49':'#849654');
   p('M-6 -9L9 -6L14 -3L19 -2L13 .1L5 3L-2 4L.1 1Z',brood?'#2d1e1b':'#232d22');
   p('M13 .5L22 -4L26 -4L29 -7L33 -5L34 0L27 -1L23 2Z',brood?'#b37b44':'#81994d');
   p('M4 3L11 4L15 2L32 1L30 4L17 4L11 6Z',brood?'#dab574':'#b6ac6e');
   e(30,-3,2,1.5,ink);eye(7,-4.4,1.25,-.02,true);
   line('M-.5 -10L6 -9L12 -6','#cebf68',1.72);
   saber(9,5,.15,.68,.78);saber(15,4,.2,.63,.52);saber(21,4,.17,.63,.68);saber(28,3,.1,.77,.93)});
   un();un()
 }
 const heads=[[-69,-7,-.17],[-53,-26,-.31],[-36,-44,-.4],[-23,-17,-.1],[0,-45,0],[25,-17,-.1],[38,-44,-.4],[56,-26,-.31],[69,-7,-.17]];
 function snakeHead(o,prime,t){
   tile(prime?'mainSnake':'smallSnake',-15,-12,30,24,()=>{
   p('M-8 -1L-11 -8L-4 -7L2 -9L8 -4L12 .5L10 3L5 3L2 5L-6 4L-11 8L-8 3L-13 .5Z',prime?'#80a23d':'#4f843d',1.65);
   p('M-9 -6L-5 -1L-4 -5L6 -3L8 0L3 3L-3 1L-7 2Z','#14382c');
   p('M-8 -7L2 -8L7 -5L-.3 -6L-6 -4Z',prime?gold:'#bdd161');
   eye(3,-2,.76,-.12)});
   pin(-2,3,.07+.38*o);tile('snakeChin',-4,-5,21,13,()=>{
   p('M-1 .5L13 -2Q12 4 2 4Z','#a7bb53',1.24)});
   p('M1 .2L11 -.3L10 1L4 2Z',rust);un();
   saber(7,3,.21,.5,.52);
   pin(10,2,.2*sin(t*5));line('M0 0L4 .5L7 -1M4 .5L7 3',blood,1.1);un();
 }
 function xiangliu(s,t){
   const o=mouth(s);
   start(s,.95);
   p('M-18 10C-2 3 34 1 39 17Q48 38 .3 38Q-47 40 -43 17Q-43 4 -18 10Z','#325137',2.6);
   p('M-36 13Q-31 6 -5 12L-19 21Q-38 26 -36 13Z','#73a041');
   for(const i of [0,8,2,6,1,7,3,5,4]){
     const [u,v,r]=heads[i],b=i===4,side=i<4?-1:1,
        x=u+2.18*sin(t*1.7+i*3),y=v+2.8*cos(t*1.91+i*2)-o*1.7,
        sx=(i-4)*4.3, mx=sx*.36+x*.26+side*(i%2?-3:5),my=y*.97+7, w=b?17:11.7;
     q(sx,23,mx,my,x,y,w+3.8,ink);
     q(sx,23,mx,my,x,y,w,'#22442c');
     q(sx,23,mx+side*1.6,my,x+side,y,w*.72,b?'#648337':'#3e743f');
     q(sx+2,20,mx+side*4,my,x+side*2,y,2.7,b?gold:'#98b04d');
     for(let j=1;j<4;j++){
       const f=.24+.15*j,h=1-f;
       e(h*h*sx+2*h*f*mx+f*f*x-side*1.3,h*h*23+2*h*f*my+f*f*y,1.5,2,b?sun:'#b5cd68',0,.28*side)
     }
     const n=b?1.48:i%2?.86:.94;
     pin(x,y,(r+.09*sin(t*2+i))*(b?.6:side),side*n,n);
     if(b){creamHorn(-5,-6,-.58,.76,.43);creamHorn(.6,-7,.28,.72,.45)}
     snakeHead(o,b,t+i);un()
   }
   tile('coils',-42,6,90,37,()=>{
   p('M-38 14Q-26 7 -14 18Q4 25 30 10Q43 8 42 24Q37 39 3 38Q-39 40 -38 22Z','#315537',2.25);
   p('M-34 17Q-19 10 -5 24Q13 32 37 13Q24 28 -2 31Q-24 33 -34 17Z','#74a54b');
   p('M-36 23Q.4 40 40 17Q34 35 4 36Q-24 39 -36 23Z','#192d26');
   for(let i=0;i<5;i++){
     const d=i-2;pin(d*12,27-d*d*1.27,-.145*d);
     p('M-6 0L0 -4L6 0L0 6Z','#a6ba52',1.35);
     p('M-3 0L1 -2L4 0L0 3Z','#27422d');un()
   }
   });un()
 }
 Object.assign(api,{
   yayu:yayu,
   dashe:dashe,
   tuo:tuo,
   xiangliu:xiangliu
 });

 const hides=[
    ['#1e2832','#354a5c','#547889','#99b4bc','#d7e3cf'],
    ['#21181e','#48343a','#74515c','#a97969','#efb57c'],
    ['#5b171c','#9c241c','#e54a23','#ff9021','#ffdf6e']
 ];
 function hoof(k,x,y,r,a,far){
   const [d,m,h,l]=hides[k];
   pin(x,y,a,r);
   p('M-7 -2L8 -1L12 8L.5 9L-2 7L-5 9L-10 8Z',d,2.1);
   p('M-5 -.8L7 -.3L10 5L4 3L1 7L-1 2L-7 3Z',far?m:h);
   p('M-6 .2L-2 .5L-4 1.5L-7 2.1ZM1 .5L7 .4L7 2L2 2Z',l);
   line('M-.5 8L.6 3',ink,1.85);un()
 }
 function leg(k,x,y,run,far,hind){
   const [d,m,h,l]=hides[k];
   let up=max(0,run), back=hind?-1:1;
   pin(x,y,run*.24+back*.07,far?.81:1,far?.83:1);
   tile('haunch'+k+far,-16,-17,31,42,()=>{
   p('M-11 -7Q1 -19 10 -8Q15 -3 8 9L7 22L-6 22L-9 9L-13 6L-10 4Z',far?m:h,2.12);
   p('M-8 -4Q-.5 -10 8 -7L3 -3L5 -1L-5 6L-7 2L-10 3Z',far?h:l);
   p('M-10 3L-2 9L4 4L7 5L4 11L5 21L-5 21L-6 12Z',d);
   });pin(0,15,-.32*run-.18*back,1,1-.26*up);
   tile('shin'+k+far,-13,-8,26,28,()=>{
   p('M-7 -4L6 -3L9 2L7 4L8 17L-8 15L-6 4L-10 1Z',far?d:m,2.05);
   p('M-8 .1L-3 -3L4 -.5L6 3L1 5L-3 3L-3 9L-6 7L-6 3Z',far?m:h);
   p('M-7 -1L-4 -4L6 -2L6 .4L-2 -1L-6 2Z',k===0?'#be8c46':l);
   });if(k===2)toe(.4,16,far?m:h,-.08,1.08);else hoof(k,.5,14,.95,-.14*run,far);
   un();un()
 }
 function rhinoHead(o){
   p('M-11 -5L-27 -16L-18 -16L-24 -21L-6 -16L-8 -21L1 -15L11 -13L18 -4L21 7L13 16L6 13L.5 20L-4 17L-13 21L-11 15L-20 16L-16 9L-24 4L-16 3L-23 -6Z','#2c4050',2.3);
   p('M-16 -4L-8 -12L-4 -3L3 1L-4 3L-7 11L-12 14L-10 5L-18 5L-14 2L-17 2Z','#7298a1');
   p('M-13 4L-7 8L-1 4L-5 13L-8 16L-8 12L-13 14Z','#17252e');
   p('M-6 -8Q-11 -18 -23 -16L-18 -10L-19 -8L-11 -4Z','#456470',2);
   p('M-18 -14L-12 -12L-9 -7L-15 -9Z','#a47c67');
   pin(4,7,.11+o*.42);p('M-6 -3L19 -4L16 5L3 9L-6 4Z','#38414f',2);
   p('M-3 -.5L16 -1L10 4L2 5Z',rust);saber(6,5,3.25,.64,.8);un();
   p('M-8 -10L-4 -16L6 -19L14 -13L17 -4L12 7L3 12L-9 6L-11 1L-7 -2Z','#648493',1.95);
   p('M-10 -.7L-3 -3L-8 -5L-6 -10L8 -5L13 -1L5 4L4 10L-3 7L-1 5L-6 4Z','#26394a');
   p('M-7 -.4L5 3L1 5L-5 3ZM-1 -13L5 -17L11 -14L8 -10L4 -12L3 -8Z','#a0bac2');
   eye(5,-3,1.2,.04);
   line('M-7 -11L-2 -11L4 -7L11 -5','#d79838',1.7);
   p('M8 1Q13 -14 13 -14Q20 -25 28 -31Q20 -19 20 -13Q18 -7 19 3Z',bone,2.1);
   p('M11 -4Q16 -15 24 -25Q17 -14 15 -5L13 -7Z',cream);
   p('M10 1L18 -3L25 -.4L27 7L23 11L10 12L3 7Z','#405360',1.95);
   p('M6 5L13 .5L22 -1L25 4L17 2L10 6Z','#a0b5bc');
   e(15,5.5,2.4,2.7,ink,0,-.44);e(23,4,1.8,2.55,ink,0,-.4);
   line('M8 8L11 10L21 9','#839899',1.5)
 }
 function bristleHead(o){
   creamHorn(5,-8,.2,.94,1.07);
   p('M-12 -6L-20 -16L-8 -13L-11 -20L-1 -16L7 -18L13 -12L16 -2L25 6L22 15L10 14L7 19L-5 14L-9 19L-14 13L-21 14L-17 6L-22 .5L-14 -1Z','#643f43',2.3);
   pin(0,8,.03+o*.41);
   p('M-9 -5L24 -2L17 7L6 8L-4 5Z','#412b32',1.92);
   p('M-4 -2L20 .5L13 4L2 5Z',tongue);un();
   p('M-19 1L-10 -4L-14 -9L-5 -5L-2 -12L10 -7L12 -11L14 -4L10 .2L14 4L6 2L2 6L-8 4L-5 9L-13 11L-11 8Z','#302128');
   p('M-16 -11L-21 -20L-13 -19L-6 -13L-.2 -6L-7 -7L-10 -3Z','#845253',1.9);
   p('M-16 -16L-12 -13L-10 -9L-15 -11Z','#f59466');
   p('M-2 -14L6 -15L12 -9L7 -10L1 -8L2 -5L-4 -7Z','#af7261');
   creamHorn(-6,-9,-.74,1.1,1.24);
   eye(6,-3,1.3,.04);
   line('M-3 -9L6 -7L13 -3','#f7b16c',1.45);
   p('M8 4L13 .5L22 .6L26 5L24 11L12 13L5 9Z','#b07568',1.92);
   p('M12 4L17 .5L23 2L25 5L19 3L14 6Z','#f9ad80');
   e(16,7,2,2.7,ink,0,-.22);e(22,6,1.8,2.6,ink,0,-.25);
   p('M-3 10Q-3 16 8 13Q14 9 13 -.5Q7 8 -3 10Z',bone,1.75);
   p('M-.2 11L9 7L11 4Q10 12 5 12Z',ivory);
   p('M-13 6L-6 9L-11 10L-9 12L-16 12Z','#c07e63')
 }
 function four(s,t,k){
   const [d,m,h,l,lit]=hides[k], run=s.move||s.st==='run'||s.st==='charge',x=sin(t*(run?10.5:3)),o=mouth(s),y=x*1.2;
   const step=run?x:.06*x,breath=run?-abs(x)*1.3:y;
   start(s,.95,7);
   if(!k) {
    pin(-24,-6,y*.08,1,.83);
    p('M1 3C-26 4 -27 -20 -24 -33C-23 -47 -32 -48 -36 -48L-28 -51L-32 -56L-22 -52L-24 -60Q-11 -52 -19 -35Q-25 -7 2 -2Z',d,1.98);
    p('M-27 -51L-21 -49L-22 -54L-18 -49L-21 -39L-24 -47Z',l);un()
   } else {
    pin(-22,-7,y*.16);
    p('M3 -5Q-16 -7 -21 9L-11 3L-12 10L-2 3Z',m,2.2);un()
   }
   leg(k,-11,-1,-step,true,true);leg(k,20,-1,step,true,false);
   pin(0,-7+breath);tile('carapace'+k,-37,-46,79,72,()=>{
   if(k){
    p('M-27 0L-32 -18L-24 -13L-31 -29L-17 -20L-22 -36L-9 -26L-8 -39L.6 -28L6 -42L15 -32L17 -41L24 -27L35 -31L28 -13Z',d,2.3);
    p('M-25 -23L-16 -15L-17 -27L-10 -20L-6 -32L-3 -18L5 -24L6 -36L13 -24L-3 -8Z',h);
    p('M-17 -29L-6 -21L-7 -31L-.8 -24L2 -20L-6 -14L-9 -20L-14 -21Z',l)
   }else{
    p('M-6 -16L-16 -31L-.6 -25L-8 -37L8 -33L12 -40L25 -31L28 -13Z',d,2.3);
    p('M-5 -34L8 -27L11 -35L24 -25L8 -21L-.5 -25Z',h)
   }
   p('M-32 2Q-35 -16 -22 -22L-10 -24L-5 -28L5 -26L11 -31L26 -23Q38 -9 28 8Q17 23 -8 21Q-28 20 -32 2Z',m,2.4);
   p('M-29 -6L-24 -16L-8 -22L-1 -20L6 -23L18 -19L23 -12L11 -3L-5 7L-17 5Z',h);
   p('M-24 -10Q-21 -19 -4 -20L-8 -17L4 -17L-8 -14L-11 -11L-17 -13Z',l);
   p('M-26 4L-16 8L-3 4L-7 12L7 3L7 7L19 -1L22 9Q-2 29 -26 4Z',d);
   if(k){
    for(let j=0;j<4;j++){
      pin(-18+j*9,-15-j%2*5,.13);
      p('M-7 0L-1 -4L5 -2L4 7L-2 13L-6 6Z',m,1.67);
      p('M-6 0L.2 -3L4 -1L2 2L1 7L-3 .5Z',l);
      p('M-3 5L1 9L2 6L5 1L3 7L-1 11Z',d);un()
    }
   }else{
    p('M-23 -8L-13 -6L-10 -.6L-3 -4L3 -13L2 -4L12 -10L6 .2L-5 6L-4 1L-12 5Z',d);
    p('M-17 -4L-9 1L5 -5L-3 5L-1 1L-8 6Z',l);
    line('M-7 11Q4 4 9 -7M-4 13Q6 7 12 -4','#d7ae6b',1.6)
   }
   });un();
   leg(k,-20,-2,step,false,true);leg(k,13,-1,-step,false,false);
   pin(k?29:28,-15+breath+x*.76-o*3,run?.145+step*.12:-.04+x*.046-o*.22);
   if(o){if(k)bristleHead(o);else rhinoHead(o)}
   else tile('snout'+k,-30,-40,64,66,()=>{if(k)bristleHead(0);else rhinoHead(0)});
   un();un()
 }
 // 祝融。两条小火龙一上一下环绕，近侧前爪在肩、腕两处接原抡臂时序。
 function flameDragon(x,y,t,a,w){
   pin(x,y,a,w);
   const sy=sin(t*3.8)*6;
   q(-40,7+sy,-31,-19,5,.5,9,ink);
   q(-40,7+sy,-31,-19,5,.5,6.4,hot);
   q(-40,7+sy,-31,-17,5,2,2.5,sun);
   pin(-40,7+sy,-.3+sy*.025);
   p('M3 -2L-3 -8L-7 -4L-18 -9L-13 -.2L-21 3L-9 5L-4 8L1 5Z',hot,2);
   p('M-13 -3L-5 3L-2 -3L1 1L-1 5L-11 3Z',sun);un();
   pin(3,-.5,-.07,.88);fireHead(t,sin(t*4)*.2+.2,true);un();un()
 }
 function flameArm(s,far,x,y,step){
   const arm=far?s.arm2:s.arm,k=arm?min(1,max(0,arm[2]??1)):0,d=arm?arm[0]:1.3,L=(arm?arm[1]:1)*42;
   const hotPaw=far?'#c93b18':'#f4661d';
   let dx=far?9+step*8:-4+step*6,dy=(far?30:39)-max(0,step)*9;
   if(k){
     let a=d<-.58?-.58+(d+.58)*.53:d;
     let tx=cos(a)*L,ty=sin(a)*L;
     if(s.gesture==='捶胸'){tx=(far?3:-16)+d*7;ty=17+d*9}
     else if(s.gesture==='咆哮'){tx=(far?30:25);ty=18}
     else if(far&&d>1.53){tx=9-9*sin(d);ty=15+14*sin(d)}
     dx+=(tx-dx)*k;dy+=(ty-dy)*k
   }
   pin(x,y);
   const ex=dx*.46-6,ey=dy*.46+4;
   q(0,0,ex,ey,dx,dy,19,ink);q(0,0,ex,ey,dx,dy,14,far?'#912029':'#d94622');
   pin(0,0,Math.atan2(ey,ex)-PI*.5,1,1);
   p('M-9 8L-13 -6L-7 -3L-4 -15L5 -9L8 -13L11 4L6 9L-.4 6L-3 11Z',hotPaw,2);
   p('M-8 2L-10 -4L-4 -.5L-2 -9L1 -7L4 -5L8 -6L6 2L3 -1L-1 6Z',sun);un();
   pin(dx,dy,Math.atan2(dy-ey,dx-ex)-PI*.5,1,1);
   p('M-7 -1L-9 -11L-4 -8L-2 -17L3 -12L7 -14L10 -2Z',hotPaw,1.74);
   p('M-7 -3L-7 -8L-2 -5L0 -11L6 -7L4 -.5Z',gold);un();
   toe(dx,dy,hotPaw,-.12*k,(far?.98:1.17)+k*.2);un()
 }
 function zhurong(s,t){
   const x=sin(t*2.92),o=mouth(s),step=s.move?sin(t*10):x*.06;
   start(s,.95,6);
   flameDragon(-19+4*x,-53+3*cos(t*3),t,-.12,.75);
   for(let i=-1;i<=1;i++){
     pin(-22,-13,-.25+i*.39+.11*sin(t*3+i),i?.92:1.09);
     tile('lionTail',-50,-24,59,35,()=>{
    p('M4 -7Q-10 -22 -19 -16L-36 -18L-30 -13Q-42 -11 -46 -4L-37 -6L-42 1Q-26 -5 -17 3Q-8 7 5 2Z','#f46120',1.96);
     p('M-36 -9L-20 -12L-23 -16Q-11 -14 -4 -6L-8 -6L-1 1L-19 -4L-29 -3L-22 -7Z','#ffc133');
     p('M-32 -9L-15 -10L-8 -5L-18 -7Z',cream)});un()
   }
   leg(2,-13,-7,-step,true,true);
   flameArm(s,true,26,-10,step);
   pin(-5,-17+x);
   tile('flanks',-39,-27,78,56,()=>{
   p('M-33 6L-33 -7L-36 -17L-28 -13L-29 -23L-22 -18L-15 -23L-5 -19L7 -24L22 -16L31 -19L34 -4L30 13Q19 21 6 23L-20 19Z','#ae2c1c',2.5);
   p('M-31 -13L-21 -10L-19 -17L-9 -13L-.3 -17L11 -14L18 -11L6 -8L-6 8L-7 4L-20 12L-25 0L-27 5Z',hot);
   p('M-26 2L-16 -11L-18 -1L-9 -6L-14 8L-12 3L-21 11Z M-5 -9L6 -13L2 -8L-2 1Z','#4f2023');
   p('M-28 6L-23 2L-20 15L-6 7L1 11L11 5L13 12L23 9L14 17L9 16L8 21L-12 20Z','#6d1c1d');
   p('M-17 11L-12 13L-9 1L-3 10L-.6 4L9 12L12 6L14 13L20 11L14 18L4 12L2 15L-6 11L-8 16Z',gold)});un();
   leg(2,-28,-6,step,false,true);
   if(!s.arm||s.arm[0]>.65)flameArm(s,false,8,-13,-step);
   pin(28,-25+x*1.45-o*4,-.08-o*.15+x*.035);
   tile('mane',-44,-42,81,73,()=>{
   p('M-23 -3L-39 -13L-27 -14L-35 -26L-20 -22L-16 -33L-6 -26L4 -38L10 -23L24 -28L21 -15L29 -10L25 -1L31 6L21 10L24 16L9 13L3 25L-7 20L-14 27L-17 16L-30 18L-36 7L-31 8L-41 -2Z','#d9441c',2.4);
   p('M-33 -.5L-19 -2L-27 -10L-20 -10L-28 -22L-14 -15L-15 -27L-7 -16L4 -31L8 -13L20 -24L18 -9L26 -9L19 1L25 6L14 7L17 14L6 10L2 20L-5 14L-13 23L-12 9L-26 15L-23 10Z',gold);
   p('M-28 -.3L-13 1L-17 -8L-9 -5L-10 -19L-3 -15L4 -24L6 -15L15 -16L16 -9L8 -6L-4 11L-17 9L-14 5Z',cream);
   });creamHorn(11,-11,-.1,1.04,1.03,gold,cream);
   if(o>.04){pin(2,9,0,1,o);p('M-8 -2L15 -2L17 7L5 15L-7 9Z','#5f1e1a',1.3);un()}
   pin(5,8,o*.47);
   p('M-11 -5L18 -6L20 -.4L17 7L3 10L-8 5Z','#63201e',2);
   p('M-5 1Q8 -2 16 4L4 7Z',tongue);
   saber(14,5,3,.8,.92);saber(8,5,3,.7,.7);un();
   tile('lionFace',-27,-35,57,57,()=>{
   p('M-21 -3L-22 -15L-11 -10L-1 -16L12 -11L18 -3L23 1L25 7L16 10L7 7L3 13L-7 9L-12 13L-13 8L-18 8L-14 4L-24 2Z','#9d241b',2);
   p('M-19 -12L-9 -7L-7 -11L-1 -10L4 -13L10 -7L17 -5L14 -1L3 -4L.2 -5L-8 -1Z',hot);
   p('M-22 1L-15 -2L-11 1L-5 -6L1 -.5L13 -4L17 1L9 5L-1 6L-.4 3L-9 5L-6 1L-17 5Z','#441b20');
   p('M-12 7L-4 5L2 4L8 5L3 10L-3 8L-7 10Z',sun);
   p('M11 1L19 -1L24 5L20 9L10 7L5 9L7 4Z','#ffc44b');
   p('M15 .2L24 1L23 5L18 6L14 3Z',ink);
   creamHorn(-9,-9,-.88,.95,1.23,gold,cream);
   line('M-5 -8L2 -5L5 -6L12 -2',sun,2.25);
   eye(6,-1,1.38,.05,true);
   saber(17,8,.22,.85,.94);saber(8,7,.29,1,1.1)});un();
   if(s.arm&&s.arm[0]<=.65)flameArm(s,false,8,-13,-step);
   flameDragon(28+5*sin(t*2),36+2*cos(t*2),t+1.2,.06,.88);un()
 }
 Object.assign(api,{
   xiqu:(s,t)=>four(s,t,0),
   longchi:(s,t)=>four(s,t,1),
   zhurong:zhurong
 });

 function pincer(t,side,o){
   const v=.26*sin(t*3.6+side*.9);
   pin(25,-3,-.18+v-o*.45,.89);
   p('M-7 .6L2 -10L12 -6L19 -15L25 -8L16 3L7 8L2 5Z','#9f2924',2.35);
   p('M4 -5L10 -2L19 -11L22 -7L14 1L5 4Z','#ee6241');
   pin(20,-10,.11-.2*sin(t*2+side*.64));
   tile('crabMainPinch',-18,-32,43,49,()=>{
   p('M-12 4Q-17 -7 -8 -17Q-4 -21 6 -19L9 -24L11 -21L21 -29L17 -18L20 -14Q14 -16 10 -12L11 -8L5 -9L6 -4L15 7L6 11L-4 9L-8 13Z','#ae3026',2.35);
   p('M-11 3Q-14 -12 -4 -16L7 -18L2 -13L-4 -12L-4 -7L-8 -9L-6 .5Z','#ff8450');
   p('M-5 -15Q-3 -18 2 -17L-2 -15L-5 -10L-8 -12Z','#ffd577');
   p('M-9 6L-6 -3L-3 .5L5 -6L8 4L11 6L3 9Z','#671b1a');
   p('M12 -20L20 -27L16 -18L13 -18Z',cream);
   });pin(5,5,.14+o*.62+v*.63);
   p('M-4 2L-.3 -5L4 -6L8 -11L10 -8L17 -15L23 -17L18 -5L21 -6Q19 -.4 11 5L7 4L3 8Z','#cd3925',2.15);
   p('M6 -2L8 -7L10 -4L19 -13L15 -6L11 -2Z','#f68646');
   p('M-2 3L6 3L13 .2L8 4L5 4L3 6Z','#7d2421');
   p('M16 -13L22 -16L18 -8Z',cream);un();un();un()
 }
 function daxie(s,t){
   const o=mouth(s),v=sin(t*2.43);
   start(s,.95,4);
   for(const a of [-1,1]){
     pin(0,0,0,a,1);
     for(let j=0;j<4;j++){
       const phase=cos(4*t+j*1.4+a*1.6);
       pin(18+j*4.2,8-j*1.6,.17-j*.11+phase*.08, .68+j*.12,.73+j*.14);
       tile('crabLeg'+j%2,-7,-14,44,46,()=>{
       p('M-4 -4Q19 -13 27 3L30 13L33 12L32 22L28 29L21 13L16 5L8 7L-2 7Z',j%2?'#872320':'#af2b21',2.1);
       p('M5 -.7Q15 -9 23 1L24 5L16 .6Z','#f16b3b');
       p('M22 8L23 3L29 7L30 11L28 13Z','#da4324',1.4);
       p('M26 19L31 17L28 27Z',cream,1.2)});un()
     }
     un()
   }
   pin(0,-1+v);
   for(let a of [-1,1]){pin(0,0,0,a,1);pincer(t,a,o);un()}
   p('M-34 9Q-33 -16 -7 -14L13 -12L34 8Q28 23 14 24L3 29L-5 25L-18 26L-17 23Z','#8c2624',2.4);
   p('M-25 13L-10 12L-1 22L12 12L24 13L15 21L6 20L3 25L-6 22L-11 23Z','#ef6740');
   for(let a of [-1,1]){
    pin(0,0,0,a,1);
    p('M3 -8L6 -22L14 -22L14 -8Z','#84211c',2.2);
    pin(11,-23+1.6*sin(t*3.6+a),.085*a);
    p('M-9 4L-7 -8L.8 -12L6 -9L10 -12L8 -6L10 1L4 7L-4 8Z','#e04521',2.1);
    p('M-5 -5L-.5 -9L6 -7L4 -4Z',sun);
    pin(0,0,0,-1,1);eye(0,0,1.45,-.25,true);un();un();un()
   }
   tile('redShell',-44,-19,88,42,()=>{
   p('M-34 11L-40 4L-34 4L-40 -9L-28 -5L-24 -15L-20 -10L-10 -12L-1 -9L7 -13L16 -10L24 -16L26 -8L40 -12L35 -.6L39 3L32 12L19 16L9 14L2 19L-6 15L-17 17Z','#c03728',2.4);
   p('M-33 -3L-29 1L-24 -8L-20 -5L-10 -9L-.5 -3L9 -10L18 -7L22 -11L24 -5L35 -8L26 4L14 7L-7 9L-17 6Z','#eb5a32');
   p('M.5 4L9 -7L15 -5L8 -3L2 6L-5 -.4L-14 -6L-11 -7Z','#ffb15d')});
   for(const a of [-1,1]){
    pin(0,0,0,a,1);
    p('M.2 9L10 1L18 1L28 -5L23 4L29 8L21 10L15 8L14 10L7 11Z','#7c2220');
    p('M6 5L18 3L21 2L15 6L9 7Z',sun);
    pin(3,11,.12+o*.68);
    p('M-1 -2L8 -4L14 4L8 9L-.3 12L4 4Z','#ac2e26',1.6);
    p('M2 1L5 -2L10 1L5 3Z','#e85624');
    p('M1 10L5 4L10 6L4 10Z',cream,1.15);un();un()
   }
   p('M-6 4L0 -.3L6 4L1 10L-1 11Z',gold,1.7);p('M-4 4L.4 1L2 4L0 7Z',sun);
   un();un()
 }
 function spar(t,back){
   pin(back?-6:-3,back?-15:-12,-.15+sin(t*7)*.21,back?.8:1);
   p('M7 6L-4 5Q-38 -9 -36 -33L-23 -17L-25 -32L-10 -15L-12 -25L3 -14L8 -7Z','#132641',2);
   p('M-32 -26L-17 -9L-22 -24L-6 -9L-8 -19L3 -7L-5 -8L-2 -.1L-16 -6L-27 -14Z','#4589b5');
   p('M-27 -19L-14 -8L-17 -15L-5 -6L-7 -12L4 -6L-11 -2Z','#d6eced');un()
 }
 function kun(s,t){
   const v=sin(t*(s.st==='idle'?2.2:5)),o=mouth(s),half=s.b&&s.b.mhp&&s.b.hp<s.b.mhp*.5;
   start(s,.8);
   pin(0,3*v,.02*v);
   if(half)spar(t,true);
   pin(-36,.3,-v*.24-.045);
   p('M4 -4Q-14 -24 -31 -24Q-27 -6 -18 -.5L-24 9L-32 14L-34 26L-23 20L-17 21L2 8Z','#1e5579',2.55);
   p('M-30 -21Q-12 -17 -6 -7L-11 -8L-12 -6L-22 -14L-21 -9Z M-31 20L-24 11L-18 9L-7 1L-12 9L-22 16L-23 13Z','#49a1bd');
   p('M-28 -21L-16 -15L-21 -14ZM-28 17L-18 11L-22 15Z','#b4e3eb');
   p('M-22 -12L-13 -8L-2 -.3L-12 2L-10 -2Z','#152941');un();
   pin(-12,-18,-.062*v);
   p('M7 0L-.4 -9L-16 -22L-26 -25L-22 -16L-28 -18L-20 -6L-24 -4L-11 5Z','#1f5578',2.2);
   p('M-21 -21L-9 -12L-4 -.1L-18 -15L-10 -10Z','#7db8d1');un();
   if(o>.03){pin(12,6,0,1,.25+o*.75);p('M0 4L31 -5L17 13L3 12L-6 9Z','#532036',1.6);un()}
   pin(21,6,.04+.41*o);
   p('M-13 2L22 -1L30 -5Q29 8 17 13Q5 20 -18 14Z','#5189a0',2.25);
   p('M-10 4L26 -3L23 5L9 10L-11 9Z','#581d2b');
   p('M-6 6L20 4L8 10L-7 8Z',tongue);
   p('M-12 11L10 12L23 7L14 14L-5 15Z','#cce9e9');un();
   tile('fish',-51,-36,108,65,()=>{
   p('M-47 -3Q-22 -30 3 -28L10 -32L24 -27L25 -30L37 -24Q52 -16 53 -.5L48 3L36 7L27 8L13 19Q-4 27 -19 15L-25 17L-31 9L-44 6Z','#285977',2.65);
   p('M-40 -1L-30 -5Q-10 -26 5 -22L15 -27L30 -23L37 -24Q51 -13 49 -4L30 -10L21 1L10 2L.2 10L-3 5L-12 8L-22 7Z','#328bb0');
   p('M-31 -6L-13 -17L-9 -18L-15 -10L-17 -13L-26 -5ZM-8 -18L7 -22L3 -16L-.5 -14L-4 -17Z M6 -20L14 -25L24 -23L19 -20L15 -21L11 -17Z','#64b4cf');
   p('M-40 2Q-15 12 -2 6L-3 9L9 6L15 1L22 2L34 -1L49 -.3L47 2L31 6L21 9L9 20L-4 21L-18 13L-24 14L-31 7Z','#9ed1df');
   p('M-25 9L-11 12L4 10L14 6L10 12L16 8L19 10L7 18L-7 18Z','#e2f3eb');
   for(let i=-1;i<2;i++){
    pin(i*10-11,-5-i*3,.05);
    p('M-6 2L-.1 -5L4 -2L.6 3L-5 7L-2 1Z','#245273');
    p('M-5 2L-.4 -4L3 -2L2 -.3L-.6 -1Z','#7ebdd3');un()
   }
   p('M4 -16L18 -14L24 -9L17 -10L21 -3L13 6L13 .8L15 -4L12 -4L16 -8Z','#10263e');
   p('M9 -14L17 -12L21 -10L17 -9L17 -5L14 -7Z','#bedbe1');
   p('M19 -17L24 -24L30 -19L41 -19L48 -14L39 -12L29 -8L25 -5L29 -4L38 -6L44 -10L50 -7L44 -4L28 1L22 6L17 5L25 -1L20 -5L26 -10Z','#142838');
   p('M21 -17L31 -16L27 -19L38 -18L43 -15L37 -13L31 -14L24 -12Z','#98dbeb');
   eye(35,-11,1.63,-.09,true);
   e(47,-4.5,1.9,1.46,ink,0,.5);
   p('M26 1L39 -.5L50 -2L47 2L32 4Z','#e8f5ec');
   saber(42,3,.2,.76,.58);saber(35,4,.2,.69,.54)});
   pin(46,2,.13*v,.88);longWhiskers(t,1.7);un();
   pin(4,8,.125*v);
   p('M8 -4Q5 13 -5 18L-5 14L-13 22L-14 19L-22 23L-20 14L-24 15L-11 2Z','#155373',2.15);
   p('M2 -2L-2 7L-11 16L-10 10L-18 15L-8 3Z','#4ea4c3');p('M-9 7L-5 3L-1 2L-9 10Z','#c0e6ed');un();
   if(half)spar(t,false);
   un();un()
 }
 Object.assign(api,{
   daxie:daxie,
   kun:kun
 });

 return api;
})();
