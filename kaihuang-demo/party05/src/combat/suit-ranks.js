/* 六件套表现层。只发送画面事件，不影响伤害或随机数。 */
const KH_V2_MOTIF={
  warrior:['gate','pillar','demon'],rogue:['kill','hydra','debt'],
  mage:['wings','dragons','drum'],hunter:['sun','herd','miasma'],
  warlock:['lampghost','abyss'],
  priest:['baize','veil','banner'],paladin:['lamp','dawn','sunwheel']
};
function khSuPulse(g,u,t,kind,extra){
  ev(g,Object.assign({k:'khSu',kind,key:khSuKey(u),u:u.id,t:t?.id||u.id,x:t?.x??u.x,y:t?.y??u.y,fx:u.x,fy:u.y},extra))
}
function khV2Proc(g,u,t,extra={}){
  const s=khSuState(u),tier=u.flags.khSu6;
  if(!tier)return;
  const kind=KH_V2_MOTIF[u.cls][+s.key.slice(-1)];
  s.fxUntil=g.t+(extra.dur||1.3);s.fxDur=extra.dur||1.3;
  khSuPulse(g,u,t,kind,{...extra,tier,title:KH_V2_SETS[s.key][tier-1][0]})
}
function khV2Gauge(u,value,max,label){
  const s=khSuState(u);
  if(!s.gauge)s.gauge={};
  const r=s.gauge;r.value=Math.max(0,Math.floor(value||0));r.max=max;r.label=label
}
