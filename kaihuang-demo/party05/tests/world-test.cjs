'use strict';
// node tests/world-test.cjs [index.html]。整包内存绘制，不访问线上存档。
const {readFileSync}=require('node:fs');
const {Script}=require('node:vm');
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const {Path2D,createCanvas}=require('@napi-rs/canvas');

function trial(){
  let frames=0;
  const cv=make(300,273),c=cv.getContext('2d');
  const pic=L=>{c.clearRect(0,0,300,273);FIG.draw(c,145,244,L,{s:3.4,t:1.29,portrait:true,noShadow:true});frames++;return pixel(c.getImageData(0,0,300,273).data)};
  initGlow();
  const missed=[];
  for(const fac of ['star','seal'])for(const cls of CLS_LIST){
    const ch=newChar(fac,FAC[fac].races[0],cls,cls);ch.lv=LV_CAP;
    const starter={...ch.eq};
    for(const slot of KH_VANITY_SLOTS){
      const it=slot==='back'?greenFor(cls,slot,4):'set3_'+cls+'_'+slot;
      check(ITEM[it],it);ch.eq[slot]=it;
      const other=slot==='back'?greenFor(cls,slot,9):'set1_'+cls+'_'+slot;
      ch.bag.push(other);
    }
    const stats=JSON.stringify(charStats(ch)),init=JSON.stringify(ch),eq=JSON.stringify(ch.eq),orig=heroLook(ch),base=pic(orig);
    const plan={};
    for(const slot of KH_VANITY_SLOTS){
      const options=khVanityOptions(ch,slot),id=ch.bag.find(id=>ITEM[id].slot===slot);
      check(options.length===2&&options.find(x=>x.id===id),slot+' options');
      const a=khVanityLook(ch,{[slot]:{dye:'jade'}}),b=khVanityLook(ch,{[slot]:{dye:'ember'}});
      const after=pic(a),other=pic(b);
      if(after===base||other===after)missed.push([fac,cls,slot,'dye']);
      const next=khVanityLook(ch,{[slot]:{id}});
      if(pic(next)===base)missed.push([fac,cls,slot,'shape']);
      check(KH_FUSION.progress(next).rank===6,slot+' rank');
      plan[slot]={id,dye:slot==='weapon'?undefined:'ink'};
    }
    check(JSON.stringify(ch)===init,'preview writes');
    check(!khVanityCan(ch,'chest','set3_'+(cls==='mage'?'priest':'mage')+'_chest'),'class');
    check(!khVanityClean(ch,{chest:{id:'__proto__',dye:'toString'},legs:{id:ch.eq.chest}}),'bad');
    check(khVanityApply(ch,plan),'apply');
    check(JSON.stringify(ch.eq)===eq,'幻化改动了装备');
    const snapshot=charStats(ch);
    delete snapshot.gear.vanity;
    check(JSON.stringify(snapshot)===stats,'幻化改变了实战属性');
    const worn=heroLook(ch),seen=pic(worn);check(worn===heroLook(ch)&&seen!==base,'cache');
    check(pic(heroLook({...charStats(ch)}))===seen,'snapshot');
    ch.bag=[];check(heroLook(ch)===worn&&pic(khVanityLook(ch,ch.vanity))===seen,'sell');
    check(khVanityApply(ch,{}),'reset');
    check(!Object.hasOwn(ch,'vanity')&&pic(heroLook(ch))===base,'reset mismatch');
    const leg=KH_LEGEND[cls];ch.bag.push(leg);
    check(!khVanityDyeable(ch,'weapon',{weapon:{id:leg}}),'legendary');
    check(pic(khVanityLook(ch,{weapon:{id:leg,dye:'jade'}}))===pic(khVanityLook(ch,{weapon:{id:leg}})),'legendary changed');
    ch.eq=starter;
    const starterPic=pic(heroLook(ch));
    for(const slot of KH_VANITY_SLOTS)if(starter[slot]&&pic(khVanityLook(ch,{[slot]:{dye:'jade'}}))===starterPic)missed.push([fac,cls,slot,'starter dye']);
    check(KH_FUSION.progress(khVanityLook(ch,plan)).rank===0,'false bonus');
  }

  check(missed.length===0,'部件未按选择变化 '+JSON.stringify(missed));
  CH=newChar('seal','human','mage','旅人');
  SAVE.chars=[CH];SAVE.cur=0;
  const W=socWorld(),p=W.P.find(p=>p.f===CH.fac);
  khRelChange(CH,p,[1,2,3],'first','共同的初战',socNow());
  check(khPals(CH).length===0&&!CH.khPalAsk.length,'初识不是好友，也不应生成申请');
  check(khPalsValid(CH,W),'新建好友名单异常');
  const source=JSON.stringify(SAVE);
  const same=JSON.stringify;
  const style=heroLook(CH);
  check(!style.identity,'玩家不应套用 NPC 个性');
  const camps=new Set();
  for(const [fac,list] of Object.entries(NPC))for(const n of list){
    const L=mkLook(n.look,n.race,fac,0,n.id);
    check(L.identity,'缺少营地造型 '+n.id);
    camps.add(same(L.identity));
  }
  check(camps.size===24,'营地造型重复');
  for(const member of W.P){
    const a=socLook(member,1),b=socLook(member,LV_CAP);
    check(a.identity&&same(a.identity)===same(b.identity),'重进或升级后变脸 '+member.n);
  }
  const pages=new Set();
  for(const [k,group] of [['meet',1],['first',2],['wipe',2],['team',2]]){
    const cv=make(840,560);
    khAlbumScene(cv,CH,W,{p,group,e:{k}});
    pages.add(pixel(cv.getContext('2d').getImageData(0,0,840,560).data));
  }
  check(pages.size===4,'回忆插图没有随经历变化');
  const views=new Set();
  for(const h of [6,12,18,23])for(const weather of ['clear','rain']){
    const v=khAtmosphere.set(h,weather);
    check(!v.auto&&v.hour===h&&v.weather===weather,'时辰天气错位');
    views.add(v.phase+v.weather);
  }
  check(views.size===8&&khAtmosphere.reset().auto,'退出观景未恢复');
  check(heroLook(CH)===style&&source===JSON.stringify(SAVE),'浏览相册、伙伴或天气改写了玩家');
  return {frames,people:W.P.length};
}

const file=process.argv[2]||'index.html';
const html=readFileSync(file,'utf8');
const js=html.match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert.ok(js,'未找到游戏脚本');
let seed=20261217;
const math=Object.create(Math);
math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const env={
  Path2D,make:createCanvas,check:assert.ok,Math:math,
  Date:class extends Date{static now(){return 1797430200000}},
  pixel:b=>createHash('sha256').update(b).digest('hex'),
  window:{addEventListener(){}},setInterval(){},
  document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}},createElement(){return createCanvas(1,1)}}
};
new Script(js.replace('/* party05-end */',()=>'globalThis.result=('+trial.toString()+')();'),{filename:file})
  .runInNewContext(env,{timeout:60000});
const {frames,people}=env.result;
console.log('通过 · '+frames+' 帧试穿与染色、24 位营地人物、'+people+' 位伙伴身份、好友名单与 4 种历史插画、8 种天气时辰');
