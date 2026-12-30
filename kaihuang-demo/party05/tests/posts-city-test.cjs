'use strict';
// 主城里的任务页按等级显示该去的那一章，按钮能传过去；越过一整章的角色在旧图里也会被指去现在的图。
const assert=require('node:assert/strict');
const {run}=require('./posts-lib.cjs')(process.argv[2]);
run(async()=>{
  boot();SND_ON=false;
  const flush=async()=>{for(let i=0;i<60;i++)await Promise.resolve()};
  for(const [lv,chap,zone] of [[5,'south'],[10,'qing','marsh'],[13,'qing','marsh'],[20,'youshan','youshan'],[23,'youshan','youshan'],[33,'zhuolu','zhuolu'],[40,'zhuolu']]){
    const ch=newChar('seal','human','warrior','城里'+lv);ch.lv=lv;eachSkillBar(ch,lvLearn);
    assert(addChar(ch));CH=ch;SAVE.cur=SAVE.chars.indexOf(ch);G=null;enterCity();await flush();
    assert(Capital.active(),'该在主城');
    const h=G.pine.ui.questHTML();
    assert(h.includes(KhPosts.book(chap).n),lv+' 级的任务页该是'+KhPosts.book(chap).n);
    if(!zone)continue;
    let to='';const warp=Journey.warp;Journey.warp=id=>{to=id;return true};
    const box={go:null};G.pine.ui.bindMenu({querySelector:q=>q==='[data-kp="go"]'?box.go||(box.go={}):null,querySelectorAll:()=>[]},'quest');
    box.go.onclick();Journey.warp=warp;
    assert.equal(to,zone,lv+' 级点按钮该传去'+zone);
    SAVE.chars.length=0
  }
  const old=newChar('seal','human','mage','走远了');old.lv=23;
  assert.equal(KhPosts.view('south',old).end.t,'去幽都山做任务');
  assert.equal(KhPosts.view('qing',old).end.t,KhPosts.book('qing').end.t);
}).then(()=>console.log('主城任务页通过')).catch(e=>{console.error(e.stack);process.exitCode=1});
