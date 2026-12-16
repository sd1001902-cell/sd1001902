/* 人物融合版。绘制仅消费现有 look 与 pose，不向角色、装备或存档回写数据。
   各职业在原稿坐标中拼装，脚底 (0,0)，鞍点 (0,-96)。 */
const KH_FUSION=(()=>{
/* @include art/fusion/brush.js */
/* @include art/races.js */
/* @include art/fusion/locals.js */
/* @include art/fusion/portrait.js */
/* @include art/fusion/plate.js */
/* @include art/fusion/cloth.js */
/* @include art/fusion/leather.js */
/* @include art/fusion/npc.js */
/* @include art/fusion/relic.js */
  const clamp=n=>Math.max(0,Math.min(1,n));
  const mountLeg=look=>style(look).sy*96;
  function draw(c,x,y,look,o={}){
    const M=style(look),{sx,sy,paint,gear}=M;
    const t=o.t||0,move=clamp(o.mv||0),phase=o.ph||0,stride=Math.sin(phase)*move;
    const s=o.s||1,act=o.act?.k||'',p=act?clamp(o.act.p||0):0,riding=!!o.riding;
    const low=!o.portrait&&(!!o.battle&&s<2.35||typeof FX!=='undefined'&&FX.low);
    const pulse=Math.sin(p*Math.PI)**2,cut=act==='slash'?clamp((p-.32)/.2)*clamp((1-p)/.48):0;
    const lean=(riding?.036:0)+move*.051+cut*.11-(o.hit||0)*.23;
    const fx=gear?.fx||look.O.fx, rank=gear?.wpHi??look.O.hi??0;
    c.save();
    const h=FIG.h,prev=act?h.swapBrush(c):null;
    try{
      const A=Object.assign(brush(c,M),M,{time:t,move,phase,stride,riding,low,act,p});
      A.specialWeapon=(...args)=>relic(A,...args);
      c.translate(x,y);c.scale((o.dir||1)*s,s);
      if(!o.noShadow)A.E(0,.85,66*sx,16*sy,'rgba(0,0,0,.40)');
      if(act==='cast'&&pulse>.02)h.castRing(fx,pulse,t,look.B.sw,o.riding);
      c.save();
      c.translate(cut*(riding?1:3),-sy*(96+(riding?0:4*Math.abs(stride))));
      if(lean)c.rotate(lean);
      c.scale(sx,sy);c.translate(0,96);
      if(M.race==='qingqiu')foxTails(A,t);
      paint(A,M.rich('chest'),t,p,(hx,hy,rot)=>{
        A.part('');
        A.X(hx,hy,rot,()=>portrait(A,M.rich('head'),t,p));
        A.part('')
      });
      c.restore();
      if(act==='slash'&&p>.32&&p<.74)h.slashFx(fx,[25*sx,-145*sy],look.B.arm,Math.min(cut,clamp((.74-p)/.22)),p,rank);
      if(act==='cast'&&p>.62&&p<.82)h.castFx(fx,[72*sx,-137*sy],0,(p-.62)/.2,t,rank);
      if(act==='shoot'&&p>.51&&p<.73){
        const v=(p-.51)/.22;
        c.globalAlpha*=1-.65*v;c.translate(sx*98+v*70,-sy*136);
        A.part('');A.L('M-19 0H1M-4 -2L1 0L-4 2',rank?'#ffdb96':'#fff4cf',1.5)
      }
    }finally{if(act)h.swapBrush(prev);c.restore()}
  }
  // 大头像按头部取景，全身图为披风、长杖和耳尖留出余量。
  function frame(look,w,h,bust){
    const {sx,sy,race,role,rich}=style(look);
    if(bust){
      const high=race==='dwarf'?1.15:1, center=role==='rogue'?187:role==='hunter'?193:204;
      const pad=(role==='mage'&&!rich('head')||race==='qingqiu'?90:76)*high;
      const s=Math.min(w/(152*sx),h/(sy*(pad+69*high)));
      return {x:w/2-(role==='rogue'?12:5)*sx*s,y:h/2+(center+(pad-69*high)/2)*sy*s,s}
    }
    const s=Math.min(h*.87/Math.max(61,sy*298),w/Math.max(53,sx*(role==='mage'||role==='priest'?309:298)));
    return {x:w/2,y:h*.94,s}
  }
  return {draw,frame,mountLeg,local}
})();
