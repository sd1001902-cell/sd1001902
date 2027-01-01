'use strict';
// node tests/jan01-mini-test.cjs [index.html]。内存角色，检查实景投影、队友和自标。
const {readFileSync}=require('node:fs');
const {Script}=require('node:vm');
const assert=require('node:assert/strict');

function run(){
  loadGame();
  const ch=newChar('seal','human','mage','引路');ch.lv=LV_CAP;check(addChar(ch));
  const noop=()=>{},m={x:312,y:6,w:96,h:74};
  sceneRaidMap=paintIcons=sfx=noop;
  const dots=[],labels=[],art=[];
  const c=new Proxy({arc:(x,y,r)=>dots.push([x,y,r]),fillText:s=>labels.push(s),
    drawImage:(im,...a)=>{check(a.every(Number.isFinite));art.push(im)},
    createLinearGradient:()=>({addColorStop:noop})},{get:(o,k)=>o[k]??noop});
  HUD.miniStill=1;
  const draw=(g,name)=>{
    dots.length=labels.length=art.length=0;
    const p=g.player,pos=[p.x,p.y,g.t,g.ydPath,g.ntRoute];
    drawRaidMap(c,g,m,false,g.t);
    check.deepEqual([p.x,p.y,g.t,g.ydPath,g.ntRoute],pos);
    const player=dots.filter(v=>v[2]===4.5);
    check.equal(player.length,1);check.equal(dots.at(-1),player[0]);
    const [x,y]=player[0];check(x>m.x+10&&x<m.x+m.w-10&&y>m.y+10&&y<m.y+m.h-18);
    if(name)check(labels.includes(name),labels+' / '+name);
    return player[0]
  };
  const pic={complete:true,width:1536,height:1024,naturalWidth:1536,naturalHeight:1024};
  for(const id of ['youdu','tianqing','night']){
    const g=G=newDungeon(charStats(CH),id,793,{done:[]}),p=g.player;
    draw(g,({youdu:'黑山入口',tianqing:'伐木营',night:'边境关卡'})[id]);
    if(g.ydRaid){
      for(const r of ydRooms)ydArt[r.key]=pic;
      g.ydPath=['bridge','gate'];
    }else{
      const bank={};
      for(const key of Object.keys(KH_VISTA_MATERIALS[id]))bank[key]={img:pic};
      khVistaBooks.set(g,bank);g.ntRoute={x:p.x+900,y:p.y-740,zone:g.map.zones[1]};
    }
    const rooms=g.ydRaid?ydRooms:g.map.zones;
    for(const r of rooms){
      p.x=r.x;p.y=r.y;p.face=1.2;
      draw(g);check.ok(art.includes(pic),id+' '+r.id+' 应取场景原图');
    }
    const r=rooms[0];p.x=r.x;p.y=r.y;
    const u=g.party.find(u=>u!==p);u.alive=true;u.x=p.x+300;u.y=p.y+300;
    const [x,y]=draw(g),k=96/2120;
    check.ok(dots.some(([a,b,r])=>r===1.75&&Math.abs(a-x-300*k)<1e-6&&Math.abs(b-y-300*k*KY)<1e-6));
    if(id==='night'){
      g.ntRoute=null;
      for(const [phase,name] of [['run','王庭长街'],['grave','王室墓园'],['fall','墓园塌陷'],['crypt','地下安息堂']]){
        g.rideQuest={phase};p.x=phase==='run'?3190:4720;p.y=1000;draw(g,name)
      }
    }
  }
}
const file=process.argv[2]||'index.html';
const js=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert.ok(js,'未找到 05 主程序');
const script=new Script(js.replace('/* party05-end */',()=>'('+run.toString()+')();'),{filename:file});
const disk=new Map();
script.runInNewContext({check:assert,window:{addEventListener(){}},setInterval(){},requestAnimationFrame(){},performance:{now:()=>0},
  document:{head:{insertAdjacentHTML(){}},querySelector(){return {}},querySelectorAll(){return []}},
  localStorage:{getItem:k=>disk.get(k)??null,removeItem:k=>disk.delete(k),setItem:(k,v)=>disk.set(k,v)}
},{timeout:12000});
console.log('通过 · 三团本 49 区实景、缺图、路线、人物层次、追骑和坠落定位');
