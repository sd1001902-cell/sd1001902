// 潜水：六片水下，各有一只首领和一件旧物，旧街里还有一只精英。据点最后一轮会带人下来，平时也随时能自己下来玩。
// 每样头一回给一份小礼。打没打过、捡没捡过记在 ch.qlV1.extras。
const QDive=(()=>{
 const s=()=>QL.state,near=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const relics=['漂流瓶','船匠尺','旧航牌','铜舌','龟纹石','灯芯'];
 const doors=[['reed',168,321],['shoal',477,293],['gate',432,202],['bamboo',108,333],['pool',450,255],['altar',437,225]];
 const returnTo=['reed','fog','gate','bamboo','pool','altar'],wells=returnTo.map(id=>QPts[id].n);
 // 编号与 tide.js 的遭遇一致，后面是记号摆在哪、打的时候怎么赢。
 const foes=[
  ['rescue',0,110,0,'赤鱬','它会直冲过来，看准方向往旁边让。'],
  ['wreck',1,110,0,'凿舱何罗鱼','游进青圈推开泄水窗，它就松口了。'],
  ['pearl',2,263,-126,'珠蟞鱼','打断它吐珠，或者引它把珠子吐到锈锁上。'],
  ['bell',3,110,0,'守钟人','钟响之前游进青圈，声浪打不到你。'],
  ['escort',4,110,0,'伏泉鳞兽','躲开脚下的泉眼，把浮标推回水流里。'],
  ['eel',5,60,-40,'守闸鳗','冲流来时躲进青圈，最后引它去撞闸链。'],
  ['anchor',2,-158,-136,'断桅客','先打断两条锚腕，再躲到断腕后面避墨。']
 ].map(([key,room,x,y,n,tip])=>({key,room,n,tip,x,y,lv:11+room*8/5|0,pt:()=>QDeep.point(room,x,y),book:key==='anchor'?key:'ql_'+key}));
 const door=i=>{const [id,x,y]=doors[i];return QL.smooth(id,x,y)};
 const relicAt=i=>QDeep.point(i,i%2?-393:371,i%3===0?-249:239);
 const room=()=>QDeep.at(G.player.x,G.player.y);
 const has=k=>!!s().extras[k];
 const shut=()=>{uiShow('');PAUSED=false;ACC=0;LAST=performance.now();if(G?.ql)QL.status()};
 // 一页纸的小问话。go 是大按钮，另一个是先不做。
 function ask(title,pic,text,go,fn,later='稍后'){
  QL.cancel();PAUSED=true;
  KhPlate.page(title,pic,'<div class="note">'+esc(text)+'</div>',[{t:go,big:1,fn:()=>{shut();fn()}},{t:later,fn:shut}]);
  khKeepRolling(shut)
 }
 function treat(key,lv,n){
  if(has(key))return;
  s().extras[key]=true;
  const a=gainXp(CH,mobXp(lv,lv)*3);
  CH.gold+=40;CH.pot=Math.min(POT_MAX,CH.pot+1);G.player.pot=CH.pot;
  if(a.up)onLevelUp();
  feed(n+(a.v?'　经验 +'+num(a.v):'')+'　金币 +40　药水 +1','#ffd766');sfx('quest');
  QL.status();QL.save()
 }
 function won(key){
  const f=foes.find(f=>f.key===key);if(!f)return;
  if(has(f.book))feed(f.n+' 又被你打倒了','#ffd766');
  else treat(f.book,f.lv,'击败'+f.n+(key==='anchor'?'　得到墨色气泡':''))
 }
 function challenge(f){
  ask(f.n,{view:1,cap:QDeep.names[f.room],seal:'首领'},f.tip+(has(f.book)?'':'头一回打赢有金币、药水和经验。'),'开打',()=>QTide.start(G,f.key))
 }
 const find=i=>treat('find'+i,11+i*2,'找到'+relics[i]);
 const foe=key=>foes.find(f=>f.key===key);
 const lampReady=()=>!has('lamp')&&relics.every((_,i)=>has('find'+i)),lampAt=()=>QL.smooth('village',391,262);
 // 站到跟前时给的按键。[字, 做什么]
 function button(p){
  if(G.ql.sub){
   const own=QPosts.deepKey(p);if(own)return own;
   const i=room();
   if(!has('find'+i)&&near(p,relicAt(i))<80)return ['捡起'+relics[i],()=>find(i)];
   const f=foes.find(f=>f.room===i&&near(p,f.pt())<85);
   if(f)return [(has(f.book)?'再战 ':'挑战 ')+f.n,()=>challenge(f)];
   return ['浮出 · '+wells[i],rise]
  }
  if(lampReady()&&near(p,lampAt())<90)return ['挂起掌灯人的船灯',()=>treat('lamp',18,'得到随身船灯')];
  for(let i=0;i<6;i++)if(near(p,door(i))<90)return ['潜入'+QDeep.names[i],()=>dive(i)];
  return null
 }
 function dive(i){
  if(QL.locked())return toast('脱离战斗后才能潜水');
  const first=!Object.keys(s().depths).length;
  QL.cancel();QL.save();
  return QL.jump('sub',QDeep.point(i,-210,62)).then(ok=>{if(ok&&first)toast('水里照样走、照样打，不用换气');return ok})
 }
 function well(i){
  if(s().depths[i]&&(G.ql.sub||near(G.player,door(i))>105))return dive(i);
  if(G.ql.sub)return QL.nav(QDeep.point(i),QDeep.names[i]);
  if(near(G.player,door(i))<105)return dive(i);
  QL.nav(door(i),QPts[doors[i][0]].n+'潜口')
 }
 function rise(){
  if(!G.ql.sub)return;
  if(QL.locked())return toast('先离开这场战斗');
  const id=returnTo[room()];
  QL.cancel();QL.save();return QL.jump(id)
 }
 function withdraw(){
  if(!G.player.alive)return;
  ask('离开这场战斗',{view:1,cap:G.ql.sub?QDeep.names[room()]:QPts[G.ql.id].n,seal:'撤回'},'已经做完的都算数，眼前这只要重新打。','撤到安全处',()=>{
    if(G.ql.sub)QTide.stop(G);
    QL.jump(G.ql.sub?returnTo[room()]:G.ql.id)
  },'接着打')
 }
 function beacon(c,pt,r,color,n=''){
  const [x,y]=W2S(pt.x,pt.y);if(x<-55||x>LW+55||y<-32||y>LH+78)return;
  c.save();c.translate(x,y);const t=.5+.5*Math.sin(G.t*3);
  c.strokeStyle=color;c.lineWidth=1.6;c.fillStyle=color+'33';c.beginPath();
  c.ellipse(0,0,r+t*3,r*.46+t,0,0,Math.PI*2);c.fill();c.stroke();
  if(n)txt(c,n,0,-24,'600 12px '+FONT,color,'center',3);
  c.restore()
 }
 function drawLamp(c,x,y){
   c.save();c.translate(x,y+2*Math.sin(G.t*2));const gl=c.createRadialGradient(0,0,1,0,0,26);gl.addColorStop(0,'#ffdc75b5');gl.addColorStop(1,'#ffaa2800');c.fillStyle=gl;c.fillRect(-26,-26,52,52);
   c.fillStyle='#ffe8a1';c.beginPath();c.ellipse(0,0,5,8,0,0,Math.PI*2);c.fill();c.fillStyle='#a8733c';c.fillRect(-5,-8,10,2);c.fillRect(-5,6,10,2);c.restore()
 }
 function floor(c,g){
  if(!g.ql.sub){
   if(g.ql.id==='village')drawLamp(c,...W2S(lampAt().x,lampAt().y));
   if(g.ql.id==='altar'){const a=QL.smooth('altar',432,197),[x,y]=W2S(a.x,a.y);drawLamp(c,x-24,y-9)}
   return
  }
  if(QTide.active(g))return;
  const i=room();
  if(!has('find'+i))beacon(c,relicAt(i),9,'#9afaff',near(g.player,relicAt(i))<260?relics[i]:'');
  for(const f of foes)if(f.room===i)beacon(c,f.pt(),13,has(f.book)?'#b9c7c2':'#ff956b',f.n);
  if(i===2)for(const dx of [-392,-247,-102]){const a=QDeep.point(2,dx,-348);drawLamp(c,...W2S(a.x,a.y))}
 }
 function show(c,g){
   const p=g.player,ink=has('anchor')&&g.ql.sub;
   if(!has('lamp')&&!ink)return;
   const [x,y]=W2S(p.x,p.y);if(has('lamp'))drawLamp(c,x+29,y-18);
   if(ink){c.save();c.strokeStyle='#a598ff';c.fillStyle='#343359b5';for(let i=0;i<7;i++){
     const f=(g.t*.55+i/7)%1;c.globalAlpha=1-f;c.beginPath();c.arc(x-20+Math.sin(i+g.t*3)*8,y-10-f*54,2+i%3,0,Math.PI*2);c.fill();c.stroke()}c.restore()}
 }
 // 潜水页每格的小字
 const note=i=>{
  const f=foes.filter(f=>f.room===i),beat=f.filter(f=>has(f.book)).length;
  return '首领 '+beat+' / '+f.length+'　旧物 '+(has('find'+i)?'已找到':'未找到')
 };
 return {relics,doors,door,relicAt,has,find,foe,wells,room,button,dive,well,rise,withdraw,won,floor,show,note,ask}
})();
