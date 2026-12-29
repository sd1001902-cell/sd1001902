// 青岚泽的野外见闻。只将步骤和分支写进角色存档，地图对象、战斗对手、
// 竞渡计时均属于当前场景。跨层或重开不会留下一个永远等不到的敌人。
const QWild=(()=>{
 const S=()=>QL.state, keyOf=id=>'w_'+id, distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const entries=[], index=new Map();
 const node=(area,x,y,verb,art='lamp')=>({area:typeof area==='number'?'sub':area,room:typeof area==='number'?area:null,x,y,verb,art});
 function add(id,chapter,kind,n,desc,...nodes){
   const spec={id,key:keyOf(id),chapter,kind,n,desc,nodes};
   entries.push(spec);index.set(spec.key,spec);return spec
 }
 const side=(id,h,n,d,...nodes)=>add(id,h,'支线',n,d,...nodes);
 const event=(id,h,n,d,...nodes)=>add(id,h,'事件',n,d,...nodes);
 side('echo',0,'回声误哨','在栈桥两头辨哨，找回失散的巡兵。',
   node('seal',404,251,'听西岸的哨'),node('seal',724,179,'辨水底回声','wave'),node('reed',384,160,'接应巡兵','man'));
 side('ferry',0,'末班船','为夜渡清出航道，再举灯接船。两营旅客都可以帮忙。',
   node('star',103,100,'搬开拦水木','wood'),node('star',163,255,'摇灯引渡','boat'),node('star',337,220,'接过缆绳','rope'));
 side('fawn',1,'一串浅蹄印','领小鹿绕过兽群，让它跟上母鹿。它会为你引出一条采药小径。',
   node('deer',457,106,'靠近幼鹿','deer'),node('deer',419,298,'放下嫩叶','herb'),node('deer',704,221,'送鹿归群','deer'));
 side('letter',1,'没寄出的信','找回沉船里的一封家书，送到听雨村的旧鱼摊。',
   node(1,244,105,'取回湿信','box'),node('village',483,244,'交给鱼摊后人','man'));
 side('eggs',2,'断桅之后','跟着鱼苗绕过何罗鱼，在沉桅后保护卵场。',
   node('bay',368,282,'观察鱼群','fish'),node('bay',305,129,'沿桅杆游','wood'),node('bay',103,203,'清理渔线','fish'));
 side('ghost',2,'幽灵渡船','追赶雾里的船影，或抢先点起岛上的信号灯。',
   node('fog',430,340,'查看雾灯','ghost'),node('fog',204,347,'追上船影','ghost'),node('fog',91,406,'听船夫的歌','ghost'));
 side('roots',3,'白蓑过桥','借白蓑的顶撞撞开桥藤，或用锯子清藤，再接好断桥。',
   node('bamboo',427,121,'找木匠借锯','wood'),node('bamboo',510,-40,'锯断桥藤','rope'),node('bamboo',147,316,'钉牢桥板','wood'));
 side('whistle',3,'竹哨三声','一声停，两声绕，三声跑。指挥驮队穿过碎石坡。',
   node('east',215,249,'吹第一哨','pack'),node('east',403,265,'指挥绕路','pack'),node('east',574,321,'冲过山口','pack'));
 side('incense',4,'第一炉避毒香','点燃香草驱开毒蛇，或沿石壁绕行，送蛇蜕给采珠人。',
   node('snake',378,124,'查看风向','herb'),node('snake',212,331,'捡起蛇蜕','rope'),node('snake',509,269,'送到采珠人手里','man'));
 side('watch',4,'迟到的巡队','灯号有真有假，开偏门接人或去截住追兵。',
   node('pass',433,102,'辨认灯号'),node('pass',182,209,'拉开西侧门','rope'),node('pass',451,329,'清点归队人数','man'));
 event('mist',2,'雾渡遇险','扳正雾灯，再潜到沉船坞下解缆。也可以请同伴守灯。',
   node('fog',681,209,'转动雾灯','lamp'),node(1,-234,140,'解开船底绳','rope'),node('fog',273,352,'扶船客上岸','boat'));
 event('run',1,'鱼群逆游','跟随逆流而上的鱼群，护住鱼苗或驱赶捕食者。',
   node('shoal',425,310,'看鱼游向','fish'),node('shoal',376,169,'张开护网','rope'),node('shoal',151,233,'放鱼入浅滩','fish'));
 event('cargo',2,'沉货浮标','湾南有普通打捞点。选择争夺才会与敌营的打捞船竞速。',
   node('bay',492,333,'查看沉货航线','box'),node('bay',769,184,'挂上拖钩','box'),node('bay',547,109,'收起货物','box'));
 event('fire',4,'关楼失火','守住渡口或校准高台灯号。救援后可到北关领取补给。',
   node('pass',715,212,'取救火水桶','fire'),node('pass',430,68,'举灯引补给船','lamp'),node('pass',260,231,'接过补给','box'));
 for(const [id,h,area,n,desc] of [
  ['panmu',1,'shoal','判木','缩壳时游出震地圈。裂木啸可以打断，首胜有机会掉落背甲片。'],
  ['baisuo',3,'bamboo','白蓑','看准直线顶撞横移，再绕到角背躲开横扫。可顺便撞开桥藤。'],
  ['zhenyuan',4,'pool','镇渊','躲开同时涌出的两口泉，召鱼时先清掉小鱼。首胜打开泉窟近路。']
 ]){
   const pack=QPacks[area].find(t=>t[0]===id);
   add(id,h,'精英',n,desc,node(area,pack[2],pack[3],'迎战'+n,'elite'))
 }
 const progress=q=>S().wild?.[q.key]||{},done=q=>!!S().extras?.[q.key];
 const step=q=>progress(q).i||0,selected=()=>index.get(S().track);
 const alt={
   salvage:node(1,-295,-112,'捞起漂箱','box'), lightning:node('fog',589,251,'点亮信号灯'),
   shore:node('fog',522,372,'听船夫的歌','ghost'), stealth:node('snake',137,193,'取石缝蛇蜕','rope'),
   calm:node('bay',283,377,'打捞小箱','box'), berth:node('bay',450,271,'交还给货主','boat'),
   watchFight:node('pass',427,361,'截住追兵','wave'), fireFight:node('pass',658,229,'守住渡口','fire'),
   runFight:node('shoal',284,244,'赶开捕食者','fish'), eggsFight:node('bay',198,136,'截住何罗鱼','fish'),
   signal:node('fog',616,296,'拉动手绞盘','rope')
 };
 function here(q){
   const {i=0,branch:b}=progress(q);
   if(q.id==='letter'&&!i&&S().flags?.cargo==='drop')return alt.salvage;
   if(i===1&&b&&alt[b])return alt[b];
   if(i===2&&b==='lightning')return alt.shore;
   if(i===2&&b==='calm')return alt.berth;
   return q.nodes[i]||q.nodes[0]
 }
 function point(a){
   if(a.room!==null)return QDeep.point(a.room,a.x,a.y);
   if(!a.point){const p=QXY(a.area,a.x,a.y);a.point=QGeo.snap(p.x,p.y,false)}
   return a.point
 }
 function enemy(q){
   if(!q||!G?.ql||G.ql.sub)return null;
   if(q.kind!=='精英'&&(!fightTypes[progress(q).branch]||step(q)!==1))return null;
   if(q.kind==='精英')return G.units.find(e=>e.alive&&e.mob===q.id);
   return G.units.find(e=>e.alive&&e.wildKey===q.key)
 }
 function focus(key){
   const q=index.get(key);if(!q)return null;
   const e=enemy(q);if(e)return e;
   return point(here(q))
 }
 function item(q){
   const a=here(q),n=step(q);
   const detail=!done(q)&&n>0&&q.kind!=='精英'?('第 '+(n+1)+' 步 · '+a.verb+'。'):'';
   return {key:q.key,n:q.n,desc:detail+q.desc,chapter:q.chapter,area:a.area,room:a.room,
     pt:focus(q.key),done:done(q),kind:q.kind}
 }
 function list(){return entries.map(item)}
 function hint(key){
   const q=index.get(key);if(!q)return '';
   const e=enemy(q);
   if(q.kind==='精英'&&!e)return '等候刷新';
   if(e)return '锁定'+e.def.n;
   return here(q).verb
 }
 function local(g,a){return g.ql.sub===(a.area==='sub')}
 function nearby(){
   if(!G?.ql||!G.player?.alive)return null;
   let pick=null,limit=96;
   for(const q of entries){
     if(q.kind==='精英'||done(q)||!local(G,here(q)))continue;
     const d=distance(G.player,focus(q.key));if(d<limit){pick=q;limit=d}
   }
   return pick?item(pick):null
 }
 function spawn(g){g.ql.wild={rival:null,banner:null,pet:null,seen:{}}}
 function run(g=G){if(!g.ql.wild)spawn(g);return g.ql.wild}
 function ping(q,text){
   const a=here(q),loc=a.area==='sub'?QDeep.names[a.room]:QPts[a.area].n;
   if(text)toast(text);
   run().banner={until:G.t+3.5,text:loc+' · '+a.verb}
 }
 function change(q,i,b,text){
   if(done(q))return;
   const s=S();s.wild[q.key]={...progress(q),i,branch:b??progress(q).branch};
   s.track=q.key;QL.cancel();QL.status();QL.save();ping(q,text)
 }
 function finish(q,message){
   if(done(q))return;
   run().rival=null;run().pet=null;QL.cancel();
   QStory.extra(q.key,q.chapter,q.n);
   if(message)run().banner={until:G.t+4,text:message};
   QL.status()
 }
 function choose(q,body,options){
   const hero=CH,stage=step(q);
   QStory.dialog(q.n,body,options.map(([title,fn])=>[title,()=>{
     if(CH===hero&&!done(q)&&step(q)===stage)fn()
   }]))
 }
 const fightTypes={watchFight:['lingyu',18],fireFight:['youyan',18],runFight:['ranyi',12],eggsFight:['heluo',15]};
 function target(e){
   if(!e||!e.alive||!G.player.alive)return;
   QL.cancel();G.player.pick=G.input.target=e.id;
   if(!e.combat&&!e.reset)engage(G,e,G.player);
   toast('已锁定'+e.def.n+'，点击技能攻击')
 }
 function challenge(q){
   let e=enemy(q);
   if(!e){
     const [id,lv]=fightTypes[progress(q).branch],a=point(here(q));
     const p=QGeo.snap(a.x+58,a.y-35,false);
     e=mkMob(G,id,lv,p.x,p.y,{dmgK:FIELD_DMG});e.wildKey=q.key;
     e.name=e.def.n+' · '+q.n
   }
   target(e)
 }
 function advanceFight(q,b){
   change(q,1,b);
   if(distance(G.player,point(here(q)))<195)challenge(q);
   else ping(q,'追上去，靠近再交战')
 }
 function provision(q,msg){
   CH.pot=Math.max(CH.pot,Math.min(POT_MAX,CH.pot+2));
   G.player.pot=CH.pot;finish(q,msg)
 }
 function beacon(q){
   const answer=step(q);
   const scenes=['前车车轴松了，队尾还在往前挤。','正前方落石堵住了车辙，西边还有一条路。','山壁开始松动，最后一匹驮马离出口只有几步。'];
   const right=['驮队停下，车夫换好了木销。','车队绕开了碎石，来到山口。','最后一匹马平安抵达。'];
   const options=['一声 · 停','两声 · 绕','三声 · 跑'].map((n,i)=>[n,()=>{
     if(i!==answer){toast('领队摇了摇头。'+['先让后车停下。','只有绕过落石了。','得趁现在冲出去！'][answer]);return}
     if(answer===2)finish(q,right[2]);else change(q,answer+1,null,right[answer])
   }]);
   choose(q,scenes[answer],options)
 }
 function act(key){
   const q=index.get(key);
   if(!q||!G?.ql||done(q)||!G.player.alive)return;
   if(!local(G,here(q))||distance(G.player,focus(key))>(enemy(q)?175:126)){toast('请先到达目标附近');return}
   if(S().track!==key){S().track=key;QL.save()}
   if(q.kind==='精英'){const e=enemy(q);if(e)target(e);else toast('此处的精英正在休息');return}
   const s=progress(q),i=step(q),id=q.id;
   if(i===1&&fightTypes[s.branch]){challenge(q);return}
   const next=(t,b)=>change(q,i+1,b,t),end=t=>finish(q,t),ask=(t,...opts)=>choose(q,t,opts);
   switch(id){
     case 'echo':
       if(!i)return next('听见一声长哨，过一会儿又响了一声。');
       if(i===1)return ask('桥板下的水先起了圈。隔了半拍，远处的芦苇才跟着摇动。哪声哨子指向巡兵？',
         ['先响的哨',()=>next('第二声是水底回音。去芦荡接人。')],['后响的哨',()=>toast('水下传来的回音慢了半拍，再听一次。')]);
       return end('失散的巡兵循哨声回到了水寨');
     case 'ferry':
       if(!i)return next('拦水木漂开了，船灯还在等你。');
       if(i===1)return ask('航道已通。船夫举起灯，等你回一个平安信号。',['两长一短',()=>next('船头转向码头，去系牢缆绳。')],['一长两短',()=>toast('那是求救信号，船夫停在了原地。')]);
       return end('末班船靠岸了');
     case 'fawn':
       if(!i)return next('小鹿闻到草香，跟在你身后。');
       if(i===1)return next('母鹿在东侧等它。');
       return provision(q,'小鹿回头看了你一眼，身后的药草已装进药袋');
     case 'letter':
       if(!i)return ask(S().flags?.cargo==='drop'?'货箱漂到了出水口，信封里还夹着一朵干荷花。':'舱板上刻着一行小字。“女儿收。爹赶不上灯会了。年年替我留一盏吧。”',
         ['收起家书',()=>next('把家书带到听雨村。')]);
       return ask('“那是外公的字。我娘每年都给他挂灯，原来他真的写过回信。”她把旧航牌上的灯纹拓在你的手心。',['替她把信封好',()=>end('鱼摊多了一盏小灯')]);
     case 'eggs':
       if(!i)return ask('何罗鱼守在断桅下。小鱼正在寻找另一条路。',['跟鱼群绕行',()=>next('藏在断桅的背面。')],['引开何罗鱼',()=>advanceFight(q,'eggsFight')]);
       if(i===1)return next('小鱼钻进桅杆后的石缝。');
       return end('渔线解开，鱼卵在石缝里轻轻摆动');
     case 'ghost':
       if(!i)return ask('雾里有船，却听不到桨声。船尾的灯一明一灭。',['沿船影追去',()=>next('影子向西去了。')],['抢先点灯',()=>next('到东岸反照湖面。','lightning')]);
       if(i===1)return next(s.branch==='lightning'?'渡船循灯而来。':'歌声越来越清楚了。');
       return end('雾散了，歌声还留在水面上');
     case 'roots':
       if(!i)return next('站在藤根后引白蓑顶撞，或靠近用锯子清藤。');
       if(i===1)return next('藤根已断，去水边钉牢木板。','saw');
       return end('桥板接好了，巡兵重新过桥');
     case 'whistle':return beacon(q);
     case 'incense':
       if(!i)return ask('草叶往西倒，此处正是上风口。',['点燃避毒香',()=>{next('烟气送到西谷，趁机拾取蛇蜕。','smoke');scatter(G)}],['沿石壁绕行',()=>next('从岩缝取一小片蛇蜕。','stealth')]);
       if(i===1)return next('蛇蜕已经收好，回去配药。');
       return provision(q,'采珠人给你留了两瓶药');
     case 'watch':
       if(!i)return ask('西墙下闪了两长一短。南岸的灯只会重复同一声长鸣，背后掠过一条鱼尾。',['开西侧小门',()=>next('去西侧拉动门索。')],['截住南岸水兽',()=>advanceFight(q,'watchFight')]);
       if(i===1)return next('巡队已进城，别落下最后一人。');
       return end('一队巡兵全数归来');
     case 'mist':
       if(!i)return ask('渡船的舵被缆绳咬住。把灯对准船头，赶在它撞礁之前解开绳结。',['转灯，潜水解缆',()=>next('白光照出沉船坞里的绳结。')],...(G.ql.ally?.alive?[['同伴守灯，我拉绞盘',()=>next('趁同伴稳住灯，去收紧手绞盘。','signal')]]:[]));
       if(i===1)return next('船头摆正了，回雾隐岛接人。');
       return end('最后一位乘客也上岸了');
     case 'run':
       if(!i)return ask('鱼苗挤在水草底下，冉遗鱼正逆流追来。',['张网分流',()=>next('在上游撑开一道护网。')],['驱赶冉遗鱼',()=>advanceFight(q,'runFight')]);
       if(i===1)return next('鱼苗游进护网，带它们回浅水。');
       return end('鱼群在浅滩散开');
     case 'cargo':return salvage(q,i,s.branch);
     case 'fire':
       if(!i)return ask('火快烧到关楼了。渡口有异兽，补给船又找不到落脚处。',['去高台校灯',()=>next('把灯照向补给船。')],['守渡口',()=>advanceFight(q,'fireFight')]);
       if(i===1)return ask('远处的补给船在求救。把关楼灯转向哪一边？',['朝水面',()=>next('船夫看清了进关的路。')],['朝山壁',()=>toast('山壁反光太强，船夫摇了摇手。')]);
       return provision(q,'补给船已到黑水关，药水已补充')
   }
 }
 // 对抗只发生在自愿加入的浮标航线，迟到依然可以回收散货。
 // 对手使用沿航路追逐的本地船队，不把敌方 NPC 带到复活点和救援点。
 function race(g,q){
   const a=point(here(q)),from=point(q.nodes[step(q)-1]);
   const fac=S().fac==='seal'?'star':'seal',leg=step(q);
   const length=distance(a,from),speed=leg===1?50:43;
   const r={fac,leg,start:g.t,limit:length/speed+2,from,to:a,arrived:false};
   run(g).rival=r;return r
 }
 function rivalAt(r,t){
   const k=Math.min(1,(t-r.start)/r.limit);
   return {x:r.from.x+(r.to.x-r.from.x)*k,y:r.from.y+(r.to.y-r.from.y)*k+41*Math.sin(k*Math.PI)}
 }
 function salvage(q,i,b){
   if(!i)return choose(q,'西边的平水可以慢慢打捞。东边是两营争夺的航道，和敌营船队竞速挂钩，抢先两次可多领运费。迟到也能捞到散货。',[
     ['去平水打捞',()=>change(q,1,'calm','黄绳记号是散落的小箱。')],
     ['进入争夺区 · AI',()=>{change(q,1,'race','争夺开始！先去东侧浮标。');race(G,q)}]
   ]);
   if(b==='calm'){
     if(i===1)change(q,2,b,'将小箱交还给货主。');
     else finish(q,'货主摇了两下桨，向你道谢');
     return
   }
   const r=run().rival;
   const won=!!r&&r.leg===i&&G.t-r.start<r.limit;
   if(i===1){
     change(q,2,won?'lead':'spill',won?'抢到拖钩！把货拖去北面的船。':'对手先挂了钩，去接应散落的货。');
     race(G,q);return
   }
   if(won&&b==='lead'){CH.gold+=15;finish(q,'抢先靠岸，额外运费 +15 金')}
   else finish(q,'捞回漂散的货物，货主照常付清了运费')
 }
 function scatter(g){
   const origin=point(index.get('w_incense').nodes[0]);
   for(const e of g.units){
     if(!['changshe','xuanshe','feiyi'].includes(e.mob)||!e.alive||distance(e,origin)>480)continue;
     if(e.combat)mobReset(g,e);
     const p=QGeo.snap(origin.x+(e.x<origin.x?-1:1)*435,origin.y-200);
     e.x=e.px=e.hx=e.wand.x=p.x;e.y=e.py=e.hy=e.wand.y=p.y;
     e.reset=false;e.wand.t=25
   }
 }
 function events(g){
   if(g.ql.sub)return;
   for(const e of g.ev){
     if(e.k!=='kill')continue;
     const q=index.get(keyOf(e.mob));
     if(q?.kind==='精英'&&!done(q)){
       QStory.extra(q.key,q.chapter,q.n);
       if(e.mob==='zhenyuan')run(g).banner={until:g.t+4,text:'龙眠潭的泉眼通向了泉窟'};
     }
     // 普通野怪同样可能叫何罗鱼。只有事件召来的那一只算数。
     const u=g.units.find(m=>!m.alive&&m.wildKey&&m.mob===e.mob&&m.x===e.x&&m.y===e.y);
     if(!u)continue;
     const job=index.get(u.wildKey);delete u.wildKey;
     if(!job||done(job)||step(job)!==1)continue;
     if(job===selected())change(job,2,null,'追兵已退，去接应幸存者。');
     else{S().wild[job.key].i=2;QL.save()}
   }
 }
 function tick(g){
   if(!g.player.alive)return;
   const w=run(g),q=selected();
   if(w.rival&&(!q||q.id!=='cargo'||done(q)||g.ql.sub))w.rival=null;
   if(q&&!done(q)&&local(g,here(q))){
     const id=q.id,i=step(q);
     if(id==='cargo'&&i&&progress(q).branch!=='calm'){
       if(!w.rival)race(g,q);
       const r=w.rival;
       if(g.t-r.start>=r.limit&&!r.arrived){r.arrived=true;toast('对手抢先了，仍能打捞散货。')}
     }
     if(id==='fawn'&&i){
       const p=g.player,f=w.pet||={x:p.x-53,y:p.y+38},d=distance(p,f);
       if(d>370||!QGeo.free(f.x,f.y))Object.assign(f,QGeo.snap(p.x-47,p.y+31));
       else if(d>60){const k=Math.min((d-60)/d,220*TICK/d);Object.assign(f,QGeo.move(f.x,f.y,(p.x-f.x)*k,(p.y-f.y)*k))}
     }else w.pet=null;
     if(id==='roots'&&i===1){
       const p=point(here(q));
       for(const z of g.zones){
         if(z.kind==='line'&&g.byId[z.s]?.mob==='baisuo'&&z.t<=TICK*1.2&&inZone(z,p.x,p.y,35)){
           change(q,2,'charge','白蓑撞断了桥藤，去桥边接好木板。');break
         }
       }
     }
   }
   if(g.tick%20||g.ql.sub||g.units.some(e=>e.combat))return;
   for(const e of entries){
     if(e.kind!=='事件'||e===q||w.seen[e.key]||done(e)||step(e))continue;
     if(distance(g.player,point(e.nodes[0]))<195){
       w.seen[e.key]=1;
       if(!w.banner||w.banner.until<g.t)w.banner={until:g.t+3.2,text:'附近事件 · '+e.n};
       break
     }
   }
 }
 // 场景实物用原画视口的坐标与调色。避免额外拦截屏幕触控。
 function oval(c,x,y,rx,ry,col,stroke=false){
   c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);
   if(stroke){c.strokeStyle=col;c.stroke()}else{c.fillStyle=col;c.fill()}
 }
 function path(c,pts,fill,outline){
   c.beginPath();c.moveTo(pts[0],pts[1]);
   for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
   if(fill){c.closePath();c.fillStyle=fill;c.fill()}
   if(outline){c.strokeStyle=outline;c.stroke()}
 }
 function lantern(c,t){
   c.save();c.translate(0,-18+Math.sin(t*3));
   const glow=c.createRadialGradient(0,0,1,0,0,27);
   glow.addColorStop(0,'#fff6bded');glow.addColorStop(.35,'#ffb42688');glow.addColorStop(1,'#ffe27a00');
   oval(c,0,0,27,27,glow);path(c,[0,-8,0,-17,8,-17,8,16],null,'#3e2924');
   oval(c,0,0,7,9,'#ff742e');oval(c,0,0,4,8,'#ffd45d');
   oval(c,0,0,2,8,'#fffce1');path(c,[-5,-9,5,-9],null,'#6c3b32');path(c,[-5,9,5,9],null,'#6c3b32');
   path(c,[0,10,0,16],null,'#ec5e2a');c.restore()
 }
 function boat(c,t,cloth,ghost){
   c.save();c.translate(0,Math.sin(t*2)*1.7);
   if(ghost)c.globalAlpha=.52+.17*Math.sin(t*2);
   for(let i=0;i<2;i++)oval(c,0,0,27+i*8,5+i*2,'#bfffffcc',true);
   path(c,[-33,-14,-18,-8,12,-8,32,-16,22,-1,14,1,-17,1],ghost?'#7bc9b8':'#83452e','#34221c');
   path(c,[-31,-13,-10,-13,28,-15,11,-8,-18,-8],ghost?'#c1fbed':'#cf9161','#4e3025');
   path(c,[0,-10,0,-53],null,'#503421');
   path(c,[-2,-49,-16,-34,-20,-21,-2,-18],cloth,'#634532');
   path(c,[2,-42,14,-23,3,-22],'#fbde91','#67422d');
   c.save();c.translate(20,-10);c.scale(.54,.54);lantern(c,t);c.restore();c.restore()
 }
 function actor(c,x,y,t,fac='seal',mv=0){
   drawHuman(c,x,y,mkLook('hunter',fac==='seal'?'human':'zhong',fac,0),
     {passive:true,s:.81,a:fac==='seal'?0:Math.PI,t,walk:t*5,mv,act:''})
 }
 function prop(c,art,t){
   c.lineWidth=1.35;c.lineCap='round';c.lineJoin='round';
   if(art==='ghost'||art==='boat'){boat(c,t,art==='ghost'?'#bbfff4':'#edb152',art==='ghost');return}
   if(art==='deer'||art==='pack'){
     drawDy(c,0,0,art==='deer'?'fuzhu':'lushu',{s:art==='deer'?.68:.92,dir:1,t});return
   }
   if(art==='man'){actor(c,0,0,t,S().fac);return}
   if(art==='fish'||art==='wave'){
     for(let i=0;i<4;i++){
       const x=(i-1.5)*14+Math.sin(i+t*2)*10,y=Math.cos(i*4+t*2)*5-6;
       if(art==='wave'){oval(c,0,0,10+i*6+Math.sin(t*4)*3,4+i*2,'#c6ffedd4',true);continue}
       path(c,[x-4,y,x-10,y-3,x-9,y+3],'#d9fada');oval(c,x,y,6,2.8,i%2?'#5aede1':'#ffd789');oval(c,x+3,y,1,1,'#1d5b5c')
     }
   }else if(art==='wood'){
     for(let i=0;i<3;i++){
       path(c,[-24,-13+i*5,21,-16+i*5,23,-12+i*5,-22,-8+i*5],'#b47844','#492c20');
       oval(c,22,-14+i*5,2,2.8,'#e3b676')
     }
     path(c,[-10,-15,-9,-1],null,'#ecce87');path(c,[11,-17,13,-2],null,'#ecce87')
   }else if(art==='box'){
     c.translate(0,Math.sin(t*2)*1.6);
     path(c,[-16,-17,12,-17,12,0,-16,0],'#916039','#422b1c');path(c,[-16,-17,-9,-22,18,-22,12,-17],'#dba460','#4a311d');
     path(c,[12,-17,18,-22,18,-7,12,0],'#653c27','#3e2a1f');
     for(const x of [-11,7])path(c,[x,-1,x,-17,x+6,-22],null,'#e8ca7a');
     c.fillStyle='#ffce68';c.fillRect(-4,-13,6,7)
   }else if(art==='rope'){
     for(let i=0;i<4;i++)oval(c,2,-i*2,13-i,6,'#613e26',true);
     for(let i=0;i<3;i++)oval(c,2,-2-i*2,12-i,6,'#e9bd73',true);
     path(c,[12,-6,19,-9,26,-6,25,-1,21,1],null,'#e8bc70')
   }else if(art==='herb'){
     for(let i=-3;i<4;i++)path(c,[0,0,i*6-5,-12,i*6,-25+Math.abs(i)*4,i*6+3,-10],i%2?'#70bc60':'#c3de71','#396b49');
     for(const x of [-6,4,11])oval(c,x,-17+Math.sin(t+x),3,3,'#ffecb2')
   }else if(art==='fire'){
     for(let i=-3;i<4;i++)path(c,[i*5-6,0,i*5+4*Math.cos(i+t*6),-20-19*Math.sin(t*5+i)**2,i*5+6,0],i%2?'#f76624':'#ffbf49');
   }else lantern(c,t)
 }
 function visible(p){return Math.abs(p.x-CAM.x)*VIEW.z<LW/2+80&&Math.abs(p.y-CAM.y)*VIEW.z*KY<LH/2+95}
 function paintAt(c,p,fn){
   if(!visible(p))return;
   const [x,y]=W2S(p.x,p.y);
   c.save();c.translate(x,y);c.scale(VIEW.z,VIEW.z);fn();c.restore()
 }
 function floor(c,g){
   const q=selected(),w=run(g),t=g.t;
   for(const job of entries){
     if(done(job)||job.kind==='精英'||!local(g,here(job))||enemy(job))continue;
     const active=job===q,a=here(job),p=point(a);
     if(!active&&job.kind!=='事件'&&distance(p,g.player)>230)continue;
     paintAt(c,p,()=>{
       const hue=job.kind==='事件'?'#ffcc6e':'#8fffe1';
       if(active||job.kind==='事件'){
         oval(c,0,1,29+3*Math.sin(t*3),11,'#083e4c57');
         oval(c,0,1,29+3*Math.sin(t*3),11,hue,true)
       }
       prop(c,a.art,t);
       if(!active&&distance(p,g.player)<310){
         const h=['man','boat','ghost','pack','deer'].includes(a.art)?64:48;
         txt(c,job.n,0,-h,'600 13px '+FONT,hue,'center',2)
       }
     })
   }
   if(g.ql.sub)return;
   if(q?.id==='fawn'&&w.pet&&!done(q)){
     const p=w.pet;paintAt(c,p,()=>drawDy(c,0,0,'fuzhu',{s:.47,t,dir:g.player.x>p.x?1:-1,mv:g.player.moving,walk:t*4}))
   }
   if(q?.id==='cargo'&&w.rival&&!done(q)){
     const r=w.rival,p=rivalAt(r,t);
     paintAt(c,p,()=>{boat(c,t,r.fac==='star'?'#e25332':'#669fe8',false);txt(c,(r.fac==='star'?'逐星':'封星')+' · AI',0,-62,'600 13px '+FONT,'#ffe0b4','center',2)})
   }
   if(q?.id==='incense'&&progress(q).branch==='smoke'&&step(q)>0&&!done(q)){
     paintAt(c,point(q.nodes[0]),()=>{
       for(let j=0;j<14;j++){
         const k=(t*.38+j/14)%1;oval(c,-160*k,-18-14*k+6*Math.sin(j+t),7+22*k,4+8*k,'#fcffb831')
       }
     })
   }
   if(done(index.get('w_roots'))){
     const p=point(index.get('w_roots').nodes[2]);
     paintAt(c,p,()=>{prop(c,'wood',t);actor(c,52*Math.sin(t*.86),-3,t,S().fac,.9)})
   }
   if(done(index.get('w_letter')))paintAt(c,point(index.get('w_letter').nodes[1]),()=>lantern(c,t));
   if(done(index.get('w_fawn')))paintAt(c,point(index.get('w_fawn').nodes[1]),()=>prop(c,'herb',t))
 }
 function show(c,g){
   const w=run(g),r=w.rival;
   if(!r&&!(w.banner?.until>g.t))return;
   const text=r&&!r.arrived?'敌营船队将在 '+Math.max(0,r.limit-g.t).toFixed(1)+' 秒后靠岸':r?'跟紧船队，捞起散货':w.banner.text;
   const x=LW/2,y=HUD.vitals.y-24;
   c.save();c.font='600 13px '+FONT;
   const width=c.measureText(text).width+26;
   rr(c,x-width/2,y-13,width,26,9);c.fillStyle='#062c32e6';c.fill();
   txt(c,text,x,y,'600 13px '+FONT,r?'#ffdc96':'#beffed','center',1);c.restore()
 }
 return {list,spawn,tick,events,act,focus,hint,floor,show,nearby}
})();
