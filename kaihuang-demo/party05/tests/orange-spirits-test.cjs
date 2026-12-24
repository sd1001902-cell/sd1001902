'use strict';
// 三阶器灵、通用印记与火凤分层，只使用内存角色。可选输出一张器灵图。
const fs=require('node:fs'),{Script}=require('node:vm'),assert=require('node:assert/strict'),{createCanvas,Path2D}=require('@napi-rs/canvas');
function checkSpirits(){
  const sheet=canvas(1080,564),c=sheet.getContext('2d'),seen=new Set();
  c.fillStyle='#151925';c.fillRect(0,0,sheet.width,sheet.height);
  FX.low=false;SAVE.set.impact=1;SND_ON=false;
  for(const [i,cls] of CLS_LIST.entries()){
    for(const [j,sp] of [0,1,2,'C'].entries()){
      const key=cls+sp,it=ITEM[khOrKeyId(key)],im=khOrSprite(key,3);
      assert.ok(it.khOrange);assert.equal(khOrSprite(key,3),im);
      const data=im.getContext('2d').getImageData(0,0,im.width,im.height).data;
      let opaque=0;for(let k=3;k<data.length;k+=4)if(data[k]>245)opaque++;
      assert.ok(opaque>1000,key+' 器灵没有实体');seen.add(im.toBuffer('image/png').toString('base64'));
      const x=i*180+90,y=141*j;
      c.fillStyle=j%2?'#1e2230':'#202636';c.fillRect(x-87,y+2,174,137);
      c.drawImage(im,x-51,y+5,102,102);
      c.fillStyle=it.look.pal[3];c.font='600 17px "Noto Sans CJK SC",sans-serif';c.textAlign='center';c.fillText(it.n,x,y+125)
    }
    CH=newChar('seal','human',cls,'望舒');CH.lv=40;lvLearn(CH);
    for(const t of TREE[cls][0].t)while(talSpent(CH,0)<5&&talCan(CH,t.id))talAdd(CH,t.id);
    assert.ok(khMainSet(CH,0));CH.khOrT={};
    const core=khOrangeId(cls,0),com=khOrangeComId(cls);
    for(const id of [core,com]){CH.eq[ITEM[id].slot]=id;CH.khOrT[id]=3}
    let n=0;const old=c.drawImage;c.drawImage=()=>n++;
    function town(want){n=0;khOrCity(c,CH,120,100,1,1,-1,true);assert.equal(n,want,cls)}
    town(2);FX.low=true;town(1);FX.low=false;CH.khOrT[core]=2;town(cls==='mage'?2:1);
    CH.khOrT[core]=1;town(1);delete CH.eq[ITEM[com].slot];town(0);CH.khOrT[core]=3;town(1);
    delete CH.eq[ITEM[core].slot];town(0);c.drawImage=old
  }
  assert.equal(seen.size,24,'器灵和印记不能重复');
  // 预警时弹道只进地表层，第二首领同样让路。未触发预警时恢复前景。
  const p={id:1,kind:'pc',cls:'mage',alive:true,flags:{khOrange:'mage0',khOrT:3},x:0,y:0,face:0},
    q={s:1,k:'fire',khBoost:{khPlume:1},tid:2,x:15,y:10,px:12,py:9},
    g={kind:'dungeon',player:p,state:'play',t:2,boss:{id:2},party:[p],proj:[q],zones:[],byId:{1:p},rnd(){throw Error('使用战斗随机数')}};
  const orig=khFxShot,oldFlight=khOrMageFlight;
  let drawn=0;khFxShot=()=>[15,10,30,0];khOrMageFlight=()=>drawn++;
  for(const state of ['zone','cast','other','clear']){
    g.zones=state==='zone'?[{}]:[];g.boss.bc=state==='cast';g.bossU=[g.boss,{alive:true,bc:state==='other'}];
    LIGHTS.length=drawn=0;khOrCanvas.back(c,g,1,1);assert.equal(drawn,+(state!=='clear'));
    assert.ok(khOrCanvas.shot(c,g,q,0,0,0,1));assert.equal(drawn,1);assert.equal(LIGHTS.length,+(state==='clear'));
  }
  khFxShot=orig;khOrMageFlight=oldFlight;
  return sheet
}
const src=fs.readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1];
const env={canvas:createCanvas,Path2D,console,assert,window:{addEventListener(){}},setInterval(){},navigator:{connection:{}},document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}},createElement(){return createCanvas(1,1)}}};
new Script(src.replace('/* party05-end */',()=>'globalThis.sheet=('+checkSpirits.toString()+')();'),{filename:'orange-spirits'}).runInNewContext(env,{timeout:30000});
if(process.argv[3])fs.writeFileSync(process.argv[3],env.sheet.toBuffer('image/png'));
console.log('通过 · 18 件核心器灵和 6 件通用印记，换下、低画质、缓存、火凤预警分层');
