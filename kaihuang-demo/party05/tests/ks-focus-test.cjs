'use strict';
// node tests/ks-focus-test.cjs index.html
// 隔离验证秘境远程转火与手动点选、机制、词缀的优先级，不改动游戏代码或用户存档。
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const file=path.resolve(process.argv[2]||'index.html');
const game=fs.readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1];
const src=fs.readFileSync(path.join(path.dirname(file),'tests','heroic-gear-sim.cjs'),'utf8');
const start=src.indexOf('  function outfit('),end=src.indexOf('  function fight(',start);
assert(start>=0&&end>start);
function exercise(){
  loadGame();KS_ON=true;
  let checks=0;
  for(const cls of ['mage','hunter']){
    CH=outfit('T3',cls,0);SAVE.chars=[CH];SAVE.cur=0;
    const g=G=newDungeon(charStats(CH),'ruins',17,{auto:true,ks:{lv:20,aff:['xiangliu','jiuying']}});
    const u=g.player,t=g.tank;
    t.x=u.x+25;t.y=u.y;t.target=-1;
    const mob={kind:'mob',team:1,alive:true,combat:true,r:12,hpMax:1000,x:t.x,y:t.y,twIdx:0};
    const a={...mob,id:-1,hp:140},b={...mob,id:-2,hp:900};
    const aim=()=>ksRangedAim(g,u,a,[a,b]);
    assert.equal(aim(),b,cls);
    for(const [v,k,value]of [[u,'pick',a.id],[u,'queue',{}],[u,'cast',{}],[t,'target',0],
      [a,'hp',241],[a,'bc',{intr:1}],[a,'ksRage',1],[a,'twGuard',true],[a,'ksSoftUntil',g.t+1],
      [b,'hp',270],[b,'sumBy',1],[b,'twIdx',1],[b,'combat',false],[b,'x',u.x+1200],
      [g.stage,'boss','badger'],[g.tw,'chain',{phase:'gather'}],[g.ks,'pools',[{x:b.x,y:b.y,r:90}]]]){
      const prev=v[k];v[k]=value;assert.equal(aim(),null,cls+' '+k);v[k]=prev;
    }
    for(const il of [0,99]){u.il=il;assert.equal(aim(),b)}
    g.byId[b.id]=b;
    a.hp=240;assert.equal(aim(),b);a.hp=140;
    // 转火后的下一拍不能追着远处的旧目标打断自己的瞄射。未起读、点选与打断优先。
    const ax=a.x;a.x=u.x+650;
    u.cast={tid:b.id};assert.equal(aim(),null);
    u.cast.ksAimed=true;assert.equal(aim(),b);
    for(const [v,k,value] of [[u,'pick',a.id],[a,'bc',{intr:1}],[b,'alive',false],[b,'x',u.x+600],
      [b,'reset',true],[b,'combat',false],[b,'twIdx',2],[u,'queue',{}],[g.stage,'boss','badger']]){
      const prev=v[k];v[k]=value;assert.equal(aim(),null,k);v[k]=prev;
    }
    u.cast=null;a.x=ax;
    // 镜像主角的实际配装，队友的判断只读当图各词缀的熟练度。
    const bot={...u,kind:'bot',id:478,ksName:u.name,ksXP:{}};
    for(const xp of [0,6,7,11,12])for(const il of [0,99]){
      bot.il=il;
      for(const aff of g.ks.aff)bot.ksXP[g.ks.dg+'_'+aff]=xp;
      assert.equal(ksExperience(g,bot),xp);
      assert.equal(ksRangedAim(g,bot,a,[a,b]),xp>=7?b:null,cls+' 熟练 '+xp+' 装等标签 '+il);
      checks++;
    }
  }
  assert.equal(checks,20);
  console.log('通过 · 秘境远程转火只处理同一组内已经接战的安全目标，含读条回头、手动接管和 20 组法师与猎人 AI 熟练度及装等标签对照');
}
const node={querySelectorAll(){return []},classList:{add(){},remove(){}}};
const env={assert,console,window:{addEventListener(){}},setInterval(){},requestAnimationFrame(){},performance:{now:()=>0},
  document:{head:{insertAdjacentHTML(){}},querySelector(){return node},querySelectorAll(){return []}},
  localStorage:{getItem(){return null},removeItem(){},setItem(){}}};
vm.runInNewContext(game.replace('/* party05-end */',()=>src.slice(start,end)+';('+exercise+')()'),env,{timeout:60000});
