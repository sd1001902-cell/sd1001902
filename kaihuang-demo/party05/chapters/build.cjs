'use strict';
// 正式服四章共用原版渲染、战斗及存档。构建期按锚点接入，原版变动时精确报错。
const fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,p),'utf8');
module.exports=function chapters(html){
 let [head,program]=html.split('<script>'),[src,tail]=program.split('</script>');
 function once(k,v){const i=src.indexOf(k);if(i<0||src.indexOf(k,i+k.length)>=0)throw Error('地图接入点找不到或不唯一 '+k);src=src.slice(0,i)+v+src.slice(i+k.length)}
 function hook(k,v){once(k,k+'\n'+v+'\n')}
 const after=hook,before=(k,v)=>once(k,v+'\n'+k);
 const boot="if (document.readyState === 'complete') boot(); else window.addEventListener('load', boot);";
const names=['pineLayout','meteorAtlas','riverStudy','sandStudy','meteorSurface','regionLayout','hollowLand','terrain','folk','posts','companions','folkEvents','pineEvents','journey','pineAtlas','pineMasks','pineView','scenery','south','nativeField','nativeFight','hollowFight','hollow','hollowScene','city-art','nativeRender','nativeUI'];
const modules=names.map(n=>read('south/'+n+'.js')).join('\n');
const preview=Object.fromEntries(['bell','sun','pine','peach','waste'].map(z=>[z,'data:image/webp;base64,'+fs.readFileSync(path.join(__dirname,'preview',z+'.webp')).toString('base64')]));
const posts=['core','art','book-south','book-qing','book-youshan','book-zhuolu'].map(n=>read('posts/'+n+'.js')).join('\n;\n');
before(boot,read('tale.js')+'\n;'+posts+'\n;'+read('mate.js')+'\n;'+read('recovery.js')+'\n;'+read('stream.js').replace('@@TOWN_PREVIEW@@',()=>JSON.stringify(preview))+'\n;'+modules);
once('for(const m of q.B)push(m);',`for(const m of q.B)push(m);
const bond=South.friend();
if(bond&&q.id==='ruins')push(bond);`);
once('if(letter&&chat.swap>=0',`if(id==='ruins'&&!chat&&South.friend()){
const m=q.pool.find(z=>z.n===South.friend().n);
if(m){const j=vacancy(q,role(m));if(j>=0){selectRow(q,j);q.hint=m.n+' · '+(CH.fac==='seal'?'麦仓':'竹栈桥')+'获救的伙伴申请入队'}}
}
if(letter&&chat.swap>=0`);
once("const from = m => m.self?'队长':","const from = m => m.self?'队长':m.n===South.friend()?.n?'故友':");
for(const n of ['nativeHooks','nativeRender','nativeUI'])require('./south/'+n+'.cjs')({once,after,before});
const swim=read('qing/swim.js');
if(swim.includes('/*QL_RIG_BEGIN'))src=Function('src',swim.split('/*QL_RIG_BEGIN')[1].split('QL_RIG_END*/')[0])(src);
hook('function onLevelUp() {','if(G?.ql)QL.promote();');
hook('function drawGround(c, hw, hh) {','if(G?.ql){if(G.ql.sub)QDeep.draw(c,G);else QLand.draw(c,G);QSwim.water(c,G,NOW);QL.floor(c);return}');
once('drawUnit(c, G, o, al, t, dt, o===P?selfMark:null);','if(G.ql)QSwim.unit(c,G,o,al,t,dt,o===P?selfMark:null);else drawUnit(c, G, o, al, t, dt, o===P?selfMark:null);');
hook('function clampB(G, u) {','if(G.ql)return QL.clip(G,u);');
hook('function tickG(G) {','if(G.ql)QL.begin(G);');
hook('else if (manual) { applyInput(G, P, I);','if(G.ql)QL.walk(G);');
once("if (G.kind === 'field') fieldTick(G, dt); else dungeonTick(G, dt);","if (G.kind === 'field'){fieldTick(G,dt);if(G.ql)QL.tick(G)} else dungeonTick(G,dt);");
hook('function metaEvents() {','if(G.ql)QL.events(G);');
hook('function slowTick() {','if(G.ql)return QL.status();');
hook('function uiShow(id) {',"if(SCREEN==='region'&&id!=='region')RegionAtlas.leave();");
hook('function hudMeta() {','if(G?.ql)return QL.hud();');
hook('function drawMap(c, G, m, big, t) {','if(G.ql)return QL.mini(c,m);');
// 青岚泽能骑：陆地、桥和浅滩照常，深水和水下自动收起，上岸接着骑。同伴跟着上马。qfloat 由 QL 每拍算好。
hook('function khRider(g,u){',"if(g?.ql&&u){if(u===g.ql.ally)return QL.mateRide(g,u)&&!g.khHideMates?'horse':'';if(u.qfloat)return ''}");
hook('function khRideSpeed(g,u){',"if(g.ql&&u){if(u===g.ql.ally)return QL.mateRide(g,u)?khRideSpeed(g,g.player):1;if(u.qfloat)return 1}");
hook('function khMountToggle(g) {',"if(g?.ql&&g.player?.qfloat){toast('水里骑不了，上岸就能骑','mount');return}");
once("blocked=g.kind==='bg'&&khRideInFight(g);","blocked=g.kind==='bg'&&khRideInFight(g)||!!(g.ql&&g.player.qfloat);");
once("(blocked?'交战':on?'下马'","(blocked?(g.ql?'水中':'交战'):on?'下马'");
hook("function drawChatHud(c, G) {","if(G?.ql)QL.show(c);");
hook('function startJoy(id, p) {','if(G?.ql)QL.cancel();');
hook("function onDown(e) {","if(G?.ql&&live()&&QL.tap(e))return;");
hook('best=khSmallPick(G,touchX,touchY)||best;',"if(G.ql&&best)QL.cancel();");
hook("function onUp(e) {","if(G?.ql&&live())QL.release(e);");
hook("function botAI(G, u, dt) {","if(G.ql&&QL.follow(G,u))return;");

hook("function mobAI(G, e, dt) {","if(G.ql&&QL.idle(G,e))return;");
hook('function khCycleMode(){','if(G?.ql)QL.cancel();');
// 青岚泽：全自动只碰任务要的怪，发任务的人头顶画记号。
before('if (O) { if (e.fieldBlocked>G.t','if(G.ql&&QPosts.skip(e))continue;');
before('if (u.mark) { const by','if(G.ql&&u.kpMark)KhPosts.sign(c,X,yy-10,u.kpMark,t,Math.max(.9,Z));');
hook("function khFrame(now) {","if(G?.ql&&SCREEN==='ql'&&!khRollWindow()){LAST=now;return}");
once('if (G.kind === \'field\' && u === G.player) G.pdead = 3.5;', "if(G.ql&&u===G.player)QL.down(G);if (G.kind === 'field' && u === G.player) G.pdead = 3.5;");
once('let y = bar.y+bar.h+16;','let y = bar.y+bar.h+(G.ridge?86:16);');
once('if (o && o.face !== undefined) e.face = o.face; return e;',`if (o && o.face !== undefined) e.face = o.face;
if(G.ql&&!G.ql.sub&&!e.sumBy)QL.ease(e);
if(G.ql&&e.abil[0]){
 if(id==='geyu')e.abil[0].t=.95;
 if(id==='shuima')e.abil[0].t=1.4;
}
return e;`);
once("if (u.pet && u.alive) {\nif(!G.crown||!crownPetRoute(G,u,dt))petTick(G,u,dt);","if (u.pet && u.alive) {\nif(!G.crown||!crownPetRoute(G,u,dt))petTick(G,u,dt);if(G.ql){let p=u.pet;if(Math.hypot(p.x-u.x,p.y-u.y)>390){p.x=p.px=u.x;p.y=p.py=u.y}else QL.clip(G,p)}");
const ferry=read('qing/ferry.js');
if(ferry.includes('/*QL_FERRY_BEGIN'))Function('src','once','hook',ferry.split('/*QL_FERRY_BEGIN')[1].split('QL_FERRY_END*/')[0])(src,once,hook);
const qnames=['points','geometry','land','swim','content','depths','layers','tide','dive','mates','posts','tour','atlas','panel','ferry'];
const q=qnames.map(n=>read('qing/'+n+'.js')).join('\n;\n');
require('./hooks.cjs')({once,after,before});
before(boot,q+'\n;'+read('journey.js')+'\n;'+read('city-stations.js')+'\n;'+read('capital.js')+'\n;'+read('world.js')+'\n;'+read('region.js'));
const css=['south/nativeUI.css','qing/panel.css','journey.css','capital.css','world.css','region.css'].map(name=>read(name)).join('\n');
head=head.replace('</head>',()=>'<style>'+css+'</style></head>').replace('<div id="ui">','<div id="ui"><section class="scr" id="s-region"></section><section class="scr" id="s-world"></section><section class="scr" id="s-ql"></section><div id="qloading">正在渡泽…</div>');
// 野外 AI 的头像框：每帧对一次位置，脚下一圈，头顶一句话。顶部正中的横幅和提示给它让位。
hook('function khFrame(now) {','MateCard.frame(now);');
hook('function resetPlay() {','MateCard.leave();');
before('const ft = G.byId[P.ftarget]; if (ft && ft.alive','MateCard.ring(c,Z);');
hook('function drawHud(c, G) {','MateCard.speak(c);');
once('khBannerText(c,G,b,sc); c.globalAlpha = 1','c.save();c.translate(0,MateCard.below(66,6)-66);khBannerText(c,G,b,sc);c.restore();c.globalAlpha = 1');
once('HUD.ctxOn ? HUD.ctx.y - 12 : HUD.vitals.y - 63,','MateCard.below(HUD.ctxOn ? HUD.ctx.y - 12 : HUD.vitals.y - 63,13),');
// 青岚泽没有点地走路，点人和点空地都从这里走。左下角摇杆区里没推开的一下也算点人。
hook("if(G.ql&&best)QL.cancel();","if(G.ql&&!best&&!left&&(MateCard.tap(()=>QMates.meet(p))||QPosts.touch(p)))return;");
hook('else startJoy(e.pointerId, p) }','if(G.ql&&!best&&JOY.on&&JOY.id===e.pointerId){const r=PT.get(e.pointerId);if(r)r.folkAt=p}');
hook('function joyMove(p) {','if(G?.ql){const r=PT.get(JOY.id);if(r?.folkAt&&Math.hypot(p.x-r.folkAt.x,p.y-r.folkAt.y)>JDEAD)r.folkAt=null}');
hook("if (JOY.on && e.pointerId === JOY.id) { JOY.on = false; if (G) { G.input.mx = G.input.my = 0 } }","if(r?.folkAt&&e.type==='pointerup'&&G?.ql&&live()){if(!QMates.meet(r.folkAt))QPosts.touch(r.folkAt)}");
src=require('./ridge/build.cjs')(src,boot);
src=require('./retire.cjs')(src);
// 旧野外地图不可再被构造。保留角色属性、装备与镜头回归所需的无场景测试容器。
function removeField(re,to){
 const next=src.replace(re,()=>to);
 if(next===src)throw Error('旧地图锚点变化 '+re);src=next
}
removeField(/^function enterField\(at, zid\) \{[\s\S]*?^\}/m,'');
for(const name of ['Field','Marsh','Youdu','Zhuolu']){
 removeField(new RegExp('^function scene'+name+'\\(fac\\) \\{[\\s\\S]*?^\\}','m'),'');
}
removeField('const SCENE_FN = { marsh: sceneMarsh };','');
removeField('SCENE_FN.youshan = sceneYoudu;','');
removeField('SCENE_FN.zhuolu = sceneZhuolu;','');
removeField(/^function zoneSpawns\(Z\) \{[\s\S]*?(?=^function newField\()/m,'');
removeField(/^G\.spawns = zoneSpawns\(Z\);.*$/m,'G.spawns=[];');
once('function enter(zone,arrival){','function enter(zone,arrival){\nif(G?.ridge)Ridge.QL.leave();');
once('if(opening){\n       owner=ch;state=restore(ch);','if(opening){\n       if(G?.ridge)Ridge.QL.leave();\n       owner=ch;state=restore(ch);');
head=head.replace('</head>',()=>'<style>'+read('ridge/panel.css')+read('tale.css')+read('mate.css')+read('posts/posts.css')+'</style></head>');
return head+'<script>'+src+'</script>'+tail;
};
