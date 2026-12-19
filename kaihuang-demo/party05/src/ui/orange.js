/* 天赋橙装的画面：只读内核报来的 khOr 事件（combat/orange.js），画圈、光束、粒子、跳字和声音。不改内核，不掷内核随机数。 */
const KH_OR_FX={
  turtle:['126,214,176','green','玄武震','clang'],axe:['255,150,80','gold','开天','smash'],wave:['255,70,60','red','血浪','swing'],
  oath:['255,226,140','gold','圣誓护盾','shield'],oathFire:['255,200,90','gold','圣火','holy'],
  sun:['255,200,90','gold','金乌飞起','holy'],drop:['255,210,110','gold','','heal'],
  guard:['255,190,80','gold','金甲神将','holy'],hammer:['255,200,100','gold','','smash'],
  feather:['170,220,255','cyan','鹰羽','bow'],cubcall:['255,180,80','gold','灵狼','taunt'],cub:['240,170,90','gold','',''],
  swamp:['176,224,96','green','毒沼','boom'],bog:['150,210,80','green','',''],
  shadow:['200,150,255','violet','三影','smash'],egg:['150,220,90','green','蛊卵破开','boom'],clone:['150,120,255','violet','影分身','blink'],cloneHit:['150,120,255','violet','',''],
  seed:['127,224,176','green','','heal'],lotus:['127,224,176','green','青莲','heal'],lotusShield:['255,220,110','gold','金莲','shield'],
  lamp:['200,140,255','violet','魂灯','boom'],mark:['255,128,64','red','凤火','fire'],feed:['255,128,64','red','',''],phoenix:['255,140,60','red','火凤','boom'],
  spike:['150,215,255','cyan','玄冥冰刺','ice'],dragon:['210,176,255','violet','雷龙','shock']
};
function khOrFX(g,e){
  const P=g.player,t=g.byId[e.t]||P,name=KH_OR_NAME[e.key]||'';
  if(e.kind==='charge'){
    if(P)ftext(P.x,P.y,utop(P)+13,name+' · '+e.pts,'#ffc46b',12,{life:.68});
    return
  }
  const row=KH_OR_FX[e.kind];if(!row)return;
  const [rgb,col,label,sound]=row,x=e.x,y=e.y,z=t?utop(t)*.52:30;
  switch(e.kind){
    case 'spike':case 'wave':case 'feather':
      beam([e.fx,e.fy,36],[x,y,z],rgb,.4);ring(x,y,12,e.kind==='spike'?90:60,.5,rgb,e.kind==='spike'?5:3);
      burst(x,y,z,e.kind==='spike'?22:12,col,110,5,.6,40);if(e.kind==='spike')FX.shake=Math.max(FX.shake,3);break;
    case 'axe':case 'turtle':case 'shadow':case 'oathFire':case 'phoenix':case 'lamp':case 'egg':
      ring(x,y,15,e.kind==='phoenix'||e.kind==='oathFire'?135:95,.6,rgb,5);burst(x,y,z,20,col,130,5,.7,90);
      FX.shake=Math.max(FX.shake,e.kind==='axe'||e.kind==='phoenix'?4:2);break;
    case 'dragon':{
      let a=P;for(const id of e.ids||[]){const b=g.byId[id];if(b){beam([a.x,a.y,40],[b.x,b.y,utop(b)*.5],rgb,.45);ring(b.x,b.y,10,55,.4,rgb,3);a=b}}
      burst(x,y,z,14,col,120,4,.5,60);break
    }
    case 'swamp':case 'bog':ring(x,y,e.kind==='swamp'?20:100,110,e.kind==='swamp'?.6:.9,rgb,e.kind==='swamp'?4:2);burst(x,y,4,e.kind==='swamp'?14:5,col,50,4,.8,20);break;
    case 'lotus':case 'seed':ring(x,y,10,e.kind==='lotus'?150:40,e.kind==='lotus'?.7:1.4,rgb,3);burst(x,y,6,e.kind==='lotus'?16:6,col,70,4,.8,60);break;
    case 'lotusShield':beam([e.fx,e.fy,30],[x,y,z],rgb,.45);ring(x,y,40,22,.6,rgb,3);break;
    case 'sun':case 'oath':case 'guard':case 'clone':case 'cubcall':ring(x,y,48,18,.7,rgb,3);burst(x,y,30,14,col,90,4,.6,80);break;
    case 'drop':case 'hammer':if(P&&t!==P)beam([P.x,P.y,60],[x,y,z],rgb,.3);ring(x,y,10,48,.4,rgb,3);burst(x,y,z,8,col,70,4,.4,30);break;
    default:burst(x,y,z,5,col,60,3,.35,20);
  }
  if(label)ftext(x,y,(t?utop(t):30)+15,label,'#ffb04a',e.kind==='charge'?12:14,{life:1.1});
  if(sound)sfx(sound,.6)
}
