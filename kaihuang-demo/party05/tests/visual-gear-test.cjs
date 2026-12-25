'use strict';
// 离屏验收橙装披风、套装染色和骑乘挂点。可选第二参数输出预览。
const fs=require('node:fs'),{Script}=require('node:vm'),assert=require('node:assert/strict');
const {createCanvas,Path2D}=require('@napi-rs/canvas');
function inspect(){
  initGlow();FX.low=false;
  const sheet=canvas(1200,792),ctx=sheet.getContext('2d');
  ctx.fillStyle='#2d3444';ctx.fillRect(0,0,sheet.width,sheet.height);
  function portrait(look,dir=1,riding=false){
    const cv=canvas(240,264),c=cv.getContext('2d'),o={dir,s:riding?2:3.3,t:1.2,noShadow:true,portrait:true};
    if(riding)khDrawRider(c,120,224,look,o,'horse');
    else FIG.draw(c,120,224,look,o);
    return cv
  }
  function delta(a,b){
    const pixels=cv=>cv.getContext('2d').getImageData(0,0,240,264).data;
    const p=pixels(a),q=pixels(b);
    let shape=0,paint=0;
    for(let i=0;i<p.length;i+=4){
      if((p[i+3]>128)!==(q[i+3]>128))shape++;
      if(p[i]!==q[i]||p[i+1]!==q[i+1]||p[i+2]!==q[i+2])paint++;
    }
    return {shape,paint}
  }
  const suit=(cls,tier,base)=>{
    const eq={...base};
    for(const slot of KH_WEAVE_PARTS.filter(Boolean))eq[slot]='set'+tier+'_'+cls+'_'+slot;
    return WEAR.look(cls,'human','seal',eq)
  };
  // 单件、成套、成套染色、骑乘四种画法，身上装备不跟着变。
  ['mage','paladin','warrior'].forEach((cls,r)=>{
    const id=cls==='paladin'?khOrangeComId(cls):khOrangeId(cls,0);
    const eq=WEAR.setEq(cls,0,0),bare=WEAR.look(cls,'human','seal',{...eq,back:null});
    const worn={...eq,back:id},look=WEAR.look(cls,'human','seal',worn),full=suit(cls,3,worn);
    const dye=WEAR.vanity(full,cls,'seal',{back:{dye:'jade'}}),before=JSON.stringify(worn);
    const strip=[portrait(bare),portrait(look),portrait(full,-1),portrait(dye),portrait(look,1,true)];
    assert.ok(delta(strip[0],strip[1]).shape>600,cls+' 橙装披风轮廓');
    assert.ok(delta(strip[4],portrait(bare,1,true)).paint>80,cls+' 上马仍能看见披风');
    strip.forEach((cv,col)=>ctx.drawImage(cv,col*240,r*264));
    assert.equal(JSON.stringify(worn),before)
  });
  for(const [cls,tier,id] of [['paladin',3,'khor_common_paladin'],['rogue',2,'khor_rogue_2'],['hunter',3,'khor_common_hunter']]){
    const full=suit(cls,tier,{back:id}),dye=WEAR.vanity(full,cls,'seal',{back:{dye:'iris'}});
    assert.notEqual(dye.G.back,full.G.back);assert.equal(dye.G.back.id,id);
    assert.deepEqual(KH_FUSION.progress(full),KH_FUSION.progress(dye));
    const swapped=WEAR.vanity(full,cls,'seal',{back:{id:greenFor(cls,'back',19)}});
    assert.notEqual(swapped.G.back.id,id);
    assert.ok(delta(portrait(full),portrait(swapped)).shape>300,cls+' 实际幻化仍替换背饰');
    // 皮甲领巾仍随背部染色，只对比星河垂野的轮廓。
    assert.equal(delta(portrait({...full,ksCape:true}),portrait({...swapped,ksCape:true})).shape,0,cls+' 星河垂野优先');
    for(const dir of [-1,1]){
      const diff=delta(portrait(full,dir),portrait(dye,dir));
      assert.ok(diff.paint>200&&diff.shape<25,cls+' 染色只改颜色，不丢背饰 '+JSON.stringify(diff))
    }
  }
  CH=newChar('seal','human','mage','望舒');CH.lv=40;lvLearn(CH);
  for(const t of TREE.mage[0].t)while(talSpent(CH,0)<5&&talCan(CH,t.id))talAdd(CH,t.id);
  assert.ok(khMainSet(CH,0));CH.khOrT={};
  for(const id of [khOrangeId('mage',0),khOrangeComId('mage')]){CH.eq[ITEM[id].slot]=id;CH.khOrT[id]=3}
  const p={cls:'mage',alive:true,flags:{khOrange:'mage0',khOrT:3}},g={kind:'dungeon',player:p,state:'play',zones:[]};
  const points=[],c=canvas(500,500).getContext('2d');
  c.drawImage=()=>{const {e,f}=c.getTransform();points.push([(e-240)/2,(f-240)/2])};
  for(const dir of [-1,1]){
    p.face=dir===1?0:PI;g.khRide='horse';
    khOrCity(c,CH,240,240,2,0,dir,true);
    assert.deepEqual(points.splice(0),[[-46*dir,-84],[50*dir,-74]]);
    khOrTrail(c,g,240,240,2,0);assert.deepEqual(points.splice(0),[[-46*dir,-84]]);
    g.khRide='';khOrTrail(c,g,240,240,2,0);assert.deepEqual(points.splice(0),[[-34*dir,-47]])
  }
  return sheet
}
const src=fs.readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1];
const env={canvas:createCanvas,Path2D,console,assert,window:{addEventListener(){}},setInterval(){},document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}},createElement(){return createCanvas(1,1)}}};
new Script(src.replace('/* party05-end */',()=>'globalThis.sheet=('+inspect.toString()+')();'),{filename:'visual-gear'}).runInNewContext(env,{timeout:30000});
if(process.argv[3])fs.writeFileSync(process.argv[3],env.sheet.toBuffer('image/png'));
console.log('通过 · 三件橙装披风，圣骑金翼、九蛇与月弓染色轮廓，骑乘双向小印与器灵');
