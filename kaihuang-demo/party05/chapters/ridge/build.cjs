'use strict';
const fs=require('node:fs'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
module.exports=function(src,boot){
 src=require('./beast-hook.cjs')(src);
 src=require('./world-hook.cjs')(src);
 function once(a,b){
  const i=src.indexOf(a);if(i<0||src.indexOf(a,i+1)>=0)throw Error('雪山草原挂接点 '+a);
  src=src.slice(0,i)+b+src.slice(i+a.length)
 }
 const hook=(s,t)=>{if(s.startsWith('function '))s='\n'+s;once(s,s+'\n'+t+'\n');};
 const hooks=[
 ['function onLevelUp() {','if(G?.ridge)Ridge.QL.promote();'],
 ['function drawGround(c, hw, hh) {','if(G?.ridge){Ridge.QLand.draw(c,G);Ridge.QL.floor(c);return}'],
 ['function clampB(G, u) {','if(G.ridge)return Ridge.QL.clip(G,u);'],
 ['function tickG(G) {','if(G.ridge){if(Ridge.Flight.active){Ridge.Flight.tick(G,TICK);return}Ridge.QL.begin(G)}'],
 ['else if (manual) { applyInput(G, P, I);','if(G.ridge)Ridge.QL.walk(G);'],
 ['function metaEvents() {','if(G.ridge){if(Ridge.Flight.active)return;Ridge.QL.events(G)}'],
 ['function slowTick() {','if(G.ridge)return Ridge.QL.status();'],
 ['function hudMeta() {','if(G?.ridge)return Ridge.QL.hud();'],
 ['function drawMap(c, G, m, big, t) {','if(G.ridge)return Ridge.QL.mini(c,m);'],
 ['function khMountAvailable(g) {','if(g?.ridge&&(Ridge.Beast.form||Ridge.Flight.active))return false;'],
 ['function drawChatHud(c, G) {','if(G?.ridge){if(Ridge.Flight.active)return;Ridge.QL.show(c)}'],
 ['function startJoy(id, p) {','if(G?.ridge)Ridge.QL.cancel();'],
 ['function onDown(e) {','if(G?.ridge&&live()&&Ridge.QL.tap(e))return;'],
 ['best=khSmallPick(G,touchX,touchY)||best;','if(G.ridge&&best)Ridge.QL.cancel();'],
 ['function onUp(e) {','if(G?.ridge&&live())Ridge.QL.release(e);'],
 ['function botAI(G, u, dt) {','if(G.ridge&&Ridge.QL.follow(G,u))return;'],
 ['function mobAI(G, e, dt) {','if(G.ridge&&Ridge.QL.idle(G,e))return;'],
 ['function khCycleMode(){','if(G?.ridge)Ridge.QL.cancel();'],
 ['function khFrame(now) {',"if(G?.ridge&&SCREEN==='ql'&&!khRollWindow()){LAST=now;return}"],
 ['function uiShow(id) {',"if(SCREEN==='ql'&&id!=='ql'&&G?.ridge)$('#s-ql').classList.remove('ridgeUI');"],
 ['function press(i) {','if(G?.ridge&&live()&&(Ridge.Flight.active||Ridge.Beast.form)){if(Ridge.Beast.form)Ridge.QL.beastAction(i);return}'],
 ['function khPressBurst(){','if(G?.ridge&&live()&&(Ridge.Flight.active||Ridge.Beast.form))return;'],
 ['if (KEYS[k]) return; KEYS[k] = 1;','if(G?.ridge&&live()&&Ridge.QL.key(k,e))return;'],
 ['function qOnKill(ch, mob) {','if(ch===CH&&G?.ridge)return [];']
 ];
 for(const [a,b] of hooks)hook(a,b);
 once('fieldTick(G,dt);if(G.ql)QL.tick(G)','fieldTick(G,dt);if(G.ridge)Ridge.QL.tick(G);else if(G.ql)QL.tick(G)');
 // 点到人和采集物就走过去。雪山上点空地也走，拖动仍交还摇杆。
 once('if (best) { I.target','if(!best&&G.ridge&&(Ridge.QL.point(e,p)||G.ridge.cloud))return;\n  if (best) { I.target');
 // 左边只剩一个小按键，刚捡到的那几行跟着上移。
 const shift='(G.ridge?86:';if(!src.includes(shift))throw Error('雪山草原挂接点 '+shift);src=src.replace(shift,'(G.ridge?.cloud?100:G.ridge?62:');
 once('if(G.ql&&u===G.player)QL.down(G);','if(G.ridge&&u===G.player)Ridge.QL.down(G);else if(G.ql&&u===G.player)QL.down(G);');
 once('else QL.clip(G,p)}','else QL.clip(G,p)}else if(G.ridge){const pet=u.pet;if(Math.hypot(pet.x-u.x,pet.y-u.y)>390){pet.x=pet.px=u.x;pet.y=pet.py=u.y}else Ridge.QL.clip(G,pet)}');
 once("const slain={ k: 'kill', mob: u.mob,", "const slain={ k: 'kill', ridgeVictim:G.ridge?u.id:0,mob: u.mob,");
 once("} else if (MENU_TAB === 'quest' && G?.ql)", "} else if (MENU_TAB === 'quest' && G?.ridge){h=Ridge.QL.questHTML();} else if (MENU_TAB === 'quest' && G?.ql)");
 hook("if(G?.ql&&MENU_TAB==='quest')QL.bindQuest(B);","if(G?.ridge&&MENU_TAB==='quest')Ridge.QL.bindQuest(B);");
 // 仅试段的敌对锁定技在起手和读条结束时检查同一条视线。
 // 从山门、海崖门口进的五人本，回来时先走完原有的战利品、跨日、换天赋流程，再回门口。
 once('sndInit(); resetPlay(); G = newDungeon(charStats(CH), id,','const ridgeGate=Ridge.QFerry.from(id);\nsndInit(); resetPlay(); G = newDungeon(charStats(CH), id,');
 hook('G.khPartyAt=socNow();','if(ridgeGate)G.ridgeGate=ridgeGate;');
 hook('function enterCity(after) {',"if(!after&&G?.ridgeGate&&!G.ks)after=Ridge.QFerry.home(G.ridgeGate);");
 hook('function popup(title, html, btns, cls) {',"if(G?.ridgeGate&&!G.ks&&Array.isArray(btns)){html=String(html).replace('回城后再进副本','离开后再进副本');btns=btns.map(b=>['回主城','放弃回城'].includes(b.t)?{...b,t:(b.t==='回主城'?'回':'放弃，回')+Ridge.QFerry.name(G.ridgeGate)}:b)}");
 hook("function ydPullBlocked(G,u,tg){","if(G.ridge&&Ridge.Zhuolu?.zones.has(G.ridge.id)&&tg&&tg.team!==u.team)return !Ridge.QGeo.clear(u.x,u.y,tg.x,tg.y);");
 const manifest=JSON.parse(read('assets.json'));
 for(const f of Object.values(manifest))if(!fs.existsSync(path.join(__dirname,'../..',f)))throw Error('缺少原图 '+f);
 const files=['ground','zhuolu','terrain-map','wild','beast','airfx','flight','panel','posts','core'];
 const field=JSON.parse(read('zhuolu.json'));
 for(const key of [...field.art,...field.tiles.map(([i,j])=>'plain-'+i+'-'+j)]){
   if(!fs.existsSync(path.join(__dirname,'../../art/zhuolu',key+'.webp')))throw Error('缺少涿鹿地块 '+key);
 }
 const body=files.map(k=>read(k+'.js')).join('\n;\n').replace('@@ZHUOLU@@',()=>JSON.stringify(field));
 once('list.sort((a, b) => a[0] - b[0]);','if(G.ridge)Ridge.Zhuolu?.list(G,list,vis);\n  list.sort((a, b) => a[0] - b[0]);');
 hook('for (const [, k, o] of list) {','if(k===55&&G.ridge){Ridge.Zhuolu.prop(c,G,o);continue} if(k===56&&G.ridge){Ridge.Beast.animal(c,o);continue}');
 const area='const Ridge=((World)=>{\nconst PLANS='+read('maps.json').trim()+';const IMAGES={},FILES='+JSON.stringify(manifest)+';\n'+body+
 '\n;return {QL,Posts,QWild,Flight,Beast,QLand,QPts,QXY,QFerry,Zhuolu,get QGeo(){return QGeo}}})(Journey);\n';
 once(boot,area+boot);return src;
};
