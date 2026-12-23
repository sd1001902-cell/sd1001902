/* 天赋橙装只读战斗事件。入队时冻结射线和命中坐标，移动、切目标不会改变已射出的方向。
   地面提示先绘制，空中轮廓在有首领预警时也让到预警下方。渲染不写角色和技能状态。 */
/* @include render/orange-magic.js */
/* @include render/orange-guard.js */
/* @include render/orange-hunt.js */
const khOrCanvas=(()=>{
  const shots=[];
  let scene,stage,owner,layer,low;
  function clear(){scene=owner=stage=null;shots.length=0;layer=0}
  function sync(g){
    if(scene!==g||stage!==g.stage||owner!==g.player.khOr){
      clear();scene=g;stage=g.stage;owner=g.player.khOr
    }
  }
  function pulse(g,e){
    const p=g.player;
    if(!khOrReady(g,p)||p.swal||e.key!==p.flags.khOrange||e.u!==p.id||e.kind==='charge')return;
    sync(g);
    // 短时间内的连跳伤害只保留少量飞影，不叠满整屏。
    const mini=['cub','cloneHit','drop','hammer','spark','bog','dive'].includes(e.kind);
    if(mini&&shots.length>=5)return;
    if(shots.length>=8)shots.shift();
    const q={...e,px:p.x,py:p.y,face:p.face,at:g.t};
    if(q.kind==='dragon')q.chain=(e.ids||[]).map(id=>g.byId[id]).filter(Boolean).map(u=>[u.x,u.y,utop(u)*.48]);
    shots.push(q)
  }
  function paint(c,g,z){
    const p=g.player;
    for(const q of shots){
      const age=g.t-q.at;
      c.save();
      if(layer===1)c.globalAlpha*=.80;
      if(p.cls==='mage')khOrMagicDraw(c,g,q,z,age,low);
      else if(p.cls==='hunter'||p.cls==='rogue')khOrHuntDraw(c,g,q,z,age,low);
      else khOrGuardDraw(c,g,q,z,age,low);
      c.restore();
    }
  }
  function back(c,g,z){
    const p=g.player;
    if(!khOrReady(g,p)||p.swal||!p.khOr){if(scene)clear();return}
    sync(g);
    low=FX.low||!KH_DETAIL||!khFxEnabled()||(typeof navigator!=='undefined'&&!!navigator.connection?.saveData);
    for(let i=shots.length-1;i>=0;i--){
      const q=shots[i],age=g.t-q.at;
      if(age<0||age>=1.2||q.key!==p.flags.khOrange)shots.splice(i,1)
    }
    layer=g.zones?.length||g.boss?.bc?1:2;
    c.save();
    if(p.cls==='hunter'||p.cls==='rogue'){
      if(p.cls==='hunter')khOrHuntGround(c,g,z,low);
      khOrHuntFollow(c,g,z,low)
    }else if(p.cls!=='mage')khOrGuardFollow(c,g,z,low);
    c.restore();
    if(layer===1)paint(c,g,z)
  }
  function front(c,g,z){if(scene===g&&layer===2)paint(c,g,z)}
  return {pulse,back,front,clear}
})();
