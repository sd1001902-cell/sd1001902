'use strict';
// node tests/posts-ridge-paths.cjs [index.html] [每章抽几个点]
// 幽都山、涿鹿任意站得住的地方抽样，用真带路走到当前据点的 NPC 或怪窝。四分之一专抽贴着岩壁的死角。
const {run}=require('./posts-lib.cjs')(process.argv[2]);
run(async count=>{
  const settle=async()=>{for(let i=0;i<40;i++)await Promise.resolve()};
  boot();SND_ON=false;SAVE.set.snd=0;FDT=TICK;localStorage.setItem('kh_party05_tut_field','1');
  const {QL:L,Posts:P,QWild:W}=Ridge,gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  let hop=0;
  for(const [zone,lv] of [['youshan',20],['zhuolu',30]]){
    SAVE.chars.length=0;G=null;const ch=newChar('seal','human','hunter','丁');ch.lv=lv;addChar(ch);enterCity();await settle();
    assert(await Journey.warp(zone));await settle();
    const chain=KhPosts.chain(zone,CH);if(!chain.length){console.log(zone+' 名册是空的，跳过');continue}
    const geo=Ridge.QGeo,rnd=mkRng(1231),w=zone==='youshan'?9200:9580,lost=[];let corner=0,npc=0,nest=0,most=0;
    khSetMode(0);
    for(let n=0;n<count;n++){
      const tight=n%4===3;let x,y;
      if(zone==='youshan'&&n===0){x=1681;y=-2671}      // 测速时真卡住过的那一点
      else do{x=(rnd()-.5)*w;y=(rnd()-.5)*8160}while(!geo.free(x,y)||tight&&geo.landing(x,y));
      if(tight)corner++;
      const i=n%chain.length,waves=chain[i].waves,k=rnd()*waves.length|0,job=n%2?waves[k].jobs.find(j=>['kill','boss','pick','look'].includes(j.k)&&j.trip!=='cloud'):null;      // 云上的不在这张图里
      CH.posts[zone]={i,w:k,on:job?1:0,route:1,n:{},...(job?{at:job.id}:{})};
      const p=G.player;Object.assign(p,{x,y,px:x,py:y,hp:p.hpMax,mx:0,my:0});
      L.cancel();G.ridge.packKey='';let goal;
      if(job){nest++;goal=job.k==='kill'?P.brood(P.view().at)[0].home:P.at(job.at)}else{npc++;goal=P.at(chain[i].npc.at)}
      let done=false;
      const ok=L.nav(goal,'测试',40,()=>{done=true}),d=Math.hypot(p.x-x,p.y-y);if(d>1){hop++;most=Math.max(most,d)}
      if(!ok&&!done){lost.push([x|0,y|0,'没有路',job?.id||chain[i].id]);continue}
      for(let t=0;t<4200&&!done;t++){
        if(t%30===0)for(const e of G.units.filter(e=>e.team===1))W.drop(G,e);
        G.ridge.wild.check=G.t+9;NOW+=TICK;const was=gap(p,goal);tickG(G);G.ev.length=0;
        if(!G.ridge.road&&!done)break;
      }
      if(!done||gap(p,goal)>90)lost.push([x|0,y|0,'停在',p.x|0,p.y|0,job?.id||chain[i].id])
    }
    console.log(zone,'抽',count,'点（死角',corner,'）　走去找人',npc,'去怪窝和采集',nest,'　没走到',lost.length,'　脱困最远挪',Math.round(most),lost.slice(0,8).map(a=>a.join()).join(' | '));
    if(lost.length)process.exitCode=1
  }
},Number(process.argv[3])||500).catch(e=>{console.error(e.stack||e);process.exitCode=1});
