// 战斗只从已结算的武器事件和角色状态取值。切换主修、团灭时和内核一起清理视觉。
const KH_WEAPON_FX={
  mage0:['真火','pyro','255,160,71',5],mage1:['潮汐','frostbolt','115,226,250',5],
  mage2:['列缺','chain','188,171,255'],
  hunter0:['日炎','aim','255,192,83',4],hunter1:['爪痕','bite','129,234,172',4],
  hunter2:['流翎','quick','96,230,219',4],rogue0:['无相','stab','255,165,214'],
  rogue1:['蚀骨','poison','188,233,93',6],rogue2:['隙影','flurry','193,166,255',0,8,'双轮追击'],
  warrior0:['山岳','ward','137,212,191',3],warrior1:['开天','gem','242,160,99'],
  warrior2:['战意','gem','225,113,100',3,14,'狂攻'],
  paladin0:['神御','ward','121,190,220',100,18,'守护领域'],paladin1:['曙光','ward','247,205,129',0,12],
  paladin2:['天罚','gem','244,176,99'],priest0:['补天','ward','121,214,171',0,12,'补天'],
  priest1:['八卦','ward','141,201,221',100,12,'八卦阵'],priest2:['亡魂','gem','185,144,214',8]
};
function khWeaponStatus(g,u,add){
  const key=u.flags?.khForm,def=KH_WEAPON_FX[key],s=u.khSoul;
  if(!def||!s||s.key!==key)return;
  const [label,ic,,max,cd,buff]=def,it=khLegendView(ITEM[u.flags.khWeapon||KH_LEGEND[u.cls]],u);
  const item={k:'khWeapon:'+key,ic,good:true,d:it.legendText};
  if(s.until>g.t&&buff){
    add({...item,n:it.n+' · '+buff,t:s.until-g.t,T:key==='rogue2'?4:6})
  }else if(s.cd>g.t){
    add({...item,n:it.n+' · 冷却',ic:'sx_stun',t:s.cd-g.t,T:cd})
  }else if(s.points>0&&max){
    const t=key==='warrior2'||key==='mage1'?Math.max(0,s.last+5-g.t):0;
    add({...item,n:it.n+' · '+label,badge:max===100?s.points+'%':s.points+'/'+max,t,T:t?5:0})
  }
}
function khWeaponEvent(g,e,p,t){
  const key=p.flags.khForm,def=KH_WEAPON_FX[key];
  if(!def||key!==e.key)return;
  const [label,,rgb,max,,buff]=def,{x,y,kind}=e;
  if(kind==='charge'){
    if(!FX.low&&key==='priest2')beam([x,y,utop(t)*.5],[p.x,p.y,38],rgb,.19);
    if((key==='priest2'?e.pts===7:!khWildWeapon(key)||e.pts===max-1))ftext(p.x,p.y,utop(p)+12,label+' '+e.pts+'/'+max,'#ebcd9a',12,{life:.58});
    return
  }
  if(khWildWeapon(key))return khWildEvent(g,e,p,t,def);
  if(kind==='ward'||kind==='dawn')return; // 沿用护盾和救急治疗的连线
  if(kind==='rift'){
    const a=Math.atan2(y-p.y,x-p.x);
    g.khWeaponCrack={a,x,y,at:g.t};
    burst(x,y,7,8,'gold',77,3,.4,42)
  }else if(kind==='verdict'){
    beam([x+15,y-30,175],[x,y,5],rgb,.32);
    if(!FX.low)beam([x-20,y-20,125],[x,y,15],rgb,.2);
    ring(x,y,10,104,.48,rgb,3);
    burst(x,y,6,9,'gold',86,4,.47,48)
  }else if(kind==='devour'){
    beam([p.x,p.y,43],[x,y,utop(t)*.5],rgb,.25);
    ring(x,y,72,8,.38,rgb,3);burst(x,y,23,9,'violet',62,4,.49,37)
  }else if(kind==='spring'){
    for(const v of g.party)if(v.alive&&dist(v,p)<=HEAL_RANGE){
      ring(v.x,v.y,8,37,.6,rgb,2);
      if(!FX.low)burst(v.x,v.y,5,4,'green',21,3,.72,63)
    }
  }else ring(x,y,18,kind==='frenzy'?64:160,.5,rgb,3);
  ftext(x,y,utop(t)+15,buff||({devour:'噬魂',rift:e.pts===30?'开天 · 斩杀':'开天'})[kind]||label,'#eed5ad',14,{life:.83})
}
// 地面图层始终低于副本预警。阵法固定在触发点，双刃和治疗花瓣随角色移动。
function khWeaponGround(c,g,z){
  const u=g.player,s=u.khSoul,key=u.flags.khForm,def=KH_WEAPON_FX[key];
  if(!def||!u.alive)return;
  if(khWildWeapon(key))return khWildPaint(c,g,z,u,key,def);
  const crack=key==='warrior1'&&g.khWeaponCrack,age=crack?g.t-crack.at:0;
  if(crack&&age>=.49){g.khWeaponCrack=null;return}
  if(!crack&&!(s?.key===key&&s.until>g.t))return;
  const field=key==='paladin0'||key==='priest1',center=crack||(field?s:u);
  const [x,y]=W2S(center.x,center.y);
  c.save();c.translate(x,y);c.scale(z,z*KY);
  c.strokeStyle=c.fillStyle='rgb('+def[2]+')';c.lineCap='round';
  if(crack){
    c.rotate(crack.a);c.globalAlpha=.87*(1-age/.49);c.lineWidth=4;
    c.beginPath();c.moveTo(-59,0);c.lineTo(-27,-8);c.lineTo(-15,6);c.lineTo(15,-8);c.lineTo(31,6);c.lineTo(110,0);
    c.moveTo(15,-8);c.lineTo(27,-29);c.lineTo(61,-50);
    c.moveTo(-15,6);c.lineTo(9,33);c.lineTo(52,46);c.stroke()
  }else{
    const a=Math.min(1,(s.until-g.t)*2);
    if(field){
      c.globalAlpha=.07*a;c.beginPath();c.arc(0,0,160,0,TAU);c.fill();
      c.globalAlpha=.64*a;c.lineWidth=2.5;c.stroke();
      const trigram=key==='priest1';
      for(let i=0;i<8;i++){
        c.rotate(TAU/8);c.beginPath();
        if(trigram){
          for(let j=0;j<3;j++){
            const r=141-j*6;c.moveTo(-13,r);
            if(i&(1<<j)){c.lineTo(-3,r);c.moveTo(3,r)}
            c.lineTo(13,r)
          }
        }else{
          c.moveTo(0,149);c.lineTo(-12,137);c.lineTo(0,129);c.lineTo(12,137);c.closePath()
        }
        c.stroke()
      }
    }else if(key==='warrior2'){
      c.rotate(g.t*5);c.globalAlpha=.7*a;
      for(let i=0;i<2;i++){
        c.beginPath();c.arc(0,0,48,-.87,.94);c.quadraticCurveTo(51,4,21,-29);c.fill();c.rotate(Math.PI)
      }
    }else if(key==='priest0'){
      c.globalAlpha=.58*a;c.lineWidth=2.5;c.rotate(g.t*.5);
      for(let i=0;i<5;i++){
        c.rotate(TAU/5);c.beginPath();c.moveTo(0,22);c.quadraticCurveTo(-21,35,0,55);
        c.quadraticCurveTo(21,35,0,22);c.stroke()
      }
    }
  }
  c.restore()
}
/* @include ui/legend-wild.js */
