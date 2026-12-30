// 色阶只在外观首次出现时求值。初装、第三阶套装直接用审定稿的原色。
const paths05=new Map(), styles05=new WeakMap();
const roles={war:'warrior',pal:'paladin',mag:'mage',pri:'priest',hun:'hunter',rog:'rogue'};
function path05(d){
  if(typeof d!=='string')return d;
  let p=paths05.get(d);
  if(!p){
    p=new Path2D(d);
    if(paths05.size<1800&&d.length<1600&&!/\.\d{4}/.test(d))paths05.set(d,p);
  }
  return p
}
function dye(s){
  if(!s||(!s.vanityDye&&(s.weave===3||s.id?.startsWith('w_')||s.id?.startsWith('set3_'))))return null;
  const cache=Object.create(null),tone=[s.c2,s.c1,s.c3].map(col=>parseInt(col.slice(1),16));
  return col=>{
    if(typeof col!=='string'||col.length!==7||col[0]!=='#')return col;
    if(cache[col])return cache[col];
    const n=parseInt(col.slice(1),16),r=n>>16,g=(n>>8)&255,b=n&255,v=(r+2*g+b)/4;
    if(v<37||v>243)return cache[col]=col;
    const target=tone[r>b+45&&g>b+24?2:v<84?0:1];
    const weight=.74,lum=(target>>16)*.25+((target>>8)&255)*.5+(target&255)*.25;
    const boost=(v+14)/(lum+14),k=s.v?((s.v%7)-3)*.85:0;
    function blend(x,bits){
      const c=((target>>bits)&255)*Math.min(1.6,boost*.72+.28);
      return Math.round(Math.min(255,Math.max(0,x*(1-weight)+weight*c+k)));
    }
    return cache[col]='#'+(0x1000000+blend(r,16)*65536+blend(g,8)*256+blend(b,0)).toString(16).slice(1)
  }
}
function style(look){
  let obj=styles05.get(look);
  const silkDress=silkDressId(look.dress);
  if(obj&&obj.silkDress===silkDress)return obj;
  const gear=look.G||null,race=look.race,role=roles[look.cls.slice(2)]||'npc',east=look.cls.startsWith('e_');
  // 时装只沿用手持武器。按可见部位取形制和染色，套装计数仍读实穿，不能改共享的装备外观。
  const worn=gear?.real||(silkDress?gear:null);
  const item=slot=>silkDress&&slot!=='weapon'?null:gear?.[slot==='weapon'?'wp':slot]||null;
  const rich=slot=>{
    if(!gear)return (!silkDress||slot==='weapon')&&!!look.O.hi;
    const s=item(slot);
    return !!s&&(!!s.weave||s.q>=2||s.e>=5);
  };
  const own=look.wl?'warlock':role,dyes=Object.create(null);
  if(role!=='npc'){
    for(const slot of dressSlots){
      if(silkDress&&slot!=='weapon'){
        if(slot!=='head')dyes[slot]=fabric(silkDress,slot);
        continue
      }
      const spec=item(slot);
      if(spec){
        const n=ITEM[spec.id]?.setTier;
        dyes[slot]=dye(n&&suitCloth[own]&&!spec.vanityDye&&slot!=='head'?suitTone(own,n,spec):spec)
      }
      else if(!gear&&(look.O.hi||look.O!==FIG.OUTFIT[look.cls]?.[0])&&slot!=='weapon')dyes[slot]=dye(look.O);
    }
  }
  // 术士借法师的裁片，换自己的颜色和脸
  const wl=!!look.wl&&!silkDress;
  if(look.wl)for(const slot of dressSlots)if(!(silkDress&&slot!=='weapon')&&!item(slot)?.vanityDye&&!(ITEM[item(slot)?.id]?.setTier&&slot!=='head'))dyes[slot]=wlDye(dyes[slot],item(slot));
  const [width,sy]=builds[race]||builds.human;
  const heroFace=heroFaces[look.wl?'warlock':role]?.[look.sex]?.[+east];
  // 只收放横向轮廓，不改角色高度、脚底、鞍点、挂件坐标和碰撞半径。
  const plate=role==='warrior'||role==='paladin';
  const sx=width*(!heroFace?1:heroFace.female?(plate?.97:.956):plate?1.04:1.015);
  const paint=role==='npc'?npc:role==='warrior'||role==='paladin'?warrior:role==='priest'||role==='mage'?mage:rogue;
  obj={...atelier(own,item,worn),role,race,look,gear,rich,item,east,sx,sy,paint,heroFace,skin:look.B.skin,unarmed:!!gear&&!gear.wp,wl,dyes,silkDress};
  styles05.set(look,obj);
  return obj
}
function brush(c,meta){
  c.lineJoin='round';c.lineCap='round';
  let tint=null;
  function part(slot){tint=meta.dyes[slot]}
  function color(v){return tint&&v!==meta.skin?tint(v):v}
  function P(d,f,s='#211a2b',w=2.6){
    const p=path05(d);
    if(f){c.fillStyle=color(f);c.fill(p)}
    if(s&&w>0){c.lineWidth=w;c.strokeStyle=color(s);c.stroke(p)}
  }
  function L(d,s,w=1.5){P(d,null,s,w)}
  function E(x,y,rx,ry,f,s=null,w=2){
    c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);
    if(f){c.fillStyle=color(f);c.fill()}
    if(s&&w>0){c.lineWidth=w;c.strokeStyle=color(s);c.stroke()}
  }
  function stops(g,v){
    for(let i=0;i<v.length;i++)g.addColorStop(i/(v.length-1),color(v[i]));
    return g
  }
  function G(x1,y1,x2,y2,...v){return stops(c.createLinearGradient(x1,y1,x2,y2),v)}
  function R(x,y,r,...v){return stops(c.createRadialGradient(x,y,0,x,y,r),v)}
  function X(x,y,a,fn,sx=1,sy=sx){c.save();c.translate(x,y);if(a)c.rotate(a);if(sx!==1||sy!==1)c.scale(sx,sy);fn();c.restore()}
  return {c,P,L,E,G,R,X,part}
}
