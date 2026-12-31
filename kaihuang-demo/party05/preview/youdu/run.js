// 云上回信从老五获救后开始。坐标与地面雪山分开，由调用方提供入场和存档。
const QW=9216,QH=8192,project=(u,v)=>({x:u/.85,y:v/(.85*KY)});
const QPts=Object.fromEntries([
 ['s10','冰镜湖',0,42],['s04','寒松岭',-1010,186],['s13','接篮台',-3180,-430],
 ['street','接信街',-2036,1086],['forge','风炉镇',28,1045],['wharf','晒衣坡 · 回信埠',1261,1070]
].map(([id,n,u,v])=>[id,{id,n,...project(u,v)}]));
const Beast={form:null,busy:()=>false,mind:()=>false,floor(){},leave(){}};
// 0 留在老五手中，1 随身，2 交分信人，3 母亲已照纸样缝好。报平安与收信互不设门槛。
const CloudRun={visits:0,letter:0,reported:false,inTown:false,metMother:false,seenMittens:false,
 herbs:0,sentAt:0,oiled:false,
 arrived(){
   const id=G.ridge.id;
   if(id==='s13'){
     const first=!this.visits++;
     banner(first?'云上 · 接篮台':'接篮台','#ffe2a9',2);
     if(!QL.quest?.busy)toast(this.letter===1?'可交给分信人，也可进街亲手送到缝衣铺':'风轮右侧有条路通往接信街');
   }else if(id==='s10'&&this.visits){
     banner('重返冰镜湖','#e0f4ff',2);
     if(this.letter===3)toast('回篮到了 · 从渔棚旁回风炉镇看老五');
   }else toast('落在'+QPts[id].n);
   QL.status();QL.save()
 }
};
const QL=(()=>{
 const current=()=>G?.ridge,zone=()=>'s',chapter=()=>'youshan',active=()=>null;
 const near=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const state={clock:0,visits:{},mode:0},spawn=id=>({...QPts[id]});
 const locked=()=>!G?.player?.alive||Flight.active||!!current()?.passing||G.units.some(e=>e.team===1&&e.alive&&e.combat&&!e.reset);
 const onFoot=id=>!!QLand.yards[id];
 // 路牌使用本区的世界脚点，过门落脚另取一处空地，避免一到站就触发返回。
 const gate=(id,n,x,y,to,u,v)=>({id,n,...project(x,y),to,u,v});
 const exits={
   s13:gate('gateStreet','进接信街',-2690,-449,'street',-2036,1086),
   street:gate('gateDeck','回接篮台',-2114,1093,'s13',-2700,-406),
   s10:gate('gateForge','去风炉镇',-80,-92,'forge',28,1045),
   forge:gate('gateLake','回冰镜湖',80,994,'s10',-80,-32),
   wharf:gate('shortDeck','回接篮台',1504,1017,'s13',-3020,-375)
 };
 const upperPath={
   s13:gate('shortWharf','回信埠',-3064,-345,'wharf',1474,1088),
   street:gate('gateSlope','去晒衣坡',-1520,1014,'wharf',946,1071),
   wharf:gate('backStreet','回接信街',892,1102,'street',-1520,976)
 };
 function gates(){
   const id=current()?.id;
   return [exits[id],upperPath[id]].filter(Boolean)
 }
 let owner=null,offer=null;
 // 主线派到云上来的事，见 chapters/ridge/sky.js。试玩页没有这一份。
 const Sky=/* 05:quest */null;
 /* 05:storage */
 const colors=[['#536287','#27304d','#ceb287'],['#804b37','#432a2d','#e0be8f'],['#567370','#213e44','#dec693'],['#7a6148','#4e3540','#d8bd83']];
 const faces=new Map();
 function appearance(id,n,palette){
   if(faces.has(id))return faces.get(id);
   const look=FIG.look('zhong','plain'),[c1,c2,c3]=colors[palette];
   look.O={...look.O,body:id==='mother'?'robe':'tunic',c1,c2,c3};
   const role={fish:['hunter','zhong'],smith:['warrior','dwarf'],vendor:['priest','qingqiu']}[id];
   const L=role?mkLook(...role,FAC.star.races.includes(role[1])?'star':'seal',0):KH_FUSION.companion(look,n);
   if(id==='mother'){
     L.identity={...L.identity,colors:['#fffaf1','#c8c8cb','#8e8d9b','#483f51'],mark:'lines',cut:3,back:3};
     L.sewing=true
   }
   if(id==='tea')L.tea=true;
   L.youduResident=true;
   faces.set(id,L);
   return L
 }
 function spawnField(g){
   g.spawns=[];
   const here=g.ridge.id,ready=CloudRun.letter===3;
   let people;
   if(here==='street'){
     people=[
       ['mother','老五的娘',-1928,993,1,0],['runner','递信人',-1876,1006,-1,3],
       ['tea','茶摊掌柜',-1689,979,1,1],['guest','赶路人',-1582,999,-1,2]
     ]
   }else if(here==='wharf'){
     people=[
       ['aunt','晒药人 许婶',1002,1013,1,2],
       ['post','守铃人 戚叔',1372,1014,-1,3]
     ]
   }else if(here==='forge'){
     people=[
       ['smith','铁匠 石锐',-484,954,1,1],
       ready?['five','驿卒 老五',-156,1059,1,0]:['five','驿卒 老五',-310,947,-1,0],
       ['vendor','货娘 阿雪',-38,975,-1,2]
     ]
   }else{
     people=[
       ['fish','湖边渔夫',-196,-58,1,1],['cable','缆工',-3250,-478,1,3],
       ['sort','分信人',-2800,-476,-1,0],['wright','木匠 阿榆',-2960,-471,-1,1]
     ];
     if(!CloudRun.inTown)people.push(['five','驿卒 老五',92,60,-1,0])
   }
   g.npcs=people.map(([id,n,u,v,dir,palette],i)=>{
     const L=appearance(id,n,palette);
     if(id==='five'){
       L.chilled=here==='forge'&&!ready;
       L.mittens=here==='forge'&&ready;
       if(L.chilled)L.O={...L.O,cape:'#355690'}
     }
     return {id,n,...project(u,v),L,face:dir===1?0:PI,ph:i+.3,mark:''}
   })
 }
 /* 05:passage */
 /* 05:setup */
 /* 05:clip */
 /* 05:walk */
 /* 05:floor */
 /* 05:buttons */
 /* 05:talk */
 function enter(at,field){
   /* 05:arrival */
 }
 function begin(g){
   const i=g.input;
   Sky?.begin(g);
   if(g.ridge.road&&(Math.hypot(i.mx,i.my)>.05||i.press?.length||i.target||i.cycle))cancel()
 }
 function tick(g){
   state.clock+=TICK;
   Sky?.tick(g,TICK);if(g!==G)return;
   if(g.tick%3===0){
     g.ridge.id=QGeo.zone(g.player.x,g.player.y);
     state.visits[g.ridge.id]=true;
     status()
   }
 }
 function close(){
   $('#s-ql').classList.remove('ridgeUI');uiShow('');PAUSED=false;
   LAST=performance.now();ACC=0;status()
 }
 function npc(id){return G.npcs.find(a=>a.id===id)}
 function speak(id){
   const a=npc(id),letter=CloudRun.letter,town=current().id==='forge';
   if(!a||locked())return;
   cancel();khReleaseControls();Sky?.hear(id);
   switch(id){
    case 'five':
     if(!letter){
       const note=town?'这炉火烤了半天，还是捏不稳笔。':'手冻僵了，连笔也捏不住。';
       say(a.n,note+'我拿炭条在包药的纸上描了只手。要是顺路，替我捎给云上缝衣铺的娘，她一看就知道我平安。',()=>{
         CloudRun.letter=1;toast('收下手印信 · 追着双红绸的信篮上山')
       });
       const answer=$('#answer'),later=document.createElement('button');
       answer.textContent='收下手印信';later.textContent='下次再捎';later.onclick=close;answer.after(later);
       return
     }
     if(letter===1)return say(a.n,(town?'出镇过冰镜湖，往西便是山口。':'从西边的山口起飞。')+'认准两根红布条，那只篮子回家。');
     if(letter===3)return say(a.n,CloudRun.seenMittens?'看这绳结，拉得越紧越牢。等会儿我教你。':'瞧这红拇指！娘给我多留了半寸，攥绳正好。来，把绳头递我，下一班药橇该走了。',()=>{
       CloudRun.seenMittens=true
     });
     if(CloudRun.reported)return say(a.n,'娘缝的手套啊，拆了三冬的线，还暖和着呢。');
     return say(a.n,'分信人收下了？那就好。娘一瞧见这个手样，就知道我还好好的。这回总不会把左手的大拇指缝短了。',()=>{
       CloudRun.reported=true;toast('已向老五报平安')
     });
    case 'fish':
     return say(a.n,CloudRun.inTown?'老五回镇了。沿我身旁这条路走，炉子红得老远就瞧得见。':'老五拉上来了。你瞧冰面，哪来的风轮？云一薄，连那片补过的红布都看得清。');
    case 'cable':
     return say(a.n,letter===3?'这趟下山的篮子轻，就几团药棉，一双手套。小心，绳子要走了。':'上山送家书，下山装药棉。听见铃响，街上的人就都出来听名字了。');
    case 'sort':
     if(letter===1)return say(a.n,'不用写名字。这个手样，缝衣铺的婶子认得。我替你送过去。你也可以进街坐坐，就从我身旁过。',()=>{
        CloudRun.letter=2;toast('已递信 · 进街看看，或按 F 飞回湖边')
     });
     if(letter===3)return say(a.n,'红拇指那双？我搁在最上头了，回篮一到镇上就能取。');
     return say(a.n,letter?'我把纸样交给婶子了。进街往左看，门口晒着一件蓝袄。':'老五平安了？他娘今早又来等过。若见到他，替我问问要不要捎封信。');
    case 'mother':
     if(!letter)return say(a.n,'我家老五总挑最冷的日子跑山路。你要见着他，就叫他描张手样捎来，我好给他换副手套。',()=>{
       CloudRun.metMother=true
     });
     if(letter===3)return say(a.n,'红呢还剩了一小块，够给他补个指头。你说，这回能戴过冬不？');
     return say(a.n,(letter===2?'分信人刚把手样送来，你看。':'这手样……是老五！我拿旧呢子比比。')+'还是这根大拇指，最费布。缝块红的，趁回篮捎下去。',()=>{
       CloudRun.letter=3;CloudRun.inTown=true;CloudRun.metMother=true;
       spawnField(G);toast('红拇指手套已随回篮下山 · 有空去风炉镇看看')
     });
    case 'runner':
     return say(a.n,letter===3?'婶子一听要收篮，针脚就赶得比缆铃还快。手套已经递上去了。':'我每喊到一个名字，整条街都替他应一声。就数茶摊那桌嗓门大。');
    case 'tea':
     return say(a.n,letter===3?'婶子总算肯把针搁下了。劳驾叫她过来，汤还热着呢。':'碗底刻着姓呢。缆铃一响，客人撂下碗就跑。我拿笼屉给他们温着。');
    case 'guest':
     return say(a.n,'嘘，听见没？……是壶开了。我还当又来了封信。');
    case 'smith':
     return say(a.n,letter===3?'可算腾出炉边这地方了。刚才那小子戴上手套，头一件事就是试试能不能攥紧橇绳。':'给老五让了半边炉口。他那碗汤都热了三回了，别催他。');
    case 'wright':
     if(CloudRun.oiled)return say(a.n,'瞧，红布转一圈，铃铛就响一回。娘在街上听见这声，就知道儿子有信了。');
     return say(a.n,'劳驾搭把手，按着这片补红布的叶子，我给轮轴上点油。你从湖面瞧见的，就是它。',()=>{
       QLand.oil();CloudRun.oiled=true;toast('风轮转快了 · 东边是接信街，南边短栈通回信埠')
     });
    case 'aunt':
     if(CloudRun.herbs===2)return say(a.n,'那两件小棉袄是给山下娃娃的。等日头把袖口晒透，明早就跟着药橇走。');
     if(CloudRun.herbs===1)return say(a.n,'跟着地上的小脚印，到了绞盘，把药包交给戚叔。');
     return say(a.n,'这匾金盏花刚晒透，风炉镇等着给伤员换药。帮我捎到那头的回信埠吧，趁绳上还有一只空篮。',()=>{
       CloudRun.herbs=1;toast('接过一包药花 · 顺着脚印找戚叔')
     });
    case 'post':
     if(CloudRun.herbs===1)return say(a.n,'赶上了！篮底铺了干棉，药花压不坏。你看绳子，等它绷直，我就松手。',()=>{
       CloudRun.herbs=2;CloudRun.sentAt=NOW;toast('药花随篮下山了 · 风炉镇的货娘会接到它')
     });
     return say(a.n,CloudRun.herbs===2?'药花到镇上了。你要下山，顺着我身后的木栈回台就能起飞。':'我一拉铃，坡上的许婶就知道来挂药包。她守着衣绳下的晒匾，去瞧瞧吧。');
    case 'vendor':
     if(CloudRun.herbs===2)return say(a.n,'药花收到了。我把花包缚在橇前头，到了溪边，先给伤员换药。许婶连绕绳的活结都替我打好了。');
     return say(a.n,letter===3?'瞧那只狗，绳子一响就竖耳朵。老五手上有劲了，这趟药总算能跟着走了。':'毯子搭在凳上，信纸也铺好了。老五说再暖暖手，就给他娘写信。')
   }
 }
 function task(){
   const p=G.player,id=current().id,n=CloudRun.letter;
   if(id==='wharf'){
     if(!CloudRun.herbs)return ['晒好的药花','衣绳旁找许婶',npc('aunt')];
     if(CloudRun.herbs===1)return ['把药包送上回篮','顺脚印走到绞盘',npc('post')];
     return ['回篮下山了','东边短栈回接篮台',exits.wharf]
   }
   if(id==='street'){
     if(n===3||(!n&&CloudRun.metMother))return [n?'手套已随篮下山':'回接篮台','沿街往左 · 到路口按 E',exits.street];
     return [n?'缝衣铺的手样':'等信的人','找老五的娘 · 点此前往',npc('mother')]
   }
   if(id==='forge'){
     if(n===1||n===3&&CloudRun.seenMittens||n===2&&CloudRun.reported)
       return ['回冰镜湖','石阶旁 · 到路口按 E',exits.forge];
     return [n===3?'红拇指手套':'炉边暖手的人',n===3?'去药橇旁找老五':'去炉边找老五',npc('five')]
   }
   if(id==='s13'){
     if(n===1)return ['带给分信人','也可进街亲手送信',npc('sort')];
     if(n===3)return ['手套已随篮下山','按 F 飞回冰镜湖',null];
     return [n===2?'去缝衣铺看看':'风轮后的接信街','到路口按 E · F 回湖',exits.s13]
   }
   if(n===3||CloudRun.inTown&&n!==1&&!(n===2&&CloudRun.reported))
     return [n===3?'去风炉镇看手套':'老五回镇了','渔棚旁 · 到路口按 E',exits.s10];
   if(n===2&&!CloudRun.reported)return ['平安信已寄出','回到老五身旁',npc('five')];
   if(id==='s04'&&near(p,QPts.s04)<158)return ['信篮向云上去了','点起飞 · 循索上行',null];
   return [n===2?'已向老五报平安':n===1?'捎一封手印信':'冰中有座风轮','西行到山口 · 点此前往',QPts.s04]
 }
 function hud(){
   if(!current())return;
   if(Flight.active)return Flight.announce();
   const q=current(),[a,b]=task(),to=q.dest||Sky?.aim();
   HUD.xp={fr:CH.lv>=40?1:CH.xp/xpNeed(CH.lv)};HUD.dotMenu=hasDot();
   HUD.mark=to?[to.x,to.y]:null;
   // 任务栏只写主线。山街自己的事在任务页和山街行记里。
   HUD.track=Sky?Sky.lines():[{txt:'◇ '+(q.road?q.routeLabel:a)},{txt:q.road?'推摇杆停止寻路':b}]
 }
 function reachable(a){
   return near(a,G.player)<(a.to?76:99)&&QGeo.clear(a.x,a.y,G.player.x,G.player.y)
 }
 function walkTo(a,then){
   if(!a||locked())return;
   if(!a.to&&onFoot(current().id)){
     // 留出人物动作与对话的空位。成对站立的两人各从外侧靠近，铁匠左边是熔槽。
     const side=['runner','guest','smith'].includes(a.id)?1:-1;
     return nav({x:a.x+side*58/.85,y:a.y+20/(.85*KY)},a.n,8,then)
   }
   return nav(a,a.n,a.to?34:54,then)
 }
 function approach(a){
   if(!a||locked())return;
   if(!reachable(a))return walkTo(a);
   if(!a.to)return speak(a.id);
   if(!gates().includes(a))return;
   cancel();khReleaseControls();passage(a.to,a.u,a.v)
 }
 function action(id){
   const n=CloudRun.letter;
   if(id==='aunt'&&!CloudRun.herbs)return '收药';
   if(id==='post'&&CloudRun.herbs===1)return '寄药';
   if(id==='wright'&&!CloudRun.oiled)return '帮工';
   if(id==='five'&&!n)return '捎信';
   if(id==='sort'&&n===1||id==='mother'&&n===1)return '递信';
   if(id==='mother'&&n===2)return '看信';
   if(id==='five'&&n===2&&!CloudRun.reported)return '报平安';
   return '交谈'
 }
 function status(){
   if(!current())return;
   const prev=HUD.ctxOn;
   hud();HUD.ctxOn=null;offer=null;
   if(locked())return;
   for(const a of G.npcs)a.mark=(Sky?.busy?Sky.who()===a.id:action(a.id)!=='交谈')?'！':'';
   for(const a of [...G.npcs,...gates()]){
     if(reachable(a)&&(!offer||near(a,G.player)<near(offer,G.player)))offer=a
   }
   const back=Sky?.done();
   if(offer&&(offer.to||!back)){
     const a=offer;
     HUD.ctxOn={s:a.to?a.n:action(a.id),fn:()=>approach(a)}
   }else HUD.ctxOn=back||prev?.keepGather?.(G)||null
 }
 // 云海两头各有一处能起飞：山口索架和接篮台。不在跟前就先走过去。
 const lift=()=>QGeo.zone(G.player.x,G.player.y)==='s13'||near(G.player,QPts.s04)<158;
 function launch(){
   if(locked())return;
   if(onFoot(current().id))return approach(exits[current().id]);
   if(!lift())return nav(QPts.s04,QPts.s04.n,34,status);
   if(CH.khMounted){CH.khMounted=0;khMountSync(G,CH)}
   if(!Flight.start())toast('请走到空地起飞')
 }
 function guide(){
   if(locked())return;
   const to=task()[2];
   if(to===QPts.s04)return nav(to,to.n,34);
   if(to)approach(to);else launch()
 }
 function resume(){uiShow('');PAUSED=false;LAST=performance.now();ACC=0;status()}
 function panel(tab){
   if(tab==='map'){khReleaseControls();return RegionAtlas.open()}
   if(Flight.active)return;
   khReleaseControls();PAUSED=true;
   const view=khSampleChoice(G),shot=Tale.view(G);
   popup('云上回信 · 山街行记',
    Tale.dress('家书',QPts[current().id].n)+'<div class="pineTalk"><b>冰镜湖　›　寒松岭　›　接篮台</b><br>循脚印西行，F 起飞或跟风，绿圈处按空格降落。落台后可到风轮院帮木匠，穿过接信街去晒衣坡，再从回信埠沿短栈回台。渔棚旁可去风炉镇。<br>点人、点地或按方向键移动。E 交谈或过路口，M 看地图，T 暂离回雪山。<br><b>手印信</b>　'+['还在老五手里','随身带着','已托分信人转交','娘缝的手套送到了风炉镇'][CloudRun.letter]+'<br><b>药花</b>　'+['许婶在坡上晒药','随身带着','已送到药橇旁'][CloudRun.herbs]+'</div>',
     [{t:'继续',big:1,fn:resume},{t:'看地图',fn:()=>{resume();panel('map')}},
      {t:'视野 · '+KH_SAMPLE_CHOICES[view],fn:()=>{khSampleSet(({standard:'close',close:'wide',wide:'standard'})[view]);resume();toast('已切换至'+KH_SAMPLE_CHOICES[khSampleChoice(G)]+'视野')}},
      /* 05:exit */],'pineDialog');khKeepRolling(resume);
   Tale.hang($('#pbody'),shot)
 }
 function show(c){
   if(Flight.active)return;
   c.save();
   for(const [b,t,h] of [[logBtn(),'山街行记',false],[formBtn(),onFoot(current().id)?(current().id==='forge'?'回湖':'回台'):lift()?'起飞':'去山口',true]]){
     rr(c,b.x,b.y,b.w,b.h,5);c.fillStyle=h?'#603814e8':'#092527e6';c.fill();
     c.strokeStyle=h?'#edc06a':'#bcab7b';c.lineWidth=1;c.stroke();
     txt(c,t,b.x+b.w/2,b.y+b.h/2,'600 13px '+FONTS,h?'#ffdc9a':'#b7f2e6','center',1.5)
   }
   c.restore()
 }
 function tap(e){
   if(current()?.passing)return true;
   const p=toLog(e),m=HUD.map,inside=b=>p.x>=b.x-2&&p.x<=b.x+b.w+2&&p.y>=b.y-2&&p.y<=b.y+b.h+2;
   const row=!Flight.active&&Sky&&khTrackHit(p);
   if(Flight.active){Flight.press(p,e)}
   else if(inside(m))panel('map');
   else if(inside(logBtn())||near(p,HUD.menu)<HUD.menu.r+8)panel();
   else if(inside(formBtn()))launch();
   else if(row)Sky.track(row);
   else return false;
   e.preventDefault();return true
 }
 function point(e,p){
   if(JOY.on||current()?.passing)return;
   // 保留原本的自由摇杆，短点地面则在松手时启用本章寻路。
   PT.set(e.pointerId,{role:'tap',ground:true,x:p.x,y:p.y,at:NOW});
   try{CV.setPointerCapture(e.pointerId)}catch{}
 }
 function release(e){
   const r=PT.get(e.pointerId);
   if(!r?.ground||r.role!=='tap'||e.type!=='pointerup')return;
   const p=toLog(e);
   if(near(p,r)>14)return;
   if(!locked())for(const a of gates()){
     const [x,y]=W2S(a.x,a.y),k=VIEW.z/.85,dx=(p.x-x)/k,dy=(p.y-y)/k;
     if(Math.abs(dx)<=45&&Math.abs(dy+35)<=15||Math.hypot(dx,dy)<=23)return approach(a)
   }
   if(!locked())for(const a of G.npcs){
     const [x,y]=W2S(a.x,a.y);
     if(Math.abs(x-p.x)<20&&p.y>y-66&&p.y<y+3)return approach(a)
   }
   if(khJoyZone(r)&&(NOW-r.at>.3||khWalk.fighting(G)))return;
   khWalk.tap(G,p.x,p.y)
 }
 function key(k,e){
   if(current()?.passing){e.preventDefault();return true}
   if(k==='m')panel('map');
   else if(k==='f')Flight.active?Flight.follow():launch();
   else if(k===' '||k==='e'){if(Flight.active)Flight.land();else if(HUD.ctxOn)HUD.ctxOn.fn();else guide()}
   else if(Flight.active)return !['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k);
   else if(k==='escape'||k==='b')panel();
   else return false;
   e.preventDefault();return true
 }
 function inspect(){
   const p=G.player,q=current(),a=Flight.data;
   const center=b=>[(b.x+b.w/2)*CSSW/LW,(b.y+b.h/2)*CSSH/LH];
   const points=Object.fromEntries([...G.npcs,...gates()].map(o=>{
     const [x,y]=W2S(o.x,o.y);
     return [o.id,[x*CSSW/LW,(y-(o.to?35*VIEW.z/.85:22))*CSSH/LH]]
   }));
   return {u:p.x*.85,v:p.y*.85*KY,zone:q.id,flying:!!a,auto:!!a?.auto,up:Flight.up,canLand:Flight.canLand,
     points,inTown:CloudRun.inTown,mittens:!!npc('five')?.L.mittens,passing:!!q.passing,
     herbs:CloudRun.herbs,oiled:CloudRun.oiled,
     visits:CloudRun.visits,letter:CloudRun.letter,step:a?.aim?.label||task()[0],fault:!!(KH_FAULT.open||KH_FAULT.n),
     launch:center(formBtn()),map:center(HUD.map),zoom:VIEW.z,view:khSampleChoice(G),screen:SCREEN,
     airZone:a?Flight.airZone(G):'',boundary:!!a?.boundary,
     route:q.road?.length||0,offer:offer?.id||'',tiles:QLand.loaded(),hover:!!(a&&!a.auto),
     faded:QLand.faded(),free:QGeo.free(p.x,p.y),ride:!!G.khRide,reported:CloudRun.reported}
 }
 return {enter,gates,walkTo,clip,begin,tick,walk,cancel,hud,status,locked,nav,panel,show,point,release,tap,key,inspect,floor,state,
   mini:MailMap.mini,region:MailMap.region,save,/* 05:transfer */quest:Sky,guide,events(g){Sky?.events(g)},down(g){cancel();Sky?.down(g)},idle:(g,e)=>Sky?Sky.idle(g,e):true,promote(){}}
})();
return {QL,QLand,Flight,Beast,QGeo,QPts,CloudRun};
