'use strict';
// 构建时收编五个战场。仅导入地图、战斗和操作逻辑，不导入临时队伍或独立入口。
const fs=require('node:fs'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8').replace(/\r\n/g,'\n');
const published={xiong:'xiong',tiangui:'tiangui',ruins:'starfall',xuangong:'palace',liubo:'liubo-full'};
const tips={xiong:'开怪或离开沉灯渡开始计时',xuangong:'开怪或离开宫门开始计时',liubo:'开怪或离开残帆滩开始计时',ruins:'首战开始计时，裂墙可用冲撞或爆破打开',tiangui:'首战开始计时，九凤结茧时集中攻击火茧'};
// 返程时逐一还原，包含导航初始化和首领绘图安装的回调。
const hooks=('twBind twRoom twPlaceParty twFind twIn twNear twFree twStep twClamp twGuardIndex twTuneMob '+
  'twRealmSpawn twRealmMob twEncounterSpawn twGenerate twMob twTick twBreakWall twKiteApe '+
  'engage dealDmg tryIntr ydPullBlocked t2taunt mech2Stage mech4Stage mech5Stage mech6Reset m5MarkSpots m6FireOut m6Scorch ksTarget ksKill '+
  'twMarch twGuide khFiveInput twContext onUp setAuto khRideSpeed khMountAvailable twScene twGround twHint twMini twMapTap ksHud drawChatHud drawPillar '+
  'khBestiary.unit khBeastMotion.unit twRealm rooms groups').split(' ').join(',');
const snapshot='function khAtlasSnapshot(){const saved=['+hooks+'];return ()=>{['+hooks+']=saved}}';
function once(s,from,to){
  const p=s.indexOf(from);
  if(p<0||p!==s.lastIndexOf(from))throw Error('正式秘境挂接点需要复核 '+from.slice(0,70));
  return s.replace(from,()=>to)
}
function factory(id,ids){
  const d=published[id],snow=id==='tiangui',star=id==='ruins',north=snow||star,sea=id==='liubo',palace=id==='xuangong',water=palace||sea;
  const local=f=>read('../preview/'+d+'/'+f+'.js');
  const base='art/atlas/'+id+'/';
  function url(file){
    if(!ids[file])throw Error('缺少地图素材 '+file);
    return file+'?v='+ids[file]
  }
  function tile(k){return url(base+k+'.webp')}
  function art(f){return url('preview/'+f)}
  const n={xiong:54,tiangui:108,ruins:144,liubo:70,xuangong:96}[id];
  const all=(len,fn)=>JSON.stringify(Array.from({length:len},(_,i)=>fn(i)));
  const prefix=north?'tg':'xiong';
  let src=[local('habitat'),local('terrain'),local(water?'../xiong/geometry':'geometry')];
  require('./routes.cjs')(src,id);
  const jade=f=>sea?local('../jade/'+f).replaceAll("'xuangong'","'liubo'"):local('../jade/'+f);
  if(water)src.push(jade('sight'),local('boss').split('ksWipe=function')[0],local('../jade/clip'));
  src.push(local('encounters'));
  if(water)src.push(jade('movement'));
  src.push(local('movement'));
  if(north)src.push(local('focus'));
  if(!star){
    const swim=palace?local('../xiong/swim').replaceAll("'xiong'","'xuangong'")
      .replace(/const xiongFlying=.*;/,"const xiongFlying=new Set(['xg_yong','xg_youyan','gudiao']);")
      .replace("if(u.mob==='jiuying')return 18;","").replace("'d_shuima'","'xg_tuo'"):local(sea?'../liubo/swim':'swim');
    src.push(swim)
  }
  let graphics=[],tokens={MAP:tile('flat'),TILES:all(n,tile)};
  if(north){
    const stands=JSON.parse(read('../'+base+'stands.json'));
    for(const row of Object.values(stands))row[3]=tile(row[3]);
    Object.assign(tokens,{TG_MAP:tile('flat'),TG_STANDS:JSON.stringify(stands),TG_SKY:art(snow?'tiangui/art/gorge.webp':'starfall/art/pit.webp'),
      TG_GROUND:tile('ground'),TG_TILES:tokens.TILES});
    if(snow)tokens.TG_SEA=art('tiangui/art/water.webp');
    graphics.push(local('scenery'),local('land'),local('details'))
  }else{
    graphics.push(local('../xiong/tiles').slice(local('../xiong/tiles').indexOf('function xiongFringe(')),local('../jade/cover'));
    if(!sea)tokens.FRINGE=tile('fringe');
    if(water){
      graphics.push(local('relief'));
      if(sea){
        tokens.HIGH=all(70,i=>ids[base+'high-'+i+'.webp']?tile('high-'+i):null);
        tokens.RIM=all(108,i=>i<12||i>=96||i%12===0||i%12===11?tile('rim-'+i):null);
        tokens.HIGHMAP=tile('high');tokens.WRECK=art('liubo/art/wreck.png');
        graphics.push(local('../liubo/waves'),local('land'),local('../liubo/land'))
      }else{
        tokens.RUINS=art('jade/art/ruins.webp');tokens.GARDEN=art('jade/art/garden.webp');tokens.RELICS=art('palace/art/relics.webp');
        graphics.push(local('land'),local('relics'))
      }
    }else{
      tokens.XIONG_MAP=tokens.MAP;tokens.XIONG_TILES=tokens.TILES;tokens.XIONG_GROVE=url('art/land/grove.webp');
      graphics.push(local('land'),local('details'))
    }
  }
  graphics.push(local('view'));
  // 地图按需载入，离线或纯引擎运行不创建绘图画布。
  const actual=graphics.join('\n;\n')
    .replaceAll('xiongTiles(','khAtlasTiles(')
    .replaceAll("'data:image/webp;base64,'+",'')
    .replace("'data:image/'+(data.startsWith('iVBOR')?'png':'webp')+';base64,'+",'')
    .replaceAll('试玩说明','秘境说明').replaceAll('说明与重开','秘境说明').replace(/\b(?:tg|jade|xiong)Help\(\)/g,'khAtlasGuide()')
    .replace(/'@@(TG_TILES|TG_STANDS)@@'/g,'@@$1@@')
    .replace('c.drawImage(ground.tiles[j*9+i],','khAtlasGround(c,ground.tiles[j*9+i],xiongArt,9,6,i,j,')
    .replace('c.drawImage(ground.tiles[j*columns+i],','khAtlasGround(c,ground.tiles[j*columns+i],plan,columns,rows,i,j,')
    .replace('if(!im)return;','if(out&&!im?.naturalWidth)return;')
    .replace('c.drawImage(im,x,y,w,h)','khAtlasGround(c,im,out?null:level?flood:plan,cols,rows,i,j,x,y,w,h)');
  const front=north?'tgScenery':water?'jadeOcclusion':'xiongLand.cover';
  let body=src.join('\n;\n');
  body=once(body,"window.addEventListener('keydown',e=>{","const atlasKey=e=>{");
  body=once(body,'},true);','};');
  const extra=require('./water.cjs').exportsFor(id);
  if(!star)for(const key of ['Depth','PetDepth','ClipFoam','Draft'])extra.push(key.toLowerCase()+':'+prefix+key);
  const load=palace?'Promise.all([jadeLand.load(),palaceRelics.load()])':(north?'tgLand':sea?'jadeLand':'xiongLand')+'.load()';
  const publicFields=['key:atlasKey','tip:'+JSON.stringify(tips[id]),'sites:'+(water?'jade':prefix)+'Sites','canPull:'+prefix+'CanPull',
    'get route(){return '+prefix+'Route}','xy:'+prefix+'XY','uv:'+prefix+'UV','solid:'+prefix+'Solid','ground:'+prefix+'GroundDown','target:'+prefix+'Target','plan:'+(north?'tgPlan':water?'jadeBestTarget':'xiongPlan'),...extra];
  let output='function(Math){\n'+body+'\n;const api={'+publicFields.join(',')+'};\n'+
    "if(typeof Path2D==='function'&&typeof HTMLCanvasElement==='function'){\n"+actual+'\n;api.load=()=>'+load+';api.front='+front+';'+
    (star?'api.rivets=tgRivets;':'')+'\n}\nreturn api\n}';
  output=output.replaceAll('data:image/webp;base64,@@','@@')
    .replace(/@@(\w+)@@/g,(_,key)=>{if(!tokens[key])throw Error(id+' 素材未填 '+key);return tokens[key]})
    .replace(/const (\w+Art)=new Image\(\);/g,"const $1=typeof Image==='function'?new Image():{};");
  if(/location\.reload|jadeReset|@@|data:image\/|buildTitle=|ksShowResult=|ksWipe=/.test(output))throw Error('复核地图模块 '+id);
  return output
}

module.exports=function compose(html,ids){
  const swap=(a,b)=>{html=once(html,a,b)};
  require('./render.cjs')(swap);
  swap('function newDungeon(ps, id, seed, opts) {','function newDungeon(ps, id, seed, opts) {\nkhLeaveAtlas();');
  // 普通五人本和秘境都从这里展开同一张图
  swap('if(G.tk)twBind(G,opts?.ks?.trail);','if(G.tk)khEnterAtlas(G);');
  swap('function resetPlay() {','function resetPlay() {\nkhLeaveAtlas();');
  swap('function toTitle() {\nJourney.leave();','function toTitle() {\nkhLeaveAtlas();Journey.leave();');
  swap('G.bar = CH.bar; khMountSync(G, CH); hudLayout(); G.ev.length = 0; afterStage(); hudMeta(); HUD.joyTip = 0; khBeginControls();',
    'G.bar = CH.bar; khMountSync(G, CH); hudLayout(); G.ev.length = 0; afterStage(); hudMeta(); HUD.joyTip = 0; khBeginControls();khAtlasWarm(G);');
  swap('G.khPartyAt=socNow();','khAtlasWarm(G);G.khPartyAt=socNow();');
  swap('khSetMode(2);LAST=performance.now();','khSetMode(2);khAtlasWarm(g);LAST=performance.now();');
  swap('const live = () => G && SCREEN', 'const live = () => G && !khAtlas(G)?.loading && SCREEN');
  swap('if(KH_FAULT.open)return;\nconst on = live()||!!roll;','if(KH_FAULT.open||khAtlasWait(G))return;\nconst on = live()||!!roll;');
  const factories=Object.keys(published).map(id=>id+':'+factory(id,ids));
  swap('/* party05-end */',[snapshot,read('engine.js'),'const khAtlasFactory={'+factories.join(',\n')+'}','/* party05-end */'].join('\n;\n'));
  return html
};
