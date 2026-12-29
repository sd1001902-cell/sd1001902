// 仅包含旧图鉴选中的 15 份行头及人形原画依赖。
// 现行人形原画，行头取自 LOOK，轮廓和武器沿用 FIG 的 NPC 与甲士画笔。
(()=>{
'use strict';
const {sin,cos,max,min,PI}=Math,TAU=PI*2;
const clamp=x=>min(1,max(0,x)),mix=(a,b,m)=>a+(b-a)*m,curve=(a,b,t)=>{let u=clamp((t-a)/(b-a));return u*u*(3-2*u)};
let D;
const looks={"robber":{"B":{"n":"匪","leg":15,"torso":16,"sw":8.8,"hw":6.4,"hd":12.2,"lim":1.02,"arm":15,"skin":"#c89a78","hair":"#2a2018","style":"short","brow":1.4},"O":{"body":"leather","helm":"hood","mask":1,"c1":"#5a4a3a","c2":"#3a3028","c3":"#8a6a40","cape":"#4a3e30","wp":"dao","act":"slash","fx":"steel"},"race":"bandit","cls":"robber","tier":0},"xbow":{"B":{"n":"匪","leg":15,"torso":16,"sw":8.8,"hw":6.4,"hd":12.2,"lim":1.02,"arm":15,"skin":"#c89a78","hair":"#2a2018","style":"short","brow":1.4},"O":{"body":"leather","helm":"band","c1":"#4e4a3a","c2":"#322e26","c3":"#7a3a2a","wp":"bow","act":"shoot","fx":"arrow"},"race":"bandit","cls":"xbow","tier":0},"zealot":{"B":{"n":"信徒","leg":15.5,"torso":16.5,"sw":8.2,"hw":6,"hd":12.2,"lim":0.94,"arm":15.5,"skin":"#cfc6c8","hair":"#3a3440","style":"short","eye":"#58d8f0"},"O":{"body":"robe","helm":"hood","c1":"#3a2a4a","c2":"#241a30","c3":"#8a5ac0","cape":"#2e2240","wp":"dao","act":"slash","fx":"shadow"},"race":"cultist","cls":"zealot","tier":0},"acolyte":{"B":{"n":"信徒","leg":15.5,"torso":16.5,"sw":8.2,"hw":6,"hd":12.2,"lim":0.94,"arm":15.5,"skin":"#cfc6c8","hair":"#3a3440","style":"short","eye":"#58d8f0"},"O":{"body":"robe","helm":"hood","c1":"#30263e","c2":"#1e1828","c3":"#58d8f0","cape":"#281e36","wp":"staff","act":"cast","fx":"shadow"},"race":"cultist","cls":"acolyte","tier":0},"hpriest":{"B":{"n":"信徒","leg":15.5,"torso":16.5,"sw":8.2,"hw":6,"hd":12.2,"lim":0.94,"arm":15.5,"skin":"#cfc6c8","hair":"#3a3440","style":"short","eye":"#58d8f0"},"O":{"body":"robe","helm":"witch","c1":"#3e2456","c2":"#241438","c3":"#c090ff","wp":"staff","act":"cast","fx":"shadow","hi":2},"race":"cultist","cls":"hpriest","tier":0},"tq_cong":{"B":{"n":"信徒","leg":15.5,"torso":16.5,"sw":8.2,"hw":6,"hd":12.2,"lim":0.94,"arm":15.5,"skin":"#cfc6c8","hair":"#3a3440","style":"short","eye":"#58d8f0"},"O":{"body":"robe","helm":"hood","c1":"#22304a","c2":"#141c2c","c3":"#7fc8e8","cape":"#1c2840","wp":"staff","act":"cast","fx":"shadow"},"race":"cultist","cls":"acolyte","tier":0},"tq_panzu":{"B":{"n":"匪","leg":15,"torso":16,"sw":8.8,"hw":6.4,"hd":12.2,"lim":1.02,"arm":15,"skin":"#c89a78","hair":"#2a2018","style":"short","brow":1.4},"O":{"body":"leather","helm":"hood","mask":1,"c1":"#4a3a30","c2":"#2a2018","c3":"#b8482a","cape":"#3a2a20","wp":"dao","act":"slash","fx":"steel"},"race":"bandit","cls":"robber","tier":0},"tq_panshe":{"B":{"n":"匪","leg":15,"torso":16,"sw":8.8,"hw":6.4,"hd":12.2,"lim":1.02,"arm":15,"skin":"#c89a78","hair":"#2a2018","style":"short","brow":1.4},"O":{"body":"leather","helm":"band","c1":"#4a4034","c2":"#2a241c","c3":"#c0502a","wp":"bow","act":"shoot","fx":"arrow"},"race":"bandit","cls":"xbow","tier":0},"tq_qinwei":{"B":{"n":"壮汉","leg":17,"torso":20,"sw":12.6,"hw":9.2,"hd":12.8,"lim":1.36,"arm":19,"skin":"#b88a6a","hair":"#2a201a","style":"bald","brow":1.6},"O":{"n":"战士","body":"lamellar","helm":"zhou","wp":"dao","off":"round","act":"slash","fx":"ink","c1":"#3a3430","c2":"#4a1c14","c3":"#c8502a","cape":"#2a1410","hi":1},"race":"brute","cls":"e_war","tier":1},"tq_tongtou":{"B":{"n":"壮汉","leg":17,"torso":20,"sw":12.6,"hw":9.2,"hd":12.8,"lim":1.36,"arm":19,"skin":"#b88a6a","hair":"#2a201a","style":"bald","brow":1.6},"O":{"n":"战士","body":"lamellar","helm":"zhou","wp":"dao","off":"round","act":"slash","fx":"ink","c1":"#8a6a3a","c2":"#3a2a1a","c3":"#c83a2a","cape":"#4a1a14","hi":1},"race":"brute","cls":"e_war","tier":1},"tq_fuyue":{"B":{"n":"壮汉","leg":17,"torso":20,"sw":12.6,"hw":9.2,"hd":12.8,"lim":1.36,"arm":19,"skin":"#b88a6a","hair":"#2a201a","style":"bald","brow":1.6},"O":{"n":"圣骑士","body":"lamellar","helm":"zhou","wp":"yue","off":"round","act":"slash","fx":"holy","c1":"#7a5a30","c2":"#2a2016","c3":"#d84a2a","cape":"#5a1a14","hi":1},"race":"brute","cls":"e_pal","tier":1},"nt_vintner":{"B":{"n":"信徒","leg":15.5,"torso":16.5,"sw":8.2,"hw":6,"hd":12.2,"lim":0.94,"arm":15.5,"skin":"#cfc6c8","hair":"#3a3440","style":"short","eye":"#58d8f0"},"O":{"body":"robe","helm":"witch","c1":"#26341e","c2":"#16200f","c3":"#b8e070","wp":"staff","act":"cast","fx":"shadow","hi":2,"cape":"#1a2614"},"race":"cultist","cls":"hpriest","tier":2},"nt_noble":{"B":{"n":"壮汉","leg":17,"torso":20,"sw":12.6,"hw":9.2,"hd":12.8,"lim":1.36,"arm":19,"skin":"#b88a6a","hair":"#2a201a","style":"bald","brow":1.6},"O":{"n":"战士","body":"lamellar","helm":"zhou","wp":"dao","off":"round","act":"slash","fx":"ink","c1":"#3a3430","c2":"#4a1c14","c3":"#c8502a","cape":"#2a1410","hi":1},"race":"brute","cls":"e_war","tier":1},"nt_inspector":{"B":{"n":"壮汉","leg":17,"torso":20,"sw":12.6,"hw":9.2,"hd":12.8,"lim":1.36,"arm":19,"skin":"#b88a6a","hair":"#2a201a","style":"bald","brow":1.6},"O":{"n":"圣骑士","body":"lamellar","helm":"zhou","wp":"yue","off":"round","act":"slash","fx":"holy","c1":"#7a5a30","c2":"#2a2016","c3":"#d84a2a","cape":"#5a1a14","hi":1},"race":"brute","cls":"e_pal","tier":1},"nt_tamer":{"B":{"n":"壮汉","leg":17,"torso":20,"sw":12.6,"hw":9.2,"hd":12.8,"lim":1.36,"arm":19,"skin":"#b88a6a","hair":"#2a201a","style":"bald","brow":1.6},"O":{"body":"tunic","c1":"#5a4034","c2":"#33261e","c3":"#8a6a40","wp":"yue","act":"slash","fx":"steel"},"race":"brute","cls":"hook","tier":0}};
const profile={
 robber:['knife',.32,.98,186,-89,'覆面刀客'],
 xbow:['bow',.41,.92,127,-134,'短弓盗墓贼'],
 zealot:['knife',.4,.87,185,-57,'星袍刀手'],
 acolyte:['staff',.34,1.08,155,-198,'引星祭徒'],
 hpriest:['staff',.4,1,161,-209,'星骸大祭司'],
 tq_cong:['staff',.46,.86,157,-198,'沉渊祝从'],
 tq_panzu:['knife',.35,1.04,198,-120,'叛军横刀手'],
 tq_panshe:['bow',.48,1,127,-132,'叛军弓手'],
 tq_qinwei:['plate',.32,1.02,206,-86,'赤甲刀盾亲卫'],
 tq_tongtou:['pierce',.4,1.11,224,-126,'铜甲刀盾兵'],
 tq_fuyue:['axe',.38,1.15,186,-67,'持钺甲士'],
 nt_vintner:['staff',.4,1.09,174,-211,'血酒调配师'],
 nt_noble:['plate',.39,.82,202,-109,'蔷薇刀盾贵胄'],
 nt_inspector:['axe',.43,.95,187,-63,'巡关持钺甲士'],
 nt_tamer:['hatchet',.32,.95,191,-82,'王庭驯兽师']
};
const gscale=L=>{let [x,y]=builds[L.race];return [1.245*x/y,1.245]};
function pose(id,action,p,w){
 const [kind,top,force]=profile[id],swing=action==='attack',death=action==='death',idle=action==='idle',mv=action==='move'?w:0;
 const phase=p===1?0:p*TAU,slide=sin(phase)*mv,cycle=idle?1:mv;
 const e=(a,b)=>curve(a,b,p),bell=(a,b,c,d)=>e(a,b)-e(c,d);
 const pre=swing?bell(.02,top,.43,.58):0,out=swing?bell(.43,.6,.625,.93):0,follow=swing?bell(.56,.655,.70,.96):0;
 const quick=kind==='bow'?bell(.19,.364,.40,.48):bell(.32,.49,.51,.64);
 const recoil=death?bell(.0,.14,.17,.42):0,down=death?e(.19,.68):0,fold=death?e(.08,.49):0;
 const late=death?e(.27,.795):0,last=death?e(.43,.9):0,bounce=death?bell(.54,.67,.68,.81):0;
 const tip=death?bell(.67,.765,.79,.93):0;
 const t=1+(swing?.4*sin(phase):death?.77*min(.9,p):cycle*.58*sin(phase));
 const walk=(n,off=0)=>mix(sin(n*t+off),sin(n+off+phase),cycle);
 const brace=kind==='bow'||kind==='staff';
 const lean=(brace?-.05:-.137)*pre+(.14*out+.035*follow)*force+(slide*.021+.059*mv)-.19*recoil-1.337*down+.09*tip;
 const hipX=(out*12-pre*5)*force-8*recoil-24*down;
 const hipY=pre*(brace?2:6)+4*follow+52*down+6*bounce-3*tip-4*slide*slide;
 return {id,p,kind,top,force,t,pre,out,follow,quick:swing?quick:0,recoil,down,fold,late,last,bounce,tip,death,slide,phase,walk,mv,swing,lean,hipX,hipY,
    aimed:swing?bell(.025,.298,.339,.389):0,
    toss:swing?bell(.225,.331,.525,.81):0,
    blink:death?e(.15,.36):idle?bell(.665,.69,.704,.729):0,
    bend:death?bell(.04,.30,.32,.62):0};
}
function torso(c){
 c.save();c.translate(D.hipX,-93+D.hipY);if(D.lean)c.rotate(D.lean);c.translate(0,93)
}
function draw(c,id,action,p,weight=1){
 const L=looks[id],M=style(L),[kx,ky]=gscale(L);D=pose(id,action,clamp(p),clamp(weight));
 const {t,phase,mv,slide,swing,kind}=D;
 const n=action==='attack'?(p<.6?p/1.2:.5+(p-.6)*1.25):0;
 const A=Object.assign(brush(c,M),M,{identity:wildFaces[L.cls],time:t,move:mv,phase,stride:slide,riding:false,low:false,act:swing?L.O.act:'',p:n,skill:swing&&kind==='axe'?'w_cleave':'',effects:false,specialCape:false,specialWeapon:()=>false});
 c.save();c.lineCap=c.lineJoin='round';c.scale(kx,ky);
 try{
  M.paint(A,M.rich('chest'),t,n,(x,y,r)=>{
    A.part('');A.X(x-4*D.recoil,y+9*D.late,r-.12*D.recoil-.22*D.late+.16*D.tip,()=>portrait(A,M.rich('head'),t,n));A.part('');
  });
 }finally{c.restore();D=null}
}


// 外观仅由实际穿着推导。武器可带同阶造型，但不占防具件数。
// 实穿累加决定徽记与常驻，外形与背饰则以幻化后的形制为准。
const dressSlots=['head','shoulder','chest','hands','legs','feet','back','weapon'];
function atelier(role,item,real){
  const levels=Object.create(null),counts=[0,0,0,0],palettes=[];
  let tier=0,pieces=0,mantle=0,visible=0;
  const form=Object.create(null),seen=[0,0,0,0];
  for(const slot of dressSlots){
    const part=item(slot),it=part?.id&&ITEM[part.id];
    const grade=it?.setTier||it?.legacyWeave||0;
    levels[slot]=!it?0:it.legend?6:grade?grade+2:Math.min(3,it.q||0);
    if(it?.setTier&&it.setCls===role&&it.slot===slot){
      form[slot]=it.setTier;
      const n=++seen[it.setTier];visible++;
      if(n>seen[mantle]||n===seen[mantle]&&it.setTier>mantle)mantle=it.setTier;
    }
    const worn=real?real[slot]:part,source=real?(worn?.id&&ITEM[worn.id]):it;
    const weave=source?.setTier||0;
    if(!weave||source.setCls!==role||source.slot!==slot||slot==='weapon'||slot==='back')continue;
    const n=++counts[weave];
    palettes[weave]=worn;
    if(n>pieces||n===pieces&&weave>tier){tier=weave;pieces=n}
  }
  pieces=counts[1]+counts[2]+counts[3];
  const rank=pieces-pieces%2;
  return {stage:slot=>levels[slot]||0,form,mantle:visible>=2?mantle:0,tier,pieces,rank,thread:palettes[tier]}
}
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
  if(obj)return obj;
  const gear=look.G||null,race=look.race,role=roles[look.cls.slice(2)]||'npc',east=look.cls.startsWith('e_');
  const item=slot=>gear?.[slot==='weapon'?'wp':slot]||null;
  const rich=slot=>{
    if(!gear)return !!look.O.hi;
    const s=item(slot);
    return !!s&&(!!s.weave||s.q>=2||s.e>=5);
  };
  const dyes=Object.create(null);
  if(role!=='npc'){
    for(const slot of ['chest','head','shoulder','back','hands','legs','feet','weapon']){
      const spec=item(slot);
      if(spec){
        const n=ITEM[spec.id]?.setTier;
        dyes[slot]=dye(n&&suitCloth[role]&&!spec.vanityDye&&slot!=='head'?suitTone(role,n,spec):spec)
      }
      else if(!gear&&(look.O.hi||true)&&slot!=='weapon')dyes[slot]=dye(look.O);
    }
  }
  const [sx,sy]=builds[race]||builds.human;
  const paint=role==='npc'?npc:role==='warrior'||role==='paladin'?warrior:role==='priest'||role==='mage'?mage:rogue;
  obj={...atelier(role,item,gear?.real),role,race,look,gear,rich,item,east,sx,sy,paint,skin:look.B.skin,unarmed:!!gear&&!gear.wp,dyes};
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
// 在融合画稿坐标下按族群分别设定横向、纵向缩放，独立于战斗碰撞和原始属性。
const builds={
  human:[.204,.205], dwarf:[.225,.168], elf:[.195,.219],
  zhong:[.201,.206], kuafu:[.262,.257], qingqiu:[.181,.186],
  brute:[.256,.232],bandit:[.199,.199],cultist:[.196,.208]
};
// 与职业脸共用坐标。耳、尾和胡须的大小不随防具品级改变。
function foxTails(A,t){
  const {P,L,G,X}=A;
  X(-21,-87+(A.riding?-9:0),-.04*A.stride+.073*Math.sin(t*2),()=>{
    for(const k of [-1,1,0]){
      X(0,0,k*.45,()=>{
        P('M1 -9Q-29 -48 -69 -39Q-110 -30 -123 -57C-118 0 -79 13 -52 6Q-29 -2 -8 15Z',G(-83,-56,-68,12,'#fffcee','#eae2d8','#cac0d5','#706184'),'#322333',3);
        P('M-119 -48Q-107 -30 -70 -36L-85 -24L-67 -22L-87 -16L-77 -10Q-110 -12 -119 -48Z','#fff9dc',null);
        if(!A.low)L('M-80 -28Q-38 -42 -17 -10M-52 -6Q-31 -16 -13 -1','#fff2ed',2);
      },k?.82:1)
    }
  })
}
function heritage(A,T,t,gem){
  const {P,L,E,X,G,race,role}=A,ink='#211927',gold='#dfaa57';
  if(race==='qingqiu'){
    for(const sign of [1,-1])X(sign*34,-37,sign*.15+.035*Math.sin(t*2+sign),()=>{
      P('M-17 0Q-11 -34 19 -56Q27 -27 13 9L6 3L7 13Z',G(6,-53,-3,5,'#564252','#efe4d9','#fff8ed','#c9bcd3'),ink,2.7);
      P('M-6 -3Q2 -24 15 -38Q17 -20 9 -5L6 -10L3 1Z','#bd706e','#753f51',1.4);
      L('M-6 0L-1 -9L-1 -3L5 -5M10 -32L13 -37','#fff4dc',2.1)
    },sign,1);
    L('M-24 18L-14 21L-23 22M38 16L43 14','#b9493e',2);
    if(role!=='rogue')gem(-38,-14,7,'#cb5557');
  }
  if(race==='dwarf'&&role==='priest'){
    // 军需官朵拉的双辫从兜帽两侧垂下。
    for(const sign of [1,-1])X(sign*41,13,sign*.18,()=>{
      P('M-6-8Q-14 1-7 12Q-12 25-5 31L-10 46L4 50L10 43L5 32Q14 23 7 10L9-7Z',G(-11,0,9,0,'#873930','#ed9250','#7b3029'),ink,2);
      L('M-6 9L6 14L-6 20L7 26','#7e362c',2);L('M-6 33H6',gold,5)
    });
  }else if(race==='dwarf'||race==='brute'){
    const rust=race==='dwarf',braid=rust?'#ba5829':'#492d2b',gleam=rust?'#f09547':'#895548';
    P('M-35 7L-21 14L-12 25L1 31L18 35L33 28L42 21L40 43L34 41L26 60L21 54L9 71L-2 58L-7 63L-18 48L-23 54L-36 36Z',G(-13,19,1,64,gleam,braid,'#55212b','#38202c'),ink,2.6);
    L('M-17 34L-10 51M2 42L9 61M25 36L21 48',gleam,2.3);
    if(rust){
      for(const x of [-24,33])X(x,38,x>0?.1:-.19,()=>{
        P('M-8 -12Q0 -17 8 -11L6 13L10 20L4 35L-9 27L-5 15Z',braid,ink,2.1);
        L('M-5 -7L6 0L-4 7L5 11M-2 22L1 28',gleam,2.3);
        P('M-8 10L7 10L7 18L-8 19Z',gold,ink,1.8)
      },x>0?.75:1)
    }
    if(role!=='rogue')P('M13 23Q-1 18 -9 27L-21 28L-14 36Q1 40 14 29Q28 38 39 30L42 24Q34 29 29 23Q21 19 13 23Z',G(0,21,0,36,gleam,braid,'#652c27'),ink,1.9);
  }
  if(race==='kuafu'){
    for(const x of [-5,32])X(x,-4,x>0?-.12:.12,()=>P('M-14 -6L-10 -9L13 -4L12 2L-5 -1Z','#38212a',ink,1.4),x>0?-.86:1,1);
    L('M-23 10L-17 23L-11 20L-8 27M34 18L42 14','#963f31',2.8);
    X(-35,18,.12*Math.sin(2*t),()=>{
      L('M1 -5C-24 4 -6 27 0 17S-18 7 -11 29','#36242c',8);
      L('M1 -5C-24 4 -6 27 0 17S-18 7 -11 29','#5fab89',4);
      P('M-16 27L-10 23L-4 30L-8 38L-14 37Z','#6cb291',ink,2);
      E(-9,30,1.6,1.9,gold)
    });
  }
}
function coiffure(A,T,gem,gold){
  const {role,race,look,east,P,L,G,X,E}=A,ink='#211927';
  const fox=race==='qingqiu',elf=race==='elf',giant=race==='kuafu',dwarf=race==='dwarf',cult=race==='cultist';
  const priest=role==='priest',knight=role==='paladin',hunt=role==='hunter';
  const dark=giant||race==='zhong'||race==='brute'||race==='bandit'||(role==='npc'&&!elf&&!dwarf&&!fox);
  const [shine,light,mid,shade]=fox?['#fff9e8','#f0e6da','#d2bed1','#6b5c7e']:
    dark?['#968189','#584458','#38293b','#181829']:
    dwarf?['#ffc283','#ce702b','#9c4226','#481f27']:
    elf?['#fff9dc','#eedcb5','#cda67b','#7c5260']:
    hunt?['#ffbe6e','#ba6034','#78322a','#3c1e2b']:['#fff0ac','#e4b76a','#b67e44','#66303a'];
  if(race==='zhong'||(east&&role==='mage'&&!fox)){
    X(-13,-60,-.14,()=>{
      P('M-15 12C-41 -18 -3 -34 18 -19Q31 -5 12 12Z',G(2,-23,0,8,light,mid,shade),ink,2.5);
      L('M-19 -10L-9 -16L-6 -13L0 -17L10 -13',shine,1.8);
      P('M-19 1L18 -4L15 9L-19 12Z',gold,ink,2);
      L('M-29 6L31 -6','#f3c671',3.2);gem(-28,6,7,'#60b6ab')
    });
  }
  if(giant){
    P('M-49 -2L-72 -19L-63 -21L-76 -46L-58 -41L-66 -60L-25 -44L-28 -71L-12 -66L-4 -79L11 -57L43 -67L42 -54L64 -56L51 -36L62 -28L35 -12Z',G(-7,-70,0,-15,light,mid,shade),ink,3);
    L('M-65 -42L-50 -37L-53 -48M-2 -69L7 -55',shine,2);
  }
  if(race==='brute'){
    P('M-42 5Q-57 -53 -10 -57Q35 -62 44 -18L40 -10Q20 -23 -4 -18L-20 -3L-19 -10L-30 12Z',G(-6,-56,0,-5,'#e5aa70','#ba805f','#714032'),ink,2.6);
  }else{
    P('M-34 19Q-51 0 -51 -22Q-45 -55 -22 -54Q7 -70 34 -48L38 -52Q54 -34 44 -4L35 -21L34 -12L22 -27Q11 -9 -1 -6L6 -23L-18 -5L-16 -16Q-31 -6 -26 19L-32 12L-29 28Z',G(-29,-56,3,9,light,mid,shade),ink,2.8);
    P('M-42 -22Q-37 -41 -18 -46L-24 -39L-4 -45L-9 -37L12 -40L5 -33L-18 -31L-14 -35L-33 -26L-27 -33Z',light,null);
    L('M-38 -32Q-33 -40 -20 -43M-12 -46L-1 -50L-3 -46L6 -48M-25 -10Q-20 -21 -12 -25',shine,1.7)
  }
  A.part('head');
  if(A.form.head){A.part('');return}
  const gemTone=A.item('head')?.tone||(east?'#55c7ad':knight?'#68b8eb':T?'#55c9a6':'#70aacc');
  if(cult||priest){
    const hi=look.cls==='hpriest',outer=cult?'#291f39':T?'#20505d':'#394567',cloth=cult?'#654472':'#fff3d6';
    P('M-37 32L-54 50L-51 19L-62 31Q-56 3 -61 -25Q-52 -61 -20 -62L8 -70Q43 -58 51 -38L54 11L45 -9L26 -32Q-10 -33 -32 -13L-30 1L-39 0Z',G(-46,-58,-13,27,cloth,cult?'#442d58':'#e8d4b5',outer),ink,2.9);
    P('M-40 12L-45 -18Q-29 -44 23 -45L45 -30L48 -15L24 -30Q-12 -29 -34 -10Z',outer,ink,2);
    L('M-41 -1L-41 -17Q-24 -41 21 -42L42 -28',gold,3);
    if(T||hi||east)P('M-22 -35L-41 -64L-17 -53L-14 -72L3 -50L24 -70L22 -38L7 -24Z',gold,ink,2.1);
    gem(8,-38,hi||T?15:11,cult?look.O.c3:gemTone);
    if(priest&&east&&!fox)for(const sign of [-1,1])X(sign*33,-33,sign*.2,()=>{
      const horn='M0 0Q19 -18 19 -47M15 -25L30 -38M8 -12L26 -18M17 -30L10 -42';
      L(horn,ink,7);L(horn,'#e7bc77',4)
    },sign,1);
    if(priest)L('M-47 -17L-46 14L-52 31','#fff7d3',2.6);
  }else if(knight||hunt||east||race==='bandit'||look.cls==='badger'||T){
    const band=hunt?'#304e41':east?'#35455a':knight?'#554660':'#85372c';
    P('M-46 -23Q-10 -48 22 -44L44 -39L45 -28L21 -33Q-12 -31 -42 -10Z',G(2,-46,5,-17,T?'#eac587':band,band,'#2b2230'),ink,2.4);
    L('M-41 -18Q-6 -37 20 -39L43 -35',knight||east||T?gold:'#d39e65',2.6);
    if(knight||role==='mage'){
      P('M-23 -34L0 -45L11 -64L22 -47L31 -53L29 -37L12 -21L4 -32Z',gold,ink,2);
      gem(12,-36,11,gemTone);
      P('M-37 12L-57 -9L-47 -7L-64 -32L-46 -27L-56 -52L-32 -36L-26 -17Z',G(-36,-49,-31,0,'#fffad9','#d5bb80','#6c5864'),ink,2.3);
      L('M-50 -41L-35 -24L-49 -28L-37 -13',gold,2);
    }else if(hunt){
      P('M-34 -15Q-57 -22 -69 -63L-48 -48L-51 -55Q-26 -36 -34 -15Z',G(-64,-60,-33,-17,'#ffffca','#94b97e','#2d635e'),ink,2.3);
      L('M-64 -57L-33 -14',gold,1.7);gem(-34,-16,10,gemTone)
    }else if(east)gem(-34,-19,10,gemTone)
  }
  A.part('');
}
// 身份只属于画稿。眼神、发式、脸型与职业装备独立，换装、重进地图时仍能相认。
const locks=[
  ['#ffda8b','#e19651','#a34b2b','#542531'], // 赤铜
  ['#fffadc','#ebcc87','#bf8849','#634036'],
  ['#fffaf1','#e3ded9','#a0a3af','#534a5c'],
  ['#e4ad84','#a15e44','#67352e','#361e28'],
  ['#a0a1bf','#5e5973','#37344e','#1b192a'],
  ['#ffeac9','#f0cecd','#bc898e','#593951'],
  ['#c7e2dc','#779997','#436266','#223040'],
  ['#d09e8b','#79555a','#47333b','#261c2e']
];
const gazes=[
  ['#192b3a','#295574','#5595b2','#99dbda'],['#112b32','#206963','#67bca1','#f9f3b5'],
  ['#4a2534','#914130','#f18c42','#ffe08a'],['#271d40','#634975','#9f7ab7','#fbcfe1'],
  ['#3f2532','#6d3926','#b36c34','#ffd284'],['#1f2130','#5b5f78','#9597b6','#dfecfc']
];
const jaws=[
 'M-40-22C-32-46 19-57 38-33Q49-21 44-1L45 14L40 29L26 44L5 45L-15 36L-30 24Z',
 'M-40-22C-32-46 19-57 38-33Q49-21 44-1L46 14Q45 36 23 42Q-7 49-33 24Z',
 'M-40-22C-32-46 19-57 38-33Q49-21 44-1L45 14Q42 27 20 43Q13 48 6 43L-30 25L-40 24Z',
 'M-40-22C-32-46 19-57 38-33Q49-21 44-1L45 17L36 34L21 48L9 48L-12 39L-32 21Z'
];
const smiles=['M4 30Q12 26 22 29','M4 27Q12 35 22 26','M4 29L17 29L23 26','M5 30L20 29','M5 27Q11 33 19 28'];
const widths=[1.05,1.025,.956,.976], openEyes=[.84,1.06,.93,.76,.97], slopes=[.15,-.05,.06,.015,-.025];
function faceOf(hair,cut,back,jaw,eyes,mark,mood){
  return {colors:locks[hair],cut,back,jaw:jaws[jaw],width:widths[jaw],iris:gazes[eyes],mark,
    mouth:smiles[mood],open:openEyes[mood],tilt:slopes[mood],delay:(back+cut*7+hair*3+eyes*5)%31*.137}
}
const wildFaces=Object.assign(Object.create(null),{
  plain:faceOf(3,1,0,1,4,'spots',4), robber:faceOf(4,0,0,2,2,'stitch',0),
  xbow:faceOf(7,0,2,3,4,'patch',2),zealot:faceOf(4,0,0,3,3,'rune',0),
  acolyte:faceOf(6,3,3,2,0,'tear',3),hpriest:faceOf(2,1,5,3,3,'horn',3),
  hook:faceOf(7,4,2,0,2,'slash',0),badger:faceOf(2,0,1,1,4,'brow',2)
});
const names05=new WeakMap();
const marks05=['spots','slash','stud','rings','tear','brow','leaf','glass','lines','knot'];
function companion(look,name){
  if(!look||!name||look.local||look.identity)return look;
  let names=names05.get(look);
  if(!names)names05.set(look,names=new Map());
  if(names.has(name))return names.get(name);
  let h=2166136261;
  for(let i=0;i<name.length;i++)h=Math.imul(h^name.charCodeAt(i),16777619);
  h=(h^(h>>>16))>>>0;
  const identity=faceOf(h%8,(h>>>3)%6,(h>>>7)%7,(h>>>10)%4,(h>>>12)%6,marks05[(h>>>16)%marks05.length],(h>>>22)%5);
  const result={...look,identity};
  if(names.size>=64)names.delete(names.keys().next().value);
  names.set(name,result);
  return result
}
// 短发、翘辫、束发、波浪长发、双髻、披肩发与高马尾。头骨轮廓随脸型同步缩放。
function identityBack(A,id,t){
  const {P,G,L,X}=A,[shine,light,mid,shade]=id.colors,ink='#211927';
  const color=G(-50,-65,-8,47,light,mid,shade);
  P('M-44-26Q-60-8-47 17L-54 28L-42 27L-41 42L-23 34L29 36L47 31L41 25Q54-6 42-22Z',color,ink,2.6);
  switch(id.back){
    case 1:
      P('M-24-38C-74-87-73-17-60-14L-70-13Q-49 7-28-18Z',color,ink,2.5);
      L('M-59-35Q-53-54-43-43M-59-28L-56-21',shine,2);
      break;
    case 2:
      P('M-29-43C-67-83-17-99 4-81Q22-65 5-49Z',color,ink,2.8);
      L('M-36-68Q-32-84-16-82L-19-78L-8-81',shine,2);
      P('M-39-66L4-73L6-61L-32-52Z','#b4753d',ink,2);L('M-36-63L2-69','#ffd47e',2);
      break;
    case 3: case 5:
      P(id.back===3?'M-43-31C-72-3-42 6-61 30Q-71 44-60 59L-56 48Q-53 66-35 70L-37 58L-26 61L-20 34L24 31L35 47L51 63L46 50Q57 58 65 48Q47 39 52 15Q59-23 37-39Z':'M-47-28Q-55-7-53 14Q-47 48-64 72L-51 67L-41 74L-24 59L-22 33L25 32L39 56L57 69Q50 42 54 14L43-26Z',color,ink,2.6);
      if(!A.low)L('M-48 15Q-46 36-54 49M-37 41L-42 56M44 34L48 49',light,1.6);
      break;
    case 4:
      P('M-38-20C-87-31-62-80-28-55L29-51C68-78 75-27 38-22Z',color,ink,2.6);
      L('M-57-43Q-54-55-45-54M44-52L52-50',shine,2.2);
      break;
    case 6:
      X(-36,-40,.044*Math.sin(t*2),()=>{
        P('M9-8Q-31-33-38 10L-30 2Q-16 21-39 52L-29 48L-32 59Q-10 51-7 26L-4 38L10 12Z',G(-37,-12,-18,55,light,mid,shade),ink,2.5);
        L('M-30 0Q-26-10-20-9M-23 6Q-14 19-22 33',light,2);
      });
  }
}
const bangs05=[
  'M-34 16L-38-2L-53-12L-46-18L-64-40L-38-36L-45-54L-18-50L-13-68L2-58L26-72L25-56L52-56L45-40L61-36L48-22L46-4L24-25L-1-9L6-23L-18-11L-14-24L-28-11L-28 15Z',
  'M-34 17Q-60-14-46-41Q-34-59-19-55C-1-74 35-62 49-40L44-42Q55-23 45-2L34-22L35-11L24-29Q-3-10-21-9L-14-16Q-32-8-27 20Z',
  'M-37 32C-69-54-19-69 5-59Q55-64 48-1L36-20L36-10L26-21L23-14L8-14L6-23L1-13L-19-13L-17-21Q-31-3-21 28L-30 22L-27 36Z',
  'M-34 25Q-60 2-50-24L-61-17Q-53-57-23-54Q-7-70 21-55Q54-48 46-2L34-20L36-7L24-23L19-11L9-19Q-2-3-17-1L-9-15Q-30-6-26 16L-34 11L-28 30Z',
  'M-34 20Q-50-2-49-28Q-45-59-8-59L11-66L10-57Q49-56 46-4L33-18L35-9L25-26L13-19L9-26L-9-17L-6-25Q-28-18-27 4L-32 0L-29 20Z',
  'M-35 26Q-56 2-49-27L-56-20Q-51-61-12-57C5-75 47-56 48-30L45-3L35-23L37-10L21-32Q14-14-6-7L-3-15Q-34 3-22 35L-33 19L-30 40Z'
];
const partings05=[
 'M-42-29L-19-38L-24-44L-3-38L12-52L10-40L32-46L24-34L-4-28L1-34L-23-27L-22-31Z',
 'M-34-20Q-4-32 7-50L5-41L14-45Q8-35-9-30L-3-36Z',
 'M-36-29L-32-39L-23-42L-25-37L-16-43L-2-43L-7-37L12-41L17-32L-3-34L-13-30L-14-35Z',
 'M-41-28Q-20-47 1-45L-9-39L8-42L-8-32L-13-34L-28-26L-23-33Z',
 'M-37-27L-31-37L-18-46L-22-39L2-48L-6-40L12-44L-2-37L-16-35L-15-39Z',
 'M-40-24Q-32-42-6-48L-14-41L12-45L-4-37L-11-38L-27-27L-23-35Z'
];
function identityHair(A,id){
  const {P,G,L}=A,[shine,light,mid,shade]=id.colors;
  P(bangs05[id.cut],G(-22,-60,-2,15,light,mid,shade),'#211927',2.8);
  P(partings05[id.cut],light,null);
  if(!A.low){
    L('M-37-36Q-32-42-23-44M-18-47L-11-50L-13-47L-6-49',shine,1.8);
    L(id.cut===2?'M-19-36L-21-22M-7-36L-8-18M18-38L21-21':'M-36-9Q-31-23-13-29M18-43L34-35L30-36L42-26',shade,1.3);
  }
}
function identityMark(A,id){
  const {P,L,E}=A,ink='#261c2b',bronze='#d79a54',wine='#a4413c';
  switch(id.mark){
    case 'spots':
      E(-17,19,1.5,1.5,'#b0684e');E(-13,22,1.45,1.45,'#b0684e');
      E(-9,18,1,1,'#b0684e');E(37,18,1.1,1.1,'#b0684e');break;
    case 'slash':
      L('M-20-8L-16 5M-14 12L-10 27M-17 20L-10 17',wine,2);
      L('M-12 12L-9 22','#fff0ba',1);break;
    case 'stud':
      E(-36,21,5,5,bronze,ink,1.7);E(-37,20,2,2,'#fff0c8');break;
    case 'rings':
      E(-35,23,4,8,null,ink,5);E(-35,23,4,8,null,bronze,2.5);
      E(-42,18,3.1,4,null,bronze,2);break;
    case 'tear':
      P('M-14 13L-10 19L-11 28L-17 19Z',A.race==='cultist'?A.look.O.c3:'#5d658f',ink,1.2);break;
    case 'brow':L('M-20 4L-16 12M-17 2L-13 10','#f6d099',2.6);break;
    case 'leaf':
      P('M-36 20Q-48 26-40 43Q-28 36-36 20Z','#579488',ink,1.8);
      L('M-36 24L-39 39','#ffe684',1.6);break;
    case 'glass':
      L('M-32 2L-21 7M10 8Q17 5 21 8M43 6L46 1',ink,2.5);
      E(-5,9,15,13,'#b4e8fc28',ink,3);E(32,8,11,12,'#b4e8fc28',ink,3);
      L('M-18 11Q-14 24 1 20M24 16L29 19L35 19',bronze,1.7);
      L('M-16 6L-11 1M25 6L29 1','#fffbe1',2.4);break;
    case 'lines':
      L('M-19 14L-24 14M-17 17L-21 20M38 15L42 13M0 23L-4 29M28 22L30 27','#aa5a4b',1.6);break;
    case 'knot':
      L('M-34 21L-42 46M-34 22L-29 40',wine,3);
      P('M-35 16L-27 24L-35 33L-44 24Z',bronze,ink,1.9);E(-35,24,4,4,wine);break;
    case 'patch':
      L('M-34-14L14 8L43-16',ink,5);
      P('M-21 0L-4-3L11 2L8 14Q-1 22-18 15Z','#48313a',ink,2.2);
      L('M-18 3L-5 0L7 4',bronze,1.7);break;
    case 'stitch':L('M-43-42L-53-30M-38-36L-46-25M-34-29L-39-20','#c4995c',3);break;
    case 'rune':P('M-13 17L4 24L-12 30L-6 24Z',A.look.O.c3,ink,1.3);break;
    case 'horn':
      P('M-32-24Q-66-33-59-74L-44-53L-44-62L-26-39ZM32-39L52-67L49-52L62-64L56-35L43-26Z','#b69568',ink,2.3);
      L('M-55-60L-47-42L-36-34M46-37L55-49','#f9e6b8',2.4);
  }
}
// 融合稿的眉眼比例用于同一角色的地图模型、试穿和头像。
function portrait(A,T,t,a){
 const {race,role}=A,zoom=role==='rogue'?.827:role==='mage'?.812:.842;
 const k=race==='dwarf'?1.15:race==='kuafu'||race==='brute'?.91:race==='qingqiu'?1.04:1;
 A.X(0,0,0,()=>features(A,role,T,t,a),zoom*(race==='dwarf'?.98:k)*(A.identity?.width||1),.85*k)
}
function features(A,role,T,t,a){
 const {c,P,L,E,G,R,X,race,look,east,identity:id}=A;
 const m=role==='mage'||role==='priest',z=role==='rogue'||look.cls==='robber',w=!m&&!z;
 const elf=race==='elf',fox=race==='qingqiu',brute=race==='brute'||race==='kuafu',cult=race==='cultist';
 const heavy=race==='dwarf'||brute,priest=role==='priest',hunt=role==='hunter',pal=role==='paladin';
 const fullHat=role==='mage'&&!east;
 const local=look.local,stern=local?.job==='cap'||cult||brute;
 const openness=id?.open||1;
 const custom=id&&!z&&!fullHat&&!cult&&(local||role==='npc'||!A.item('head')||A.stage('head')<3);
 const ink='#211927',wine='#522638',shade='#3b2834';
 const gold=G(-16,-41,6,22,'#f9dca0','#daa65b','#99502a','#ebbb6e','#603134');

 const metallic=G(-25,-50,42,-22,'#de8e3d','#ffe0a0','#b47232','#e9bd79','#96501f');
 const light='#fff4bf';
 const motion=Math.sin(Math.PI*a);
 const no=(d,f)=>P(d,f,null), brow=id?id.colors[3]:w?'#622820':z?'#1a203b':'#6b4d72';
 const gem=(x,y,r,col)=>X(x,y,0,()=>{
    P('M0 -12L9 0L0 12L-9 0Z',gold,ink,1.5);P('M0 -9L6 0L0 9L-6 0Z',col,shade,1.2);
    no('M-6 0L0 -9L-1 1L0 9Z','#ffffff99');no('M-1 1L6 0L0 9Z','#4e146b66');E(-2,-3,1.6,2.2,'#fff')
 },r/12);
 const fac=(x,y,s,q)=>X(x,y,q,()=>{
    no('M-1 -7L1 -1L5 0L1 1L0 7L-1 1L-6 0L-1 -1Z',light)
 },s);

 // 三种眼型拥有不同的眼眶、眉弓与瞳孔遮挡关系。
 function eye(x,y,far){
   const k=(t+(id?.delay||0)+(w?0:m?.78:1.5))%4.6;
   const b=(1-D.blink)*Math.min(1,Math.abs(k-3.18)/.115);
   const tilt=id?id.tilt:pal?.012:hunt?.125:priest?-.055:heavy?.146:z?.098:w?.06:-.012;
   const iris=id?id.iris:cult?['#19203a','#16658d','#32acc4','#b0ffff']:
     fox||heavy?['#4a2534','#914130','#f18c42','#ffe08a']:
     hunt||priest?['#112b32','#206963','#67bca1','#f9f3b5']:m?['#2b2448','#65528e','#ad79d2','#f6c297']:w?['#192b3a','#295574','#5595b2','#99dbda']:['#162a38','#105756','#49a59d','#b1e4c7'];
   const d=m?'M-12 -2Q-7 -11 3 -9Q10 -8 11 1Q9 9 1 9Q-9 9 -12 -2Z':w?'M-12 -4Q-4 -9 9 -4L11 0Q8 7 1 7Q-9 8 -12 -4Z':'M-12 -4Q-5 -6 3 -3L11 -1Q8 5 1 5Q-9 5 -12 -4Z';
   X(x,y,far?-tilt:tilt,()=>{
    if(b<.12){L('M-11 -1Q-2 3 10 0',ink,2.2);return}
    X(0,0,0,()=>{
     P(d,G(0,-7,0,4,'#b29491','#f4eee9','#fffcf1'),ink,1.2);
     c.save();c.clip(path05(d));
     X(far?-1.8:2.1,m?-.55:-1,0,()=>{
       const radius=m?7.38:w?6.65:5.98, height=m?9.0:w?7.67:6.08;
       E(0,0,radius,height,G(0,-height,0,height,...iris),ink,1.15);
       E(.3,-.8,radius*.61,height*.75,iris[0]);E(.2,-1.4,radius*.43,height*.58,ink);
       if(!z)L(m?'M-4 5Q-1 8 3 5':'M-4 4Q0 7 4 4',iris[3],1.14);
       E(far?2.65:-2.65,m?-3.8:w?-2.5:-1.35,m?2.2:w?1.85:1.49,m?2.19:w?1.75:1.45,'#fffbeb');
       if(m)E(far?-4:4,2.6,1,1.16,'#ffefd3');
     });
     c.restore();
     no(m?'M-16 -8L-11 -6Q-5 -14 5 -10Q10 -8 12 -1Q9 -6 4 -7Q-6 -10 -11 1L-13 -3L-17 -4L-13 -5Z':w?'M-14 -6Q-7 -10 8 -5L12 0Q-2 -7 -11 -3L-10 1Z':'M-14 -7L-4 -6L11 -2L11 0L-5 -3L-11 -2Z',ink);
     if(w)L('M-7 8L-3 9L1 9','#b36b4b',1.05);
     if(m)L('M-4 10Q-1 11 2 10','#c6846e',.95);
    },1,b*openness*(heavy?.79:priest?.85:pal?.92:hunt?.87:1));
   },far?-.77:1,1);
   X(x,y-(m?14:w?12:9)+motion*.85,id?(far?-1:1)*id.tilt:0,()=>{
    P(m?'M-11 2Q-7 -4 3 -2L9 1Q-6 -1 -11 2Z':w?'M-15 -3L-9 -5L-3 -4L12 2L10 5L-6 0L-14 0Z':'M-13 -4L-3 -4L11 1L10 4L-3 -1L-12 -1Z',brow,ink,.78)
   },far?-.77:1,1);
 }
 // 后发与帽内阴影
 if(id)identityBack(A,id,t);
 if(w&&!id)P('M-38 -19Q-58 -5 -46 22L-53 29L-39 32L-40 43L-22 37L36 38L44 30L38 27Q53 2 40 -25Z','#542332',ink,3.2);
 if(!id&&(fullHat||fox||elf)){
  P('M-45 -37Q-63 -7 -54 27Q-47 50 -65 61Q-49 65 -45 56L-47 65L-19 49L21 44L50 55L47 47Q52 53 61 51Q48 42 52 15L51 -40Z',G(-57,-10,44,4,'#766798','#dedbf4','#9089b8','#51476b','#deddf1'),ink,2.8);
 }
 if(elf){
  P('M37 -14L66 -24Q62 -1 39 12Z','#f5bd98',ink,2.6);
  no('M43 0L60 -17L49 -1Z','#b86b66');
 }
 if(z)P('M-48 -12Q-65 8 -50 31L-60 45Q-35 59 5 52L42 42L49 -16Z','#18162c',ink,3.2);
 const face=id?id.jaw:w?'M-40 -22C-32 -46 19 -57 38 -33Q49 -21 44 -1L45 14L40 28L24 43L8 45L-15 36L-30 24Z':'M-40 -22C-32 -46 19 -57 38 -33Q49 -21 44 -1L45 14Q43 29 21 42Q13 48 4 43Q-16 35 -30 25L-40 24Z';
 P(face,brute||race==='bandit'?G(0,-20,9,38,'#9e5437',A.skin,'#eab277','#ba754e'):cult?G(0,-18,0,42,'#91829a',A.skin,'#e0d5c6'):G(-10,-18,15,38,m?'#f0c0a0':'#cc8261',m?'#f8d3ab':'#efb585',m?'#ffebcd':'#ffcf99',m?'#fcc89b':'#e59e70'),ink,2.5);
 no('M-39 -9Q-26 -29 -5 -22L30 -32Q44 -27 44 -6L40 -9L36 0L30 -16Q22 -8 18 -7L20 -17Q8 -6 -8 -2L-6 -10Q-13 0 -25 9L-20 29Q-12 39 18 43Q7 47 -14 37L-31 28Z','#bc56534d');
 no('M16 5L22 16L24 18L19 20L15 18Z','#d5684d63');
 L('M16 18L19 20L22 19','#b36552',1.25);
 E(-19,23,11,6,R(-19,23,11,'#ee64453c','#f24a3d00'));
 E(37,21,7,5,R(37,21,7,'#ff724430','#ff784500'));
 if(!elf&&!fox){
   P('M-33 4Q-49 -4 -45 12Q-42 25 -30 24L-26 19',brute?A.skin:'#ffbf88',ink,2.25);
   L('M-40 9Q-37 6 -33 14L-37 15L-33 18','#aa5144',1.65);
 }
 eye(-5.3,z?7:8,false);eye(32,z?6.4:7.25,true);
 if(!z){
    L(id?id.mouth:stern?'M4 30Q13 26 21 29':local?.job==='shop'?'M3 27Q12 35 21 26':w?'M4 29Q13 31 21 27':'M6 29Q12 32 19 28',wine,1.8);L('M11 34L15 34','#ffeed4',1.2);
    if(!id&&(role==='warrior'||race==='bandit')){L('M-22 12L-17 24M-22 19L-18 17','#b04e45',1.25)}
    else if(m){L('M-23 21L-25 24M-18 21L-20 24M38 19L37 21','#d56f67',.8)}
 }
 if(custom)identityHair(A,id);
 else if(role==='warrior'&&!east&&!elf){
   const h=G(-17,-64,-5,18,'#d98a46','#994527','#7a2c26','#341c2b');
   P('M-34 14L-42 -3L-58 -14L-47 -17L-67 -40L-39 -37L-47 -53L-24 -51L-21 -65L-3 -56L6 -71L20 -58L41 -63L38 -52L56 -52L49 -40L61 -35L46 -23L47 -5L35 -15L22 -24Q12 -12 -5 -8L1 -20L-16 -9L-14 -19Q-28 -6 -27 13L-31 8L-30 19Z',h,ink,3);
   no('M-62 -37L-32 -33L-40 -47L-18 -43L-19 -61L-10 -50L-3 -48L6 -68L12 -51L37 -61L21 -39L-18 -31L-35 -18L-33 -28Z','#cd6b32');
   no('M-27 -10L-33 -17L-31 -11L-40 -13L-34 9L-32 4L-30 15Z','#51202b');
   P('M-38 -24Q-29 -42 -8 -40L-13 -51Q-4 -47 9 -45L33 -53L23 -42L43 -42L35 -38L47 -25L33 -30L31 -23L23 -26Q18 -17 1 -10L8 -23L-13 -11L-7 -27L-26 -15L-22 -23Z',G(1,-50,5,-12,'#d1793c','#934024','#5e1d23'),wine,1.6);
   no('M-26 -31L-11 -37L-12 -33L-2 -38L10 -38L-2 -30L-1 -34L-10 -29L-11 -31L-20 -27L-20 -31ZM29 -38L37 -34L30 -32Z','#ef9950');
   L('M-61 -39L-38 -36M-20 -62L-6 -57M6 -69L12 -57M-34 -25Q-27 -36 -15 -37','#ffcf7a',1.9);
   A.part('head');
   if(T&&!A.form.head){
     P('M-48 -8L-58 -42L-39 -52L-21 -62L9 -53L30 -60L46 -45L47 -25L40 -33L23 -33L-8 -38L-34 -26L-35 -6Z',G(-12,-55,0,-5,'#7087ad','#253354','#13192f','#536588'),ink,2.8);

     P('M-45 -16L-38 -30L-10 -42L12 -39L27 -46L43 -42L46 -32L31 -37L23 -25L12 -32L-9 -36L-32 -24L-37 -11Z',metallic,ink,2);
     P('M-48 -16L-60 -29L-51 -29L-65 -51L-46 -44L-49 -65L-32 -48L-27 -24L-34 -5Z',G(-51,-58,-37,-9,'#939db4','#566489','#28334c','#485571'),ink,2.65);
     no('M-59 -47L-44 -38L-39 -25ZM-46 -59L-35 -44L-35 -30Z','#adbbcb');
     L('M-62 -49L-47 -43M-48 -62L-35 -48L-29 -21L-37 -9',metallic,2.5);
     P('M-37 -24L-31 -18L-37 -12L-43 -18Z',gold,ink,1.65);
     P('M16 -39L20 -49L25 -63L32 -50L30 -36L23 -27Z',gold,ink,1.9);
     gem(24,-42,9,'#de5030');
   }
 }
 if(fullHat){
   const hair=id?G(-40,-37,1,48,...id.colors):G(-40,-37,1,48,'#fbffff','#effaff','#d0cce8','#9c88b8','#786599');
   P('M-40 28Q-58 7 -48 -30L-30 -53L39 -47Q56 -27 45 9L36 -19L37 -9L21 -28Q17 -15 0 -8L4 -20Q-5 -5 -19 0L-17 -11Q-32 3 -22 24L-27 21L-22 34L-31 30L-33 35Z',hair,ink,2.65);
   no('M-48 -20L-36 -36L8 -34L-16 -19L-9 -28L-27 -15L-26 -23L-40 -14L-37 -24ZM15 -33L8 -15L17 -24L19 -23L22 -30L35 -17L27 -34Z',id?id.colors[1]:'#fffef7');
   L('M-39 -10Q-30 -23 -17 -26M-27 6Q-29 -5 -11 -19M0 -28L-9 -10M27 -30Q35 -19 37 -16','#74638f',1.1);
   X(-39,8,-.1+Math.sin(t*2)*.054-.14*motion,()=>{
     P('M-2 -12Q-4 15 -11 26Q-22 42 -11 57L-15 44Q-11 66 1 71Q-4 65 0 55Q12 47 8 32L12 39Q12 29 6 17Q1 6 10 -14',id?G(-9,-10,4,53,...id.colors):G(-9,-10,4,53,'#b4bbdf','#faf9ff','#c9c7ed','#8472ad'),ink,1.9);
     L('M1 1Q-10 30 -6 44M3 19Q9 34 0 46',id?id.colors[1]:'#fffcff',1.6);
   });
   A.part('head');
   if((!A.form.head||A.form.head===2)&&!T){
     P('M-78 -22Q-66 -36 -48 -51Q-45 -73 -71 -83L-59 -95Q-32 -99 -5 -83L28 -68L48 -43Q62 -38 65 -23Q36 -38 12 -31L-19 -35Z',G(-36,-89,-16,-28,'#8c9ad0','#385787','#152245','#374b7d'),ink,3.1);
     no('M-60 -90Q-26 -98 -4 -78L15 -58L-16 -69L-43 -57Q-35 -84 -60 -90Z','#738bc4');
     P('M-52 -53Q-7 -73 43 -51L49 -38Q-5 -60 -58 -38Z',gold,ink,2);
     P('M-83 -25Q-58 -49 -16 -49Q46 -51 65 -24Q59 -20 52 -22Q25 -35 4 -33Q-30 -33 -60 -15Q-77 -10 -83 -25Z',G(-54,-48,-47,-11,'#385584','#93a0d3','#283358','#131832'),ink,2.8);
     L('M-80 -26Q-52 -40 -27 -39M16 -41Q42 -39 59 -28','#f7c86e',2.25);
     gem(-36,-43,13,'#48b7ea');fac(-36,-44,1,0);
     L('M-69 -86L-75 -68','#a97742',2.1);fac(-75,-65,1.3,.15);
   }else{

     // 耳侧只留一枚月牙，银发在鬓角露出。
     P('M-53 -26Q-49 -53 -27 -60Q2 -75 27 -53Q42 -46 47 -23Q37 -39 26 -38L-22 -31Z',G(-39,-58,10,-17,'#fffae9','#dad6e7','#8c89ae','#c6c6de'),ink,2.64);
     no('M-41 -41Q-27 -64 -4 -59L-10 -56L5 -59L20 -52L8 -51L16 -44L-2 -50L-16 -45L-12 -51L-24 -47L-19 -53Z','#fffbed');
     L('M-44 -32Q-34 -46 -20 -51M7 -55Q20 -49 23 -41','#8a8199',1.49);
     P('M-54 -26L-39 -36L-7 -43L10 -40L24 -57L34 -41L43 -42L47 -30L37 -35L24 -23L9 -34L-8 -35L-30 -28L-47 -16Z','#4e365c',ink,2.18);
     L('M-46 -24L-30 -34L-8 -40L11 -37L23 -49L34 -38L43 -39',metallic,2.8);
     P('M-39 -13Q-57 -21 -49 -46Q-45 -30 -29 -33L-37 -48L-19 -31Q-25 -16 -39 -13Z',gold,ink,1.9);
     no('M-42 -25L-30 -25L-33 -21Z','#76402b');
     gem(24,-38,11,'#ff8f38');
   }
 }
 if(z&&A.form.head!==2){
   A.part('head');
   const trim=T?'#8676a1':'#4c9a98';
   P('M-37 11Q-46 -5 -42 -24L-15 -44L23 -34Q39 -31 45 -5L38 -10L31 -6L27 -20Q19 -8 8 -2L12 -14L-10 -4L-6 -15Q-21 -8 -23 10L-29 6L-26 20Z',id?G(-37,-36,0,4,...id.colors):G(-37,-36,0,4,'#aca3ce','#686396','#303354','#14172d'),ink,2.6);
   no('M-20 -15L2 -33L19 -29L-5 -12L-2 -20L-12 -11L-10 -16ZM27 -27L38 -16L34 -16Z','#a19cca');
   P('M-26 7L-9 18L7 21L20 16L34 21L45 15L43 33L21 50L-8 43L-30 26Z',G(0,13,10,47,T?'#544163':'#2d5553','#171a2d','#30223e'),ink,2.6);
   L('M-25 13L-6 22L8 25L19 20L34 25L43 20',trim,2);
   no('M15 25L18 43L22 25L29 29L20 36L9 30Z',T?'#6c5482':'#486570');
   P('M-26 39L-48 45L-60 32L-53 31Q-72 8 -57 -36L-61 -49L-29 -48Q-8 -69 28 -61Q50 -55 51 -35L58 -25L49 10L40 -13L26 -23Q-15 -18 -29 -1Q-35 19 -26 39Z',G(-47,-53,10,25,T?'#807099':east?'#93575c':role==='npc'?'#946442':'#527c83',T?'#483e60':east?'#54314a':role==='npc'?'#624539':'#274754',T?'#352846':east?'#302538':'#152d38','#161324'),ink,3);
   no('M-53 -41L-36 -40L-47 -14L-52 15L-58 2ZM-27 -45L-7 -57L21 -57L-15 -43L-45 -22Z',T?'#75648e':'#526776');
   P('M-38 33Q-51 -1 -35 -14Q-25 -27 26 -33L47 -17L49 -1L39 -14L26 -20Q-13 -15 -26 1Q-32 12 -29 27Z',trim,ink,1.8);
   L('M-52 -44L-30 -44Q-9 -64 20 -59',T?'#d9b5f3':'#92b5ac',1.65);
   if(T){

     P('M-38 4L-52 -13L-43 -10L-65 -34L-49 -30L-58 -51L-32 -35L-24 -16Z',G(-57,-59,-34,-1,'#a59eca','#45445f','#26203c','#674598'),ink,2.5);
     L('M-54 -44L-34 -22L-52 -27M-46 -16L-34 -14',metallic,2);
     P('M-40 -13L-26 -26L-14 -19L-31 -6Z',gold,ink,1.9);
     gem(-29,-16,7,'#9765c1');
   }else{ P('M-43 -11L-33 -17L-27 -12L-37 -2Z','#ab8855',ink,1.8);E(-36,-10,1.8,1.8,'#efe2b1') }
 }
 if(z&&A.form.head===2)coiffure(A,T,gem,gold);
 if(!custom&&!z&&!fullHat&&(role!=='warrior'||east||elf))coiffure(A,T,gem,gold);
 A.part('');
 if(elf){
   P('M-28 8Q-43 5 -66 -10Q-62 10 -43 18Q-35 25 -26 19','#ffc499',ink,2.25);
   no('M-58 -2L-32 12L-39 16L-42 12L-40 11Z','#b3605c');L('M-63 -6L-43 5','#fff1b9',1.5);
   X(-37,18,.08*Math.sin(t*2.6),()=>{E(0,1,3,3,gold,ink,1.2);L('M0 3L0 11','#a96c30',1.9);gem(0,13,6,T?'#ff7443':'#48d8f1')});
 }
 if(A.form.head)suitCrown(A,gem);
 heritage(A,T,t,gem);
 if(id)identityMark(A,id);
 if(look.local)insignia(A,gem);

}
// 营地路人、山贼、力士、祭徒。直接取这一次的行头，天倾墟的同模人物仍穿自己的阵营色。
function npc(A,T,t,a,head){
  const {P,L,E,G,X,look,skin,low}=A, {O,cls}=look;
  const {c1:cloth,c2:deep,c3:edge,wp}=O, ink='#231b27';
  const robe=O.body==='robe', high=cls==='hpriest', brute=A.race==='brute',
        bow=wp==='bow', staff=wp==='staff', plain=!wp, heavy=wp==='hammer'||wp==='yue';
  const stride=A.riding?0:A.stride, step=A.riding?0:Math.cos(A.phase)*A.move;
  const wind=D.walk(1.91), bob=wind*2.6-1.35*Math.sin(1.91), flow=D.walk(2.53);
  const pulse=Math.sin(Math.PI*a)**2;
  const cast=staff?Math.max(D.toss,D.pre*.92):0, aim=bow?D.aimed:0, cut=staff||bow?0:D.out;
  const fill=(d,f)=>P(d,f,null), draw=(d,f,w=2.4)=>P(d,f,ink,w);
  const light='#ffe8bb46', shadow='#150f216c', glint='#fff3d0';
  const brass=(x,y,u,v)=>G(x,y,u,v,'#e8be78','#a36838','#6d4130','#cd9054');
  const iron=(x,y,u,v)=>G(x,y,u,v,'#d0dee1','#7e8a98','#465062','#7b8da0');
  const leather=(x,y,u,v)=>G(x,y,u,v,'#ad7450','#7c4a36','#4a302d');
  const panel=(x,y,u,v)=>G(x,y,u,v,cloth,deep,cloth,deep);
  const tones=(x,y,u,v)=>G(x,y,u,v,skin,skin,'#925b49');
  // 披风随风抬起外侧，祭司内衬有一道对色。弓手背负短箭袋。
  torso(A.c);if(O.cape||high) X(-17,-149+bob,.025*wind+.21*A.move+.14*D.out+1.34*D.down,()=>{
    draw('M-10-8Q-46 20-52 64Q-56 85-84 99L-60 97L-67 108Q-46 118-30 112L-18 120Q6 112 41 119L57 106Q38 59 43-3Z',
      G(-80,112,20,70,O.cape||cloth,deep,ink));
    fill('M-73 96Q-51 81-45 58L-30 15Q-41 78-59 93L-49 90Z',light);
    if(robe)L('M-61 105Q-46 112-26 105L-17 112',edge,2.4);
  },1-.09*D.late,1-.75*D.down);
  if(bow) X(-33,-128,-.49,()=>{
    for(let i=-1;i<=1;i++) X(i*6,-26,.11*i,()=>{
      L('M0 29V-18','#af8151',3);
      draw('M0-32L-4-25V-12L0-9L4-12V-25Z',i?edge:'#c7b791',1.4);
    });
    draw('M-15-9H15L11 56Q-3 61-12 55Z',leather(-12,0,9,0));
    draw('M-17-14H17V-5H-17Z',brass(-16,-9,16,-9),1.8);
  });
  A.c.restore(); // 远腿先落，靴底独立于上身呼吸。袍下遮住的裤褶不用画。
  for(const s of [1,-1]){
    const foot=(robe?19:28)+(brute?3:0), lift=A.riding?14:Math.max(0,s*step)*13;
    const bootX=s*(foot+19*stride)+D.fold*(s===1?44:68)+D.out*(s===1?14:-5), bootY=-(s>0?4:0)-lift-(21+6*s)*D.fold+5*D.late;
    const rot=.048*step+D.fold*(s===1?-1.26:-.95),hipY=-88+D.hipY,hipX=s*15+D.hipX,dx=bootX+39*Math.sin(rot)*D.fold-hipX, dy=bootY-39*Math.cos(rot)-hipY;
    X(hipX,hipY,-Math.atan2(dx,dy),()=>{
      draw('M-17 0H16L18 29L14 47L-13 50L-15 30L-22 16Z',deep);
      if(!robe&&!low)fill('M-15 9L6 16L-8 18L4 27L-11 23L-4 35L-12 34Z',light);
    },1,Math.hypot(dx,dy)/44);
    X(bootX,bootY,rot,()=>{
      draw('M-14-50H12L9-20L15-13Q30-11 27-3Q26-1 10-1L-12-2L-11-17L-14-21L-11-28Z',G(-11,-31,16,-8,'#644637','#3b2b2d','#694736'));
      fill('M-13-34L-8-22L-9-15L0-17L6-14L-3-9L-9-10L-9-6L22-6L26-4L24-2H-10Z',shadow);
      fill('M-7-17L-2-22L4-21L1-18ZM3-11L12-13L20-10L9-9Z',light);
      if(!robe) {
        draw('M-17-52Q-4-46 15-51L13-38L9-35L-16-40Z',brute?iron(-12,-49,15,-31):leather(-13,-41,11,-42),1.9);
        L('M-12-31L8-26M-10-23L9-30',brute?edge:'#bb8958',3);
      }
      if(!low)L('M-10-6H13L25-7',ink,1.6);
    },s,1);
  }
  // 肩、肘、腕三点。每段用局部坐标，走动时不生成新的路径。
  function joint(x,y,u,v,fn,k=1){
    X(x,y,Math.atan2(x-u,v-y),fn,k,Math.hypot(u-x,v-y)/32);
  }
  function arm(s,ex,ey,hx,hy){
    const bare=wp==='yue', front=s<0, size=brute?1.21:1;
    joint(31*s,-143,ex,ey,()=>{
      draw('M-13 0Q-9-14 9-8L15 6L11 16L14 27Q12 40-11 36L-15 22Z',bare?tones(-12,7,10,22):panel(-14,0,14,4));
      fill('M-9 10L-8 4L2 1L-1 6L6 15L-2 12L-5 26L-9 28Z',light);
    },size);
    joint(ex,ey,hx,hy,()=>{
      if(robe){
        draw('M-14-4Q-3-9 11-5L22 31L-16 27L-11 20Z',panel(-7,0,14,26));
        fill('M-8 3L-9 19L-5 15L-7 22L2 23Z',light);
        draw('M-16 20L19 24L23 33L-17 29Z',edge,1.8);
      }else{
        draw('M-13-2Q0-9 14-2L8 29L-9 31Z',plain?cloth:leather(-14,1,12,3));
        draw('M-15-3L14-1L13 6L-14 5Z',plain?deep:brute?iron(-12,-5,14,7):edge,1.8);
        if(!low)L('M-7 9L9 14M-8 19L7 23',light,2.7);
        draw('M-11 21H10L11 29H-11Z',deep,1.8);
      }
    },size);
    if(brute||high||(!robe&&front&&!plain)) X(s*34,-142,-.1*s,()=>{
      draw('M-18-6Q-15-19 5-19L17-15Q27-9 28 5L18 4L21 12L-10 9Z',
        brute?iron(-11,-18,0,12):G(-8,-17,4,13,edge,cloth,deep));
      fill('M-12-6Q-6-18 6-15L10-12L1-12L-1-9Z',brute?glint:light);
      L('M-9 2L11-1L25 3',edge,3);
      if(!low)E(10,-6,2.8,2.8,'#dbaf70',ink,1);
    },s,1);
  }
  function fist(x,y,r){
    X(x,y,r,()=>{
      draw('M-10-5Q-6-12 4-9L10-6Q13 1 9 6L4 10L-5 9L-11 4Z',plain||robe?tones(-4,-8,6,8):leather(-5,-8,3,8),2.2);
      L('M-9-4L-3-5L3-2L2 1H-5M4 6L9 3','#462630',1.5);
      if(!low)L('M-7-6L-4-7L1-5',light,2.6);
    },brute?1.17:1);
  }
  function prop(){
    if(staff){
      draw('M-4-92H4L3 93L0 103L-3 92Z',leather(-4,0,4,0));
      draw('M-6-83L-17-105L-13-116L-6-98L0-91L9-101L15-120L18-105L6-83L5-74H-5Z',brass(-15,-119,15,-83));
      draw('M-6 83H6L0 104Z',edge,2);
      L('M-5-70H5M-5-65H5',edge,2);
      if(high) {
        draw('M-22-122L-17-138L0-146L17-138L22-122L14-132L0-135L-14-132Z',brass(-22,-146,17,-121),2);
        L('M-13-120L0-139L13-120',edge,2);
      }
      draw('M0-132L10-114L0-96L-10-114Z',G(-9,-125,8,-107,'#fbf9f9',edge,deep));
      fill('M0-129L-7-113L0-116Z',glint);
      if(!low)E(0,-114,19+cast*7,21+cast*7,A.R(0,-114,21+cast*7,edge+'88',edge+'00'));
      return;
    }
    if(heavy){
      draw('M-4-98H5L4 36H-5Z',leather(-4,0,5,0));
      draw('M-7-62H7L5-50H-6ZM-7 29H7L6 38H-5Z',brass(-5,0,6,0),2);
      if(wp==='hammer'){
        draw('M-22-99L-13-94H15L24-100L31-96V-69L25-65L16-69H-14L-23-64L-29-68V-96Z',iron(-12,-98,-10,-67));
        draw('M-10-98H10L7-68H-9Z',brass(-9,-74,9,-74),1.8);
        L('M-24-93V-69M25-93V-72',glint,2.7);
        draw('M0-91L6-82L0-73L-6-82Z',deep,1.4);
      }else{
        draw('M-16-98L7-96Q25-93 34-108Q46-83 29-56Q20-74 5-72L-16-74L-10-83Z',iron(2,-102,13,-62));
        fill('M32-103Q37-81 26-66L30-60Q44-84 32-103Z','#eceddb');
        draw('M-7-100H7L6-68L-7-70Z',brass(-7,-90,7,-90),2);
        L('M0-93V-78',light,3.6);
      }
      return;
    }
    if(wp==='dao'){
      draw('M-6-17L-9-77Q-10-92 9-112L7-90L7-17Z',iron(-9,-93,8,-67));
      fill('M8-108L-3-82L-1-18H6L5-89Z','#f8ebcf');
      L('M-4-81L-2-34',shadow,2);
      draw('M-4-17H4V23H-4Z',deep,1.7);
      draw('M-17-25L-6-22H10L16-26L13-14L0-12L-13-15ZM-6 17H6L4 26H-5Z',brass(-7,-26,3,-10),2);
    }
  }
  torso(A.c); // 远手与兵器。弓弦的两端固定在弓梢，弦中点跟随近手。
  X(0,bob,0,()=>{
    const right=mix(bow?69+20*aim:staff?67+7*cast-5*D.pre:62+19*cut+9*D.pre-8*stride,staff?13:8,D.late);
    const wrist=mix(bow?-108-27*aim-6*D.quick-18*D.out:staff?-112-17*cast-15*D.pre:-96-(D.id==="tq_panzu"?27:4)*cut-62*D.pre+flow*1.8,-87,D.late);
    const pullX=bow?35-56*aim+17*D.quick:0;
    arm(1,mix(bow?55+8*aim:46-stride*3+9*cut,33,D.late),bow?-111-25*aim:-111-9*cast-12*cut-21*D.pre,right,wrist);
    if(bow) {
      X(right,wrist,0,()=>{
        for(const sign of [1,-1])X(0,0,0,()=>{
          joint(-18,-76,pullX-right,0,()=>L('M0 0V32','#e3c7a2',1.4));
          draw('M-19-80Q10-62 14-31L7-5L5 3H-4L6-29Q7-47-19-73Z',
            G(-7,-70,7,-5,'#b17d4b','#56352a','#9b6036'));
          draw('M-19-82L-5-69L-9-63L-21-75Z M6-39L15-37L15-29L6-31Z',brass(-12,-80,9,-25),1.7);
        },1,sign);
        draw('M-6-16H6V17H-6Z',deep,1.7);
      });
    }else if(wp) {
      const turn=mix(staff?.11-.23*D.pre+1.00*cast+.18*D.out:(heavy?.235:.36)+.025*wind-.52*D.pre+(D.id==="tq_panzu"?1.08:1.35)*cut+.22*D.follow-.17*stride,2.855,D.late);
      // 横挥时略向景深方向出手，刀尖不会越过人物缓存。
      const depth=cut?Math.sqrt(Math.sin(Math.PI*cut)):0;
      const reach=1-.08*depth;
      X(right,wrist,0,()=>X(0,0,turn,prop,1,staff?1:1-.045*cut),reach,1);
    }
    fist(right,wrist,bow?0:.17);
    // 衣摆、短打、交领与祭袍。左侧布片随迈步掀起。
    if(robe){
      X(0,-95,-.045*stride+.018*flow-.12*D.late,()=>{
        draw('M-23-9Q-29 34-60 65L-45 64L-51 72Q-31 67-16 74L1 69L21 74L42 65L53 67Q26 32 24-8Z',
          panel(-42,30,37,44));
        fill('M-21 19L-26 51L-44 61Q-30 46-21 19ZM21 11L22 40L34 58L28 56L38 61L26 61Z',light);
        draw('M-12-8L9-5Q12 40 27 70L8 73L-16 79L-28 73Q-10 38-12-8Z',deep,1.9);
        fill('M-11 29L-16 70L-24 71ZM9 31L21 66L10 56L12 68L3 56Z',light);
        L('M-9 2Q-8 37-22 72L-14 74L3 69L19 70Q9 45 7 21',edge,2.6);
        if(high) {
          draw('M1 7L11 42L2 60L-9 42Z',edge,1.5);
          draw('M1 22L6 42L2 49L-4 42Z',deep,1.2);
          L('M-44 64L-34 62M32 62L43 60',edge,3);
        }
      },1-.47*D.down,1-.22*D.late);
    }else{
      draw('M-27-101L27-104L39-67L13-63L4-76L-4-61L-26-59L-41-69Z',panel(-29,-82,31,-78));
      fill('M-19-84L-30-68L-13-67L-25-64L-36-69ZM12-85L20-72L32-71L17-69Z',light);
      if(!low)L('M-36-73L-26-67L-7-69L4-82L15-68L35-72',edge,1.8);
    }
    draw('M-34-143L-25-161L6-168L29-156L36-135L28-119L27-95L-28-92L-32-117Z',
      G(-28,-154,27,-97,deep,cloth,cloth,deep));
    fill('M-27-137L-15-112L5-108L-12-106L-2-100L-25-102ZM12-117L29-125L22-119L26-115L15-110L21-115Z',shadow);
    fill('M-23-135L-6-124L28-131L14-124L-6-120Z',light);
    if(robe){
      draw('M-32-157L-22-165L29-162L36-149L12-131L3-108L-12-134L-31-140Z',panel(-20,-142,20,-130));
      L('M-29-145L-9-137L3-114L11-134L33-151',edge,3.1);
      if(high)L('M-21-141L-16-127L-4-118L3-107L13-124L18-136',edge,1.9);
      if(!low)L('M-16-148L0-145L12-148M-17-124L-11-114M19-131L13-119',light,2.2);
      draw('M2-148L10-138L2-128L-6-138Z',edge,1.7);
      fill('M2-145V-138L-3-137Z',glint);
    }else if(plain) {
      draw('M-30-154L-15-165L4-146L25-162L31-152L-15-101L-25-111L-5-134Z',edge,1.7);
      L('M-21-153L-4-136M-18-111L19-149',deep,1.65);
    }else{
      draw('M-28-144L-24-161L31-160L37-146L11-133L-11-135Z',edge,2.2);
      fill('M-24-148L-5-145L14-147L32-153L17-144L2-140Z',light);
      draw('M16-146L29-143L24-133L-23-98L-31-105Z',leather(-14,-137,5,-112),1.8);
      draw('M0-131L8-122L-4-112L-12-122Z',brass(-6,-131,2,-113),1.4);
      fill('M0-127L4-122L-4-116L-8-122Z',deep);
      if(brute)L('M-24-139L-10-130M12-116L26-107',edge,6);
    }
    draw('M-30-108Q-5-101 29-108V-94Q-4-89-30-95Z',leather(-24,-111,-24,-90),2);
    draw('M-5-106H13V-92H-5Z',brass(1,-105,1,-91),1.6);
    fill('M-1-102H9V-96H-1Z',deep);
    if(!robe)X(-21,-92,.14,()=>{
      draw('M-13-8H10L11 9L4 13L-12 10Z',leather(-7,-6,5,10),2);
      draw('M-13-8H10V-1L1 5L-12 2Z','#98613f',1.7);
      E(0,1,2,2,'#e4b372',ink,1);
    });
    // 近臂在胸口前。祭司托起灵火，刀手攥拳，拉弦时近肘后移。
    const hand=mix(bow?pullX:staff?-70-9*cast+40*D.out:-45+18*cut+stride*15,-8,D.late);
    const y=mix(bow?wrist:staff?-122-18*cast:-89-6*cut-13*D.pre+wind*2,-87,D.late);
    arm(-1,bow?-9-24*aim:staff?-52:-50,bow?-111-10*aim:staff?-99:-112,hand,y);
    if(bow&&aim>.05&&D.p<.36)X(0,wrist,0,()=>{
      X(pullX,0,0,()=>{
        L('M0 0H120',ink,4.4);
        L('M0 0H120','#f5d6a0',2);
      },(114-pullX)/120,1);
      draw('M124 0L110-5L112 0L110 5Z','#b9c7d2',1.6);
    });
    if(staff){
      X(hand,y,.05*flow,()=>{
        draw('M9-4L16 2L10 11L-1 7L-13 1L-21-9L-18-13L-7-5L0-3L-1-12L3-11Z',tones(-8,-6,6,8),2);
        L('M-12-5L-6 1L-1 2','#874835',1.6);
        X(-8,-22+flow*2,0,()=>{
          if(!low)E(0,0,24,24,A.R(0,0,24,edge,edge+'00'));
          draw('M0 4Q-14 0-7-12L-5-8L2-22L3-12L7-15Q13-1 0 4Z',edge,1.8);
          fill('M0 1Q-6-2 0-10L1-6L3-7Q5-2 0 1Z',glint);
        },Math.max(.001,.8+.45*cast-.8*D.late));
      });
    }else fist(hand,y,bow?1.3:-.22);
  });
  // 领口在下颌后保留一小段脖颈，抬头时也不露出背景。
  X(0,bob,0,()=>{
    draw('M-12-182H14L17-158L4-152L-10-158Z',tones(-12,-179,4,-155),2);
    draw('M-24-166L3-157L21-166L24-156L2-148L-23-157Z',cloth,1.9);
    L('M-20-162L3-154L19-161',edge,2)
  });
  head(3,-202+bob,.016*wind+.046*cut-.03*cast+.04*stride);A.c.restore();
}
// 板甲共用承重与步态。每件装备独立选取材质，不将动作写入外观或存档。
function warrior(A,T,t,a,head){
  const c=A.c,pal=A.role==='paladin',east=A.east,ride=!!A.riding,low=A.low;
  // 小尺寸时保留底色、阴影与识别性徽记，省去几像素内的多重高光。
  const G=low?(x,y,u,v,light,base)=>base:A.G;
  const ink='#251e24',iron=pal?'#a5aeb5':east?'#885147':'#465775',dark=pal?'#454659':east?'#4f2b32':'#233049';
  const bronze=pal?'#dbaa57':'#d39d56',gold=pal?'#f4d38d':'#e0b870';
  const metal=A.item('weapon'),type=metal?.k||A.look?.O?.wp;
  const form=metal?.khForm,two=form==='warrior1'||form==='paladin2',dual=form==='warrior2',wand=form==='paladin1';
  const hammer=type==='hammer'||type==='gua'||type==='yue'||(!type&&pal);
  const rich=A.rich('weapon'),boot=A.rich('feet'),greave=A.rich('legs'),glove=A.rich('hands'),pad=A.rich('shoulder');
  const chest=A.stage('chest'),feet=A.stage('feet'),legs=A.stage('legs'),hands=A.stage('hands'),shoulders=A.stage('shoulder'),weapon=A.stage('weapon'),cape=A.stage('back');
  const bare=A.unarmed,skin=A.skin||'#f2bd8b',back=A.item('back');
  const ease=n=>{n=Math.max(0,Math.min(1,n));return n*n*(3-2*n)};
  const move=ride?0:A.move||0,phase=A.phase||0,stride=ride?0:A.stride||0;
  const p=A.p??a,sk=A.skill,cut=A.act==='slash',cast=A.act==='cast';
  const bash=sk==='w_bash'||sk==='w_charge',block=sk==='w_wall'||sk==='w_reflect'||sk==='w_mount'||sk==='pl_shield'||sk==='pl_ward';
  const quake=sk==='w_quake'||sk==='w_army'||sk==='pl_ground',judge=sk==='pl_judge'||sk==='pl_ray';
  const heal=sk==='pl_light'||sk==='pl_dawn'||sk==='pl_corona',heavy=sk==='w_slash'||sk==='w_cleave'||sk==='w_bloodblade'||sk==='pl_strike'||sk==='pl_hammer';
  // 收势蓄力，出手至命中帧，再慢慢归位。防守时不跟随通用挥击。
  const strike=!block&&!heal&&(cut||bash||quake||judge||heavy),impact=cast?.62:.5;
  const wind=heavy||quake||bash?.15:.2,release=strike?ease((p-impact+wind)/wind):0;
  const draw=strike?ease(p/(impact-wind))*(1-release):0;
  const hit=release*(1-ease((p-impact)/(1-impact)));
  const bless=!strike&&(cast||block||heal)?ease(p/.24)*(1-ease((p-.76)/.24)):0;
  const brace=block?bless:0,thrust=bash?hit:0,slam=quake?hit:0,pray=heal?bless:0;
  const salute=cast||cut?bless-brace:ease((a-.11)/.31)*(1-ease((a-.64)/.34));
  const ready=cut||cast?0:ease(a/.13)*(1-ease((a-.13)/.12));
  const sway=D.walk(2.21),ruffle=D.walk(1.61,-1);
  const breath=1.44*sway+2.8*ready-2.1*salute+(ride?0:4*brace+7*slam-3*draw);
  const dx=1.5*salute-ready+(ride?0:hit*3+3*thrust-3*draw);
  const highlight=pal?'#f3f0e2':T?'#9eafc1':'#d5e2e3',linen=pal?'#a57a39':east?'#70332f':T?'#493b42':'#465676';
  const P=(d,f,w=0,s=ink)=>A.P(d,f,s,w);
  const L=(d,s=ink,w=1.2)=>A.L(d,s,w);
  const E=(x,y,w,h,f,r=0,s=ink)=>A.E(x,y,w,h,f,r?s:null,r);
  const at=(x,y,rot=0,sx=1,sy=sx)=>{c.save();c.translate(x,y);if(rot)c.rotate(rot);if(sx!==1||sy!==1)c.scale(sx,sy)};
  const pop=()=>c.restore();
  const patina=(x,y,u,v)=>low?bronze:G(x,y,u,v,'#a76639','#f2d388','#c78b43','#895032','#e2b468');
  const alloy=(x,y,u,v,h=T)=>low?(pal?'#c7cac7':h?iron:'#8496a8'):
    pal?G(x,y,u,v,'#fff5d6','#d9d9cb','#7a899a','#afb8c0'):
    h?G(x,y,u,v,'#91acbf','#445b7e','#222c40','#475b74'):G(x,y,u,v,'#dbe7eb','#9daebc','#526176','#78899a');
  function candle(k){
    at(0,0,0,k);
    P('M-5-8L5-8L5 11L-5 11Z','#fff3dc',1.6);
    P('M-4-12Q-11-19 1-30Q0-25 5-22Q10-17 3-12Z','#f8bd56',1.6);
    P('M-1-12Q-5-17 1-21Q4-15 1-12Z','#fff9ce');
    P('M-19-7Q-12 6 0 5Q12 6 19-7Q18 10 4 11L4 17L12 21L-12 21L-4 17L-4 11Q-18 10-19-7Z',gold,1.5);
    pop();
  }
  // 穿戴披风时始终使用披风材质。无披风时保留高阶胸甲的衬里。
  A.part(back?'back':'chest');
  torso(c);if(!A.specialCape&&(T||back||(!A.gear&&A.look.O.cape&&A.look.local))){
    const flap=ride?.56:back&&cape<5?.7+.09*cape:1.13;
    at(0,-160+breath,.023*ruffle+.04*salute+.18*move+.09*hit-.06*draw+1.346*D.down,(.96+.025*ruffle)*(1-.26*D.down),flap*(1-.684*D.down));
    P('M26 2Q41 38 84 81L68 78Q80 91 76 109C52 96 41 115 22 117L-42 115Q-62 115-62 123Q-78 104-100 106L-91 99Q-119 100-130 86Q-99 84-87 49Q-69 1-24 0Z',pal?G(-86,38,74,108,'#f7de9d','#957347','#413044','#846238','#eeb655'):G(-86,38,74,108,'#cd2f32','#752335','#331934','#671b2d','#c32826'),2.5);
    P('M-22 4Q-75 20-83 65L-62 58L-87 84Q-69 79-58 84Q-86 85-104 96Q-116 93-123 88Q-102 91-84 48Q-64 4-22 4Z',pal?'#fbe1a9':'#e75b42');
    if(!low)P('M-27 12Q-70 68-115 87Q-90 88-51 70Q-68 93-89 99Q-66 103-64 114C-54 101-30 87-27 12Z',pal?'#b78a4a':'#9d2330');
    P('M-23 22Q-40 70-59 107L-34 102L-11 64L22 101L53 90L29 20Z',pal?'#463443':'#48132b');
    if(!low)P('M-54 100L-63 112Q-75 96-93 99Q-70 100-63 104Z',pal?'#dba456':'#d94a38');
    if(!low)L('M-121 89Q-108 97-94 95L-100 102L-89 101Q-69 103-62 116M50 101Q64 96 73 104L68 91',pal?'#fff1b8':'#de8548',2.5);
    pop();
  }
  // 落地脚支撑身体，另一条腿先抬膝再收足。骑行时膝在鞍前，仅画近腿。
  A.part('legs');
  c.restore();at(0,0,0,1.06,.875);
  if(!move&&!ride&&!D.fold){
    P('M-27-113L30-112L44-71L41-46L19-46L12-76L5-81L-18-50L-45-54L-40-80Z',greave?'#3e3636':'#514237',2.3);
    if(!low)P('M-36-72L-28-81L-22-79L-32-68L-20-73L-24-63L-35-59ZM9-91L32-84L40-69L27-76L34-68L21-69Z','#30292b');
  }
  for(let side=ride?-1:1;side>=-1;side-=2){
    let x=side===1?31:-34,y=side===1?-4:0,theta=0;
    if(ride||move||D.fold){
      const swing=side*stride,lift=Math.max(0,Math.cos(phase)*side)*move;
      const kx=mix(side*(31-20*move)+swing*19+14*lift,side===1?23:-8,D.fold);
      const ky=-62-16*lift+move*2+21*D.fold;
      theta=-swing*.46+lift*.62-(side===1?1.28:1.08)*D.fold;
      x=kx-Math.sin(theta)*60;y=ky+Math.cos(theta)*60;
      const hip=side*15+D.hipX,h=-107+D.hipY/.875,angle=Math.atan2(hip-kx,ky-h);
      A.part('legs');
      at(hip,h,angle,1,Math.hypot(hip-kx,ky-h)/45);
      P('M-17-2L17-2L13 48L-14 48Z',greave?'#403945':'#584339',2.3);
      P('M-15 6L-7 14L4 37L-7 29L-2 40L-13 38Z','#342c31');
      pop();
    }
    at(x, y, theta, side===1||ride||move>.32?1:-1,1);
    A.part('feet');
    P('M-12-58Q-13-41-8-32L-11-21L-11-5L-10-2L26-2Q31-5 26-11Q23-14 13-16L8-22Q8-27 11-31L15-56Z',boot?'#483a36':'#694d3b',2.1);
    if(!low)P('M-11-45L-7-31L-9-22L-8-10L-3-8L0-17L-3-23L4-26L-3-31L3-42Z','#362e2c');
    P('M-11-9L-1-8L5-6L28-7L27-2L-2-2L-3-4L-4-2L-11-2Z','#312a2c',1.5);
    if(!low)P('M2-14L10-19Q14-15 20-14L12-13L9-10Z','#967356');
    if(!low)L('M-7-19L3-22L9-20M-9-13L-1-15','#35282a',1.2);
    if(boot){
      P('M-16-55L14-59L10-24L4-16L-9-22Z',iron,1.9);
      P('M-13-54L8-53L4-20L-8-24Z',side===1?pal?'#8f938f':'#28344c':pal?'#b8b7a4':'#556883');
      if(!low)P('M-12-51L-1-49L-5-24L-9-26Z',side===1?pal?'#a3a69b':'#414d61':pal?'#e4e0cf':'#8397ab');
      P('M-16-65L-4-72L13-68L18-54L9-47L-8-49L-17-56Z',dark,2);
      P('M-14-63L-3-69L12-66L13-60L4-55L-12-58Z',side===1?pal?'#978a75':'#4c6383':pal?'#f2e3c6':'#62799c');
      if(!low)L('M-12-63L-3-69L7-67M-12-48L-9-30',highlight,1.3);
      L('M-8-51L8-50L15-55M-7-25L2-21L7-25',bronze,2.4);
      P('M2-12L8-18L20-15Q29-12 28-8L12-7Z',iron,1.6);
      if(!low)L('M10-16L14-11L24-10','#b9c7c7');
    }else{
      P('M-15-54L14-58L10-26L-3-21L-11-25Z',alloy(-14,-46,9,-30,boot),2);
      P('M-15-65L-1-69L15-65L15-52L1-47L-16-51Z',alloy(-9,-68,-5,-46,boot),2.4);
      if(!low)L('M-12-63L-1-66L11-62',highlight,1.8);
      P('M-12-36L11-39L10-32L-11-30Z','#764d36',1.4);
      if(!low)E(3,-34,1.9,1.9,'#d8a35e',1);
      P('M8-10L11-16L22-14L27-9L25-7Z',alloy(19,-16,22,-7,boot),1.5);
    }
    if(feet===1)P('M-13-50L14-53L16-45L-11-41Z','#bc9b6d',1.6);
    else if(feet===2)P('M-19-59L-1-68L17-60L2-42L-13-48Z',highlight,2);
    else if(feet===3)P('M-16-57L-9-69H10L17-55L9-45H-10ZM-8-39L9-41V-35L-7-33Z',bronze,1.6);
    else if(feet===4)P('M-14-56L-6-71L0-80L11-65L15-56L2-49L-1-22L-5-50Z',gold,1.8);
    else if(pal&&boot)P('M-7-45L5-39L0-25L-4-34Z',gold,1);
    if(ride)stirrup(A,8,-1);
    pop();
  }
  pop();
  torso(c);at(dx,breath);
  A.part("legs");
  at(0,0,0,1.03,.882);
  // 麻衣从腰甲下摆露出，板甲贴合肋部。
  P('M-28-128Q-32-97-45-79L-23-75L-7-79L8-73L24-77L44-83Q34-103 28-127Z',linen,2.1);
  if(!low)P('M-23-108L-25-78L-16-82L-13-100L-8-86L2-92L18-77L42-84L33-101L32-94L23-106Z',greave?pal?'#584131':'#363237':pal?'#765433':'#324260');
  at(7,-110,.07*stride+.14*move,1,ride?.57:1);
  c.translate(-7,110);
  P('M-4-114Q-3-89-9-68L7-63L18-68L21-93L17-112Z',greave?pal?'#916437':'#a73137':pal?'#c39349':'#304b73',1.55);
  if(!low)P('M-1-111L7-102L3-84L1-95L-5-74L-1-91Z',greave?pal?'#f7cb72':'#d04b41':pal?'#fbd88f':'#4c73a2');
  P('M10-110L20-92L16-70L11-68L13-77Z',greave?pal?'#614435':'#652036':pal?'#765134':'#1e304a');
  if(pal){
    if(!low)L('M-3-71L7-67L14-70','#f4d389',2.3);
    if(greave)P('M8-101L12-84L7-73L3-84Z','#fff2c4');
  }
  pop();
  if(legs===1)P('M-34-106L-21-103L-23-75L-40-78ZM27-104L35-108L42-85L31-80Z','#875843',1.8);
  if(greave){
    for(let i=-1;i<=1;i+=2){
      at(i===1?8:6,0,0,i===1?.83:-1,1);
      P(legs===2?'M9-113L32-114L41-91L17-87Z':legs===3?'M8-113H38L47-76H13Z':legs===4?'M8-113H36L50-86L32-68L13-81Z':'M8-113L36-115L45-86L31-79L12-86Z',iron,2.1);
      if(legs===2)L('M13-99L37-102',dark,4);
      else if(legs===3)P('M11-106H40L42-100H12ZM13-86H44L46-79H14Z',bronze,1.4);
      else if(legs===4)P('M12-99L31-87L44-98L32-73Z',gold,1.6);
      else P('M10-109L28-102L43-106L40-113L12-115ZM13-93L34-87L43-92L39-97L31-92L11-99Z',dark);
      if(!low&&legs>=5)L('M10-101L31-94L43-99M12-88L31-82L40-87','#8799b0');
      pop();
    }
  }
  A.part('chest');
  P('M-24-182Q-34-172-38-155L-31-130L-29-114L30-115L38-147Q38-176 23-183Z',T?dark:'#625b4d',2.1);
  P('M-31-152L34-149L31-130L8-121L-31-129Z',T?iron:'#8193a0',1.6);
  L('M-28-130L8-124L29-130',highlight,1);
  // 凸起的胸甲，用斜切反光表现磨钝的铁。
  P('M-26-182L-8-182L9-174L24-182L34-168L35-143L27-137L9-132L-26-139L-34-158Z',pal?G(-24,-173,0,-130,'#fff7da','#bcc6ce','#89939e'):east?G(-20,-174,0,-133,'#b47649','#682f34'):T?G(-21,-178,-5,-138,'#788fb0','#3d5574'):G(-23,-173,-10,-140,'#ced7d6','#768595'),2.15);
  P('M10-135L15-158L12-174L23-179L33-165L33-144L22-137Z',T?pal?'#69717b':'#303c57':pal?'#888d92':'#596475');
  P('M-27-159L-14-166L11-157L-4-159L2-156L-13-157Z',T?pal?'#fffbe9':'#839cb7':'#e6edf0');
  P('M-29-147L9-138L32-149L31-142L9-133L-27-140Z',T?pal?'#73604b':'#263344':pal?'#626267':'#465262');
  L('M-25-142L9-136L24-142M12-144L14-154',highlight,1.4);
  if(!low)L('M-5-151L-1-154M-1-149L5-154',T?pal?'#b8a681':'#343c46':'#646668',.9);
  // 绿装外加皮革护襟，蓝装为叠领。狱门守取门栓，照幽取提灯，二阶改用断柱和振羽。
  if(chest===1){
    P('M-29-175L6-153L29-175L31-164L7-143L-31-164Z','#946844',2);
    E(7,-151,4,4,gold,1.5);
  }else if(chest===2){
    P('M-29-173L7-164L30-174L27-153L9-140L-24-153Z',dark,2);
    L('M-24-166L8-154L27-165M-21-158L8-147L23-157',highlight,3);
  }else if(chest===3){
    P(pal?'M-8-164L7-172L23-164L18-145L7-137L-4-145Z':'M-14-164H26L24-139L-12-144Z',dark,2);
    P(pal?'M0-162H15L12-147L7-143L2-147Z':'M-7-166H-1V-143H-7ZM13-166H19V-141H13ZM-17-158H28V-151H-17Z',gold,1.4);
  }else if(chest===4){
    P(pal?'M-33-172L6-160L34-173L29-161L15-158L26-155L9-141L-14-154L0-156L-24-161Z':'M-15-168H28L25-160H16L15-154L0-149L12-150L16-139L1-137L-2-159L-13-160Z',gold,2);
    if(pal)E(8,-155,7,7,'#ba5832',1.7);
  }else if(east){
    P('M-26-173L9-166L28-173L27-164L11-159L-25-165Z',dark,1.8);
    L('M-28-155L9-149L33-156M-24-146L10-140L30-147',gold,1.75);
    if(!low)L('M-21-161L-20-145M-8-158L-7-143M6-157L6-139M19-159L19-144',ink,1.3);
  }else if(pal){
    P('M-21-174L7-167L29-176L19-163L10-159L7-144L4-159L-8-164Z',patina(-15,-171,17,-151),1.3);
    if(T)P('M7-171L14-163L7-153L0-163Z','#8ed6df',1.35);
  }else if(!T){
    P('M24-183L30-176L-27-123L-32-133Z','#634532',1.5);
    if(!low)L('M23-180L-27-133','#ac8762',1.4);
    P('M-1-160L9-151L2-144L-8-153Z',null,2,'#c0a06a');
  } else {
    P('M-19-174L9-165L27-175L23-166L10-154L-3-162Z',patina(-10,-172,18,-154),1.4);
    P('M8-171L15-163L8-153L1-163Z','#86212c',1.25);
    P('M8-170L13-163L8-161L3-163Z','#de4d33');
    P('M8-170L8-161L3-163Z','#ffb17a');
  }
  P('M-29-126L10-119L30-125L30-113L10-108L-32-113Z',T?'#46332c':'#654634',2.2);
  if(!low)L('M-27-123L9-117L28-122','#91684b',1.2);
  P('M-1-122L14-121L15-109L-2-109Z','#c49352',1.35);
  P('M2-119L11-118L11-112L1-112Z','#392d2a',1.0);
  if(!low)L('M8-115L15-115','#d1ac7e',1.8);
  if(!low)P('M-10-126L-6-125L-7-110L-11-111ZM20-121L24-122L24-111L20-110Z','#835c3c',1);
  // 夹在斗篷和领巾间的颈部。
  A.part('');
  P('M-13-210L12-210L13-189L21-183L11-173L-20-181L-11-194Z',skin,2);
  P('M-11-201L12-197L12-188L-8-184Z','#855039');
  A.part('chest');
  P('M-32-182L-22-193Q0-187 18-193L30-182L21-174L10-168L-3-171Q-20-178-32-182Z',T?pal?'#936a42':'#ac3938':pal?'#bc8949':'#274e7c',2);
  if(!low)P('M-21-190L4-184L19-187L-2-181Z',T?pal?'#eab966':'#d86347':pal?'#f3cb7b':'#7197bc');
  if(!low)P('M-20-180L7-178L24-182L10-170Z',T?pal?'#58402e':'#6c2331':pal?'#785536':'#19334f');
  if(!low)L('M-11-178L7-175L19-179',T?pal?'#bc9260':'#d7664a':pal?'#f0c683':'#446e93');
  // 上臂与护腕。致意时肘部略向身体收拢。
  const lift=salute+draw*(bash?.15:heavy||quake||judge?1.33:.93);
  const extend=hit-thrust;
  const clear=ride?(A.saddle?.clearance||.4):0;
  // 马上出招越过颈线。仍在原来的出手帧伸肘，避免锤面挡住坐骑的眼睛。
  const reach=ride?(17+23*clear)*extend+38*slam:0;
  const elbowX = 47+3*lift+18*extend-5*stride-6*thrust,elbowY = -130-8*lift-15*extend+27*slam-8*brace-reach*.36;
  const handX=mix(65+9*lift+(D.kind==="pierce"?40:31)*extend-8*stride-12*thrust-8*pray,23,D.late),
    handY=mix(-111-47*lift+4*ready-28*extend+5*stride+49*slam-20*brace-11*pray-reach,-94,D.late);
  const wx=handX*1.03,wy=handY*.882;
  // 长柄的两处握点随同一根柄旋转。主手先发力，副手拖后；双刃则反向交错。
  const angle=mix(two?.88-.35*draw+.94*extend+.26*slam-.13*brace-.05*stride-(ride?.26:0)
    :wand?.28-.17*bless+.72*extend-.09*stride
    :dual?.55-.49*draw+1.63*extend-.13*stride
    :(rich?.49:.51)+.014*D.walk(2.1,.23)+.035*ready-.442*salute
    -(bash?.17:hammer?.39:heavy||quake?.64:.52)*draw+(judge?.64:quake?(rich&&!hammer?1.49:1.73):heavy?1.52:1.34)*extend
    -.22*thrust-.27*brace+.11*pray-.12*stride
    -(D.kind==="pierce"?.44:D.kind==="axe"?.0:.09)*extend,2.852,D.late);
  const shieldX = two?wx-49*Math.sin(angle):dual?-57+14*stride-6*draw+51*hit:-58+2*salute+15*bless+12*stride-6*draw+7*hit+75*thrust+43*brace-10*pray+71*D.late;
  const shieldY = two?wy+49*Math.cos(angle):dual?-98-12*draw-23*hit-6*stride:-94+.8*ruffle-13*salute-18*bless-10*draw+4*hit-4*stride-24*thrust-6*brace+19*pray-4*D.late;
  function limb(ux,uy,vx,vy,fore){
    const x=vx-ux,y=vy-uy;
    at(ux,uy,Math.atan2(-x,y),1,Math.hypot(x,y)/35);
    A.part(fore?'hands':'chest');
    if(fore){
      P('M-11-4L9-6L11 4L7 31L-8 31L-13 12Z',glove?iron:'#754d38',2.2);
      if(!low)P('M-10 10L-4 5L0 28L-6 27Z',glove?'#859db8':'#967154');
      P('M-12 6L-8 0L11-1L11 4L-8 6L-12 12ZM-9 24L7 24L8 29L-8 31Z',glove?'#2e3b59':'#493329',1.3);
      if(!low)L('M-7 5L8 3M-6 26L5 26',glove?'#c59a64':'#ad8160',1.1);
      if(hands===1)P('M-13 4L11 16L10 22L-12 11Z','#ba8853',1.3);
      else if(hands===2)P('M-15 4L12 6L10 13L-14 11Z',highlight,1.5);
      else if(hands===3)P('M-16-3L12-4L13 7L-14 9ZM-13 12L11 10L11 15L-11 17Z',bronze,1.8);
      else if(hands===4)P('M-21-12L-3 3L14-9L11 9L0 25L-12 12Z',gold,1.9);
    }else{
      P('M-13-6Q3-14 12-7L13 17L10 26L13 29L10 40L-7 41L-12 29Z',linen,2.3);
      if(!low)P('M-10 0L7 8L10 26L-2 30L8 31L10 36L-7 35Z',T?'#353039':'#283956');
      if(T){
        P('M-12 3L12 2L13 27L1 23L-10 27Z',iron,1.5);
        P('M0 3L11 7L12 24L6 21Z',dark);
        if(!low)L('M-10 18L0 16L12 19',ink,1.4);
      }
    }
    pop();
  }
  limb(36,-167,elbowX,elbowY,false);
  limb(elbowX,elbowY,handX,handY,true);
  const bendX=two?-28+17*extend: -48+7*bless+6*stride+40*thrust+16*brace,bendY=two?-119-11*draw-19*extend: -134-7*draw;
  limb(-34,-165,bendX,bendY,false);
  if (bare||thrust||brace||two||dual||wand) limb(bendX,bendY,shieldX/1.03,shieldY/.882,true);
  A.part('shoulder');
  // 有重量感的肩头轮廓，左右受光不同。
  for(let i=1;i>=-1;i-=2){
    at(i===1?36:-36,-174,i===1?-.09-.15*lift+.11*extend:-.12+.24*(brace+thrust),i===1?.90:-1.05,1.06);
    P('M-14-2L15 0L20 21L6 18L-8 23Z',pad?dark:'#526177',2.3);
    if(!low)L('M-6 19L4 15L17 17',highlight,1.3);
    if(shoulders===1){
      P('M-17-6Q1-21 13-8L22 9L-7 13Z',alloy(-10,-10,5,12,false),2.3);
      P('M-4-12L5-12L14 11L5 12Z','#85593a',1.6);
    }else if(shoulders===2){
      P('M-16-8Q3-22 18-8L24 8L7 15L-10 13Z',alloy(-7,-16,3,14),2.4);
      P('M-13-5Q0-12 20-4L22 4L-10 5Z',highlight,1.6);
    }else if(shoulders===3){
      P(pal?'M-18-6L2-21L17-10L24 12L7 19L-9 13Z':'M-16-10L-7-17L20-15L27 12L-9 14Z',alloy(-7,-18,7,12),2.5);
      P(pal?'M-8-3L3-13L15-4L13 7L5 12L-5 7Z':'M-7-12L-2-12L2 12H-3ZM10-12H16L21 12H15ZM-12-5H24L25 1H-10Z',gold,1.6);
      if(pal)P('M0-3L4-8L10-3L6 6Z',dark,1.3);
    }else if(shoulders===4){
      P(pal?'M-17-4L10-14L32-27L24-11L34-14L25-2L31-2L16 14L-7 12Z':'M-16-7L-5-21L5-15L16-24L30 8L11 16L-7 12Z',alloy(-12,-14,8,15),2.4);
      P(pal?'M-8 4L23-15L14-3L23-5L6 10Z':'M-7-9L16-16L20-10L12-7L17 10L8 12L2-5L-5-3Z',gold,1.7);
    }else if(east){
      P('M-17-9Q-9-16 4-11L19-13L16-7L10-3L-11 0Z',patina(-8,-14,12,-2),2.1);
      P('M-12-1L11-5L19 14L-8 17Z',alloy(-10,-8,11,19,pad),2.3);
      if(!low)L('M-10 6L13 2M-9 13L15 10',gold,2);
      if(pad)L('M-2 0L1 13M7-1L10 12','#dd8853',1.7);
    }else if(pal){
      P('M-16-1Q-7-17 6-13Q15-11 21 6L14 14L0 15L-9 12Z',alloy(-12,-14,8,15,pad),2.3);
      P('M-11 5Q3 9 20 1L21 8Q4 17-9 12Z',patina(-8,0,12,14),1.6);
      if(pad)P('M-5 5L-4-7L16-21L12-11L21-15L14-5L19-7L10 3Z',patina(-6,-16,15,1),1.7);
      else E(4,-3,3.1,3.1,gold,1.6);
    }else if(pad){
      P('M-14 2L-3-12L17-20L14-10L27-12L19 5Z',patina(2,-20,18,0),2.2);
      P('M7-6L14-16L12-7L23-9L16 0Z',dark);
      P('M-17-6Q-11-20 8-12Q21-6 24 10L8 15L-8 14Z',patina(-12,-12,17,12),2.5);
      P('M-14-6Q-8-16 8-9Q17-4 20 7L7 10L-5 10Z',alloy(-7,-14,3,9,pad),1.6);
      L('M-10-7Q-4-12 7-7','#b1c7d4',1.8);
      E(5,2,2.6,2.6,'#c1935b',1.2);
    }else{
      P('M-22-9Q-6-22 10-13Q18-9 23 8L14 14L-4 13L-16 7Z',alloy(-12,-19,7,16,pad),2.45);
      P('M-17-7Q-5-19 9-11L14-5L-11-4Z','#d8e2e1');
      if(!low)L('M-13 4Q4 3 20 7','#4d5264',2.4);
      if(!low)L('M-10 7Q4 6 18 10','#c2d4d9',1.8);
      E(6,-1,2.8,2.8,'#d08b41',1.8);
    }
    pop();
  }
  pop();
  pop();
  A.part('');
  head(4+dx,-204+.35*sway+breath,-.024+.012*ruffle-.05*salute+.03*hit+.12*pray+.08*slam-.04*draw);
  at(dx,breath);
  A.part('weapon');
  const special=!bare&&A.specialWeapon(wx,wy,angle,1);
  at(wx,wy,angle);
  if(!bare&&!special){
    // 套装与传说由专属原画接管，普通武器改变刃幅和锤头。
    if(weapon===1)c.scale(1.15,1.06);
    else if(weapon===2)c.scale(.88,.88);
    else if(weapon===3)c.scale(1.13,.95);
    // 低持铁剑。窄亮边和磨痕用来区分两个刃面。
    P('M-3-18L4-18L4 22L-4 22Z','#4e362b',1.8);
    P('M-6 16L6 16L7 23L1 27L-6 23Z',rich?'#95704f':'#747470',1.9);
    if(!low)L('M-4 18L2 18L1 23',highlight);

    if(hammer){
      // 黎明之锤。东土以瓜棱收口，西陆为切角重槌。
      P('M-4-11L-5-79L5-79L4-11Z',metal?.c2||'#5d3930',2.2);
      P('M-2-17L-3-76L-1-75L1-18Z',gold);
      if(!low)P('M-6-28L6-28L6-21L-6-21ZM-7-73H7V-64H-7Z',patina(-5,-62,7,-41),1.7);
      at(0,rich?-88:-76,0,rich?1:.84);
      const face=patina(-26,-18,20,22);
      if(east){
        P('M-5-27Q-30-24-27-3Q-29 18-5 23L-3 29H5L7 22Q29 19 26-3Q28-22 5-27L1-35Z',face,2.7);
        P('M-17-19Q-11-25-6-24Q-16 3-4 21Q-17 20-19 3ZM1-24Q17-12 5 20Q17 17 19-2Q20-21 1-24Z',alloy(-8,-18,10,16,rich),1.7);
        if(!low)L('M-21-11Q-27 1-21 8M-7-25L-1-29','#fff5c9',1.8);
        P('M-7-24L-4-30L4-30L8-24ZM-9 20L9 20L7 26L-7 26Z',bronze,1.7);
      }else{
        P('M-34-16L-28-21L-13-17L-6-21L-6-28L6-28L7-21L14-17L28-21L34-16L34 16L28 21L14 17L5 20L-5 20L-14 17L-28 21L-34 16Z',face,2.8);
        P('M-30-14L-26-16L-12-13L-12 13L-26 16L-30 14ZM30-14L26-16L12-13L12 13L26 16L30 14Z',G(-10,-16,-6,15,'#fffbdb','#cbd5d9','#6c7680','#ece4bc'),1.8);
        P('M-12-17L0-24L12-17L12 14L0 23L-12 14Z',face,1.9);
        if(!low)L('M-28-13L-27 12M-9-15L-3-19','#fffbda',1.8);
        if(!low)L('M24-13V14M-17-11V11','#555367',1.5);
      }
      if(rich){
        P('M0-16L9 0L0 15L-9 0Z','#3f5263',1.6);
        P('M0-12L5-1L0 10L-5-1Z',metal?.c4||'#95d9dc');
        P('M0-12L0-1L-5-1Z','#f3ffff');
      }else E(0,0,6,6,iron,1.7);
      pop();
    }else if(east){
      // 将刀身的反曲和刀镡保留在剪影里。
      at(0,-14,0,rich?1:.86);
      P('M-8-2Q-6-72-24-110L-4-98Q11-66 9-2Z',G(-4,-98,11,-20,'#f6eed0','#96b5c1','#edf5fc','#778d9e'),2.6);
      P('M-5-3Q-3-65-19-104Q4-81 1-3Z',metal?.c2||'#41576c');
      if(!low)L('M-18-103Q-13-94-10-83M-7-61L-5-39','#fff9d8',1.7);
      P('M-21 2L-23-8L-16-6L0-11L16-6L23-8L21 2L0-1Z',patina(-17,-10,19,3),2.4);
      if(rich)P('M-6-6L0-31L6-6L0 3Z',gold,1.6);
      pop();
    }else if(rich){
      P('M-10-18L-14-41L-9-96L0-136L11-99L14-41L10-18Z',G(-13,-65,13,-65,'#fff9df','#9bb4c9','#f6e4ba'),2.8);
      P('M-7-21L-10-42L-6-93L0-128L8-97L11-41L8-20Z',G(-6,-118,4,-29,'#859fb3','#506889','#a7becd','#485874'),1.3);
      P('M0-128L8-97L11-41L8-20L0-28Z','#293951');
      if(!low)P('M-4-28L0-87L5-29L0-22Z','#25314a');
      if(!low)L('M0-71V-34','#97643f',1.2);
      L('M-8-90L-1-129M-10-75L-13-44','#fff9ea',1.5);
      P('M-27-33L-12-25L0-27L12-25L27-33L23-21L15-16L4-16L0-12L-4-16L-15-16L-23-21Z',patina(-9,-32,1,-15),2.5);
      if(!low)P('M-19-26L-6-21L-13-19ZM20-26L8-21L13-19Z','#55423a');
      P('M0-39L8-24L0-12L-8-24Z',patina(-6,-33,4,-19),1.9);
      P('M0-32L4-24L0-17L-4-24Z','#785137');
    }else{
      P('M-9-17L-9-52L-5-56L-9-57L-8-83L1-101L9-81L8-19Z',G(-8,-84,7,-20,'#fdfaf0','#c3d1dd','#fdfaf8','#8196ac'),2.6);
      P('M1-96L7-81L6-21L0-21Z',G(1,-75,4,-34,'#526985','#8295a8','#445978'));
      P('M0-46L2-37L2-18L-2-19L-2-36Z','#4d5767');
      if(!low)L('M-6-78L-7-59','#fff',1.7);
      P('M-20-12L-16-23L0-27L17-22L20-12L0-16Z',G(-19,-24,15,-15,'#924631','#ffcb64','#723b30'),2.6);
      E(0,-21,6,5.5,alloy(-5,-27,5,-15,rich),2);
    }
  }
  A.part('hands');
  function fist(){
    P('M-13-7L-9-12L4-12L13-7L14 3L10 11L-6 12L-14 5Z',glove?'#2d2834':'#80503e',2.8);
    P('M-12-8L-6-15L0-13L10-12L14-5L8 1L-1 1Z',glove?alloy(-13,-14,2,3,glove):'#e8a16c',2.3);
    P('M-12-9L-4-14L0-11L-1-5L7-4L8 1L-3 5L-13 0Z',glove?alloy(-10,-13,0,2,glove):skin,2.1);
    if(!low)L('M6-10L4-5M10-8L8-4',glove?'#a6c4de':'#854535',1.35);
    if(!low)P('M-5 7L10 4L7 10L-4 10Z',glove?'#6773a3':'#c88962');
    if(hands===1||hands===2)P('M-13-8L9-13L13-6L-11-1Z',hands===1?'#804b30':highlight,1.5);
    else if(hands===3||hands===4)P(hands===3?'M-11-10H9L13-3H-11Z':'M-11-7L1-15L11-7L0 0Z',gold,1.4);
  }
  fist();
  pop();
  if(bare||two||dual||wand){
    const offAngle=two?angle:dual?-.59-.54*draw+2.01*hit+.12*stride:-.48+stride*.18;
    if(dual){
      A.part('weapon');
      A.specialWeapon(shieldX,shieldY,offAngle,1,true);
      A.part('hands');
    }
    at(shieldX,shieldY,offAngle);fist();pop();
    A.part('');pop();return;
  }
  const guard=-.13+.82*D.last+.012*sway+.065*salute-.18*draw+.11*bless+.06*stride+.34*thrust+.16*brace;
  A.part('weapon');
  if(A.specialWeapon(shieldX,shieldY,guard,1,true)){A.part('');pop();return}
  at(shieldX,shieldY,guard,weapon===1?.91:weapon===2?.84:rich?.96:1.04,weapon===1?1.09:weapon===2?.88:1.02);
  // 圆盾与方盾分别顺着阵营工艺处理，日落和烛台只在高阶出现。
  if(east){
    E(0,0,44,45,patina(-32,-33,22,38),2.9);
    E(0,0,38,39,G(-29,-23,36,29,hammer?'#96b1b8':'#8c3735',metal?.c2||'#352731'),2);
    E(0,0,33.5,34.5,null,1.4,bronze);
    if(!low)L('M-38-15Q-24-43 1-42M19-37L28-31','#fff1c2',1.5);
    if(!low)for(let k=0;k<8;k++)E(40*Math.sin(k*.7854),41*Math.cos(k*.7854),1.7,1.8,'#e3b264',.9);
    for(let k=0;k<4;k++){
      at(0,0,k*Math.PI/2);
      P('M-1-30Q-22-28-25-6Q-17-7-18-15L-21-13Q-16-24-7-24Q-14-22-11-18Q-3-18-1-30Z',gold);
      pop();
    }
    if(hammer&&rich)candle(.72);
    else{
      E(0,0,16,16,patina(-11,-14,11,13),1.8);
      E(0,0,10,10,rich?'#ae4530':iron,1.6);
      P('M-7-3Q-5-9 4-8L-4-1Z','#efdab4');
    }
  }else if(hammer){
    const form=rich?'M0-54Q18-40 39-39L39 13Q37 32 0 55Q-37 32-39 13L-39-39Q-18-40 0-54Z':
      'M-37-33L-29-40L29-40L37-33L37 30L22 44L-22 44L-37 30Z';
    P(form,rich?patina(-32,-42,31,37):alloy(-13,-40,33,40),2.7);
    at(0,0,0,.89,.90);
    P(form,G(-14,-39,29,28,rich?'#f1efda':'#788ca3',rich?'#a6bbbe':'#2c4761'),1.6);
    pop();
    if(rich){
      P('M0-43L23-28L21 20L0 45L-21 20L-23-28Z',G(0,-38,0,32,metal?.c2||'#405064','#304257'),2,bronze);
      if(!low)L('M-27-24L-26 16L-17 27M27-24L26 16L17 27','#97805d',2);
      candle(1.23);
    }else{
      P('M-8-36L8-36L8-12L33-12L33 2L8 2L8 38L-8 38L-8 2L-33 2L-33-12L-8-12Z','#eceadd',1.7);
      P('M0-23L14-5L0 14L-14-5Z',patina(-9,-14,13,6),2.2);
      P('M0-14L6-5L0 5L-6-5Z','#445a70',1.3);
    }
    if(!low)for(let j=-27;j<=27;j+=54)for(let y=-29;y<=22;y+=51)E(j,y,2.2,2.2,gold,1.2);
    if(!low)L('M-36-23L-36 3M-27-36L-13-38','#fff5db',1.7);
  }else if(rich){
    const form='M-46-39Q-23-40 1-49Q21-40 42-39L38 1Q35 33 2 58Q-32 32-38 4Z';
    P(form,patina(-28,-43,30,36),2.8);
    at(0,0,0,.91,.914);
    P(form,G(-32,-32,32,21,'#5a7296','#20314c'),1.25);
    pop();
    P('M0-44L37-36L32 6Q30 27 2 51Z','#262b3473');
    L('M-43-36Q-22-37 0-46Q19-37 38-36M-42-32L-39-17M-35 4Q-31 24-15 37','#f1d89d',1.6);
    if(!low)L('M35 4Q31 30 3 53','#dcb06a',1.3);
    P('M-25 1A23 23 0 0 1 21 1Z','#cf7439');
    P('M-25 1A23 23 0 0 1 0-22Q-16-16-20 1Z','#f6bd65');
    P('M-32 4L29 4L26 7L-28 7ZM-14 12L11 12L6 14L-10 14ZM-6 18L5 18L1 20Z','#d49e54');
    if(!low)L('M-16-13L-10-18M-6-2L-2-5M12-9L16-12','#644a40',.85);
    if(!low){
      for(let i=0;i<2;i++){
        E(i?30:-34,-30,1.7,1.8,'#c99958',1);
        E(i?27:-28,6,1.7,1.8,'#c99958',1);
      }
      E(1,41,1.7,1.8,'#c99958',1);
    }
    if(!low)L('M-26 23L-17 16M-23 22L-19 19M-28-19L-14-30M14 24L17 21','#808681',.95);
  } else {
    E(0,0,37,40,alloy(-22,-35,19,38,rich),2.8);
    E(.5,0,31,33,G(-21,-31,22,24,'#cf8848','#aa6130','#632e27'),2.3);
    L('M-20-24L-20 23M-5-32L-5 31M12-30L12 29','#472020',2);
    if(!low)L('M-17-24L-17-2M-2-29L-2 8M15-26L15 20','#d99550',1.9);
    for(let k=-1;k<=1;k+=2){
      at(0,0,0,1,k);
      P('M-34-14L-30-23L31-23L35-14Z',alloy(-25,-25,30,-16,rich),2.1);
      if(!low)for(let j=-25;j<=25;j+=50)E(j,-18,2.35,2.35,'#dfac60',1.4);
      pop();
    }
    E(0,0,16.5,17.5,'#412937',2);E(0,0,14,15,alloy(-8,-13,11,10,rich),2);
    P('M-11-3Q-7-14 4-11L-8 2Z','#fff6e1');
    if(!low)L('M-27-23Q-19-37 3-37','#fef5db',2.3);
  }
  A.part('');
  pop();pop();
 c.restore();
}

const meta=Object.fromEntries(Object.entries(profile).map(([id,[kind,peak,force,x,y,type]])=>{
 const [kx,ky]=gscale(looks[id]);
 return [id,{type,head:[4,-252],hit:[Math.round(x*kx),Math.round(y*ky)],stride:kind==='plate'||kind==='axe'||kind==='pierce'?.615:.416}];
}));
khRigBank.humans={draw,meta};})();
;
