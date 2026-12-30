'use strict';
// node tests/ui34-touch-test.cjs [index.html]。只在离线事件宿主上回放，不读写角色。
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync(process.argv[2]||'index.html','utf8');
assert.equal((html.match(/<(?:select|option)\b/ig)||[]).length,0,'横竖屏都用游戏内选择器');
assert.equal((html.match(/touch-action:\s*pan-[xy]\s*[;}!]/g)||[]).length,0,'旋转画面不锁单轴');
assert.ok(html.includes('data-jslot=')&&html.includes('data-reset-scope='));
const begin=html.indexOf('function khGuardSwipe(doc)'),end='khGuardSwipe(document);';
assert.ok(begin>=0&&html.indexOf(end,begin)>begin,'验实际入口');
const src=html.slice(begin,html.indexOf(end,begin)+end.length);
const handlers={},document={addEventListener(k,fn,opts){
  assert.ok(opts.capture);
  if(k!=='click')assert.ok(opts.passive,'不可拦下原生滚动');
  assert.ok(!handlers[k]);handlers[k]=fn
}};
vm.runInNewContext(src,{document});
const panel={scrollTop:0,scrollLeft:0};
const button={closest:()=>panel},world={closest:()=>null};
function gesture(points,{target=button,dy=0,cancel=false,device='touch'}={}){
  const emit=(type,x)=>handlers[type]({target,type,pointerType:device,pointerId:1,clientX:x,clientY:30});
  emit('pointerdown',0);
  for(const x of points)emit('pointermove',x);
  panel.scrollTop+=dy;
  emit(cancel?'pointercancel':'pointerup',points.at(-1)||0)
}
function click(detail=1,pointerType='touch',target=button){
  let stopped=false,cancelled=false;
  handlers.click({detail,pointerType,target,stopPropagation(){stopped=true},preventDefault(){cancelled=true}});
  assert.equal(cancelled,stopped);return !cancelled
}
gesture([4,8,12]);assert.equal(click(),false,'短拖不可出售或使用');
assert.ok(click(0,''),'键盘不受上次触摸影响');
gesture([1,3]);assert.ok(click(),'下一次轻点');
gesture([10,0]);assert.equal(click(1,''),false,'拖回起点及兼容鼠标事件');
gesture([1],{dy:6});assert.equal(click(),false,'列表已滚动');
gesture([],{cancel:true});assert.equal(click(),false);
gesture([12],{device:'mouse'});assert.ok(click(1,'mouse'));
gesture([12],{target:world});assert.ok(click(1,'touch',world),'不接管战斗画布');
console.log('触屏回归通过 · 横竖屏、两处游戏内选择、短拖、原地回拖、滚动、系统取消、点按、键盘、鼠标与战斗隔离');
