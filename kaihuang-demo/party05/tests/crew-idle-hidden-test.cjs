'use strict';
// node tests/crew-idle-hidden-test.cjs [index.html]
// 五人本、秘境、团本的队友不会发呆，失误页和队友资料卡不显示这一格，其余各格补满位置。别的场景照旧。
const {readFileSync}=require('node:fs'),{Script}=require('node:vm'),assert=require('node:assert/strict');
function run(){
  loadGame();
  const ch=newChar('seal','human','mage','试剑');
  ch.lv=LV_CAP;addChar(ch);
  sfx=metIcon=()=>{};
  let words=[];const noop=()=>{},c=new Proxy({
    fillText:(t,x,y)=>words.push([String(t),x,y]),createLinearGradient:()=>({addColorStop:noop})
  },{get:(o,k)=>o[k]??noop});
  const draw=()=>{words=[];drawMeter(c,G)};
  const tap=(k,v)=>{const b=k==='toggle'?HUD.meterToggle:MET.hits.find(h=>h.k===k&&(v===undefined||h.value===v));
    check.ok(b,'缺少操作热区 '+k);check.ok(khMeterTap({x:b.x+b.w/2,y:b.y+b.h/2}));draw()};
  const find=t=>words.find(w=>w[0]===t);
  function look(width){
    LW=width;LH=390;HUD.mapBig=false;PAUSED=false;MET.open=false;MET.det=0;MET.page=0;
    hudLayout();khStageStart();meterSnap();draw();tap('toggle');tap('tab',3);
    const head=['吃招','漏断','倒下','发呆'].map(find),stat=crewStats(G.party[1]);
    tap('detail',MET.hits.find(h=>h.k==='detail').value);
    const rows=['未躲开机制','漏掉打断','倒下','发呆','抢先开怪'].map(find);
    const box=HUD.meterBox;
    return {head,rows,box,idle:stat.includes('data-ui="time"'),n:stat.split('class="zst').length-1};
  }
  let scenes=0;
  for(const width of [667,844,932])for(const [dg,opt] of [['tiangui',{}],['ruins',{ks:{lv:8,trail:[5,10]}}],['youdu',{}],['night',{heroic:true}]]){
    if(opt.ks)CH.keystone={dg:'ruins',lv:8,wk:weekKey(socNow())};
    G=newDungeon(charStats(CH),dg,991,{done:[],...opt});G.bar=CH.bar;
    check.ok(khPveParty(G));
    const a=look(width),name=DUNGEON[dg].n+' '+width;
    check.ok(!a.head[3]&&!a.rows[3]&&!a.idle,name+' 还留着发呆');
    check.equal(a.n,3);
    // 同一场改成竞技，走原来的四格五行，用来比位置。
    G.mode='arena';const b=look(width);G.mode='';
    check.ok(b.head[3]&&b.rows[3]&&b.idle&&b.n===4,name+' 其他场景应照旧');
    check.equal(a.head[2][1],b.head[3][1],name+' 最右一列要顶到原来的位置');
    const last=a.rows[4][2],old=b.rows[4][2],step=a.rows[1][2]-a.rows[0][2],was=b.rows[1][2]-b.rows[0][2];
    check.ok(step>was*1.2&&Math.abs(last+step/2-old-was/2)<1.5,name+' 四行要铺满面板');
    scenes++;
  }
  return scenes;
}
const html=readFileSync(process.argv[2]||'index.html','utf8');
const raw=html.match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
const disk=new Map(),out={};
new Script(raw.replace('/* party05-end */',()=>'out.n=('+run.toString()+')();')).runInNewContext({out,check:assert,
  window:{addEventListener(){}},setInterval(){},requestAnimationFrame(){},performance:{now:()=>0},
  document:{head:{insertAdjacentHTML(){}},querySelector(){return {}},querySelectorAll(){return []}},
  localStorage:{getItem:k=>disk.get(k)??null,removeItem:k=>disk.delete(k),setItem:(k,v)=>disk.set(k,v)}
},{timeout:20000});
console.log('通过 ·',out.n,'组副本与屏宽，失误页和资料卡不显示发呆，排版铺满，其他场景照旧');
