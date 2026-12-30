/* 人物融合版。绘制仅消费现有 look 与 pose，不向角色、装备或存档回写数据。
   各职业在原稿坐标中拼装，脚底 (0,0)，鞍点 (0,-96)。 */
const KH_FUSION=(()=>{
/* @include art/fusion/wear.js */
/* @include art/fusion/dress-effects.js */
/* @include art/fusion/insignia.js */
/* @include art/fusion/brush.js */
/* @include art/fusion/suits.js */
/* @include art/fusion/gait.js */
/* @include art/fusion/motion.js */
/* @include art/races.js */
/* @include art/fusion/identity.js */
/* @include art/fusion/locals.js */
/* @include art/fusion/portrait.js */
/* @include art/fusion/plate.js */
/* @include art/fusion/warlock-suits.js */
/* @include art/fusion/warlock.js */
/* @include art/fusion/cloth.js */
/* @include art/fusion/leather.js */
/* @include art/fusion/npc.js */
/* @include art/fusion/relic.js */
  const clamp=n=>Math.max(0,Math.min(1,n));
  const mountLeg=look=>style(look).sy*96;
  // 蹬环在每种靴子的局部坐标里收口，随脚跟转，不靠人物身高估算。
  function stirrup(A,x,y){
    const {c,L,P,low}=A,trim=A.saddle?.trim||'#deb566';
    A.part('');c.save();c.translate(x,y);
    const rim='M-14 -11L-13 0Q-1 3 14 0L13 -8';
    L(rim,'#221820',6);L(rim,trim,2.8);
    if(!low){
      L('M-10 0L3 1','#fff2c5',1.5);
      P('M-18 -12L-14 -17 -10 -12 -14 -6Z',trim,'#39202a',1.75);
    }
    c.restore();A.part('feet')
  }
  function draw(c,x,y,look,o={}){
    const M=style(look),{sx,sy,paint,gear}=M;
    const t=o.t||0,move=clamp(o.mv||0);
    const ground=move>0&&M.heroFace&&!o.riding&&!o.qsw?.swim&&!look.skyHarness&&o.act?.skill!=='h_roll';
    const gait=ground?heroGait(M,o,move):null;
    const phase=gait?gait.phase:o.ph||0,stride=gait?gait.stride:Math.sin(phase)*move;
    const s=o.s||1,act=o.act?.k||'',p=act?clamp(o.act.p||0):0,riding=!!o.riding;
    const low=!o.portrait&&(!!o.battle&&s<2.35||typeof FX!=='undefined'&&FX.low);
    const skill=o.act?.skill||'',charging=!!o.act?.charging;
    const effects=o.effects!==false&&(!o.battle||!o.passive||!(typeof FX!=='undefined'&&FX.low));
    const fx=gear?.fx||look.O.fx;
    const ring=act==='cast'&&effects&&!o.act.preview?Math.sin(p*Math.PI)**2:0;
    c.save();
    const h=FIG.h,prev=act?h.swapBrush(c):null;
    try{
      const A=Object.assign(brush(c,M),M,{gait,identity:M.heroFace||look.identity||wildFaces[look.cls],time:t,move,phase,stride,riding,low,act,p,skill,effects,charging,portrait:!!o.portrait});
      if(riding)A.saddle=o.riding;
      A.specialWeapon=(...args)=>relic(A,...args);
      c.translate(x,y);c.scale((o.dir||1)*s,s);
      if(!o.noShadow)A.E(0,.85,66*sx,16*sy,'rgba(0,0,0,.40)');
      if(ring>.02)h.castRing(fx,ring,t,look.B.sw,o.riding);
      if(o.work){
        A.work=o.work;
        if(A.wet){A.wet.lean+=o.work.lean*.55;gesture(A,o.hit)}
        else o.work.spine(A)
      }else gesture(A,o.hit);
      if(M.race==='qingqiu')foxTails(A,t);
      // 染色会复制一份外观，只有换成另一件披风才收起套装背饰。
      A.specialCape=look.ksCape||A.mantle&&!(gear?.real&&gear.real.back?.id!==gear.back?.id);
      if(A.silkDress){
        A.specialCape=true;train(A)
      }else{
        if(A.mantle)suitBack(A);
        if(look.ksCape)ksMantle(A);
        else if(orangeMantle(A))A.specialCape=true;
        else if(!A.specialCape&&A.stage('back'))streamers(A);
      }
      paint(A,M.rich('chest'),t,p,(hx,hy,rot)=>{
        A.part('');
        if(A.silkDress){panel(A);collar(A,hx,hy)}
        else if(A.form.shoulder)suitPauldrons(A,hx,hy);
        else if(A.rank)regalia(A,hx,hy);
        if(A.work)rot+=A.work.nod;
        if(A.wl){wlSuitRobe(A);wlMarks(A,hx,hy)}
        A.X(hx,hy,rot,()=>portrait(A,M.rich('head'),t,p));
        A.part('')
      });
      if(A.work)A.work.workHands(A);
      if(act){
        A.part('');followThrough(A)
      }
    }finally{if(act)h.swapBrush(prev);c.restore()}
  }
  // 大头像按头部取景，全身图为披风、长杖和耳尖留出余量。
  function frame(look,w,h,bust){
    const {sx,sy,race,role,rich,form,mantle,silkDress}=style(look);
    if(bust){
      const high=race==='dwarf'?1.15:1, center=role==='rogue'?187:role==='hunter'?193:204;
      const pad=(form.head||silkDress?118:look.sex&&look.cls.startsWith('e_')?94:role==='mage'&&!rich('head')||race==='qingqiu'?90:look.identity?.back===2?84:76)*high;
      const s=Math.min(w/((silkDress?186:152)*sx),h/(sy*(pad+69*high)));
      return {x:w/2-(role==='rogue'?12:5)*sx*s,y:h/2+(center+(pad-69*high)/2)*sy*s,s}
    }
    const s=Math.min(h*.87/Math.max(61,sy*(form.head||mantle||silkDress?334:298)),w/Math.max(53,sx*(silkDress?354:role==='mage'||role==='priest'?309:298)));
    return {x:w/2,y:h*.94,s}
  }
  return {draw,frame,mountLeg,local,companion,progress,dressGlow,wlStaffIcon,wlSuit}
})();
