// 第十三盏灯。各任务由可保存的步骤组成，跨层只负责路由，不替玩家交任务。
const QStory=(()=>{
 const s=()=>QL.state, near=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const chapters=['黑芦又亮了','船腹里的钟声','灯下的旧街','倒悬的钟楼','留一盏给回头的人'];
 const names=['同一声哨','空船','绳子在动','伞是谁的','借鱼一尾','水往高处流','倒扣的船','舱外的敲击','哪一盏是真的','借浪开道','石门的背面','灯笼铺','会说话的窗','药铺里的旧账','借钟躲潮','一口会响的井','泉眼下面','换我来提灯','九孔闸下','两长一短'];
 const relics=['漂流瓶','船匠尺','旧航牌','铜舌','龟纹石','灯芯'];
 const places=['芦根旁有一串小气泡','倒扣的船舷后藏着一把尺','绕到灯井后，摸摸旧砖缝','追着钟摆的倒影游','在泉眼的背流处找找','闸轮西侧有一盏熄灭的灯'];
 const doors=[['reed',168,321],['shoal',477,293],['gate',432,202],['bamboo',108,333],['pool',450,255],['altar',437,225]];
 const returnTo=['reed','fog','gate','bamboo','pool','altar'];
 const wells=['千顷芦荡','雾隐岛','沉星古城','黑竹林','龙眠潭','北泽古祭坛'];
 // 每章对应正式服两级的总经验，保留四个主线和两个选做奖励份额。
 const xp=Array.from({length:5},(_,i)=>xpNeed(10+2*i)+xpNeed(11+2*i));
 // 同一轮巡视同时照顾岸边和水下。无需先接任务，切换追踪或离开地图不清空计数。
 const hunts=[
  ['芦荡护渔','reed',12,['reed'],'清开芦根，给船工留条上岸的路。','reed'],
  ['清理浅滩','shoal',12,['shoal','deer'],'赶走异兽，让修船匠平安回村。','deer'],
  ['雾中护航','fog',14,['fog','bay','gate'],'扫清雾灯到石门之间的航路。','gate'],
  ['守住竹桥','bamboo',14,['bamboo','east'],'为送信人开路。','east'],
  ['清扫蛇谷','snake',16,['snake','pool','pass','altar'],'别让蛇群再靠近巡队。','snake']
 ];
 // 行记每区只占一行。两巡分别计数，任一巡结束即可回去推主线。
 const huntKey=i=>(s().extras['hunt'+i]?'huntB':'hunt')+i;
 const tally=i=>clamp(Math.floor(Number(s().flags[huntKey(i)])||0),0,hunts[i][2]);
 function ground(i,second){
   const id=hunts[i][second?5:1];
   const edge=second&&(id==='reed'||id==='snake');
   const pt=edge?(i===0?QL.smooth(id,79,127):QL.smooth(id,616,205)):QL.spawn(id);
   return {id,pt,label:QPts[id].n+(edge?(i===0?'西岸':'东口'):'')}
 }
 function hunt(i){
  const [title,,total,areas,note]=hunts[i],key=huntKey(i),second=!!s().extras['hunt'+i];
  const deep=G.ql.sub&&QDeep.at(G.player.x,G.player.y)===i;
  const {id,pt}=ground(i,second),count=tally(i);
  return {key,n:title+(second?' · 二巡':' · 初巡'),kind:'支线',area:deep?'sub':id,chapter:i,room:i,hunt:true,
   pt:deep?QDeep.point(i):pt,done:!!s().extras[key],
   label:'击退异兽 '+count+'/'+total,
   desc:note+'击退 '+count+'/'+total+' 只。'+areas.map(k=>QPts[k].n).join('、')+'或'+QDeep.names[i]+(i===4?'及'+QDeep.names[5]:'')+'均可。'}
 }
 function huntKill(g,e){
   if(e.sum)return;
   const i=g.ql.sub?Math.min(4,QDeep.at(e.x,e.y)):hunts.findIndex(row=>row[3].includes(QNear(e.x,e.y).id));
   if(i<0)return;
   const key=huntKey(i),count=tally(i)+1;
   if(s().extras[key]||count>hunts[i][2])return;
   s().flags[key]=count;
   if(count===hunts[i][2])extra(key,i,hunt(i).n);
   else if(s().track===key)QL.status();
 }
 // 两处剧情节点做等级提示。旧角色已进入该环节的，仍可把手头的步骤做完。
 function gateLevel(){
  const st=s();
  return !st.part&&st.main===8?14:!st.part&&st.main===16?18:st.main===20?20:0
 }
 function levelTarget(lv,optional=false){
  return {name:lv===20?'前往幽都山':names[s().main],label:lv+' 级继续 · 点此历练',pt:G.player,level:true,fn:()=>{
   const i=clamp(Math.floor((CH.lv-10)/2),0,4),q=hunt(i);
   const actions=[CH.lv%2===1,CH.lv%2===0].map(alt=>{
    const {pt,label}=ground(i,alt);
    return ['去'+label,async()=>{
     const ch=CH;
     if(G.ql.sub&&!await rise())return;
     if(CH===ch&&G?.ql&&!G.ql.sub)camp(pt,label)
    }]
   });
   actions.push(['选做支线',()=>QL.panel('tasks')]);
   if(CH.lv>=18)actions.push(['凶水泽',dungeon]);
   const tip=optional?'也可直接点右上角继续主线。':'';
   dialog(optional?'就近历练 · 可选':lv+' 级继续前行','距 '+(CH.lv+1)+' 级还差 '+num(xpNeed(CH.lv)-CH.xp)+' 经验。'+(q.done?'两巡已完成，可换处自由打怪。':q.n+'，'+q.label+'。')+tip,actions)
  }}
 }
 const canPractice=()=>!s().part&&!s().track&&(s().main===4&&CH.lv<12||s().main===12&&CH.lv<16);
 function camp(pt,label){
  const foe=G.units.filter(e=>e.team===1&&e.alive&&!e.reset&&!e.elite&&near(e,pt)<610)
    .sort((a,b)=>near(a,G.player)-near(b,G.player))[0];
  if(near(G.player,pt)>460||!foe&&near(G.player,pt)>100)return QL.nav(pt,label);
  if(!foe)return toast('异兽正在回游，可在附近开启全自动');
  if(near(G.player,foe)>115)return QL.nav(foe,label,70);
  G.player.pick=G.input.target=foe.id;engage(G,foe,G.player);toast('已锁定'+foe.def.n)
 }
 const part=(area,x,y,label,body,opts={})=>({area,x,y,label,body,...opts});
 const deep=(room,x,y,label,body,opts)=>({...part('sub',x,y,label,body,opts),room});
 const fight=(i,k,l,b,x=-125,y=12)=>deep(i,x,y,l,b,{battle:k});
 const quiz=(a,b,c,correct,wrong)=>({choices:[a,b,c],correct,wrong});
 function steps(i=s().main){
  const f=s().flags;
  switch(i){
   case 0:return [
    part('bridge',236,190,'问巡桥人','昨夜没起风，归舟渡那枝黑芦却一直往北倒。还记得荒原的灯号吗？一长两短是求救，两长一短是平安。湖心那艘夜船，清早就该到了。'),
    s().fac==='seal'?part('seal',363,142,'和贝恩辨哨','哨长把手搭在桥桩上。“一声哨，两道回音。十二个人都过了桥，怎么芦荡里还有人点灯？”'):part('star',611,193,'和屈衡查船票','屈衡翻开夜渡册。“十二个名字，全都画过押。船上却数出十三盏灯。多出来的那盏，是谁提的？”')];
   case 1:return [part('reed',571,135,'查看船上的蚌壳','舱里一滴水也没有。掀开竹席，一枚双环蚌壳压着黑芦。船底一根绳索绷得笔直。'),part('reed',192,281,'辨认水下灯号','船影底下的灯光穿透了浑水。亮了好一会儿，灭了一下，再短促地闪了两次。',quiz('报平安','有人求救','召渡船',1,'波纹打散了灯影。贴近芦根再看，一长、两短。'))];
   case 2:return [
    deep(0,-340,42,'循绳找到船工','一个人被渔网缠在树根上。他指了指身后，赤鱬正沿着网绳游来。',{choice:'bait',options:[['割开渔网迎战','fight'],['抛鱼饵引开它','bait']]}),
    f.bait==='bait'?deep(0,235,165,'把鱼饵放在下游','鱼群追着饵料钻进芦根。你趁机割断了套在船工脚上的绳。'):fight(0,'rescue','挡住赤鱬','赤鱬追着浮筒冲来。先让开它的冲刺，再割开渔网。'),
    deep(0,302,-100,'松开浮筒','浮筒托住了船工。一柄折断的红伞从网里飘了出来。伞柄上打了个鱼尾结。')];
   case 3:return [part('village',290,258,'把断伞交给阿蘅','“小满！”渔娘攥紧伞柄。船工在一旁喘着气说，“是她先把灯留给了我。她说船腹里还有人在敲钟，就又下去了。”')];
   case 4:return [part('shoal',594,216,'借鮯鮯鱼翻沙','沙堆里有东西在响。让鱼尾扫过发光的沙窝，或击退鮯鮯鱼后回来挖。',{mob:'geyu'}),part('shoal',504,205,'捡起铜铃',f.sand?'鱼尾翻开了细沙。铜铃上的双环和船底的蚌壳一模一样。':'用船桨挖开松动的泥沙。里面是一枚双环铜铃，铃绳朝白鹿坡的方向飘去。')];
   case 5:return [part('deer',314,228,'跟着夫诸的蹄印','几枚蹄印消失在岩缝里。把铜铃垂下去，铃绳偏向右侧，石槽却把水往左引。'),part('deer',550,258,'转开石槽','铃绳指向右岸的泄水口。该把水引向哪里？',quiz('堵住两侧','引向左侧','引向右侧',2,'水涌了回来。让石槽顺着铃绳的方向。'))];
   case 6:return [deep(1,-272,-92,'游进破舷','倒扣的船里传来敲击声。一根绳子通向货舱，另一根连着舱门。货箱间夹着一封没有寄出的家书。',{choice:'cargo',options:[['抛货平息急流','drop'],['保货，绕行侧舷','keep']]}),deep(1,f.cargo==='drop'?146:311,f.cargo==='drop'?25:174,'扳开舱门',f.cargo==='drop'?'货箱随水漂了出去，舱里终于静了。隔板后有人气若游丝地说，快去船尾。':'船身倾斜，你贴着破舷护住了货箱。隔板后的人在拼命拍船尾。')];
   case 7:return [fight(1,'wreck','救出修船匠','何罗鱼缠住了船板。游到泄水窗把它逼开，趁它松手时反击。'),deep(1,347,-67,'带船匠出舱','船匠把一枚船票递给你。“救我的姑娘去了雾隐岛。听雨村的船我来修，往后你们过湖就容易了。”')];
   case 8:return [part('fog',410,174,'转动灯罩','守灯人把一盏灯举向雾中。两道光落在远处，一道纹丝不动，另一道随着波纹轻轻晃动。',quiz('跟静止的光','跟晃动的光','熄灭两盏灯',1,'雾会把光留在原地。水底的真灯会随波摇动。'))];
   case 9:return [part('bay',575,188,'引水马撞断桅杆','引导水马向断桅冲撞，锁定方向后横游。若提前击败水马，用残锚绞盘开路。',{mob:'shuima'}),part('bay',432,198,f.mast?'穿过断桅':'绞起残锚','桅杆下露出了双环门。水路通向沉星古城的另一面，城中的云纹盘也能下潜。')];
   case 10:return [deep(2,-303,63,'推开双环门','石门背后的内环刻着鱼，外环刻着浪。拨动外环，古城上方的石盘应声而开。以后可以从两边来往。')];
   case 11:return [fight(2,'pearl','引珠破锁','灯笼铺的锁生了锈。可以打断吐珠，也可以游到锁前，待珠子锁定后横移，让它撞开门。'),deep(2,263,-126,f.brokenLock?'进入灯笼铺':'撬开店门',(f.brokenLock?'门锁已碎。':'你用船钩撬开了最后一枚锁扣。')+'灯下挂着一块旧木牌，正面是小满的名字，反面写着“第十三张船票，不卖”。')];
   case 12:return [deep(2,-252,-173,'看窗灯辨方向','三扇窗依次亮了。左窗闪两长一短，中窗忽明忽暗，右窗一长两短。哪边的人还在等你？',quiz('左窗','中窗','右窗',2,'鱼群扑过来，整排窗都暗了一瞬。求救的灯只亮一长两短。'))];
   case 13:return [
    deep(2,-201,15,'找出一条通路','街心涌起浑水。沿暗渠能从药铺后窗进，去北面开泄水口则能走正街。',{choice:'street',options:[['绕暗渠','tunnel'],['排水走正街','road']]}),
    f.street==='tunnel'?deep(2,-602,206,'沿墙找暗渠','几条银鱼正从石墙底下往南游。石砖上有三道深深的指痕。'):deep(2,-428,-390,'转动泄水轮','铁轮旁刻着两道水痕。闸板已经卡在最上方，泥沙继续朝主街涌去。',quiz('向下压闸板','继续提升','把铁轮卡住',0,'先截住上游浑水，再去开下游的泄水口。')),
    f.street==='tunnel'?deep(2,402,391,'沿鱼群穿过后巷','一只小手从木窗缝中探出，指了指压在窗上的门栓。'):deep(2,425,-386,'提起下游木闸','积水卷着沙砾退去，正街重新露出了石阶。'),
    deep(2,f.street==='tunnel'?615:182,f.street==='tunnel'?192:50,f.street==='tunnel'?'推开药铺后窗':'从正街进入药铺','徒弟递来一册水渍斑斑的名簿。“每趟船都空一张票，留给最后一个回头找人的掌灯人。这回轮到了小满。”'),deep(2,-306,156,'护送徒弟到灯井','徒弟指了指头顶的钟影。“穿过钟楼，从井里出去。有人在竹林等她的消息。”')];
   case 14:return [fight(3,'bell','借钟躲潮','沉钟被倒吊在廊下。巨槌抬起时，游进亮起的青色安全圈。小鱼会扑向引路灯，记得回身照看。'),deep(3,308,81,'打开竹林侧井','头顶有阵竹哨。移开石盖，一段井绳垂了下来。')];
   case 15:return [part('bamboo',285,206,'找到送信人','“小满还活着！她在龙眠泉窟守闸，得有人接她的灯。”你托他把口信捎回听雨村。'),part('bamboo',104,324,'沿井绳下潜','从钟楼西廊可以一直游到泉窟。也可以挑战龙眠潭的镇渊，打通一条直达的近路。')];
   case 16:return [deep(4,-306,-133,'逆流找碎星','细小的星屑不停往回打转。沿着背流的石壁游过去，石壁后面有一个抱灯的身影。'),deep(4,212,-105,'接住小满的手','“船工回家了么？”她问。你点点头。她这才松开攥得发白的手。“那你替我提一会儿灯，好不好？”')];
   case 17:return [fight(4,'escort','守住引路灯','鳞兽借泉流追来。拦住它，护送小满游进安全的灯井。'),deep(4,316,95,'把下一只浮标推入缓流','浮标卡住裂口，追兵被拦在另一侧。小满已经游进灯井，闸门里却传来九声婴啼。')];
   case 18:return [fight(5,'eel','挑战守闸鳗','游进青圈能躲开冲流。鱼群涌来时，守住引路灯。巨鳗冲撞前把它引向闸链，锁定后再横游。'),deep(5,210,-114,'封住碎星裂口',(f.brokenChain?'闸链已经断开。':'你扳下残存的铁闸。')+'九道影子掠过水底，消失在古祭坛背后。远处有盏灯在等你的回音。')];
   case 19:return [part('altar',432,200,'点灯报平安','十二艘小船在北岸等你。归舟渡学过的灯语，最后再用一次。确认所有人平安。',{signal:true})];
   default:return [];
  }
 }
 function current(){return steps()[s().part]}
 const at=(z)=>z.area==='sub'?QDeep.point(z.room,z.x,z.y):QL.smooth(z.area,z.x,z.y);
 const port=(i)=>{const [id,x,y]=doors[i];return QL.smooth(id,x,y)};
 const room=()=>QDeep.at(G.player.x,G.player.y);
 const inBattle=()=>G.ql.sub&&QTide.active(G);
 const light=(a,t=0)=>a.map((n,i)=>'<i class="qsbar '+(n==='长'?'long':'')+(i<t?' lit':'')+'"></i>').join('');
 // 没带动作的选项就是先离开，压暗排在最后。都有动作时另补一个「稍后」。
 function dialog(title,body,choices,decor=''){
  QL.cancel();
  const shot=Tale.view(G);PAUSED=true;uiShow('ql');
  const el=$('#s-ql'),kind=more().find(a=>a.n===title)?.kind||(current()?.label===title?'主线':'见闻');
  const button=([label,fn],i)=>'<button class="'+(fn?'':'ktLater')+'" data-choice="'+i+'">'+esc(label)+'</button>';
  const rows=choices.map((c,i)=>[c,i]),leave=rows.filter(([c])=>!c[1]);
  Tale.box(el,{title,seal:kind,place:G.ql.sub?QDeep.names[room()]:QPts[G.ql.id].n,body,decor,
   buttons:rows.filter(([c])=>c[1]).concat(leave).map(([c,i])=>button(c,i)).join('')+(leave.length?'':button(['稍后'],-1))},shot);
  khKeepRolling(()=>{el.onclick=null;QL.close()});
  el.onclick=e=>{const k=e.target.closest('[data-choice]')?.dataset.choice;if(k===undefined)return;el.onclick=null;QL.close();choices[k]?.[1]?.()};
 }
 function lightCode(a=[]){
  const add=k=>{
   a.push(k);
   if(a.length<3)return lightCode(a);
   if(a.join('')==='长长短'){complete();ending()}
   else dialog('灯火还在等你','远处的船没有回应。先发两次长光，再发一次短光。',[['重新点灯',()=>lightCode()]])
  };
  dialog('两长一短',a.length?'已发出　'+a.join(' · '):current().body,[['长光',()=>add('长')],['短光',()=>add('短')],['重来',()=>lightCode()]],'<div class="qsignal">'+light(['长','长','短'],a.length)+'</div>')
 }
 function ending(){
  dialog('第十三盏灯','十二艘船逐盏亮起，小满在母亲的摊前挂起了第十三盏。九婴退入凶水泽。北去的船，明早启程。'+(CH.lv<20?' 自由狩猎、探索或去凶水泽升到 20 级。':' 青岚泽的旅程告一段落。'),[['回听雨村',()=>QL.jump('village')],['翻阅行记',()=>QL.panel('journal')]],'<div class="qsignal">'+light(['长','长','短'],3)+'</div>')
 }
 function grant(v,n){
  let left=-CH.xp;
  for(let lv=CH.lv;lv<20;lv++)left+=xpNeed(lv);
  const a=gainXp(CH,Math.max(0,Math.min(left,v)));CH.gold+=12;CH.pot=Math.min(POT_MAX,CH.pot+1);G.player.pot=CH.pot;
  if(a.up)onLevelUp();
  if(!a.up)toast(n+(a.v?'　经验 +'+num(a.v):'　金币 +12'));
  QL.status();QL.save()
 }
 function complete(){
  const st=s(),i=st.main;
  if(i>=20)return;
  st.part++;QL.cancel();
  if(st.part<steps().length){QL.status();QL.save();toast('下一步 · '+current().label);return}
  st.part=0;st.main++;st.track='';
  if(i===0)st.done.bridge=true;
  if(i===7)st.visits.fog=true;
  if(i===10)st.visits.gate=true;
  if(i===14)st.visits.bamboo=true;
  if(i===19)st.visits.altar=true;
  const j=Math.floor(i/4),main=Math.round(xp[j]*.4);
  const gift=main%4>i%4?1:0;
  grant(Math.floor(main/4)+gift,'完成 · '+names[i]);
  if(i%4===3&&CH.lv<=20){
   const gear=[];
   for(const slot of ['weapon',['feet','hands','head','chest','legs'][j]]){
    const id=greenFor(CH.cls,slot,tierOf(CH.lv));
    if(ITEM[id]&&CH.eq[slot]!==id&&!CH.bag.includes(id)&&mayEquip(CH,ITEM[id])){
      const n=CH.bag.length;
      if(khQuestStore(CH,id,"青岚泽 · 任务奖励")==='bag'&&khSingleUp(CH,id)&&ITEM[CH.eq[slot]]?.q<=1&&!khFitProtected(CH,CH.eq[slot])&&equip(CH,n,slot))gear.push(ITEM[id].n);
    }
   }
   if(gear.length){syncHero();st.flags.latestGear=gear.join('、');toast('已换上 · '+st.flags.latestGear)}
   QL.save()
  }
  if(canPractice())toast('可就近历练，也可继续主线');
  if(i===2||i===7||i===14||i===18)toast('灯井已亮 · 点右侧任务上浮')
 }
 function extra(key,chapter,n){
  const st=s();
  if(st.extras[key])return;
  st.extras[key]=true;if(st.track===key){st.track='';QL.cancel()}
  // 每章两份任选奖励，溢出的发现可补先前错过的份额。
  let slot=chapter*2;
  if(st.xpSlots[slot])slot++;
  if(st.xpSlots[slot])slot=Array.from({length:10},(_,k)=>k).find(k=>!st.xpSlots[k]&&k<=2*Math.max(chapter,Math.floor(st.main/4))+1);
  let v=0;
  if(slot!==undefined){
   st.xpSlots[slot]=key;
   const a=xp[slot>>1],b=Math.round(a*.2);
   v=slot%2?Math.ceil(b/2):Math.floor(b/2)
  }
  grant(v,n)
 }
 function won(k){
  if(k==='anchor'){extra('anchor',2,'断桅客 · 墨色气泡');return}
  if(current()?.battle===k)complete()
 }
 function events(g){
  for(const e of g.ev){
   if(e.k!=='kill')continue;
   huntKill(g,e);
   if(g.ql.sub)continue;
   if(e.mob==='geyu'||e.mob==='shuima'){
    s().flags[e.mob]=true;
    if(current()?.mob===e.mob)complete()
   }
  }
 }
 function act(){
  const st=s(),a=current();if(!a)return;
  const id=st.main,partId=st.part;
  const next=()=>{if(st.main===id&&st.part===partId)complete()};
  if(a.signal)return lightCode();
  if(a.mob){
   if(st.flags[a.mob])return next();
   const e=quarry(a);
   if(!e)return toast('稍等片刻，异兽正在回游');
   return dialog(a.label,a.body,[['迎战',()=>{G.player.pick=G.input.target=e.id;engage(G,e,G.player);toast('点技能攻击，也可切换全自动')}],['观察地形']])
  }
  if(a.battle)return dialog(a.label,a.body,[['开始战斗',()=>QTide.start(G,a.battle)],['准备一下']]);
  if(a.choice)return dialog(a.label,a.body,a.options.map(([n,v])=>[n,()=>{st.flags[a.choice]=v;next()}]));
  if(a.choices)return dialog(a.label,a.body,a.choices.map((k,i)=>[k,i===a.correct?next:()=>dialog('再试一次',a.wrong,[['重新观察',act]])]));
  const after=st.part===steps().length-1;
  const answer=['记住灯号','循绳而下','放开浮筒','去找铜铃','收好铜铃','转开水槽','推门入舱','扶他上岸','记下方位','穿过断桅','转开石锁','取下木牌','推开窗户','送他上浮','打开侧井','沿井绳下潜','接过灯','推开浮标','合闸'];
  dialog(a.label,a.body,[[after?answer[id]||'继续':id===0?'去核实人数':'继续',next]])
 }
 function more(){
  const o=s().extras,extraList=hunts.map((_,i)=>hunt(i)).concat(QWild.list());
  relics.forEach((n,i)=>extraList.push({key:'find'+i,kind:'秘藏',chapter:[0,1,2,3,4,4][i],area:'sub',room:i,pt:QDeep.point(i,i%2?-393:371,i%3===0?-249:239),n,desc:places[i]+'。',done:!!o['find'+i]}));
  extraList.push({key:'anchor',kind:'精英',n:'断桅客',area:'sub',room:2,pt:QDeep.point(2,-158,-136),chapter:2,desc:'拉动锚链，击破巨型何罗鱼的锚腕。首胜解锁墨色气泡。',done:!!o.anchor});
  if(relics.every((_,i)=>o['find'+i]))extraList.push({key:'lamp',kind:'秘藏',n:'掌灯人的航图',area:'village',chapter:4,pt:QL.smooth('village',290,258),desc:'把六件旧物交给阿蘅，复原旧航图，领取随身船灯。',done:!!o.lamp});
  return extraList
 }
 function optional(it){
  if(it.done)return;
  if(it.hunt)return camp(it.pt,it.n);
  if(it.key==='anchor')return dialog(it.n,it.desc,[['拉动锚链',()=>{s().track=it.key;QTide.start(G,'anchor')}],['暂且离开']]);
  if(it.kind==='秘藏')return dialog(it.n,it.key==='lamp'?'六件旧物拼出一幅从暗渠到水闸的航图。阿蘅把船灯递过来。以后它会陪你渡过每一条河。':it.desc+'你伸手拂去淤泥，拾起了'+it.n+'。集齐六件后，回听雨村找阿蘅。',[[it.key==='lamp'?'挂起船灯':'收好旧物',()=>extra(it.key,it.chapter,it.n)]]);
  QWild.act(it.key)
 }
 function dungeon(){
  if(CH.lv<18)return toast('凶水泽在 18 级开放');
  if(QL.locked())return toast('先脱离战斗');
  const pt=QL.smooth('altar',410,180);
  if(G.ql.sub&&room()===5)return rise();
  if(G.ql.sub||near(pt,G.player)>160){
   if(s().visits.altar)return QL.jump('altar');
   if(G.ql.sub)return rise();
   return QL.nav(pt,'北泽古祭坛')
  }
  dialog('五人本 · 凶水泽','沿着九道水影穿过古祭坛，与四位本地同伴讨伐九婴。推荐 20 级。默认全自动，左上角切换，右上角退出。再进时接着上次打，野外主线可以独立完成。',[['进入凶水泽',()=>{QL.save();QFerry.enter()}],['稍后再去']])
 }
 function track(key){
  if(inBattle())return toast('结束本场战斗后再换目标');
  const follow=()=>{s().track=key||'';QL.cancel();QL.status();QL.save();guide()};
  if(key==='w_zhenyuan'&&!s().mates&&!QL.locked()){
   return dialog('龙眠潭 · 镇渊','这只龙龟会同时唤出两口涌泉。建议结伴挑战，获胜后可从潭底直达泉窟。独行也可以从钟楼西廊进入泉窟。',[['邀请同伴',()=>{s().mates=true;s().mateClass=CH.cls==='priest'?'warrior':'priest';QL.setup(G.ql.id,{x:G.player.x,y:G.player.y});follow()}],['独自挑战',follow]])
  }
  follow()
 }
 function quarry(a){return !G.ql.sub&&G.units.find(e=>e.alive&&e.mob===a.mob&&near(e,QPts[a.area])<810)}
 function entry(i){
  if(i===3&&s().main<15)return doors[2];
  if(i===5&&s().main<18)return doors[2];
  if(i===2&&s().main===10)return ['bay',432,198];
  if(i===4&&!s().extras.w_zhenyuan)return doors[s().main>=15?3:2];
  return doors[i]
 }
 function target(){
  const st=s(),side=st.track&&more().find(o=>o.key===st.track&&!o.done);
  if(!side&&CH.lv<gateLevel())return levelTarget(gateLevel());
  const a=side||current();
  if(!a)return null;
  const label=side?side.key.startsWith('w_')?QWild.hint(side.key):side.label||side.n:a.label;
  const name=side?side.n:names[st.main],actor=side?()=>optional(side):act;
  const deep=a.area==='sub';
  if(deep!==G.ql.sub){
   if(!deep)return {name,label:'浮出 · '+wells[room()],pt:G.player,fn:rise,transfer:true};
   const [id,x,y]=entry(a.room),i=id==='gate'?2:a.room===4&&id==='bamboo'?(st.main<15?2:3):a.room;
   const pt=QL.smooth(id,x,y);
   return {name,label:'潜入'+QDeep.names[i],where:QPts[id].n,pt,fn:()=>dive(i),transfer:true}
  }
  const mob=a.mob&&quarry(a);
  const pt=side?side.pt:mob||at(a),where=deep?QDeep.names[a.room]:QPts[a.area].n;
  return {name,pt,label,where,fn:actor,active:!!(mob||pt?.team===1),side:!!side}
 }
 function dive(i){
  if(QL.locked())return toast('脱离战斗后才能潜水');
  QL.cancel();QL.save();QL.jump('sub',QDeep.point(i,-210,62))
 }
 function well(i){
  if(s().depths[i])return dive(i);
  if(G.ql.sub)return QL.nav(QDeep.point(i),QDeep.names[i]);
  const [id,x,y]=entry(i),p=QL.smooth(id,x,y),r=id==='gate'?2:i===4&&id==='bamboo'?3:i;
  if(near(G.player,p)<105)return dive(r);
  QL.nav(p,QPts[id].n+'潜口')
 }
 function rise(){
  if(!G.ql.sub)return;
  if(QL.locked())return toast('战斗中可从行记撤回');
  const id=returnTo[room()];
  QL.cancel();QL.save();return QL.jump(id)
 }
 function withdraw(){
  if(!G.player.alive)return;
  dialog('放弃这场战斗？','保留已经完成的任务，当前战斗重置。',[['撤到安全处',()=>{
    if(G.ql.sub)QTide.stop(G);
    const id=G.ql.sub?returnTo[room()]:'village';QL.jump(id)
  }],['继续战斗']])
 }
 // 泽里的 AI 旅人只有名字、职业和一句去向，没有等级、经验和装备，头像框就不写那几行。邀请仍是换上同职业的同伴。
 let guest='';
 function folk(n){
  const name=n.n.split(' · ')[0],job=QClasses[n.recruit],here=QPts[n.home].n;
  const mate=()=>!!s().mates&&s().mateClass===n.recruit&&(!guest||guest===n.id);
  const lines=[n.goal,'我是'+job+'，可以陪你探索和作战。','我就在'+here+'，想好了再来找我。'].filter(Boolean);
  let said=-1;
  return {id:n.id,name,cls:job,line:n.goal||'',look:()=>n.L,pos:()=>[n.x,n.y],alive:()=>!!G?.npcs?.includes(n),
   act:()=>'在'+here,rows:()=>[['所在',here,1],['邀请后','可以陪你探索和作战',1]],mate,
   why:()=>QL.locked()?'战斗中':'',label:()=>mate()?'结束同行':'邀请同行',
   join(){
    if(QL.locked())return toast('等待双方脱战再邀请');
    const out=mate(),{x,y}=G.player,info=MateCard.info;
    s().mates=!out;s().mateClass=out?'':n.recruit;guest=out?'':n.id;
    QL.cancel();QL.setup(G.ql.id,{x,y});toast(name+(out?'已离队':'加入了队伍'));
    // 换同伴会重铺一遍野外，人还站在原处，头像框接着用。
    const again=G.npcs.find(a=>a.id===n.id);if(again)MateCard.open(folk(again),info)
   },
   talk(){n.face=G.player.x<n.x?PI:0;said=(said+1)%lines.length;return lines[said]}}
 }
 function meet(p){
  if(G.ql.sub)return false;
  const z=VIEW.z,n=G.npcs.filter(n=>n.recruit).map(n=>[n,...W2S(n.x,n.y)]).filter(([,x,y])=>Math.abs(p.x-x)<=28&&p.y<=y+10&&p.y>=y-88*z)
    .sort((a,b)=>Math.hypot(p.x-a[1],p.y-a[2]+36)-Math.hypot(p.x-b[1],p.y-b[2]+36))[0]?.[0];
  if(!n)return false;
  sfx('click',.5);MateCard.open(folk(n));return true
 }
 function spawn(g){
  if(!g.ql.sub){
   const goals={bridge:'我在等船，准备去芦荡救人。',village:'听说有人在水下旧街找到了灯笼铺。',altar:'我准备守住古祭坛，拦住逃出水闸的异兽。'};
   for(const n of g.npcs)if(n.n.endsWith(' · AI')){
     n.recruit=QFolk[n.home][Number(n.id.split('_')[1])][3];n.goal=goals[n.home];n.mark='＋'
   }
  }
  if(!g.ql.sub&&s().main>=19){
    const p=QL.smooth('village',350,271);
    g.npcs.push({...p,id:'xiaoman',home:'village',n:'小满',face:0,ph:2,L:mkLook('mage','human','seal',0),mark:'…'})
  }
 }
 // 石门等狭窄地形可能把全自动留在同一处。只在地表练级和巡猎中就近换位。
 // 不从地面下潜，不跨分区，不干预手动、对话、在途或已接战的角色。
 function resumeHunt(g){
  const p=g.player,q=g.ql,st=s(),o=g.autoOpt;
  const hunting=st.track?/^huntB?[0-4]$/.test(st.track):canPractice()||gateLevel()>CH.lv;
  if(!g.auto||!o||o.hold||q.sub||q.road||g.manual||!p.alive||p.pick||p.cast||p.stun>0||
     p.hp<p.hpMax*.85||!hunting||SCREEN!=='play'||QL.locked()){
    q.huntWait=null;return
  }
  const last=q.huntWait;
  if(!last||last.id!==q.id||last.kills!==CH.kills||near(p,last)>65){
    q.huntWait={x:p.x,y:p.y,id:q.id,kills:CH.kills,at:g.t};return
  }
  if(g.t-last.at<45)return;
  last.at=g.t;
  const targets=g.units.filter(e=>e.alive&&e.team===1&&!e.reset&&!e.elite&&!e.sumBy&&
    e.lv<=p.lv+2&&e.lv>=p.lv-2&&near(p,e)>85&&Math.hypot(e.x-o.ax,e.y-o.ay)<=o.r&&
    QNear(e.x,e.y).id===q.id).sort((a,b)=>near(p,a)-near(p,b));
  const candidates=targets.slice(0,4);
  for(const e of candidates){
    if(!QGeo.clear(p.x,p.y,e.x,e.y)&&!QGeo.path(p.x,p.y,e.x,e.y).length)continue;
    QL.nav(e,'附近的'+e.def.n,65);
    if(q.road)return
  }
  // 贴墙时脚点可能接不上寻路网格。只沿直通的短路走出一格，交还全自动选怪。
  if(!candidates.length)return;
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4,x=p.x+32*Math.cos(a),y=p.y+32*Math.sin(a);
    if(Math.hypot(x-o.ax,y-o.ay)>o.r||QNear(x,y).id!==q.id||!QGeo.clear(p.x,p.y,x,y))continue;
    if(!candidates.some(e=>QGeo.path(x,y,e.x,e.y).length))continue;
    QL.nav({x,y},'绕开障碍',6);
    if(q.road)return
  }
 }
 function tick(g){
  if(g.tick%30===0)resumeHunt(g);
  if(!g.player.alive)return;
  const st=s(),p=g.player;
  if(!g.ql.sub&&(st.main===4||st.main===9)&&!st.part){
    const a=current(),obj=QL.smooth(a.area,...(a.mob==='geyu'?[504,205]:[432,198]));
    for(const z of g.zones){
      if(g.byId[z.s]?.mob===a.mob&&z.t<=TICK*1.6&&inZone(z,obj.x,obj.y,12)){
        st.flags[a.mob==='geyu'?'sand':'mast']=true;complete();break
      }
    }
  }
  if(g.ql.sub&&(st.main===13&&st.part===4||st.main===17)){
    const a=g.ql.rescued;
    if(!a){const k={x:p.x,y:p.y};
      g.ql.rescued={...k,n:st.main===13?'船匠学徒':'小满',id:'rescue',face:0,ph:1,L:mkLook('mage','human','seal',0),mark:'…'};g.npcs.push(g.ql.rescued)
    }else if(near(p,a)>84){
      const n=near(p,a),d=Math.min(n-76,195*TICK);a.face=p.x<a.x?Math.PI:0;
      let aim=p;
      if(!QDeep.clear(a.x,a.y,p.x,p.y)){
        if(!a.route||g.t>a.until){a.route=QDeep.path(a.x,a.y,p.x,p.y);a.until=g.t+.4}
        while(a.route.length&&near(a,a.route[0])<8)a.route.shift();
        if(a.route.length)aim=a.route[0]
      }
      const len=Math.max(1,near(aim,a));
      Object.assign(a,QDeep.move(a.x,a.y,(aim.x-a.x)/len*d,(aim.y-a.y)/len*d))
    }
  }else if(g.ql.rescued){g.npcs=g.npcs.filter(n=>n!==g.ql.rescued);g.ql.rescued=null}
 }
 function hud(t=target()){
  const q=G.ql,st=s(),p=G.player;
  HUD.xp=CH.lv>=LV_CAP?null:{fr:CH.xp/xpNeed(CH.lv)};HUD.dotMenu=hasDot();
  const a=q.dest||(t?.level?null:t?.pt);
  HUD.mark=a?[a.x,a.y]:null;
  HUD.track=q.road?[{txt:'前往 · '+q.routeLabel},{txt:'推摇杆停止寻路'}]:inBattle()?[{txt:'激战 · '+QTide.target(G,inBattle())?.def.n},{txt:'点此锁定首领'}]:t?[{txt:(t.side?'◆ ':'◇ ')+t.name},{txt:near(t.pt,p)<110||!t.where?t.label:t.where+' · 点此前往'}]:[{txt:'✓ 第十三盏灯',done:true},{txt:CH.lv>=20?'前往幽都山':'行记 · 继续探索'}]
 }
 function status(){
  const p=G.player,st=s(),q=G.ql,t=target();
  const prev=HUD.ctxOn;
  hud(t);HUD.ctxOn=null;q.task=t;
  if(!p.alive||inBattle())return;
  const button=(label,fn)=>{HUD.ctxOn={s:label,fn:()=>{QL.cancel();fn()}}};
  if(t&&!t.level&&near(p,t.pt)<=(t.active?113:106)&&(!t.transfer||!QL.locked())){
   if(t.active&&t.pt.combat)return;
   if(!t.active&&QL.locked())return;
   return button(t.label,t.fn)
  }
  if(q.road||QL.locked())return;
  if(!q.sub){
   if(q.id==='altar'&&CH.lv>=18&&near(p,QPts.altar)<179)return button('五人本 · 凶水泽',dungeon);
   for(let i=0;i<6;i++){
    if(i===4&&!st.extras.w_zhenyuan||i===3&&st.main<15||i===5&&st.main<18)continue;
    if(near(p,port(i))<90)return button('潜入'+QDeep.names[i],()=>dive(i))
   }
   if(st.main>=8&&(q.id==='village'||q.id==='fog')&&near(p,QL.spawn(q.id))<105){
    const dest=q.id==='fog'?'village':'fog';return button('乘船去'+QPts[dest].n,()=>QL.jump(dest))
   }
  }else{
   const found=more().find(a=>!a.done&&(a.kind==='秘藏'||a.key==='anchor')&&a.area==='sub'&&near(p,a.pt)<80);
   if(found)return button(found.n,()=>optional(found))
  }
  const local=QWild.nearby();
  if(local)return button(local.n,()=>optional(local));
  if(!q.sub){
   const friend=G.npcs.find(n=>n.recruit&&near(p,n)<93);
   if(friend)return button('邀请 · '+friend.n.split(' · ')[0],()=>MateCard.open(folk(friend),true));
   if(st.main===20&&q.id==='village'&&near(p,QL.smooth('village',360,271))<108)return button('和小满说话',()=>dialog('夜船又开了','“以后每次夜渡，都要把第十三张票空出来。”小满在摊前挂起一盏灯，朝你眨了眨眼。',[['明天见']]))
  }
  if(canPractice())return button('就近历练',levelTarget(st.main===4?12:16,true).fn);
  if(q.sub&&t&&!t.level&&!t.transfer)return button('寻路 · '+t.label,guide);
  if(q.sub)return button('浮出 · '+wells[room()],rise);
  HUD.ctxOn=prev?.keepGather?.(G)||null
 }
 function guide(){
  if(G.ql.road){QL.cancel();QL.status();return}
  if(inBattle()){const e=QTide.target(G,inBattle());if(e)G.player.pick=G.input.target=e.id;return}
  const t=target();if(!t)return CH.lv>=20?WorldAtlas.open():QL.panel('journal');
  if(!G.player.alive)return;
  if(QL.locked()&&!t.active){
   const foe=G.units.find(e=>e.team===1&&e.alive&&e.combat&&!e.reset);
   if(foe)G.player.pick=G.input.target=foe.id;
   return toast('先解决身边的敌人')
  }
  if(near(t.pt,G.player)<=(t.active?111:102))return t.fn();
  QL.nav(t.pt,t.where||t.label,t.active?83:46)
 }
 function beacon(c,pt,r,color,gem=true){
  const [x,y]=W2S(pt.x,pt.y);if(x<-55||x>LW+55||y<-32||y>LH+78)return;
  c.save();c.translate(x,y);const t=.5+.5*Math.sin(G.t*3);
  c.strokeStyle=color;c.lineWidth=1.6;c.fillStyle=color+'33';c.beginPath();
  c.ellipse(0,0,r+t*3,r*.46+t,0,0,Math.PI*2);c.fill();c.stroke();
  if(gem){c.translate(0,-35-5*t);c.fillStyle=color;c.rotate(Math.PI/4);c.fillRect(-5,-5,10,10);c.fillStyle='#104448';c.fillRect(-2,-2,4,4)}
  c.restore()
 }
 function floor(c,g){
  const q=g.ql,st=s(),p=g.player;
  if(!inBattle()){
   const t=q.task;
   if(t&&t.pt!==p)beacon(c,t.pt,20,t.side?'#86fff3':'#ffdd7b',!t.active);
   if(q.sub){
    const i=room();
    if(!st.extras['find'+i])beacon(c,QDeep.point(i,i%2?-393:371,i%3===0?-249:239),8,'#9afaff');
    if(i===2){
     const ph=g.t%4,light=st.main>=19;
     for(const [j,dx] of [-392,-247,-102].entries()){
       const a=QDeep.point(2,dx,-348),[x,y]=W2S(a.x,a.y);
       if(ph<.95||ph>1.28&&ph<(light||j===0?2.26:1.62)||ph>2.62&&ph<2.94||j===1&&!light&&Math.sin(g.t*4)>.22)drawLamp(c,x,y)
     }
     if(st.main===13&&!st.flags.street){
      c.save();for(let j=0;j<18;j++){const a=QDeep.point(2,-243+(g.t*107+j*103)%533,Math.sin(g.t+j)*39);const [x,y]=W2S(a.x,a.y);c.fillStyle='#9f864235';c.beginPath();c.ellipse(x,y,34,19,0,0,Math.PI*2);c.fill()}c.restore()
     }
    }
    if(i===0&&st.main===2){
     const a=QDeep.point(0,-340,42),[x,y]=W2S(a.x,a.y);c.save();c.translate(x,y);
     c.beginPath();c.moveTo(-95,-255);c.bezierCurveTo(65,-192,-70,-112,0,-12);c.strokeStyle='#482d1e';c.lineWidth=5;c.stroke();c.strokeStyle='#e8bf76';c.lineWidth=2;c.stroke();
     if(st.part===0){drawHuman(c,0,0,mkLook('rogue','human','seal',0),{passive:true,s:.8,a:0,walk:0,mv:0,t:g.t,act:''});c.strokeStyle='#d7ce9b';c.lineWidth=1;for(let k=-3;k<=3;k++){c.beginPath();c.moveTo(k*6,-35);c.lineTo(-k*6+6,0);c.stroke()}}
     c.restore()
    }
    if(i===2&&!st.extras.anchor)beacon(c,QDeep.point(2,-158,-136),11,'#ff956b');
   }else{
    if(st.part===0&&(st.main===4||st.main===9))beacon(c,st.main===4?QL.smooth('shoal',504,205):QL.smooth('bay',432,198),26,'#80ffe1',false);
    if(q.id==='village'&&st.main>=19){const a=QL.smooth('village',391,262);drawLamp(c,...W2S(a.x,a.y))}
    if(q.id==='reed'&&st.main<3||q.id==='altar'&&st.main>=19){
      const a=st.main<3?port(0):QL.smooth('altar',432,197);
      const [x,y]=W2S(a.x,a.y),f=g.t%4;
      if(f<1||f>1.3&&f<(st.main<3?1.63:2.3)||f>2.6&&f<2.95)drawLamp(c,x-24,y-9)
    }
   }
  }
 }
 function drawLamp(c,x,y){
   c.save();c.translate(x,y+2*Math.sin(G.t*2));const gl=c.createRadialGradient(0,0,1,0,0,26);gl.addColorStop(0,'#ffdc75b5');gl.addColorStop(1,'#ffaa2800');c.fillStyle=gl;c.fillRect(-26,-26,52,52);
   c.fillStyle='#ffe8a1';c.beginPath();c.ellipse(0,0,5,8,0,0,Math.PI*2);c.fill();c.fillStyle='#a8733c';c.fillRect(-5,-8,10,2);c.fillRect(-5,6,10,2);c.restore()
 }
 function show(c,g){
   const st=s(),p=g.player;
   if(st.extras.lamp||st.extras.anchor&&g.ql.sub){
    const [x,y]=W2S(p.x,p.y);if(st.extras.lamp)drawLamp(c,x+29,y-18);
    if(st.extras.anchor&&g.ql.sub){c.save();c.strokeStyle='#a598ff';c.fillStyle='#343359b5';for(let i=0;i<7;i++){
      const f=(g.t*.55+i/7)%1;c.globalAlpha=1-f;c.beginPath();c.arc(x-20+Math.sin(i+g.t*3)*8,y-10-f*54,2+i%3,0,Math.PI*2);c.fill();c.stroke()}c.restore()}
   }
 }
 return {dungeon,ground,current,steps,names,chapters,xp,relics,wells,room,more,track,won,extra,dialog,tick,spawn,events,target,guide,hud,status,floor,show,rise,well,withdraw,meet}
})();
