'use strict';
// Node.js 22+，仅对可信本地构建使用。运行 node battle-test.cjs index.html [旧版/index.html]
// 已安装 @napi-rs/canvas 时加 --art，额外逐像素比较两版绘制结果。
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const art = process.argv.includes('--art');
const [current='index.html', previous] = process.argv.slice(2).filter(a=>a!=='--art');
const canvas = art ? require('@napi-rs/canvas') : null;
const sha = bytes=>createHash('sha256').update(bytes).digest('hex');

function simulate(){
  const stats={}, traces={}, images={};
  function draw(id,width,height,painter){
    if(!withArt)return;
    const cv=mkCv(width,height);
    painter(cv);
    images[id]=hashImage(cv);
  }
  if(withArt){
    initGlow(); bakeVignette();
    PXS=1; CSSW=LW; CSSH=LH; SCREEN='city';
    for(const fac of ['seal','star']){
      verify(khCityArt.get(fac)?.width>0,'主城图未就绪');
      draw('city-'+fac,LW,LH,cv=>paintCity(cv.getContext('2d'),fac,1.2,null));
    }
    for(let i=0;i<CHAR_MAX;i++)draw('card-'+i,340,374,cv=>khTitlePortrait(cv,i));
    for(const m of Object.keys(KH_MOUNTS))draw('mount-'+m,482,268,cv=>khMountPortrait(cv.getContext('2d'),m,241,202,344,1.25,{}));
  }
  const parts=KH_WEAVE_PARTS.filter(Boolean);
  verify(parts.length===6&&!parts.includes('weapon'),'六件套部位');
  for(const cls of CLS_LIST) {
    const ch=newChar('seal','human',cls,'测试');
    ch.lv=LV_CAP;
    for(const tier of KH_TIERS){
      ch.eq={weapon:KH_LEGEND[cls]};
      verify(khSetCount(ch,tier)===0,'传说武器不计入套装');
      for(const [i,slot] of parts.entries()){
        ch.eq[slot]='set'+tier+'_'+cls+'_'+slot;
        verify(khSetCount(ch,tier)===i+1,'套装计数 '+cls+'/'+tier+'/'+slot);
        if(i%2===1)stats[cls+'/'+tier+'/'+(i+1)]=charStats(ch);
      }
    }
    draw('hero-'+cls,260,380,cv=>paintPortrait(cv,heroLook(ch)));
  }
  function advance(g,n){
    const history=[];
    for(let i=0;i<n;i++){
      tickG(g);
      if(i%15===0||i===n-1){
        const units=g.units.map(u=>[u.id,u.hp,u.res,u.x,u.y,u.dmg,u.heal,u.target,u.cast?.id]);
        verify(g.units.every(u=>[u.x,u.y,u.hp].every(Number.isFinite)), '战斗坐标或血量异常');
        history.push([g.tick,g.state,g.stageI,units,g.ev.map(e=>e.k)]);
        g.ev.length=0;
      }
    }
    return history;
  }
  const ch=newChar('star','zhong','mage','测试法师');
  ch.lv=LV_CAP;
  ch.bar[1]='m_pyro';
  verify(khMountGrant(ch,'horse') && khMountChoose(ch,'horse'),'坐骑获取和选中');
  verify(!khMountGrant(ch,'horse'),'重复领取');
  const field=newField(charStats(ch),ch.fac,345,{zone:'wastes'});
  khMountSync(field,ch);
  verify(khRideSpeed(field,field.player)===1.6,'骑乘野外速度');
  field.input.mx=1;
  const start=field.player.x;
  traces.field=advance(field,60);
  verify(field.player.x>start,'野外移动');
  const manual=newDungeon(charStats(ch),'ruins',991,{});
  const p=manual.player,m=manual.units.find(u=>u.team===1);
  p.target=m.id; p.x=m.x; p.y=m.y+170;
  manual.input.press.push(1);
  tickG(manual);
  verify(p.cast?.id==='m_pyro','法师手动炎爆');
  traces.pyro=advance(manual,110);
  verify(p.dmg>0&&p.cds.m_pyro>0,'炎爆命中、伤害与冷却');
  for(const [i,id] of DG_LIST.entries()){
    const g=newDungeon(charStats(ch),id,82+i,{auto:true,from:0,done:[]});
    verify(g.party.length===(DUNGEON[id].raid?10:5),'队伍人数 '+id);
    khMountSync(g,ch);
    verify(khRider(g,g.player)==='horse','副本骑乘 '+id);
    draw('scene-'+id,LW,LH,cv=>{
      G=g;CH=ch;CV=cv;CX=cv.getContext('2d');G.bar=CH.bar;
      SCREEN='play';hudLayout();afterStage();hudMeta();
      render(G,1);drawHud(CX,G);
    });
    if(g.raid)g.input.my=-1;
    traces[id]=advance(g,300);
    if(g.raid)verify(!g.auto && g.manual,'团本限制 '+id);
    else verify(g.party.some(u=>u.dmg>0),'五人本未发生战斗 '+id);
    const bosses=dgFaces(id);
    for(const boss of bosses)draw('boss-'+boss,216,118,cv=>paintMob(cv,boss));
  }
  return {stats,traces,images};
}

async function probe(file){
  const page=fs.readFileSync(file,'utf8');
  const raw=page.match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
  assert(raw,'找不到 05 版程序');
  const script=new vm.Script(raw.replace('/* party05-end */',()=> 'globalThis.run='+simulate.toString()+'; if(withArt){khCityArt.get("seal");khCityArt.get("star");}'),{filename:file});
  const math=Object.create(Math);
  let seed=151;
  math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const pending=[];
  const env={
    Image:art ? function(){
      const img=new canvas.Image();
      const set=Object.getOwnPropertyDescriptor(canvas.Image.prototype,'src').set;
      Object.defineProperty(img,'src',{set(url){
        if(/^maps\/[0-9a-f]{20}\.webp$/.test(url)){
          const path=require('node:path'),data=fs.readFileSync(path.join(path.dirname(file),url));
          assert.equal(url,'maps/'+sha(data).slice(0,20)+'.webp');
          url='data:image/webp;base64,'+data.toString('base64');
        }
        assert.match(url,/^data:image\/webp;base64,/);
        set.call(img,url);
      }});
      pending.push(img);
      return img;
    } : undefined,
    Date:class extends Date{static now(){return 1788015100000}}, Math:math,
    verify:assert.ok, withArt:art, Path2D:canvas?.Path2D,
    hashImage(cv){
      const data=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;
      assert(data.some(b=>b),'画布为空');
      return sha(data);
    },
    document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}},createElement(tag){assert.equal(tag,'canvas');return canvas.createCanvas(1,1)}},
    window:{addEventListener(){}},setInterval(){}
  };
  script.runInNewContext(env,{timeout:30000});
  await Promise.all(pending.map(img=>img.decode()));
  vm.runInNewContext('globalThis.result=run()',env,{timeout:30000});
  const summaries={};
  for(const [name,values] of Object.entries(env.result)){
    summaries[name]=Object.fromEntries(Object.entries(values).map(([k,v])=>[k,sha(JSON.stringify(v))]));
  }
  console.log(file,Object.entries(summaries).map(([k,v])=>k+'='+Object.keys(v).length).join(' '),sha(JSON.stringify(summaries)).slice(0,16));
  return summaries;
}
async function main(){
  const result=await probe(current);
  if(previous){
    assert.deepEqual(result,await probe(previous));
    console.log('两版测试结果一致');
  }
}
main().catch(err=>{console.error(err);process.exitCode=1});
