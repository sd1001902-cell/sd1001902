(()=>{
 const W=new WeakMap(),R=window.__mag=new Map(),PAT=new WeakMap(),P=CanvasRenderingContext2D.prototype,D=P.drawImage,CP=P.createPattern,F=P.fill,FR=P.fillRect;let on=true;
 window.__magOn=v=>{on=!!v};window.__magClear=()=>R.clear();
 const nm=im=>{const s=im.currentSrc||im.src||'';return s.startsWith('data:')?'data:'+s.length+':'+im.naturalWidth+'x'+im.naturalHeight:s.replace(/^https?:\/\/[^/]+\//,'').split('?')[0]};
 function add(k,s,a,n,w,h){let r=R.get(k);if(!r)R.set(k,r={n:0,min:9e9,max:0,area:0,w,h,ks:0});r.n+=n;r.min=Math.min(r.min,s);r.max=Math.max(r.max,s);r.area+=a;r.ks+=s*a}
 function rec(ctx,im,k,area){
  const main=ctx.canvas.id==='cv';
  if(im instanceof HTMLImageElement){const n=nm(im);if(main)add(n,k,area,1,im.naturalWidth,im.naturalHeight);else{let m=W.get(ctx.canvas);if(!m)W.set(ctx.canvas,m=new Map());const o=m.get(n);if(!o||o[0]<k)m.set(n,[k,im.naturalWidth,im.naturalHeight])}}
  else if(im instanceof HTMLCanvasElement||(window.OffscreenCanvas&&im instanceof OffscreenCanvas)){
   const src=W.get(im);
   if(main){if(src)for(const [n,o] of src)add(n,k*o[0],area,1,o[1],o[2]);add('cv:'+im.width+'x'+im.height+(src?'*':''),k,area,1,im.width,im.height)}
   else if(src){let m=W.get(ctx.canvas);if(!m)W.set(ctx.canvas,m=new Map());for(const [n,o] of src){const q=m.get(n),v=k*o[0];if(!q||q[0]<v)m.set(n,[v,o[1],o[2]])}}
  }
 }
 P.drawImage=function(im,...a){
  D.call(this,im,...a);if(!on)return;
  try{const iw=im.naturalWidth||im.width,ih=im.naturalHeight||im.height;let sw=iw,sh=ih,dw=iw,dh=ih;if(a.length===4){dw=a[2];dh=a[3]}else if(a.length===8){sw=a[2];sh=a[3];dw=a[6];dh=a[7]}
   const m=this.getTransform(),kx=Math.abs(dw/sw)*Math.hypot(m.a,m.b),ky=Math.abs(dh/sh)*Math.hypot(m.c,m.d);if(kx>0&&isFinite(kx)&&this.globalAlpha>.02)rec(this,im,Math.max(kx,ky),Math.abs(sw*kx*sh*ky))}catch(e){}
 };
 P.createPattern=function(im,r){const p=CP.call(this,im,r);if(p)PAT.set(p,{im,k:1});return p};
 const ST=CanvasPattern.prototype.setTransform;CanvasPattern.prototype.setTransform=function(m){const o=PAT.get(this);if(o&&m)o.k=Math.hypot(m.a===undefined?1:m.a,m.b||0);return ST.call(this,m)};
 const pat=(ctx,area)=>{if(!on)return;const f=ctx.fillStyle;if(f instanceof CanvasPattern){const o=PAT.get(f);if(o){const m=ctx.getTransform();rec(ctx,o.im,o.k*Math.hypot(m.a,m.b),area)}}};
 P.fill=function(...a){F.apply(this,a);try{pat(this,1)}catch(e){}};
 P.fillRect=function(x,y,w,h){FR.call(this,x,y,w,h);try{const m=this.getTransform();pat(this,Math.abs(w*h*(m.a*m.d-m.b*m.c)))}catch(e){}};
 window.__magDump=()=>[...R].map(([k,r])=>[k,r.n,+r.min.toFixed(3),+r.max.toFixed(3),+(r.ks/Math.max(1e-9,r.area)).toFixed(3),Math.round(r.area),r.w,r.h]);
})();
