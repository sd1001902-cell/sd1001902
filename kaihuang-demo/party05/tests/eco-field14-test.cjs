'use strict';
// node tests/eco-field14-test.cjs index.html。正式构建，隔离内存角色，无远端请求。
const sandbox=require('./world-sandbox.cjs');
async function run(){
  boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;
  localStorage.setItem('kh_party05_tut_field','1');
  const ch=newChar('seal','human','hunter','寻迹客');
  ch.lv=35;lvLearn(ch);assert(addChar(ch));
  const mod=khEco.get('field14'),ids=new Set(),count={};
  assert(mod?.nodes&&mod.draw);
  const skills=['mine','herb','wood','fish'];
  let legs=0,banks=0,painted=0;
  function listFor(g,size){
    const list=khEco.nodes(g);
    assert.equal(list.length,size);assert.equal(list,mod.nodes(g));
    assert.equal(list,khEco.nodes(g),'同一场景反复访问须返回同一张表');
    for(const n of list){
      assert(/^field14(pine|peach|waste|hollow|g\d\d)\d\d$/.test(n.id)&&!ids.has(n.id),n.id);
      ids.add(n.id);
      assert(skills.includes(n.skill)&&[1,4].includes(n.tier)&&khEco.catalog[n.skill+n.tier],n.id);
      count[n.skill+n.tier]=(count[n.skill+n.tier]||0)+1;
      assert([n.x,n.y,n.dx,n.dy].every(Number.isFinite),n.id);
      const offset=Math.hypot(n.dx,n.dy*KY);
      if(n.skill==='fish'){assert(offset>=20&&offset<90,n.id);banks++}
      else assert.equal(offset,0);
      for(const o of list)if(n!==o)
        assert(Math.hypot(n.x-o.x,(n.y-o.y)*KY)>130,n.id+' 过近 '+o.id);
    }
    return list;
  }
  function route(id,path,clear,from,to){
    for(const [a,b] of [[from,to],[to,from]]){
      const steps=path(a,b);assert(steps.length,id+' 无路');
      let prev=a;
      for(const p of steps){assert(clear(prev,p),id+' 路线穿墙');prev=p}
      assert(Math.hypot(prev.x-b.x,prev.y-b.y)<1e-5,id+' 目标被吸附到别处');
      legs++;
    }
  }
  function paint(list){
    const saved=JSON.stringify([ch,G.player.x,G.player.y,G.t,G.tick,list]);
    const rand=Math.random,rnd=G.rnd,cam={...CAM},low=FX.low;
    let highCost=0,lowCost=0,calls=0,depth=0;
    const c=new Proxy({globalAlpha:1,save(){depth++},restore(){assert(depth>0);depth--;this.globalAlpha=1}},{
      get(obj,key){
        if(key in obj)return obj[key];
        return (...args)=>{
          assert(args.every(Number.isFinite),'非法画布坐标 '+key);
          if(key==='ellipse')assert(args[2]>0&&args[3]>0);
          calls++;
        }
      }
    });
    try{
      Math.random=G.rnd=()=>{throw Error('不得消费随机数')};
      CAM.x=CAM.y=-1e7;mod.draw(c,G);assert.equal(calls,0,'视野外应完全裁剪');
      for(const n of list){
        CAM.x=n.x;CAM.y=n.y;
        calls=0;FX.low=false;mod.draw(c,G);assert(calls>0,n.id+' 无地表笔触');
        highCost+=calls;painted++;
        calls=0;FX.low=true;mod.draw(c,G);lowCost+=calls;
        assert.equal(depth,0,n.id+' 画布状态泄漏');
      }
      assert(lowCost<highCost,'低画质须减少绘制');
    }finally{
      Math.random=rand;G.rnd=rnd;Object.assign(CAM,cam);FX.low=low;
    }
    assert.equal(JSON.stringify([ch,G.player.x,G.player.y,G.t,G.tick,list]),saved);
  }
  function exclude(g){
    assert.equal(mod.nodes(g).length,0);
    mod.draw(new Proxy({},{get(){throw Error('无关场景不应绘制')}}),g);
  }
  for(const z of ['bell','sun','unknown'])exclude({kind:'field',pine:{zone:z,K:2.2,KY:2.2/KY}});
  exclude(null);
  for(const [zone,size] of Object.entries({pine:10,peach:10,waste:24,hollow:12})){
    if(zone==='hollow')ch.southV1.story.i=12;
    const m=DT.maps[zone];South.enter(zone,m.points[m.start]);
    const d=G.pine,origin={x:d.p.x,y:d.p.y};
    assert.equal(d.zone,zone);
    const list=listFor(G,size);
    for(const skill of skills)assert(list.some(n=>n.skill===skill&&n.tier===1),zone+' 缺 '+skill);
    const mask=zone==='hollow'?null:SouthLayouts.get(zone,m.points);
    for(const open of zone==='hollow'?[false,true]:[false]){
      if(zone==='hollow')DT.hollowBridge(open);
      for(const n of list){
        assert(n.id.startsWith('field14'+zone)&&n.tier===1);
        const p={x:n.x/d.K,y:n.y/d.KY};
        assert(DT.free(zone,p.x,p.y),n.id+' 脚点');
        if(mask)assert(!mask.nearRoad(p.x,p.y,1)&&!mask.wet(p.x,p.y,0),n.id);
        for(const q of Object.values(m.points).concat(d.story.residents()))
          assert(Math.hypot(p.x-q.x,p.y-q.y)>36,n.id+' 遮挡交互');
        if(n.skill==='fish'){
          const x=(n.x+n.dx)/d.K,y=(n.y+n.dy)/d.KY;
          assert(!DT.free(zone,x,y)&&(!mask||mask.wet(x,y,-2)),n.id+' 未落水');
        }
        route(n.id,(a,b)=>DT.path(zone,a,b),(a,b)=>DT.clear(zone,a,b),origin,p);
      }
    }
    paint(list);
    for(const key of ['voyage','loadingHollow'])exclude({...G,pine:{...d,[key]:true}});
    for(const kind of ['arena','bg','dungeon'])exclude({...G,kind});
    exclude({...G,ks:true});exclude({...G,ql:{}});
    South.enter(zone,m.points[m.start]);assert.equal(khEco.nodes(G),list);
  }
  assert(await Ridge.QL.enter('zhuolu',true));
  const geo=Ridge.QGeo,north=listFor(G,55);
  for(const skill of skills)for(const tier of [1,4])
    assert(north.some(n=>n.skill===skill&&n.tier===tier),'涿鹿缺 '+skill+tier);
  // 在原画上逐岸核对的水面。独木丘河道与金穗海共用连续地形索引。
  const channels={g02:[0],g05:[0,1],g06:[0],g10:[3],g11:[2],g12:[0],g13:[0],g14:[0],g15:[1,0]};
  function inside(poly,x,y){
    let hit=false;
    for(let i=0,j=poly.length-2;i<poly.length;j=i,i+=2){
      const x1=poly[i],y1=poly[i+1],x2=poly[j],y2=poly[j+1];
      if((y1>y)!==(y2>y)&&x<x1+(x2-x1)*(y-y1)/(y2-y1))hit=!hit;
    }
    return hit;
  }
  for(const id of Object.keys(Ridge.QPts).filter(k=>k[0]==='g')){
    Ridge.QL.setup(id);assert.equal(G.ridge.id,id);
    assert.equal(khEco.nodes(G),north,'地名交界不可切表');
    const local=north.filter(n=>n.id.startsWith('field14'+id)),origin=Ridge.QL.spawn(id);
    assert(local.length>=3,id);
    for(const n of local){
      assert(geo.free(n.x,n.y)&&geo.landing(n.x,n.y),n.id);
      assert(Math.hypot(n.x-origin.x,(n.y-origin.y)*KY)>70,n.id+' 遮挡出生点');
      if(n.skill==='fish'){
        const x=n.x+n.dx,y=n.y+n.dy,areas=Ridge.Zhuolu.zones.get(id==='g11'?'g10':id);
        assert(!geo.free(x,y)&&(id==='g15'?inside(areas[n.id.endsWith('01')?1:0],x,y):channels[id]?.some(i=>inside(areas[i],x,y))),n.id+' 鱼影未越岸');
      }
      route(n.id,(a,b)=>geo.path(a.x,a.y,b.x,b.y),(a,b)=>geo.clear(a.x,a.y,b.x,b.y),origin,n);
    }
  }
  paint(north);
  exclude({...G,ridge:{...G.ridge,sub:true}});
  exclude({...G,zone:{id:'youshan'}});
  exclude({...G,zone:{id:'marsh'},ridge:null,ql:{}});
  assert.equal(banks,21);assert.equal(ids.size,111);assert.equal(legs,246);assert.equal(painted,ids.size);
  assert(!KH_FAULT.open);
  console.log('eco-field14 OK',JSON.stringify({sites:ids.size,legs,banks,painted,count}));
}
sandbox(run).catch(e=>{console.error(e.stack?.slice(-1500)||e);process.exitCode=1});
