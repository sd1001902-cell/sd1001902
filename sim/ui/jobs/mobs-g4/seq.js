(()=>{
const CW=195,CH=132;
{const du=drawUnit;drawUnit=function(c,G0,u,...a){if(window.__hideP&&u===G0.player)return;return du(c,G0,u,...a)}}
drawGround=(c,hw,hh)=>{c.fillStyle=window.__bg||'#7b8468';c.fillRect(0,0,LW,LH);};
twClampUnits=()=>{};window.__noAI=v=>{window.__frozen=v;mobAI=v?()=>{}:window.__AI};
const hold=()=>{const P=G.player;P.hp=P.hpMax;P.stun=0;P.act='';P.target=0;G.khBasic=false;P.dash=null;if(P.cast)P.cast=null;P.x=P.px=window.__X||-2350;P.y=P.py=window.__Y||15160};
const step=(n=1)=>{for(let i=0;i<n;i++){hold();__fr(1)}};
/* 一只小怪：两行，每行 8 格 */
window.__seq=(c,x0,y0,id,o={})=>{
  window.__hideP=false;{const v=khBeastMotion.pick({mob:id,def:MOB[id]});if(v&&!o.W)o={...o,W:Math.max(150,v.w*.9*1.9,v.h*.9*2.2)}}
  const cells=[],rep={id,n:MOB[id].n,lv:o.lv||40,seen:{}};let k=0,cols=o.cols||8,cw=o.cw||CW,ch=o.ch||CH,W=o.W||150,H=o.H||cw&&ch/cw*(o.W||150),up=o.up||24;
  const put=(e,label,wx,wy,WW)=>{__redraw();const w=WW||W;__cut(c,0,0,cw,ch,x0+(k%cols)*cw,y0+Math.floor(k/cols)*ch,wx===undefined?e.x:wx,wy===undefined?e.y:wy,w,w*ch/cw,up*(w/150),label);k++;cells.push(label)};
  let P=__clear();const D=MOB[id];if(!D)throw Error('没有 '+id);
  // 1 待机（右边、面朝左，挨着战士）
  __noAI(true);let e=__mk(id,62,0,o);step(22);
  rep.beast=!!khBeastMotion.pick(e);rep.box=__box(e,{lw:1});rep.sh=__shadow(e);rep.utop=+(utop(e)*.9).toFixed(1);rep.r=e.r;rep.z=VIEW.z;
  {const f=khFoeLast.get(e.id);rep.bar=f?+(W2S(e.x,e.y)[1]-f.top).toFixed(1):null}
  put(e,'待机 '+D.n,e.x-28,e.y);
  {const b2=[];for(let i=0;i<5;i++){step(Math.round((khBeastMotion.pick(e)?.idle||2)*60/5));b2.push(__box(e))}rep.idleT=[Math.min(...b2.map(b=>b.t)),Math.max(...b2.map(b=>b.t))];rep.idleB=[Math.min(...b2.map(b=>b.b)),Math.max(...b2.map(b=>b.b))];rep.move0=b2.map(b=>b.n)}
  // 2 朝右
  P=__clear();e=__mk(id,-120,0,o);step(22);put(e,'朝右');rep.boxR=__box(e);
  // 3-4 走
  P=__clear();__noAI(false);{const far=D.ranged?D.ranged+170:260;e=__mk(id,far,0,o);e.combat=true;e.combatT=G.t;addThreat(e,P,100);for(const a of e.abil)a.t=1e9;if(e.m5t)e.m5t=null;
    step(24);const x1=e.x;const a1=__act(e);put(e,'走 '+a1);const bs=[];for(let i=0;i<8;i++){step(4);bs.push(__box(e))}rep.moveB=[Math.min(...bs.filter(Boolean).map(b=>b.b)),Math.max(...bs.filter(Boolean).map(b=>b.b))];const a2=__act(e);put(e,'走 '+a2);rep.walk=[+(x1-e.x).toFixed(1),a1,a2]}
  // 5-7 普通攻击
  P=__clear();__noAI(false);{const near=D.ranged?Math.min(150,D.ranged-20):D.r+P.r+(D.boss?34:20);window.__hideP=!D.ranged;e=__mk(id,near,0,o);e.combat=true;e.combatT=G.t;addThreat(e,P,100);for(const a of e.abil)a.t=1e9;
    let s=0,got=[0,0,0],last=null,log=[];for(let i=0;i<260&&s<3;i++){step(1);const a=__act(e);if(a[0]!=='idle'&&a[0]!=='move'){if(!log.length||log[log.length-1][0]!==a[0]||i%6===0)log.push([a[0],a[1],i]);
        const p=a[1];if(a[0]==='attack'){if(!got[0]&&p>=.28&&p<.6){got[0]=1;put(e,'普攻蓄力 '+p);s++}else if(!got[1]&&p>=.6&&p<.8){got[1]=1;if(!got[0]){put(e,'(无蓄力)');got[0]=1;s++}put(e,'普攻命中 '+p);s++}else if(!got[2]&&got[1]&&p>=.8){got[2]=1;put(e,'收招 '+p);s++}}
        else if(e.act==='atk'||e.act==='shoot'){const t=e.actT;if(!got[0]&&t>.08){got[0]=1;put(e,'旧普攻 '+t.toFixed(2));s++}else if(!got[1]&&t>.22){got[1]=1;put(e,'旧命中 '+t.toFixed(2));s++}else if(!got[2]&&t>.45){got[2]=1;put(e,'旧收招 '+t.toFixed(2));s++}}}
      if(i>200&&s===0)break}
    rep.atk=log.slice(0,14);rep.atkSeen=got;while(s<3){put(e,'没看到普攻');s++}}
  // 8 受击
  {__noAI(true);step(30);e.combat=true;dealDmg(G,P,e,3,{phys:1,melee:1});ev(G,{k:'hit',p:'',t:e.id});step(2);const kick=RS.get(e.id)?.kick;rep.kick=!!kick;put(e,'受击'+(kick?' 退':''))}
  window.__hideP=false;// 技能
  const abil=(D.abil||[]).filter(a=>!/^(frenzy)$/.test(a.k));rep.abil=[];
  for(let ai=0;ai<abil.length&&k<cols*2-3;ai++){const a=abil[ai];P=__clear();__noAI(false);const near=D.ranged?150:D.r+P.r+(D.boss?34:18),dist=a.min?Math.max(a.min+40,near):near;e=__mk(id,dist,0,o);e.combat=true;e.combatT=G.t;addThreat(e,P,100);
    if(a.k==='cast'&&a.eff==='heal')e.hp=e.hpMax*.5;
    for(const q of e.abil)q.t=q.a===a||q.a.n===a.n?0:1e9;if(a.k==='summon'||(a.at&&a.at.length))e.hp=e.hpMax*((a.at&&a.at[0]||.5)-.02);
    let phase=0,zn=null,info={k:a.k,n:a.n,eff:a.eff||'',seen:[]};const ww=Math.max(W,Math.min(330,(a.r?a.r*2+90:0),(a.range?a.range*2+60:330)))||W;const w2=a.k==='line'||a.k==='cone'||a.k==='pbaoe'||a.k==='circleT'?300:W;
    let start=-1;for(let i=0;i<330&&phase<2;i++){step(1);const bc=e.bc,z=G.zones.find(z=>z.s===e.id);const A=__act(e);if(start<0&&(bc||z)){start=i;info.zone=z?{kind:z.kind,r:z.r,len:z.len,w:z.w,half:z.half,t:+z.t.toFixed(2)}:null;info.dur=bc?bc.dur:z?+z.t.toFixed(2):0}
      if(start>=0){const dur=info.dur*60;if(phase===0&&i-start>=dur*.62){phase=1;info.seen.push(A);put(e,(a.n||a.k)+' 蓄'+A,(e.x+P.x)/2,e.y,w2)}
        else if(phase===1&&(i-start>=dur+3)){phase=2;info.seen.push(A);put(e,(a.n||a.k)+' 中'+A,(e.x+P.x)/2,e.y,w2)}}}
    if(phase<2&&start<0)info.miss=1;rep.abil.push(info)}
  while(k<cols*2-3){k++}
  // 死亡
  P=__clear();__noAI(true);e=__mk(id,120,0,{...o,hp:10});step(6);e.combat=true;e.guardK=0;P.target=e.id;dealDmg(G,P,e,40,{raw:1,melee:1});e.alive&&(e.hp=0,e.alive=false,e.deadT=0,ev(G,{k:'die',u:e.id,t:e.id}));let ds=0;const marks=[.22,.55,.86],db=[];for(let i=0;i<120&&ds<3;i++){step(1);const r=RS.get(e.id);if(r&&r.dead>=marks[ds]){db.push(__box(e));put(e,'倒地 '+r.dead.toFixed(2));ds++}}
  rep.dead=db;rep.deadSeen=ds;return rep};
/* 一张图几只怪 */
window.__sheet=(ids,o={})=>{const cols=o.cols||8,cw=o.cw||CW,ch=o.ch||CH;const cv=document.createElement('canvas');cv.width=cols*cw;cv.height=ids.length*(2*ch+4);const c=cv.getContext('2d');c.fillStyle='#222';c.fillRect(0,0,cv.width,cv.height);const reps=[];
  ids.forEach((id,i)=>{try{reps.push(__seq(c,0,i*(2*ch+4),id,o))}catch(e){reps.push({id,err:String(e.stack||e).slice(0,600)})}});
  window.__cv=cv;return reps};
window.__png=q=>window.__cv.toDataURL('image/jpeg',q||.88);
return 1})()
