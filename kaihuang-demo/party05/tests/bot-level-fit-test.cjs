'use strict';
process.env.TZ='UTC';
// node tests/bot-level-fit-test.cjs [index.html]。满级伙伴进低等级五人本：穿不上的部位换成同级初装，名单与进场一致，
// 本人的装备档案不动；40 级副本和团本原样。只用内存存档和临时角色。
const {readFileSync}=require('node:fs');
const {Script}=require('node:vm');
const assert=require('node:assert/strict');

const file=process.argv[2]||'index.html';
const js=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert.ok(js,'未找到 05 程序');
const disk=new Map(), localStorage={getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)};
const math=Object.create(Math);let seed=4111;
math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const clock={now:new Date(2027,0,6,20,30).getTime()};      // 周三晚上八点半
const el=()=>({style:{setProperty(){}},classList:{toggle(){},add(){},remove(){},contains(){return false}},dataset:{},textContent:'',innerHTML:'',
  insertBefore(){},appendChild(){},remove(){},querySelector(){return null},querySelectorAll(){return []},
  insertAdjacentHTML(){},getContext(){return null},addEventListener(){}});
const document={hidden:true,head:{appendChild(){},insertAdjacentHTML(){}},createElement:()=>el(),querySelector:()=>el(),querySelectorAll(){return []}};
const env={check:assert,console,Math:math,localStorage,clock,out:(...a)=>console.log(...a),performance:{now:()=>0},
  Date:class extends Date{constructor(...args){super(...(args.length?args:[clock.now]))}static now(){return clock.now}},
  window:{addEventListener(){}},setInterval(){},requestAnimationFrame(){},document};
const run=(fn,script=js)=>new Script(script.replace('/* party05-end */',()=>'('+fn.toString()+')();'),{filename:file}).runInNewContext(env,{timeout:300000});
run(function levelFit(){
  loadGame();const ch=newChar('star','zhong','mage','同级试跑');ch.lv=34;ch.qd.q11=1;addChar(ch);SND_ON=false;
  const W=socWorld(),g=guildNew(ch,'同级试会',0,0);
  // 六个职业各一名满级会员，穿满顶档套装
  const mates=CLS_LIST.map((c,k)=>{
    const p=W.P.filter(p=>p.f===ch.fac&&p.c===c)[0];
    p.L=LV_CAP;g.mem.push({i:p.i,j:W.d,t:socNow()});
    const eq={...khBotStarter(p,LV_CAP).eq};
    for(const s of KH_WEAVE_PARTS.filter(Boolean))eq[s]='set'+KH_TIERS.at(-1)+'_'+c+'_'+s;
    p.kit={eq,log:[]};return p;
  });
  const archive=JSON.stringify(mates.map(p=>p.kit));
  for(const [dg,lv] of [['ruins',10],['xiong',20],['xuangong',26],['liubo',34]])for(const p of mates){
    const m={id:p.i,n:p.n,c:p.c,r:p.r,x:.7},show=khGuildOutfit(m,lv);
    const u={kind:'bot',khFive:true,soc:p.i,name:p.n,cls:p.c,race:p.r,fac:p.f,lv,flags:{},crit:.05,armor:0,hp:1,hpMax:1,gear:{look:0,eq:show.eq}};
    khGuildBind(u);
    const eq=heroEq(u),at=dg+' '+p.c;
    check.equal(u.il,show.il,at+' 名单与进场装等一致');
    check.ok(u.il>=lv*.7&&u.il<=lv+12,at+' 装等合乎副本：'+u.il);
    for(const s of SLOTS){
      check.ok(ITEM[eq[s]],at+' '+s+' 没有空着');
      check.ok(mayEquip({cls:p.c,lv},ITEM[eq[s]]),at+' '+s+' 穿得上');
    }
    for(const s of ['ring','trinket'])check.ok(!khSameGear(eq[s],ITEM[eq[s+'2']]),at+' '+s+' 不重样');
    const il=u.il,hp=u.hpMax;khGuildBind(u,true);
    check.equal(u.il,il);check.equal(u.hpMax,hp,at+' 重算不变');
  }
  check.equal(JSON.stringify(mates.map(p=>p.kit)),archive,'本人的装备档案不动');
  for(const p of mates)check.equal(khFitKit(p,LV_CAP,p.kit),p.kit,'满级时原样返回');
  out('满级伙伴进四个低等级本：24 组装等、部位和档案核对通过');
});
