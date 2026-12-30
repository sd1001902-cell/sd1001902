'use strict';
// node tests/eco-sea-read-test.cjs index.html。只读正式入口，不装载存档。
const fs=require('node:fs'),assert=require('node:assert/strict'),{Script}=require('node:vm');
const {createCanvas,Path2D}=require('@napi-rs/canvas');
function verify(){
  SND_ON=false;SCREEN='play';PXS=VIEW.z=1;CAM.x=CAM.y=CAM.sx=CAM.sy=0;
  const hero={id:3,x:0,y:0,r:15,alive:true};
  const party=[1,2,3,4,5].map(id=>id===3?hero:{...hero,id});
  const bird=(mob,id)=>({id,mob,kind:'boss',combat:true,alive:true,x:0,y:0,px:0,py:0,
    r:26,hp:100,hpMax:100,def:MOB[mob],name:MOB[mob].n,team:1});
  const a=bird('qinpi',10),b=bird('gu',11);
  const g=G={kind:'dungeon',dgId:'xiong',player:hero,party,twins:[a,b],boss:a,zones:[],t:8,
    byId:{3:hero,10:a,11:b},units:[a,b],marks:[],half:null};
  const text=[],record=txt;
  txt=function(c,s,x,y,font,...args){
    c.font=font;
    text.push({s,x,y,w:c.measureText(s).width});
    return record(c,s,x,y,font,...args)
  };
  const overlap=()=>text.some((a,i)=>text.slice(i+1).some(b=>
    Math.abs(a.x-b.x)<(a.w+b.w)/2&&Math.abs(a.y-b.y)<16));
  const pixel=(c)=>c.getImageData(0,0,c.canvas.width,c.canvas.height).data;
  for(const [w,h] of [[568,320],[844,390]]){
    CSSW=w;CSSH=h;LW=400*w/h;LH=400;hudLayout();
    const cv=canvas(Math.ceil(LW),LH),c=cv.getContext('2d');
    const clear=()=>{c.clearRect(0,0,LW,LH);text.length=0};
    const scene=()=>JSON.stringify([g,HUD.btn,HUD.vitals,CAM,VIEW]);
    g.dgId='xiong';g.boss=a;g.twins=[a,b];FX.banner=null;
    for(const u of party){u.x=0;u.y=130}
    for(const x of [-140,0,140]){
      a.x=x;b.x=x+2;b.y=a.y=60;a.guardK=.8;b.guardK=0;b.down=0;
      clear();const old=scene();
      khSeaRead.twins(c,g);
      assert.deepEqual(text.map(q=>q.s),['打这只','护羽']);
      assert(!overlap(),'双禽贴近时分开标注');
      for(const q of text)assert(q.x>q.w/2&&q.x+q.w/2<LW&&q.y>66&&q.y<350);
      assert.equal(old,scene(),'不改双禽位置、血量或按键');
      clear();a.guardK=0;b.down=3.2;
      khSeaRead.twins(c,g);
      assert.deepEqual(text.map(q=>q.s),['打这只','垂死 4']);
      assert(!overlap());
    }
    // 使用实际双首领界面验证，隔离与本次无关的状态图标。
    clear();a.x=20;b.x=21;b.down=0;a.guardK=.3;a.combatT=0;
    const status=stRowTarget;stRowTarget=()=>0;
    drawMechTop2(c,g,2);assert.equal(text.length,0,'世界层不可再画第二份字');
    try{drawTwinHud(c,g)}finally{stRowTarget=status}
    const heads=text.filter(o=>o.y===21.5);
    assert.equal(heads.length,5);assert(heads[0].s.includes('护羽'));assert(heads[2].s.includes('打这只'));
    for(const n of [0,2])assert(heads[n].x+heads[n].w+2<heads[n+1].x-heads[n+1].w,'名字与百分比应分开');
    assert(heads[4].x+heads[4].w<HUD.map.x);
    assert.equal(text.filter(o=>o.s==='打这只').length,1);
    clear();a.x=-LW;b.x=LW;khSeaRead.twins(c,g);
    assert.equal(text.length,0,'离屏不留签');
    g.dgId='liubo';g.twins=null;g.boss=null;
    const m={t:3.5,col:{2:1,3:0,4:1,5:0}};
    for(const u of party){u.x=0;u.y=62}
    clear();const before=scene();khSeaRead.tide(c,g,m);
    assert.equal(text.length,4);assert.equal(text[0].s,'金 4');assert(!overlap());
    assert.equal(before,scene());
    const spots=JSON.stringify(text);clear();khSeaRead.tide(c,g,m);
    assert.equal(JSON.stringify(text),spots,'同姿态不能抖动');
    hero.alive=false;clear();khSeaRead.tide(c,g,m);
    assert.equal(text.length,3);hero.alive=true;
    // 同屏的历史血条按实体核对，开新局沿用编号不读到旧位置。
    g.boss=a;clear();khSeaRead.tide(c,g,m);const restored=JSON.stringify(text);
    const p={u:{id:a.id},top:text[0].y-6,x:text[0].x,w:120,h:8};khFoeLast.set(a.id,p);
    clear();khSeaRead.tide(c,g,m);assert.equal(JSON.stringify(text),restored);
    khFoeLast.clear();
    // 鲲游深渊连续两次采样。从屏幕逻辑坐标还原站位，复现倒计时与一枚青印分别找不到空位。
    VIEW.z=.85;
    banner('金印 · 同色靠拢，异色分开',M5C.gold,3.6);
    for(const points of [[[367,189],[446,246],[380,279],[301,215],[326,202]],
                         [[372,193],[388,278],[354,299],[322,176],[333,182]]]){
      for(const u of party){
        const [x,y]=points[u.id-1];u.x=(x-355)/VIEW.z;u.y=(y-200)/VIEW.z/KY
      }
      clear();khSeaRead.tide(c,g,m);
      assert.equal(text.length,4);assert.equal(text[0].s,'金 4');
      assert.equal(text.filter(o=>o.s==='青').length,2);assert(!overlap())
    }
    VIEW.z=1;FX.banner=null;g.dgId='tiangui';clear();assert.equal(khSeaRead.tide(c,g,m),false);
    assert.equal(khSeaRead.twins(c,g),false);
    assert(!pixel(c).some(Boolean),'其他副本无标记');

    for(const [id,mob,shape] of [['xuangong','gudiao','circle'],['xuangong','yayu','circle'],
      ['xuangong','jiuweihu','cone'],['liubo','kun','cone']]){
      g.dgId=id;g.byId[8]={id:8,mob};
      const z={x:0,y:0,t:1,dur:1,r:mob==='gudiao'?42:122,a:-1.32,half:1,kind:shape,s:8,m4dive:mob==='yayu'};
      g.m4={fall:mob==='gudiao'?[{s:8,x:0,y:0}]:[]};g.zones=[z];
      const state=scene();
      clear();khSeaRead.ground(c,g);const data=pixel(c);
      assert(data.some(Boolean),mob+' 危险刻纹存在');
      const mask=canvas(cv.width,LH).getContext('2d');zonePath(mask,z,1);mask.fill();const legal=pixel(mask);
      for(let i=3;i<data.length;i+=4)if(data[i]>16)assert(legal[i]>0,mob+' 刻纹必须在原预警范围内');
      assert.equal(state,scene());
      g.dgId='ruins';clear();khSeaRead.ground(c,g);assert(!pixel(c).some(Boolean));
      g.dgId=id;z.t=0;clear();khSeaRead.ground(c,g);assert(!pixel(c).some(Boolean));
      z.t=1;z.spike=true;clear();khSeaRead.ground(c,g);assert(!pixel(c).some(Boolean));
    }
    g.dgId='xuangong';g.m4={dive:{v:3,a:{r:125},x:hero.x,y:hero.y},fall:[]};g.zones=[];
    mech4Events(g,{k:'m4dive',t:3,u:12});
    assert(FX.banner.s.includes('离开'));clear();
    drawMechTop4(c,g,1);assert.equal(text.length,0,'潜渊不双报');
    FX.banner=null;drawMechTop4(c,g,1);assert.equal(text.length,1,'仍在圈中时提示不能消失');
    console.log('三境 '+w+'×'+h+' 双禽、四人潮印、潜渊、四项预警裁剪与其他地图隔离通过');
  }
}
const raw=fs.readFileSync(process.argv[2]||'index.html','utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1];
const env={canvas:createCanvas,Path2D,console,assert,window:{addEventListener(){}},setInterval(){},navigator:{connection:{saveData:false}},
  document:{querySelectorAll(){return []},head:{insertAdjacentHTML(){}},createElement(){return createCanvas(1,1)}}};
new Script(raw.replace('/* party05-end */',()=> '('+verify.toString()+')()')).runInNewContext(env,{timeout:60000});
