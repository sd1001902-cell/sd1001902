// 同一支队、同一身装备：真打几场，再用公会离线推算打几十场，比胜率和时长。接在 raid.js 后
loadGame();SND_ON=false;const A=JSON.parse(ARG);
for(const o of A.cells){const {dg,boss,h,gear,n=3,m=40,master=8}=o;const res={dg,boss,h:h?1:0,gear,real:[],off:[]};try{
  for(let i=0;i<n;i++){reseed(1000+i*37);const q=team(dg,{heroic:h,gear,crewGear:gear,cls:'mage',ti:1});delete CH.khReview;CH.crewMem={};const seed=45119+i*1911;reseed(seed);const g=startRaid(dg,boss,seed,{heroic:h,master}),b=toBoss(g,boss);pull(g,b);for(let k=0;k<60&&!b.combat;k++){tickG(g);crewEvents(g);g.ev.length=0}
    const r=battle(g,b,{cap:520});res.real.push([r.win?1:0,Math.round(r.t),Math.round(r.hp),r.deaths]);
    if(i<2){const W=SAVE.soc,T=[],used=new Set();for(const x of q.B){let p=x.self?null:W.P[x.id],c=x.self?'mage':x.c,sp=x.self?1:x.sp;if(!p||p.n!==x.n||used.has(p.i)){p=W.P.find(z=>!used.has(z.i)&&z.L>=40&&z.c===c)||W.P.find(z=>!used.has(z.i)&&z.L>=40)}used.add(p.i);const cc=p.c;if(cc!==c)sp=TREE[cc].findIndex(t=>(t.role||'dps')===(TREE[c][sp]?.role||'dps'));p.skill=.68;
        T.push({p,m:{},lv:40,role:TREE[cc][sp]?.role||'dps',tree:sp,eq:outfit(gear,cc,sp).eq,practice:master})}
      const lead={...T[0],command:70,tactics:70,teamwork:.3};
      for(let j=0;j<m;j++){const R=mkRng(7000+j*131+i*17),x=khAutoFight(W,T,dg,boss,lead,R,h);res.off.push([x.win?1:0,Math.round(x.seconds),x.left,x.why])}}}
  const avg2=(a,k)=>+(a.reduce((s,x)=>s+x[k],0)/a.length).toFixed(2);const why={};for(const x of res.off)if(!x[0])why[x[3]]=(why[x[3]]||0)+1;
  out(JSON.stringify({dg,boss,h:res.h,gear,realWin:avg2(res.real,0),realT:avg2(res.real,1),realN:res.real.length,offWin:avg2(res.off,0),offT:avg2(res.off,1),why:Object.entries(why).sort((a,b)=>b[1]-a[1]).slice(0,2)}));
}catch(e){out(JSON.stringify({dg,boss,h,err:String(e.stack||e).slice(0,300)}))}}
