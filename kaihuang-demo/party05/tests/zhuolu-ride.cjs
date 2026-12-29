'use strict';
// node tests/zhuolu-ride.cjs index.html
// 逐区从安全点启程。采样只用来选导航目标，不写角色位置或速度。
// 骑行只测连通性、移动和碰撞。画面是否吻合、实战和遮挡另用浏览器验收。
const sandbox=require('./world-sandbox.cjs');
async function suite({startAt,stopAt}){
  boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
  localStorage.setItem('kh_party05_tut_field','1');
  const ch=newChar('seal','human','hunter','涿鹿巡骑');
  ch.lv=40;ch.ridgeV1={id:'g01',main:40,mode:0,last:{g:{id:'g01'}}};
  assert(addChar(ch));assert(await Ridge.QL.enter('zhuolu',true));
  assert(khMountClaimable(CH,'horse')&&khSaveRide(G,'horse',true));
  assert(khMountOwned(CH,'horse')&&khRideOf(CH)==='horse');

  // 与 QNear 一致，按最近地名划区。沿实体和地名边界把探测半径缩至 24。
  const {QL:L,QPts:pts,QGeo:geo}=Ridge;
  const {sites,lim:{x0,y0,x1,y1}}=L.region(G);
  const areas=Object.fromEntries(sites.filter(p=>Number(p.id.slice(1))>=startAt&&Number(p.id.slice(1))<=stopAt).map(p=>[p.id,[]])),step=16;
  assert.equal(Object.keys(areas).length,stopAt-startAt+1);
  function nearest(x,y){
    let best,score=Infinity;
    for(const q of sites){
      const d=(q.x-x)**2+(q.y-y)**2;
      if(d<score){score=d;best=q.id}
    }
    return best;
  }
  // 与地图四周的 15 单位安全间距对齐，逐行折返扫过整片世界。
  const offsets=[[step,0],[-step,0],[0,step],[0,-step],[step,step],[-step,step],[step,-step],[-step,-step]];
  let row=0;
  for(let y=y0+15;y<=y1-15;y+=step){
    const stripe=[];
    for(let x=x0+15;x<=x1-15;x+=step){
      const id=nearest(x,y);
      if(!areas[id]||!geo.free(x,y))continue;
      const edge=offsets.some(([u,v])=>!geo.free(x+u,y+v)||nearest(x+u,y+v)!==id);
      stripe.push({id,x,y,edge,r:edge?24:56});
    }
    if(row++%2)stripe.reverse();
    for(const q of stripe)areas[q.id].push(q);
  }

  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const pos=a=>Math.round(a.x)+','+Math.round(a.y);
  const bucket=q=>Math.floor(q.x/96)+256*Math.floor(q.y/96);
  const incomplete=[];
  for(const [id,probes] of Object.entries(areas)){
    assert(probes.length>1000,'采样不足 '+id);
    L.setup(id);
    // 让敌人离场并停止刷新，不让围猎、寻仇和任务停顿掩盖地形卡点。
    for(const e of G.units)if(e.team===1)L.state.eliteNext[e.mob]=Number.MAX_SAFE_INTEGER;
    G.units=G.units.filter(e=>e.team!==1);
    G.ridge.wild.posts=[];
    const p=G.player,start=L.spawn(id);
    assert(dist(p,start)<1&&khRider(G,p)==='horse');
    const failures=[],path=[],cells=new Map();
    let legs=0,travel=0,boost=0,maxStall=0;
    function record(){
      assert(p.alive&&!KH_FAULT.open&&SCREEN==='play'&&G.player===p&&khRider(G,p)==='horse',id+' 运行异常 '+pos(p));
      assert(geo.free(p.x,p.y),id+' 骑入禁行区 '+pos(p));
      const prev=path.at(-1);
      if(prev){
        const d=dist(prev,p),speed=khRideSpeed(G,p); // 猎人号角还能再加速 8%
        assert(d<=p.spd*1.6*1.08*TICK+.01,id+' 异常位移 '+pos(p)+' '+d);
        assert(geo.clear(prev.x,prev.y,p.x,p.y),id+' 越过实体 '+pos(prev)+'→'+pos(p));
        if(speed===1.6&&d>p.spd*TICK*1.08+.1)boost++;
        travel+=d;
      }
      const v={x:p.x,y:p.y},k=bucket(p);
      if(!cells.has(k))cells.set(k,[]);
      cells.get(k).push(v);path.push(v);
    }
    // 隔着岩壁从另一侧路过不算覆盖，必须在同一可见面接近目标。
    function gap(q){
      const k=bucket(q);
      let best=Infinity;
      for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){
        const list=cells.get(k+j*256+i);
        if(!list)continue;
        for(const v of list){
          const d=(v.x-q.x)**2+(v.y-q.y)**2;
          if(d<best&&d<=96*96&&geo.clear(q.x,q.y,v.x,v.y))best=d;
        }
      }
      return Math.sqrt(best);
    }
    function ride(q){
      const target=geo.snap(q.x,q.y);
      if(dist(p,target)<20)return;
      legs++;
      L.nav(q,id,7);
      if(!G.ridge.road?.length){failures.push('寻路失败 '+pos(p)+'→'+pos(target));return}
      let turns=0,stall=0;
      while(G.ridge.road){
        const prev=path.at(-1);
        NOW+=TICK;tickG(G);metaEvents();drainEvents(G);G.ev.length=0;
        record();
        stall=dist(prev,p)<.1?stall+1:0;
        maxStall=Math.max(maxStall,stall);
        if(stall>85||++turns>3600)throw Error(id+' 卡住 '+pos(p)+'→'+pos(q));
      }
      if(dist(p,target)>10)failures.push('提前停下 '+pos(p)+'→'+pos(target));
    }
    record();
    for(const q of probes)if(gap(q)>q.r)ride(q);
    ride(start);
    if(dist(p,start)>=20)failures.push('未能回到出发点 '+pos(start));
    const misses=[];
    let worst=0,border=0,edges=0;
    for(const q of probes){
      const d=gap(q);
      if(q.edge)edges++;
      if(d>q.r){misses.push(pos(q)+' 距最近骑迹 '+d.toFixed(1));continue}
      worst=Math.max(worst,d);
      if(q.edge)border=Math.max(border,d);
    }
    assert(boost>0&&travel>1000&&legs>10,'没有真实骑乘 '+id);
    console.log(pts[id].n,JSON.stringify({probes:probes.length,edges,legs,ticks:path.length-1,boost,maxStall,
      travel:Math.round(travel),maxGap:+worst.toFixed(2),edgeGap:+border.toFixed(2),misses:misses.length,failures:failures.length}));
    if(failures.length||misses.length){
      incomplete.push(id);console.error(id,failures.slice(0,12),misses.slice(0,25));
    }
  }
  assert(!incomplete.length,'未完成巡骑 '+incomplete.join('、'));
}
// 可并行分批，默认仍检查十八个完整区域。
const startAt=Number(process.argv[3]||1),stopAt=Number(process.argv[4]||18);
if(!Number.isInteger(startAt)||!Number.isInteger(stopAt)||startAt<1||stopAt>18||startAt>stopAt)throw Error('无效区域范围');
sandbox(suite,{startAt,stopAt}).catch(e=>{console.error(e.stack);process.exitCode=1});
