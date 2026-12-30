(()=>{const F=window.__fz={};
const PW=900,PH=600,pc=document.createElement('canvas');pc.width=PW;pc.height=PH;const P2=pc.getContext('2d',{willReadFrequently:true});
const SW=225,SH=150,sm=document.createElement('canvas');sm.width=SW;sm.height=SH;const S2=sm.getContext('2d',{willReadFrequently:true});
let since=new Float32Array(SW*SH),gt=0,H=Object.create(null),wipes={},hits=[],err='',b=null,boss='',ar=null,z=.5,t0=0,n=0,rs=77,calls={},first={};
const rnd=()=>((rs=Math.imul(rs,1664525)+1013904223>>>0)/4294967296),TX=txt;
const drive=(g,b)=>{const p=g.player;if(!p.alive||!b.combat)return;botAI(g,p,TICK);if(g.night&&g.tick%30===0)g.input.press.push(0);if(g.t-b.combatT>1&&!(p.cds[p.sk[SK_SLOTS]]>0)&&(b.mob!=='nt_dragon'||g.night?.stage===1&&b.hp>b.hpMax*.86||g.night?.stage===4))g.input.press.push(SK_SLOTS);g.input.mx=p.mx;g.input.my=p.my};
function paint(g){
  const o=[LW,LH,CAM.x,CAM.y,CAM.sx,CAM.sy,VIEW.z,PXS,CX,NOW];LW=PW;LH=PH;CAM.x=ar.x;CAM.y=ar.y;CAM.sx=CAM.sy=0;VIEW.z=z;PXS=1;CX=P2;NOW=g.t;txt=()=>{};
  P2.setTransform(1,0,0,1,0,0);P2.globalAlpha=1;P2.globalCompositeOperation='source-over';P2.clearRect(0,0,PW,PH);let e1='';
  try{P2.save();drawMech(P2,g,g.t);P2.restore()}catch(e){e1='mech '+String(e.stack).slice(0,300)}
  try{if(g.bp){P2.save();bpGround(P2,g,g.t);P2.restore()}}catch(e){e1+=' bp '+String(e.stack).slice(0,300)}
  P2.setTransform(1,0,0,1,0,0);P2.globalAlpha=1;P2.globalCompositeOperation='source-over';P2.setLineDash([]);
  for(const q of g.zones){zonePath(P2,q,1);P2.fillStyle=q.kind==='soak'?'rgba(255,200,60,.3)':'rgba(215,36,20,.3)';P2.fill()}
  LIGHTS.length=0;FX.parts.length=0;
  S2.clearRect(0,0,SW,SH);S2.drawImage(pc,0,0,SW,SH);const d=S2.getImageData(0,0,SW,SH).data;
  for(let i=0;i<since.length;i++){if(d[i*4+3]>22){if(!since[i])since[i]=g.t+1e-3}else since[i]=0}
  [LW,LH,CAM.x,CAM.y,CAM.sx,CAM.sy,VIEW.z,PXS,CX,NOW]=o;txt=TX;return e1}
function look(x,y){
  const X=(x-ar.x)*z+PW/2,Y=(y-ar.y)*z*KY+PH/2;if(X<1||Y<1||X>PW-2||Y>PH-2)return null;
  const R=Math.ceil(92*z)+2,x0=Math.round(X)-R,y0=Math.round(Y)-R,im=P2.getImageData(x0,y0,R*2+1,R*2+1).data,at=(dx,dy)=>{const i=((R+Math.round(dy*z*KY))*(R*2+1)+R+Math.round(dx*z))*4;return im[i+3]>22?[im[i],im[i+1],im[i+2],im[i+3]]:null};
  const c0=at(0,0),i=Math.floor(Y/PH*SH)*SW+Math.floor(X/PW*SW),lead=since[i]?+(gt-since[i]).toFixed(2):0;
  if(c0)return {d:0,c:c0,lead};
  for(const r of [4,8,12,16,20,25,30,36,42,50,60,75,90])for(let k=0;k<16;k++){const a=k*Math.PI/8,c=at(Math.cos(a)*r,Math.sin(a)*r);if(c)return {d:r,c,lead:0}}
  return {d:999,c:null,lead:0}}
F.start=(dg,bs,heroic,five)=>{boss=bs;dgWhy=()=>'';saveGame=()=>true;showRoll=()=>{};showResult=()=>{};metaEvents=()=>{};uiShow('');let g;
  if(five>=0){G=null;enterDungeon(dg);g=G;PAUSED=false;g.five.done=five;setupStage(g,five,false);b=g.boss;g.party.forEach((u,i)=>{u.x=u.px=b.x+(i-2)*50;u.y=u.py=b.y+130});engage(g,b,g.tank||g.player)}
  else{const order=raidBosses(dg);g=newDungeon(charStats(CH),dg,77,{heroic,from:0,done:order.slice(0,order.indexOf(bs))});SCREEN='play';G=g;b=g.bossU.find(u=>u.mob===bs);for(const u of g.units)if(u.team===1&&u.kind!=='boss')u.alive=false;
    g.party.forEach((u,i)=>{u.x=u.px=b.x+(i%5-2)*60;u.y=u.py=b.y+120+Math.floor(i/5)*45});g.region=g.map.regions.find(r=>r.id===b.arena.reg)||g.region;g.player.target=b.id;g.input.pull=1;let i=0;while(!b.combat&&i++<200){tickG(g);g.ev.length=0}if(!b.combat){g.r3.pullT=b.id;engage(g,b,g.tank,false,true)}}
  if(!b||!b.combat)return '没开打';
  const K0=kill,D0=dealDmg,W0=bpWipe,C0=khCall;
  kill=function(g0,u,s){if(u&&u.team===0){u.hp=u.hpMax;u.alive=true;return}return K0.apply(this,arguments)};
  bpWipe=function(g0,b0,why){wipes[why]=(wipes[why]||0)+1};
  khCall=function(g0,task,text){const k=String(task)+'|'+String(text);calls[k]=(calls[k]||0)+1;return C0.apply(this,arguments)};
  dealDmg=function(g0,s,t,a,o){const h=t.hp,r=D0.apply(this,arguments);if(t.team===0&&t.kind!=='pet'&&h-t.hp>t.hpMax*.015)hits.push([t,o&&(o.khN||o.n)||(o&&o.melee?'普攻':'?'),(h-t.hp)/t.hpMax,s&&s.mob||'',!!(o&&o.melee)]);return r};
  ar=b.arena||{x:b.x,y:b.y,r:420};ar={x:ar.x,y:ar.y,r:ar.r||420};z=Math.min(.75,PW/(2*(ar.r+170)),PH/KY/(2*(ar.r+170)));t0=g.t;return [b.name,Math.round(ar.r),+z.toFixed(2),g.party.length]};
F.run=(N,secs)=>{const g=G;for(let q=0;q<N;q++){
    if(!(g.t-t0<secs))return [+(g.t-t0).toFixed(1),+(b.hp/b.hpMax).toFixed(2),'到时'];if(!b.alive||g.state!=='play')return [+(g.t-t0).toFixed(1),0,g.state];
    const f=Math.max(.04,1-(g.t-t0)/(secs*.96));
    try{drive(g,b)}catch(e){err=err||'drive '+String(e.stack).slice(0,200)}
    for(const u of g.party){u.hp=Math.max(u.hp,u.hpMax*.8);u.alive=true}
    if(b.hp>b.hpMax*f+1&&!(b.guardK>0&&b.guardK<.2))b.hp=Math.max(1,Math.round(b.hpMax*f));else if(b.hp<b.hpMax*(f-.06))b.hp=Math.round(b.hpMax*(f-.03));if(b.def.enrage)b.combatT=Math.max(b.combatT,g.t-200);
    if(n%3===0)for(const u of g.party){if(u===g.player||u===g.tank||u.swal>0||isTank(g,u)&&g.party.length>5&&rnd()<.6||rnd()<.25)continue;const a=rnd()*6.283,w=Math.sqrt(rnd())*(ar.r-30);u.x=u.px=ar.x+Math.cos(a)*w;u.y=u.py=ar.y+Math.sin(a)*w;u.dash=u.chase=null}
    const e=paint(g);if(e&&!err)err=e;n++;gt=g.t;const pos=new Map(g.party.map(u=>[u,[u.x,u.y]]));hits=[];
    try{tickG(g)}catch(e2){err='tick '+String(e2.stack).slice(0,300);return [0,0,'tick报错']}
    g.ev.length=0;
    if(hits.length){const by={};for(const h of hits)(by[h[1]]=by[h[1]]||new Set()).add(h[0]);const al=g.party.length;
      for(const [u,nm,pct,src,ml] of hits){const p=pos.get(u);if(!p)continue;const key=nm+(ml?'·近身':'')+(src&&src!==boss?'@'+src:''),o=H[key]=H[key]||{n:0,wide:0,d:[],lead:[],c:[0,0,0,0],cn:0,pct:0,tank:0,near:[],t:[]};o.n++;o.pct+=pct;if(by[nm].size>=al*.8)o.wide++;if(isTank(g,u)||u===g.tank)o.tank++;if(o.t.length<4)o.t.push(+(g.t-t0).toFixed(1));const w=look(p[0],p[1]);if(!w)continue;o.d.push(w.d);if(w.d===0){o.lead.push(w.lead);o.cn++;for(let k=0;k<4;k++)o.c[k]+=w.c[k]}o.near.push(Math.round(Math.hypot(p[0]-b.x,p[1]-b.y)))}}
  }return [+(g.t-t0).toFixed(1),+(b.hp/b.hpMax).toFixed(2),'go']};
F.report=()=>{const rows=[],q=(a,k)=>a.length?a.slice().sort((x,y)=>x-y)[Math.min(a.length-1,Math.floor(a.length*k))]:'-';
  for(const k in H){const o=H[k],hist=[0,0,0,0,0,0];for(const v of o.d)hist[v===0?0:v<=12?1:v<=25?2:v<=50?3:v<=90?4:5]++;
    rows.push([k,'次'+o.n,'全体'+Math.round(o.wide/o.n*100)+'%','坦'+Math.round(o.tank/o.n*100)+'%','掉血'+Math.round(o.pct/o.n*100)+'%','圈内/≤12/≤25/≤50/≤90/更远 '+hist.join('/'),'提前'+q(o.lead,.5)+'(快的'+q(o.lead,.1)+')','色'+(o.cn?o.c.map(v=>Math.round(v/o.cn)).join(','):'-'),'离首领'+q(o.near,.1)+'~'+q(o.near,.9),'时刻'+o.t.join(',')])}
  rows.sort((a,c)=>+c[1].slice(1)-+a[1].slice(1));return {boss:b.name,t:+(G.t-t0).toFixed(0),hp:+(b.hp/b.hpMax).toFixed(2),err,wipes,rows,calls}};
return 'fz就绪'})()
