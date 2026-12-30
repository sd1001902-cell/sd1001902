// 泽里的 AI 旅人。只有名字、职业和一句去向，没有等级、经验和装备，头像框就不写那几行。邀请是换上同职业的同伴。
const QMates=(()=>{
 const s=()=>QL.state;
 const goals={bridge:'我在等船，准备去芦荡钓鱼。',village:'听说水下旧街里还藏着老物件，你去找过吗？',altar:'我想进凶水泽，正缺一位同伴。'};
 let guest='';
 function folk(n){
  const name=n.n.split(' · ')[0],job=QClasses[n.recruit],here=QPts[n.home].n;
  const mate=()=>!!s().mates&&s().mateClass===n.recruit&&(!guest||guest===n.id);
  const lines=[n.goal,'我是'+job+'，可以陪你探索和作战。','我就在'+here+'，想好了再来找我。'].filter(Boolean);
  let said=-1;
  return {id:n.id,name,cls:job,line:n.goal||'',look:()=>n.L,pos:()=>[n.x,n.y],alive:()=>!!G?.npcs?.includes(n),
   act:()=>'在'+here,rows:()=>[['所在',here,1],['邀请后','可以陪你探索和作战',1]],mate,
   why:()=>QL.locked()?'战斗中':'',label:()=>mate()?'结束同行':'邀请同行',
   join(){
    if(QL.locked())return toast('等待双方脱战再邀请');
    const out=mate(),{x,y}=G.player,info=MateCard.info;
    s().mates=!out;s().mateClass=out?'':n.recruit;guest=out?'':n.id;
    QL.cancel();QL.setup(G.ql.id,{x,y});toast(name+(out?'已离队':'加入了队伍'));
    // 换同伴会重铺一遍野外，人还站在原处，头像框接着用。
    const again=G.npcs.find(a=>a.id===n.id);if(again)MateCard.open(folk(again),info)
   },
   talk(){n.face=G.player.x<n.x?PI:0;said=(said+1)%lines.length;return lines[said]}}
 }
 // 点人：旅人打开头像框，发任务的人走过去说话。
 function meet(p){
  if(G.ql.sub)return false;
  const z=VIEW.z,n=G.npcs.filter(n=>n.recruit||n.post).map(n=>[n,...W2S(n.x,n.y)]).filter(([,x,y])=>Math.abs(p.x-x)<=28&&p.y<=y+10&&p.y>=y-100*z)
    .sort((a,b)=>Math.hypot(p.x-a[1],p.y-a[2]+36)-Math.hypot(p.x-b[1],p.y-b[2]+36))[0]?.[0];
  if(!n)return false;
  sfx('click',.5);
  if(n.post)return QPosts.visit(n);
  MateCard.open(folk(n));return true
 }
 function spawn(g){
  for(const n of g.npcs)if(n.n.endsWith(' · AI')){
    n.recruit=QFolk[n.home][Number(n.id.split('_')[1])][3];n.goal=goals[n.home];n.mark='＋'
  }
 }
 const button=p=>{
  const n=G.npcs.find(n=>n.recruit&&Math.hypot(p.x-n.x,p.y-n.y)<93);
  return n?['邀请 · '+n.n.split(' · ')[0],()=>MateCard.open(folk(n),true)]:null
 };
 return {meet,spawn,button}
})();
