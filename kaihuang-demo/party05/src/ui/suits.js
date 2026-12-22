/* 团本套装的画面和状态图标。只读内核报来的 khSu 事件（combat/suits.js），不改内核、不掷内核随机数。
   [光的颜色, 粒子, 跳出来的字, 声音, 圈的大小] */
const KH_SU_FX={
  guard:['255,220,150','gold','','',44],gate:['200,150,90','gold','狱门','shield',150],
  pillar:['255,190,110','gold','天柱倾','smash',120],
  demon:['255,80,60','red','战魔','taunt',90],second:['255,110,80','red','','swing',40],
  lamp:['255,210,120','gold','重泉灯','holy',150],dawn:['255,225,140','gold','日出','holy',150],
  sunwheel:['255,200,90','gold','日轮','holy',110],halo:['255,210,110','gold','','',60],
  twin:['170,220,255','cyan','','',30],sunready:['255,190,80','gold','落日就绪','bow',50],sun:['255,170,70','gold','落日','boom',110],
  bite:['240,170,90','gold','','',34],herd:['255,180,90','gold','','quake',80],
  boom2:['255,150,80','gold','','boom',95],miasma:['160,220,90','green','瘴起','boom',170],
  intent:['200,120,255','violet','杀意已满','',46],kill:['220,120,255','violet','夺命','smash',80],
  hydra:['130,220,110','green','九首','boom',120],fang:['130,220,110','green','','',36],
  marks:['190,150,255','violet','','swing',50],debt:['170,130,255','violet','影债','smash',110],
  baize:['190,255,220','green','白泽','holy',170],baizebeat:['190,255,220','green','','heal',150],
  veil:['170,235,255','cyan','天幕','shield',190],
  banner:['200,140,255','violet','招魂幡','holy',100],soul:['200,140,255','violet','','',34],
  embers:['255,175,80','gold','余烬','fire',95],wings:['255,130,60','red','燎原','fire',110],spark:['255,140,70','red','','',26],
  dragons:['150,225,255','cyan','冰夷','ice',150],drum:['205,170,255','violet','','shock',180]
};
function khSuFX(g,e){
  const row=KH_SU_FX[e.kind];if(!row||khSuCanvas.pulse(g,e))return;
  const P=g.player,t=e.t&&g.byId[e.t]||null,[rgb,col,label,sound,r]=row,x=e.x,y=e.y,z=t?utop(t)*.52:30;
  if(!khSuCanvas.full()){
    if(e.kind==='spark')for(const id of e.ids||[]){const b=g.byId[id];if(b)beam([x,y,z],[b.x,b.y,utop(b)*.5],rgb,.28)}
    if(e.kind==='twin'||e.kind==='sun'||e.kind==='herd')beam([e.fx,e.fy,36],[x,y,z],rgb,e.kind==='sun'?.5:.3);
    if(e.kind==='dragons')for(const s of [-1,1])beam([x-170*s,y-90,20],[x+170*s,y+70,20],rgb,.55);
    if(e.kind==='pillar')beam([x,y,360],[x,y,0],rgb,.5);
    if((e.kind==='soul'||e.kind==='fang')&&P)beam([P.x,P.y,70],[x,y,z],rgb,.3);
    if(r)ring(x,y,r>90?20:10,r,r>90?.7:.35,rgb,r>90?5:2);
    burst(x,y,z,label?9:3,col,label?100:50,label?4:2,label?.6:.3,label?60:16)
  }else{
    // 仅留小范围命中反馈，大型图形在首领红圈下层绘制。
    if(label||e.kind==='guard'||e.kind==='boom2')ring(x,y,6,Math.min(r,37),.29,rgb,1.8);
    if(e.kind==='twin')beam([e.fx,e.fy,36],[x,y,z],rgb,.24);
    if(label||!['spark','fang','soul','baizebeat'].includes(e.kind))burst(x,y,z,label?5:2,col,51,3,.36,22)
  }
  if(khFxEnabled()&&['pillar','sun','debt','dragons'].includes(e.kind))FX.shake=Math.max(FX.shake,3);
  if(label)ftext(x,y,(t?utop(t):30)+15,label,'#ffd27a',14,{life:1.1});
  if(sound)sfx(sound,label?.6:.35)
}
// 主角状态栏：六件开着的倒计时、攒了几次、四件攒着的层数
function khSuStates(g,u){
  if(!khSuOn(g,u)||!u.khSu)return [];
  const s=u.khSu,v=KH_SU_V[s.key],[a,at,b,bt]=KH_SUIT[s.key],six=u.flags.khSu6,four=u.flags.khSu4,out=[];
  const ic=SK[u.sk[SK_SLOTS]]?.ic||'gem';
  if(six){
    const d=khSuSixText(s.key,six),on=s.until>g.t;
    if(s.hold)out.push({k:'khSuReady',n:b+' · 可释放',ic,good:true,badge:'!',t:s.release-g.t,T:6,d:KH_SU_STORE[s.hold].map(id=>SK[id].n).join('、')+'可提前开启，到时自动开启。'+d});
    else if(on)out.push({k:'khSu6',n:'套装 · '+b,ic,good:true,t:s.until-g.t,T:v.dur||8,d});
    else if(s.kill||s.sun)out.push({k:'khSu6',n:'套装 · '+b,ic,good:true,badge:'!',d});
    else if(s.n>0&&v.need)out.push({k:'khSu6n',n:'套装 · '+b,ic,good:true,st:s.n,stk:1,d:'攒了 '+s.n+'/'+v.need+'。'+d});
  }
  if(four){
    const n=s.quick||s.chain&&g.t-s.last<=3&&s.chain||s.marks||s.soul||0;
    if(n>0)out.push({k:'khSu4',n:'套装 · '+a,ic:'gem',good:true,st:n,stk:1,d:at(v,KH_SU_K[four])});
  }
  return out
}
