// ks-5：把全队摆成报告里那个站位（坦克贴着裂隙中段，第四名队友的跟随点落在裂隙另一侧），看会不会互相等
loadGame();
const ch=makeChar('mage',{tree:0,gear:'T3'});socWorld();CH.crewMem={};
function go(tx,ty,hx,hy,opt={}){
  reseed(77);const g=G=newDungeon(charStats(CH),'ruins',4242,{auto:true,ks:{lv:15,aff:['bifang']}});
  g.stageI=1;nextStage(g);for(let k=0;k<30;k++)tickG(g);
  // 第一群已清
  const e0=ksStarSelect(g);for(const u of g.units)if(u.team===1&&u.starLane===e0.starLane&&u.starPack===e0.starPack){u.alive=false;g.ks.dead[u.ksKey]=1}
  g.pull=false;g.five.readyAt=g.t;
  const t=g.tank;let j=0;for(const u of g.party){if(u===t){u.x=u.px=tx;u.y=u.py=ty}else if(u.cls==='hunter'||(j===3&&!g.party.some(v=>v.cls==='hunter'))){u.x=u.px=hx;u.y=u.py=hy}else{u.x=u.px=tx+30+j*12;u.y=u.py=ty+60+j*10}j++}
  const e=ksStarSelect(g),p0=g.party.map(u=>[u.x,u.y]);let moved=0,t0=g.t,pulled=0;
  for(let k=0;k<30*60;k++){tickG(g);g.ev.length=0;if(g.pull||g.units.some(u=>u.team===1&&u.alive&&u.combat)){pulled=g.t-t0;break}}
  return {next:e?[Math.round(e.x),Math.round(e.y)]:null,pulled:+pulled.toFixed(1),tank:[Math.round(t.x),Math.round(t.y)],pos:g.party.map(u=>u.cls+(u===t?'坦':'')+Math.round(u.x)+','+Math.round(u.y)).join(' ')};
}
out('报告的站位',JSON.stringify(go(-470,-62,-235,-18)));out('卡住的一例',JSON.stringify(go(-425,-100,-235,-18)));
let bad=0,n=0,ex=[];for(let y=-140;y<=60;y+=20)for(let x=-500;x<=-300;x+=25){const r=go(x,y,-235,-18);n++;if(!r.pulled){bad++;if(ex.length<4)ex.push([x,y])}}
out('坦克停在左路裂隙边各处',n,'种，60 秒没动静的',bad,JSON.stringify(ex));
