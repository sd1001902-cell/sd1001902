'use strict';
// node tests/zhuolu-seams.cjs index.html
// 试玩回报的落点。地名按最近站点判定，不以画板边界代替可走范围。
const sandbox=require('./world-sandbox.cjs');
async function suite(){
 boot();SND_ON=false;SAVE.set.snd=0;localStorage.setItem('kh_party05_tut_field','1');
 const ch=newChar('seal','human','hunter','骑行复测');ch.lv=35;ch.ridgeV1={id:'g11',main:20,mode:0,last:{g:{id:'g11'}}};
 assert(addChar(ch));assert(await Ridge.QL.enter('zhuolu',true));
 const {Zhuolu:z,QGeo:q,QPts:pts,QL:l}=Ridge;
 function pixel(u,v){return {x:pts.g10.x+(u-876)/1.53,y:pts.g10.y+(v-1394)/.9486}}
 const start=l.spawn('g11');
 for(const [u,v] of [[3789,301],[3790,251],[3876,347]]){
  const a=pixel(u,v);assert(!q.free(a.x,a.y),'旧树杈仍可停留 '+u+','+v);
  assert(!q.clear(start.x,start.y,a.x,a.y));
 }
 for(const [id,x,y] of [['g01',-2960,3258],['g10',-1456,897],['g11',860,-790]]){
   assert(q.free(x,y),'旧绿地不能以封路处理 '+id);
   const p=l.spawn(id),path=q.path(p.x,p.y,x,y);assert(path.length&&Math.hypot(path.at(-1).x-x,path.at(-1).y-y)<1,id+' 外围失联');
 }
 let count=0;
 const all=Object.values(pts).filter(p=>p.id[0]==='g');
 for(let y=-4064;y<=4080;y+=48)for(let x=-4768;x<=4784;x+=48){
  const near=all.reduce((a,b)=>(x-b.x)**2+(y-b.y)**2<(x-a.x)**2+(y-a.y)**2?b:a);
  if(!z.zones.has(near.id)||!q.free(x,y))continue;
  for(const dx of [-520,0,520])for(const dy of [-286,0,286])assert(z.covers(x*.85+dx,y*.527+dy),near.id+' 镜头超出高清层 '+[x,y,dx,dy]);
  count++
 }
 let posts=0;
 for(const post of G.ridge.wild.posts.filter(s=>z.zones.has(s.id))){
  for(const p of post.route){
   assert(q.free(p.x,p.y)&&z.covers(p.x*.85,p.y*.527),'巡逻点越界 '+post.id);
   posts++
  }
 }
 assert(z.zones.size===18&&count>27000&&posts>250);
 console.log('十八地边缘与原缺口通过 · '+count+' 处可走网格 × 9 视口采样，'+posts+' 个巡逻点');
}
sandbox(suite).catch(e=>{console.error(e.stack);process.exitCode=1});
