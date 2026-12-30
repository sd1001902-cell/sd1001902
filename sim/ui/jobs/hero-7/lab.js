(()=>{
const race=fac=>typeof khBodyRace==='function'?khBodyRace(fac):(fac==='seal'?'human':'zhong');
const LK=new Map();
// 造一个不写进存档的临时人：gear 见下
window.__ch=(cls,sex,fac,gear,ti=0)=>{
  let ch;
  const m=/^([TH])(\d)$/.exec(gear);
  if(m)ch=__of(gear,cls,ti);
  else{
    ch=newChar(fac,race(fac),cls,'星河');
    const g=/^L(\d+)$/.exec(gear);
    if(g){ch.lv=+g[1];ch.eq=WEAR.setEq(cls,1,Math.max(0,Math.floor(ch.lv/2)-1))}
    const b=/^B(\d+)$/.exec(gear);
    if(b){ch.lv=+b[1];ch.eq=WEAR.setEq(cls,2,+b[1]+4)}
    if(gear==='OR'||gear==='OR1'||gear==='OR2'){ch=__of('T3',cls,ti);const def=Object.keys(ITEM).filter(id=>ITEM[id].khOrange&&!ITEM[id].heroic&&(id==='khor_'+cls+'_'+ti||id==='khor_common_'+cls));for(const id of def)ch.eq[ITEM[id].slot]=id}
    if(/^D[1-4]$/.test(gear))ch=__of('T3',cls,ti);
    if(/^d[1-4]$/.test(gear)){}
  }
  ch.fac=fac;ch.race=race(fac);ch.sex=sex;return ch};
window.__L=(cls,sex,fac,gear,ti=0)=>{
  const key=[cls,sex,fac,gear,ti].join();if(LK.has(key))return LK.get(key);
  const ch=__ch(cls,sex,fac,gear,ti);let L=heroLook(ch);
  const d=/^[Dd]([1-4])$/.exec(gear);if(d)L={...L,dress:+d[1],ksCape:false};
  LK.set(key,L);return L};
window.__cv=(w,h,bg)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;const c=cv.getContext('2d');c.fillStyle=bg||'#5b6350';c.fillRect(0,0,w,h);return [cv,c]};
window.__tx=(c,s,x,y,col,f)=>{c.save();c.setTransform(1,0,0,1,0,0);c.font='bold '+(f||16)+'px sans-serif';c.lineWidth=3;c.strokeStyle='#000c';c.strokeText(s,x,y);c.fillStyle=col||'#ffe9b0';c.fillText(s,x,y);c.restore()};
// 画一个人；o: dir t mv walk cue hit act at ride water effects glow
window.__man=(c,x,y,L,s,o={})=>{
  const r={passive:false,s:s/1.14,a:0,dir:o.dir||1,t:o.t??1.2,mv:o.mv||0,walk:o.walk||0,act:o.act||'',at:o.at,hit:o.hit||0,cp:0,cue:o.cue||null,pace:o.pace};
  if(o.qsw)r.qsw=o.qsw;
  c.save();
  try{
    if(o.ride){r.world=true;r.riderScale=1;r.run=!!o.run;r.anchor={};khDrawRider(c,x,y,L,r,o.ride)}
    else{
      if(L.dress&&L.dress<4&&o.glow!==false)KH_FUSION.dressGlow(c,x,y,L,r,s/1.14,G||{});
      drawHuman(c,x,y,L,r)
    }
  }finally{c.restore()}
};
window.__kind=(cls,id)=>khGestureKind(cls,id);
window.__up=async(cv,q=.86)=>cv.toDataURL('image/jpeg',q);
// 像素差：同一格里两个姿势 → 变了的面积占人的面积比例、轮廓重心移动
window.__px=(L,s,o,w=260,h=260)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;const c=cv.getContext('2d',{willReadFrequently:true});__man(c,w/2,h*.86,L,s,{...o,glow:false});return c.getImageData(0,0,w,h).data};
window.__diff=(a,b)=>{let u=0,d=0,xa=0,ya=0,na=0,xb=0,yb=0,nb=0,sil=0;const w=Math.sqrt(a.length/4)|0;for(let i=0;i<a.length;i+=4){const A=a[i+3]>60,B=b[i+3]>60,x=(i/4)%w,y=(i/4/w)|0;if(A){na++;xa+=x;ya+=y}if(B){nb++;xb+=x;yb+=y}if(A||B)u++;if(A!==B)sil++;if((A||B)&&(A!==B||Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])>60))d++}
  return {chg:+(100*d/u).toFixed(1),sil:+(100*sil/Math.max(na,1)).toFixed(1),mx:+(xb/nb-xa/na).toFixed(1),my:+(yb/nb-ya/na).toFixed(1),n:na}};
return 1})()
