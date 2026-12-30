/* 消失的河流 · 每个路段的脚点独立，额外步骤和战斗不再发第二份经验。
 * 原存档依然使用 0..20 的节点编号。只记录选项、已完成的动作和本波击杀，不序列化战场引用。 */
function Basin8(d,{main,offset,near,home,seal,first,rescue,trace}){
 const s=d.state.story,p=d.p,W='waste',R=s.basin8||(s.basin8={done:{},flags:{},wins:{}}),D=R.done,C=R.flags;
 const pos=(x,y)=>DT.snap(W,x*1.5,y*1.5),via=(k,x,y)=>offset(home,k,x,y);
 const clue=(at,title,label,body,answer='记下线索',bad='',why='',kind='page')=>({at,title,label,body,answer,bad,why,kind});
 const person=(at,title,label,body,answer,bad,why)=>clue(at,title,label,body,answer,bad,why,'npc');
 const either=(at,title,label,body,left,right,key)=>({...person(at,title,label,body,left,right),key});
 const team=(at,title,lv,groups,desc)=>({at,title,lv,groups,desc,kind:'fight'});
 const wheel=(at,title,order,body)=>({at,title,kind:'dial',order,body,label:'拨动星盘'});
 const w=(x,y)=>pos(x,y);
 const mainRoad={
  1:[person(via('watch',36,22),seal?'桥下的老木匠':'守船的小渔娘','问清去处',seal?'我没开闸，水车却在转。点小地图下的目标去磨坊，推摇杆能接手。':'船在逆流，爷爷还在渡口！点小地图下的目标带路，推摇杆能接手。','我去看看'),
     clue(via(first,-63,43),seal?'沾水的齿痕':'翻倒的鱼篓','辨认足迹',seal?'树皮上是两排细齿，地上只有四枚爪印。第一头兽正背对磨坊，点中它就能攻击。':'小脚印横穿泥滩，篓里的鱼却一条没少。狙如盯上了船底那团蓝光。点它开始战斗。','握紧武器','','','paw')],
  3:[either(via(first,54,28),'药与绷带','查看伤口','一名赶车人跌倒在路旁，擦伤了手肘。他身后还有人被困。你会怎样做？','替他包扎','请他帮忙示警','aid'),
     team(via(rescue,-52,40),seal?'谷仓后的动静':'桥头的小兽',2,[['juru'],['wolf']],'分两次赶走拦路的野兽')],
  5:[clue(via(rescue,45,-27),'掉落的货签','翻看残页','正面说邻村偷水，背面却写着钟塔城出麦种，扶桑营出木料，两岸一起修桥。','留下两面货签'),
     person(via(rescue,10,62),'第一次同行','打听同伴',C.aid===1?'伤者送来绷带。“多谢！点村里的同阵营冒险者，能请他们做同伴。”':'赶车人敲响警钟。点路口的同阵营冒险者，选择「邀请同行」就能结伴。','沿着蓝粉走')],
  6:seal?[
    clue(w(303,864),'失约的粮车','查看空车','车上留着一罐吃了一半的蜂蜜，篷布还温着。车后的狼印先绕向了兽骸，又折回避风坡。','跟随狼印','','','paw'),
    team(w(254,763),'西坡救援',3,[['wolf'],['juru','wolf']],'赶走蹲守商队的饥兽'),
    person(w(345,722),'失踪的车队','递上水袋','“狼王叫了一声，它们只抢水袋，没碰粮食。”车夫递来一支扎蓝线的断箭。','捡起断箭'),
    clue(w(506,841),'不会流血的箭','检查箭尖','箭尖钝得连皮囊都刺不穿，尾端却有用来传信的空哨。有人想让我们以为是另一村放的箭。','带往落星驿')
  ]:[
    clue(w(1171,863),'翻在路旁的渡车','移开船板','车轮还在空转，下面压着一张碎船票。木板下传来急促的敲击，先把靠近的野兽引开。','追到草坡'),
    team(w(1199,773),'东坡救援',3,[['zhuru'],['zhuru','juru']],'逼退抢水的野兽'),
    person(w(1113,711),'断木下的船工','扶起船工','“本来只想送一趟木料。他们说西陆扣了水，可你看，这些桶从里头就裂开了。”','检查水桶'),
    clue(w(959,846),'逆着走的水滴','查看桶底','桶底一道新刻痕，从东边的山一直划向落星驿。残水凝成蓝珠，逆坡滚走了。','带回一滴水')
  ],
  7:[person(w(718,901),'两封互相矛盾的信','听双方证词','两封信各指一岸偷水，落款相隔三年，竟有同一个错字。纸浆还掺了河床上的盐晶。','对照信纸'),
    null],
  8:[team(w(365,734),'灰鬃前哨',3,[['wolf','juru'],['wolf','wolf']],'小狼守着侧坡，留意背后'),
    clue(w(269,640),'没有血的狼窝','辨认巢穴','巢里压着湿漉漉的小旗，周围却没有半块残肉。灰鬃正叼着最后一个水囊往幼崽身边拖。','留一口给它们','','','paw')],
  9:[person(w(964,714),'车队的最后一道弯','帮忙稳住车轮','孩子躲在车底。先把外圈的兽群赶远一点，别让车上的盐桶滚下来。','我守在外面'),
    team(w(1137,757),'滚落的盐桶',4,[['zhuru','zhuru'],['boar']],'先引走小兽，留出冲撞的空地'),
    clue(w(1162,674),'两根车辕','选择支点','近侧车辕压着伤者，远侧能自由抬起。若想让山膏撞开朽木，先把人挪到安全处。','抬远端再救人','直接拖伤者','车辕还压着人。')],
  10:[person(w(1023,623),'水和盐的价钱','安置伤者','“西边拿粮，东边拿船，如今都换不来水。”车夫递来偷抄的账。','摊开账本'),
    wheel(w(948,652),'封起来的水槽',['麦','舟','日'],'水槽边缘依次压着麦粒、船票和太阳印。从旧到新拨回刻度。')],
  11:[clue(w(853,730),'没有敌人的战场','拾起军牌','水袋被刺穿，又让敌军的针脚缝好了。原来两军最后分过水。','循着针脚走'),
    either(w(745,648),'两面旗帜','安葬士兵','他们穿着不同的军衣，最后却倚在同一块岩石上。你选择留下怎样的墓记？','并排立两面旗','只刻下名字','memorial'),
    team(w(650,689),'裂口下的水兽',5,[['huashe','wolf'],['d_shuima','xingxing']],'清理堵在浅井旁的水兽'),
    clue(w(807,616),'低处的风','查看泥痕','沙坑里竖着三根陶管。两根正在往外吹沙，只有一根周围结了湿泥。','敲有湿泥的管子','敲扬沙的管子','有水的陶管才能传回哨音。'),
    clue(w(771,536),'井口的水声','伏地听水','沙下传来一长一短两次击桨。灰沙下有一枚湿透的木牌，上面刻着一条缺了尾巴的银鱼。','记住这条鱼','','','boat')],
  13:[either(w(715,483),'营地前的两条路','观察哨兵','正门有重甲护卫和弩手。走侧面，也许能在他们发出信号前卸掉警铃。','潜入后帐','突破正门','breach')],
  15:[person(w(749,383),'没有回声的山谷','解救俘虏','两个村的俘虏都在凿石。他们凿出的沟渠只有一个出口，通往陨星坠下的地方。','查看分水图'),
    team(w(843,370),'古道上的伏兵',7,[['robber','xbow'],['zealot','hpriest']],'护送工匠，优先打掉祭司'),
    clue(w(735,322),'失落的门环','敲响门环','第一声回响在山里，第二声却从断拱下面传来。有人拿石头敲桥墩，一直没放弃。','循声救人','','','bell'),
    person(w(816,278),'门里与门外','询问老矿工','“烛渊用整条河喂一颗星。先救门外的人，或到八级组队进门打石像。”','点亮路标')],
  16:[clue(w(928,319),'断拱之下','检查缆索','第一股水冲倒了旧桥，桥下的车厢还亮着灯。一根麻绳在树枝间绷得笔直。','收紧绳索'),
    team(w(1081,354),'桥头的争夺',8,[['bibi','xingxing'],['yonghe','bibi']],'分开处理两侧的攀爬兽'),
    either(w(1011,403),'余下的人','决定救援顺序',({priest:'你能止住出血，给落水者争取时间。',warrior:'你的盾沿正好能撑住歪倒的桥柱。',paladin:'举盾可以稳住吊笼。',rogue:'你能悄悄割断牵制吊篮的细线。',mage:'冰刺能卡住打滑的齿轮。',hunter:'你看得出哪根绳子没有被野兽啃过。',warlock:'你能借一缕残魂，照出水下没断的那根绳子。'})[d.ch.cls]+'也可以让其他乘客先撤离。','发挥职业所长','先撤离乘客','help')],
  17:[team(w(982,504),'桥墩外侧',8,[['xingxing','bibi'],['yonghe'],['xingxing','xingxing']],'从下游绕回桥头，逐批击退攀爬兽'),
    person(w(1058,449),'不肯上岸的孩子','握住小手','“娘在木筏上。她说，先送我来，她就回去救另一边的人。” 孩子指了指断掉的桥桩。','沿桥墩寻找')],
  18:[clue(w(1124,389),'谁系的绳结','查看绳扣','绳尾穿了个死结，另一头还扣在木筏上。先把筏子固定在桥上，再去解开旧绳。','先系新绳','割掉死结','旧绳是木筏唯一的支点。'),
    clue(w(990,359),'悬桥的配重','松开配重','系紧的新绳兜住了木筏。横梁稳住，困在桥洞里的孩子终于肯松开双手。','把孩子抱上来','','','rope')],
  19:[person(w(874,291),'救回来的舟子','登上北岸',C.help===1?'那位母亲接过孩子。“我认得你的手法。你救了我一家，我带你沿古道找到烛渊。”':'撤离的车队派回了两名船夫，在古道边掀开一块旧石板，下面刻着通往封环的顺序。','查探古道'),
    team(w(659,190),'北岸残军',9,[['zealot','xbow'],['hpriest','zealot']],'保护引路的舟子，优先打断施法'),
    clue(w(514,148),'观潮人的木牌','辨认水线','最早的水线比石桥高了整整一人。碑上记着，封环要借上游的水压才能合拢。','寻找旧河碑'),
    wheel(w(749,59),'分水总闸',['麦','日','舟','月','麦'],'旧碑记载「麦田迎朝日，归舟披月光，年年复种麦」。按碑文拨动总闸。'),
    team(w(933,115),'守闸人',9,[['xuangui','d_shuima'],['shengyu','qitu'],['acolyte','zealot']],'沿北岸突入，驱散守闸残军'),
    person(w(1068,245),'烛渊的声音','查看最后的封条','“他们也会抢这滴水。”先毁引流柱，躲开涟漪。祭祷时开闸。','准备迎战')],
  20:[person(w(1123,141),'重新有水的地方','接住第一捧水',C.memorial===1?'两面旗在浅水旁飘起来。两岸的村民一道把伤者抬上船，没人再问谁属于哪一边。':'河水绕开刻着名字的岩石，流向两片田野。岸边有人轻声念出一个久违的名字。','回去拆信')]
 };
 // 两条支路只做一条。变更追踪时分别保存已触发的机关。
 // 两村共用按职业解锁的教学，目标放在眼前的田埂与河岸，不打开第二套战斗操作。
 const course={
   warrior:['冲锋','先把距离拉开一段再冲到它面前，别等它冲进人群。','留出冲锋距离','贴紧后再冲锋'],
   paladin:['圣疗','别急着把圣疗用在满血的时候。血量明显下降时再用，危险过去前留好药水。','受伤后治疗','满血时用掉'],
   priest:['愈合','看见伙伴失血时先照顾他。独自一人也可以把愈合留给自己，别只顾着圣击。','先照顾伤员','一直攻击'],
   mage:['冰刺','跑得快的野兽会贴到面前。让冰刺先命中再横移，你会多出一次施法的机会。','先减速再拉开','原地挨打'],
   hunter:['速射','瞄射需要找机会停下来，速射却可以边跑边打。见到冲撞的红线，先离开它。','横移时速射','留在红线里'],
   rogue:['淬毒','接近前给武器淬毒，开打后用撕裂。','先淬毒再撕裂','打完再淬毒'],
   warlock:['蚀骨咒','隔着老远先挂上蚀骨咒，再站定抽魂。要躲就走开，咒会自己烧。','先挂咒再抽魂','走到跟前再动手']
 }[d.ch.cls];
 const yard=(x,y)=>DT.snap(home,x,y),yardAt=(x,y,u,v)=>seal?yard(x,y):yard(u,v);
 if(d.ch.cls==='warlock'&&khWlTi(d.ch))course.splice(0,4,'摄魂弹','站远些读摄魂弹，穷奇会自己扑上去。攒满七魄，再下一次兽王号令。','站远读摄魂弹','贴着野兽读条');
 mainRoad[2]=[
  person(via(first,29,47),'第一次出手','请教教头','「'+course[0]+'」'+course[1],'试试新招式'),
  clue(yardAt(554,627,958,486),'临阵判断','选择战法','前面的兽群还没发现你，想用好「'+course[0]+'」，你会怎么做？',course[2],course[3],course[1]),
  team(yardAt(531,528,1002,396),'河岸试招',2,[['juru'],['wolf']],'试试'+course[0]+'，也可直接击退它们'),
  person(yardAt(473,479,943,342),'有备无患','收好行囊','打开菜单可换装、分配天赋。脱战后点小地图，选地标就能前往。','我记住了'),
  clue(yardAt(387,364,820,317),seal?'水渠上的浮木':'沿着纸船走','寻找源头',seal?'原该往南漂的浮木堆在北堤上，浅水里还有两道新车辙。压进车辙的草叶上粘着蓝粉。':'纸船抵着石坎，四角还往上游扯。发亮的细线一直连到分水堰下。','查探上游的痕迹','','','paw'),
  team(yardAt(531,337,817,208),seal?'渠边伏兽':'堰口的响动',2,[['wolf'],['juru']],'先引开守着蓝粉的野兽'),
  person(yardAt(635,427,739,400),seal?'磨坊主的旧钥匙':'船匠藏起的字','问起蓝粉',seal?'“蓝粉沾上石臼就洗不掉。昨天修桥的人拉了好几车去麦仓。”':'船匠掌心泛着蓝光。“他们问我怎么让河水掉头。纸船只是一次试验。”','回去看看水路')
 ];
 mainRoad[4]=[
  person(via(rescue,54,-8),'不要惊动它','听听动静','木板下有人喘气。先撑起一端，再挪走重物，留出救人的空隙。','先把近端支稳'),
  clue(via(rescue,21,-66),'有裂痕的横梁','选择支撑','一根支柱泡软了，另一根绕着麻绳。留下绳子还能加固。','立起缠绳的支柱','选湿透的木头','湿木已经裂开了。'),
  team(via(rescue,-91,-41),'从缺口钻进来的兽群',2,[['juru'],['wolf']],'把野兽引开，护住缺口')
 ];
 mainRoad[5].push(person(via('bridge',-40,83),'越过这座桥','请教带路人','过桥去落星驿。路边发光的石头藏着线索，任务页能切回主线。','前往荒原'));
 // 用已查获的线索决定现场的队伍、事件与后续证词。处理顺序由玩家决定。
 const lead=(x,y,title,body,l,r,key)=>either(w(x,y),title,'布置对策',body,l,r,key);
 const scene=(x,y,title,lv,ids,tip,variant)=>({...team(w(x,y),title,lv,ids,tip),variant});
 mainRoad[11].push(
   person(w(806,470),'两个名字，半张遗书','翻动石片','斥候从井后递来半页遗书。“早有人识破了假信，另一半在对岸。”','找到另一半'),
   lead(987,547,'只有一人能过的栈道','铁索已经锈断。有人能把守卫引到下游，也可以在石滩接应同伴，沿短路夺回信件。','石滩掩护','引开守卫','ford'),
   scene(1030,616,'争渡',5,[['robber','xbow'],['acolyte','juru']],'保护过河的斥候',()=>C.ford===2?[['zealot'],['xbow','robber']]:null),
   clue(w(1131,536),'一分为二的遗书','合上撕口','“那边若先断水，就让孩子来我井里打。”信封上的蓝指印和假军令一样。','把遗书交还送信的斥候'),
   null,
   scene(883,593,'截信的猎手',5,[['xbow','huashe'],['robber','zealot']],'拦下携带伪令的追兵')
 );
 mainRoad[13].unshift(
   person(w(767,439),'没有火的灶台','辨认营地','冷灶上的锅冒着泡。盐晶从石壁脱落，戴脚镣的厨子示意你往山里看。','沿着闷响找过去'),
   lead(643,349,'星坑上方的缆车','两台绞车悬在矿工头顶。放水可以冲走哨兵，放下矿石能截断援军。','放水开路','落石封路','quarry'),
   scene(535,385,'断粮的看守',7,[['xbow','robber'],['zaochi','robber']],'掩护矿工出井',()=>C.quarry===2?[['acolyte','zealot'],['xbow']]:null),
   person(w(465,283),'一盏没有油的灯','询问矿工',s.branch==='crystal'?'矿工认得双鱼符。“本该给两岸分水，却有人调转了符的方向。”':'“每一笔账都是一户人的口粮。粮食去哪了？”矿工递来一把缺齿钥匙。','把钥匙交给看守'),
   scene(576,247,'矿坑上的埋伏',7,[['acolyte','hpriest'],['xbow','zealot']],'先打断祭祷，再救人'),
   clue(w(614,309),'缺齿的钥匙','寻找合适的锁','工匠在缺齿处打了一道十字。这不是仓库的方锁，只有镣铐的锁孔边上有十字的划痕。','打开脚镣','打开仓库','钥匙的齿口对不上。'),
   person(w(731,376),'两条撤离路线','安排撤离','工匠画出绕路和直进的路线。“要救祭坛上的人，先切断抽水铜管。”','带上两张图')
 );
 mainRoad[19].splice(1,0,
   null,
   lead(509,187,'还亮着的渔灯','滩头有一条漏水的船。减轻重量就能渡过最浅的一段，也能把舱板拆下来铺在泥上。','下船铺路','卸货渡水','ferry'),
   scene(345,137,'船上的守夜人',9,[['d_shuima','xuangui'],['shengyu','qitu']],'保护船头的守夜人',()=>C.ferry===2?[['xingxing','shengyu'],['d_shuima','acolyte']]:null),
   clue(w(233,173),'天亮前的灯语','检查灯芯','灯罩只有三面透明，朝陆地的一面被烟熏黑。求援信号来自水上，并非山里的村庄。','沿滩寻找','进入山里','灯罩朝山的那面没有透光。'),
   person(w(410,78),'去而复返','对上暗号','船工把灯放低。河滩里慢慢站起三个人，胸前佩着两个阵营的徽章。他们把最后的火绒交给你。“要清理上游，还得让更多人看见。”','带上火绒'),
   scene(563,138,'重燃灯塔',9,[['zealot','hpriest'],['shengyu','d_shuima']],'不要让灯下再出现敌人'),
   clue(w(679,93),'三盏灯，三座桥','点亮灯塔','你将火绒送入灯心，很快，对面亮起第二盏，第三盏。三座桥头同时传来答复的号角。北岸已经有人开始搬开堵水的石头。','沿岸寻找总闸')
 );

 if(s.eastStart){
    [mainRoad[8],mainRoad[9]]=[mainRoad[9],mainRoad[8]];
    for(const m of mainRoad[8])if(m.lv)m.lv=3;
    for(const m of mainRoad[9])if(m.lv)m.lv=4;
    mainRoad[10][0].at=w(331,703);mainRoad[10][1].at=w(375,653)
 }
 const east=[
    clue(w(948,589),'失色的晶镜','转动矿镜','晶镜没有照向星坑，反而照进了东崖废弃的矿场。镜座的水痕一层比一层高。','循光进入矿场'),
    team(w(1247,614),'破碎的矿车',6,[['shard','mingshe'],['cboar','shard']],'矿洞的晶兽会从两侧扑来'),
    wheel(w(1348,506),'折光台',['月','舟','日','月'],'先借月光照船，再借日光找回背面的月影。'),
    person(w(1317,402),'矿工的回音','放下吊缆','“我把泉眼藏在矿壳里。那东西的刺能把壳戳开，等它亮起蓝线，赶快往旁边躲。”','循声下到泉眼'),
    team(w(1200,531),'回声谷',7,[['shard','mingshe'],['shard','cboar']],'沿斜坡清理碎晶，不要站进晶刺里')
 ];
 const west=[
    clue(w(626,559),'一串空脚印','检查车辙','载着金子的车轮压不出这么浅的辙。铜箱是空的，真正的货藏在坑下。','从西坡进入'),
    team(w(486,634),'盗墓者暗哨',6,[['robber','xbow'],['robber','robber']],'越过弩手的视线，进入营垒'),
    wheel(w(333,552),'铜锁上的记号',['舟','麦','日','麦'],'船舱装麦，见日晒麦。四枚图章都用得上。'),
    person(w(298,454),'躲在绞架后的人','救出工匠','“牢笼用的是铁钩自己的锁。他甩钩前会朝你瞄准，瞄在锁眼上，再朝一边跑！”','顺绞索下行'),
    team(w(374,474),'断掉的绞索',7,[['xbow','robber'],['zaochi','robber']],'留意绞架两头的埋伏')
 ];
 const flank=[
    clue(w(605,458),'侧门的铃铛','卸下铜铃','两只铃铛挂在同一根线上，直接割断就会响。裹粮的棉布能塞住铃口。','先包好两只铃','割断铃线','有人听到了！等他转身，再塞住铃口。'),
    wheel(w(649,381),'帐篷暗门',['日','麦','月'],'帐帘上绣着烈日、麦田和弯月。'),
    team(w(738,399),'悄无声息',7,[['xbow','hpriest']],'趁换岗解决留守者')
 ];
 const gate=[team(w(760,524),'正面突破',7,[['zealot','xbow'],['zealot','hpriest'],['robber','acolyte']],'分批突进，优先处理祭司和弩手')];
 const rescueRoad=[person(w(916,448),'等一个能伸手的人','抬起吊篮','车轮吱呀一声，孩子攥着你的手跳进吊篮。还差一点，把篮子推到对岸。','推向对岸')];
 const guardRoad=[team(w(900,464),'护送过桥',8,[['xingxing'],['bibi','xingxing']],'把追来的野兽引离乘客')];
 // 现场委托各有自己的调查路段。走到第二个交接点之前插入，多次切换追踪不重刷。
 const patrol={
   tools:[
    clue(w(804,863),'四只蹄印','检查断枝','新折的刺丛上挂着一簇黑鬃。泥土里的马蹄缺了右后角。这匹马并没有跑直线。','沿缺角蹄印追','','','paw'),
    team(w(877,789),'丢失的邮袋',3,[['juru','wolf'],['zhuru']],'夺回被兽群拖走的信件'),
    clue(w(978,843),'信上的炭灰','摊开湿信','纸快要烂了，挨着字的地方却有一层炭。若盖上干纸压一压，也许还能读出来。','用干纸吸去水渍','往火边烤','水汽裹着墨汁，火一烤就糊了。'),
    team(w(1044,793),'送信人的路',3,[['wolf'],['robber','juru']],'救出守在路口的信使'),
    person(w(1016,735),'八岁的收信人','查问信使','“驿卒追的不是那匹马。昨夜有人把孩子塞进车厢，他就在后面跑。你听见敲木头的声音了吗？”','听车轮动静')],
   boatBed:[
    person(w(616,679),'躲雨的船工','掀开旧帆','“我爹说，这里曾经天天下雨。” 船工从舱底摸出一只木碗。“要找到沉船的名字，先沿着缆绳去找船头。”','找到缆绳'),
    team(w(568,584),'埋在缆绳下',5,[['huashe'],['xingxing','wolf']],'赶走啄食缆绳的异兽'),
    clue(w(631,516),'消失的一行字','拓下残漆','船名被烧过，焦黑处已经不能用水。旁边堆着干炭和半桶河沙。','用炭在纸上拓印','泼水洗净','漆皮遇水就会脱落。'),
    team(w(760,536),'船桅下的窃贼',5,[['robber','xbow'],['d_shuima','robber']],'取回桅杆上的银鱼旗'),
    clue(w(822,628),'鱼尾的方向','挂起旗子','扬起旗，银鱼的尾巴指向西南。沙下还露着一截用来系帆的桅杆。','沿船舷回去')],
   lastWater:[
    team(w(845,607),'井绳被割断了',5,[['robber'],['xbow','robber']],'夺回水井的辘轳'),
    person(w(954,630),'两岸的井工','扶住摇柄','井工说起失踪的儿子。“他走时还在赌气，说过了桥绝不回头。如果你碰见他，就把我的水分他一半。”','把话带给伤者')],
   tithe:[
    person(w(530,580),'第十二辆车','询问车把式','“他们卸货只数木箱，不看车底。跟着那辆车走过的路找，看到车印变深就停下。”','沿车辙追踪'),
    team(w(441,659),'伪造的封条',6,[['robber','xbow'],['robber','zaochi']],'护住证人，拦住携印的盗墓者'),
    clue(w(300,601),'车印最深处','寻找夹层','车辙就在这里变深。地上只有白盐和铜锈，没人搬过木箱。车轴边倒有湿泥。','撬开车底暗柜','搜查车顶','看看车轮内侧的新铆钉。'),
    team(w(223,540),'不肯露面的买家',6,[['xbow','robber'],['zealot','xbow']],'分批截断暗道的接应者'),
    person(w(253,453),'戴斗笠的木匠','翻看账目','“你看见的箱子都是我做的。只有多出来的那只，底板上钻了个孔。” 木匠指向山坡上的废弃绞架。','去查封泥')],
   shards:[
    clue(w(1159,539),'没入地底的光带','折射矿灯','这截矿道里布满细小晶片。高举灯会惊动顶上的鸣蛇，压低灯能看到脚下的矿车轨道。','贴地照路','高举矿灯','头顶传来振翅声。'),
    team(w(1230,462),'受惊的鸣蛇',6,[['mingshe','shard'],['shard','shard']],'沿着矿车旧轨找到断镜'),
    person(w(1364,381),'守在断镜旁的老人','询问矿工','“镜片是我女儿磨的。她失明后一直问河水究竟是什么颜色。我在光照进来的地方给她留了一块石头。”','寻找有颜色的石头'),
    team(w(1401,493),'东崖折射带',6,[['cboar'],['mingshe','shard']],'引开守着镜座的晶兽'),
    clue(w(1327,630),'有颜色的影子','转动镜座','岩壁上的暗带逐渐变成一条河的形状，静止的船影就在岸边。','找到第二面镜子')],
   bones:[
    clue(w(248,687),'猎人扎营的地方','查验箭袋','箭镞和骨里的铁片相同，但铁片里的茎早就锈断了。营地旁还有一道新拖痕。','沿拖痕去山隘','','','paw'),
    team(w(133,743),'尾随的食腐兽',6,[['wolf','zaochi'],['robber','xbow']],'打散盘踞在山隘的盗猎者'),
    person(w(113,667),'一支旧箭','寻找老猎手','猎手举起剩下的一根箭。“那天放箭的时候，我还没有胡子。它一直活到陨星落下的那一夜。”','另找死因'),
    team(w(216,519),'巨角上的巢',6,[['mingshe','huashe'],['shard','zaochi']],'检查兽骨上寄生的晶体')],
   penitent:[
    person(w(876,454),'换下来的祭袍','查看袖口','袍子上的名牌被扯掉了，里面缝着一颗没发芽的豆子。每到春天，他都会从家里带一颗。','循岗哨的背面绕行'),
    team(w(916,414),'焚契人',7,[['zealot','acolyte'],['xbow','hpriest']],'打断纵火者，把井契送出前营'),
    clue(w(884,365),'哨塔背后','看暗号','灯灭是换岗，双灯是增援。年轻人问，哪种暗号能把看守引去另一侧？','远处点双灯','吹熄两边的灯','熄灯后，两边会同时添人。'),
    team(w(732,380),'断后',7,[['robber','xbow'],['zealot','acolyte']],'掩护最后一批逃离营地的村民')],
   rope:[
    clue(w(1038,524),'坠在坡底的铁钩','拴牢铁钩','扭曲的钩嘴挂在一块青石上。拉紧后，哪一个点受力最稳？','沿钩背带动','扳动开口','受力处不能往开口滑。'),
    team(w(1120,495),'悬索下的巢',8,[['xingxing','bibi'],['yonghe'],['xbow','xingxing']],'取下被叼走的轮轴'),
    person(w(1162,377),'索匠留下的工具','听索匠讲解','“绕轴两圈再收紧。索太松，车厢会碰上石壁。索太紧，一下雪就会断。” 他摸着轮轴上经年的旧伤。','试转轮轴'),
    team(w(1090,290),'护住缆盘',8,[['shengyu','bibi'],['xingxing','yonghe']],'解救被围在河滩上的索匠')],
   pillar:[
    person(w(825,144),'只会写左手字的人','请教碑文','老先生递来一面破铜镜。“他们用左手在石模上刻字，铸出来才是正的。拿镜子去照照几处风化的河碑。”','借走铜镜'),
    team(w(673,196),'沉碑上的水兽',9,[['xuangui'],['d_shuima','shengyu']],'把水兽引离旧碑'),
    clue(w(498,152),'孤零零的半个字','对照石模','有一道斜线朝左上，一道斜线朝右下。镜中线头朝右上，正好指向旧桥。','找桥头的石模'),
    team(w(535,94),'桥下的阴影',9,[['shengyu','qitu'],['xuangui','d_shuima']],'救下渡桥的抄录人')],
   beacon:[
    clue(w(671,154),'岸上有两串湿脚印','看清来路','一串脚印通向浅滩，另一串绕到挂着渔灯的树下。有人趁涨水在两边埋伏。','隐蔽接近','','','paw'),
    scene(743,136,'芦苇里的埋伏',9,[['xbow','robber'],['xbow','zealot']],'灯照着滩头，先打持弩的伏兵',()=>s.beacon===2?[['d_shuima','xuangui'],['shengyu','qitu']]:null),
    person(w(839,103),'沿岸报信的人','护住火种','“我用湿布裹住最后一根灯芯。黑色的芦苇漂到东桥，水底有一张网！”','把火种送到东桥'),
    team(w(903,157),'网下挣扎的水兽',9,[['xuangui','shengyu'],['d_shuima','qitu']],'把水兽引出拦河网，照看船尾')],
   firstSail:[
    team(w(1020,123),'被冲散的篙手',9,[['zealot','hpriest'],['xbow','acolyte']],'赶走截船的祭徒，打断祭司'),
    clue(w(1112,98),'藏在篙孔里的引线','拆除火绳','火绳绕过浸水的缆桩，直通岸边一桶松脂。船头有个孩子在拼命指着那只桶。','浸湿火绳，推走松脂桶','','','rope'),
    {...team(w(1183,144),'最后一个截船人',9,[['robber','xbow'],['hook']],'清掉弩手，再侧身躲开沉钩的飞钩'),captain:'截船人 · 沉钩'},
    person(w(1214,127),'黑芦苇的来处','拉起篙手','篙手掰开一截黑芦苇，露出一圈蓝色盐霜。“上游已经清了。这东西，是从青岚泽漂回来的。”','带上这截黑芦苇')],
   northBoat:[
    clue(w(391,213),'断枝朝向上游','寻找船工鞋印','灌木枝朝水面折下，根部还拴着一条半湿的麻绳。地上的脚印是一大一小。','沿麻绳找人','','','paw'),
    team(w(307,163),'急流边的足迹',9,[['d_shuima','xuangui'],['shengyu','d_shuima']],'救下被困在上游的船工'),
    person(w(339,99),'看不见河岸的父亲','绑好浮木','“孩子带了小船的舱板钥匙。他说过，要是起风，就躲到最安全的地方。你见过一条空船吗？”','回去看看夹层'),
    team(w(455,99),'涉水而来的怪物',9,[['shengyu'],['qitu','xingxing']],'清空船舱旁的石滩')]
 };
 function sideCurrent(id){
   if(!id||!patrol[id]||s.steps[id]!==1)return null;
   const k='field-'+id,n=D[k]||0,v=patrol[id][n];
   return v?{v,k,n,uid:k+'/'+n,z:W,side:id}:null
 }
 function playing(){return !s.track||s.track==='main'?current():sideCurrent(s.track)}
 let group=[],liveTag='',lastGame=null,lookup=null;
 function segment(){
    const i=s.i;
    if(i===12)return !s.part?null:s.road==='east'?['12e',east]:['12w',west];
    if(i===14)return C.breach===1?['14a',flank]:['14b',gate];
    if(i===17&&!(D.rescue>0))return ['rescue',C.help===1?rescueRoad:guardRoad];
    return mainRoad[i]?[String(i),mainRoad[i]]:null
 }
 function current(){
   const t=segment();if(!t)return;
   // 略过已在前一站讲过的往返步骤，保留旧的序号和打到一半的波次。
   let ix=D[t[0]]||0;
   while(t[1][ix]===null)ix++;
   const v=t[1][ix];
   if(v)return {k:t[0],n:ix,v,uid:t[0]+'/'+ix,z:s.i<6?home:W}
 }
 function next(id){
   const a=id?sideCurrent(id):current();if(!a)return null;
   const {v,z,uid}=a,trial=!!v.groups;
   let at=v.at,desc=v.label,goal='';
   if(trial){
     const won=R.wins[uid]||0;
     const target=liveTag.startsWith('road/'+uid+'/')&&group.find(e=>!e.gone&&e.hp>0);if(target)at={x:target.x,y:target.y};
     desc=(a.side==='beacon'&&v.variant?.()?'水兽扑向暗岸，守住船灯':v.captain&&won?'侧移躲开沉钩的飞钩':v.desc)+' · '+(won+1)+'/'+v.groups.length
   }else if(v.order)desc='复位星盘 · '+(R.dial?.[uid]||0)+'/'+v.order.length;
   else desc+=(z===home?' · 村庄见闻':' · 消失的河流');
   if(trial&&s.track&&s.track!=='main')goal='';
   return {...main(v.title,desc,z,at,trial?goal:v.label,18),basin:true,trial}
 }
 function clear(){
    if(liveTag&&lastGame===d.nativeGame)d.fight.endTrial?.(liveTag);
    group=[];liveTag=''
 }
 function finish(a){
    if(playing()?.uid!==a.uid)return;
    D[a.k]=a.n+1;
    s.track=a.side||'';clear();d.fresh=0;d.save()
 }
 function act(){
    const a=playing();if(!a||a.v.groups)return false;
    const {v,z,uid}=a;
    const ok=()=>playing()?.uid===uid&&near(z,v.at,18);
    if(!ok())return false;
    if(v.order){
      const dial=R.dial||(R.dial={}),n=dial[uid]||0;
      const body=v.body+'\n灯纹　'+v.order.join(' › ')+'\n已对　'+n+'/'+v.order.length;
      d.dialog(v.title,body,['麦','舟','日','月'].map(token=>[token,()=>{
        if(!ok()||(dial[uid]||0)!==n)return;
        if(v.order[n]!==token){d.toast('星纹未亮，下一格是「'+v.order[n]+'」');return}
        dial[uid]=n+1;d.fx(v.at.x,v.at.y-16,token,'#74eeff');
        if(n+1===v.order.length){d.toast('星盘归位 · '+v.title);finish(a)}
        else{d.save();act()}
      }]));
      return true
    }
    const options=[[v.answer,()=>{if(ok()){if(v.key)C[v.key]=1;finish(a)}}]];
    if(v.bad){
      const other=[v.bad,()=>{if(!ok())return;if(v.key){C[v.key]=2;finish(a)}else d.toast(v.why)}];
      if(!v.key&&(Math.floor(v.at.x)+a.n)%2)options.unshift(other);else options.push(other)
    }
    d.narrate(v.title,v.body,options);return true
 }
 function event(k,u){
    if(k==='death'){clear();return}
    if(k!=='kill'||!u.tag||u.tag!==liveTag||!group.includes(u))return;
    const a=playing();if(!a||!liveTag.startsWith('road/'+a.uid+'/'))return;
    group=group.filter(e=>e!==u);
    if(group.length)return;
    const won=(R.wins[a.uid]||0)+1;R.wins[a.uid]=won;
    // field() 还在结算本次死亡，原生管线会处理最后一只怪。
    liveTag='';
    if(won<a.v.groups.length||a.v.groups.length>1){
      const g=d.nativeGame;
      for(const hero of g.party)if(hero.alive&&hero.hp<hero.hpMax)healU(g,null,hero,hero.hpMax*.24,1);
      d.fx(p.x,p.y-18,'同伴包扎','#7adbb2')
    }
    if(won>=a.v.groups.length){finish(a);d.toast(a.v.title+' · 道路安全了')}
    else{d.toast('留意另一侧 · '+(won+1)+' / '+a.v.groups.length);d.save()}
 }
 function tick(dt){
    if(lastGame!==d.nativeGame){group=[];liveTag='';lastGame=d.nativeGame}
    if((lookup-=dt)>0)return;lookup=.17;
    const a=playing();
    if(liveTag&&(!a||!liveTag.startsWith('road/'+a.uid+'/')))clear();
    if(!a||a.z!==d.zone||!a.v.groups||dDist(p,a.v.at)>159){if(liveTag)clear();return}
    if(liveTag)return;
    if(dDist(p,a.v.at)>60||d.fight.info().dead)return;
    const n=R.wins[a.uid]||0,pack=(a.v.variant?.()||a.v.groups)[n];if(!pack)return;
    const tag='road/'+a.uid+'/'+n,aim=a.v.at;
    for(let j=0;j<pack.length;j++){
      const at=offset(a.z,aim,j?16:-11,n%2?11:-12);
      const captain=a.v.captain&&n===a.v.groups.length-1;
      const spawn=t=>d.fight.spawnTrial({id:pack[j],lv:a.v.lv,at:t,tag,
        name:captain?a.v.captain:undefined,hpK:captain?1.35:1,dmgK:pack.length>1?.62:.86});
      const m=spawn(at)||spawn(aim);
      if(m)group.push(m)
    }
    if(group.length)liveTag=tag
 }
 function draw(c,{word,jewel,chest,folio,littleBoat,paw,lantern,oval,path,inView}){
    const a=playing(),z=d.zone;
    if(a&&a.z===z&&inView(a.v.at)){
      const v=a.v,q=v.at,{x,y}=q;
      if(v.kind==='dial'){
        const n=R.dial?.[a.uid]||0;
        oval(x,y,19,11,'#1b2733e6','#e2b96f',1.3);oval(x,y,14,8,'#354652','#99794d',.8);
        for(let j=0;j<4;j++){
          const t=j*1.571;
          jewel(x+Math.sin(t)*16,y+Math.cos(t)*9,n%4===j?'#fcdfa1':'#9bc6cb',2.75)
        }
        word(x,y-2,v.order[n]||'星','#fbebc8',8)
      }else if(v.kind==='boat')littleBoat(q,true);
      else if(v.kind==='rope'||v.kind==='bell'){
        path([x-9,y-2,x-9,y-20,x+9,y-20,x+9,y-2],'#432e20',3.6);
        path([x-9,y-2,x-9,y-20,x+9,y-20,x+9,y-2],'#b09164',2.2);
        if(v.kind==='bell')lantern(x,y-11,'#bc7e46');
        else for(let k=0;k<4;k++)oval(x,y-10+k*2,7,4,'','#d5b27c',1.2)
      }else if(v.kind==='npc'){
        d.person(c,x,y,'priest',seal?'human':'qingqiu',x>p.x?-1:1,false,.94);
        jewel(x,y-38,'#ffc364',3.3)
      }else if(v.kind==='paw'){for(let j=-1;j<3;j++)paw({x:x+9*j,y:y+j*5+(j%2)*3})}
      else if(v.kind==='fight'){
        if(!liveTag)for(let j=0;j<3;j++)paw({x:x-22+j*8,y:y+8-j*4})
      }else folio(q,true);
    }
    if(z!==W)return;
    if(s.i>11){
      const at=w(745,648);if(inView(at))for(const k of [-1,1]){
        const x=at.x+14*k,y=at.y;
        oval(x,y,7,3,'#574d42');path([x-2,y,x-2,y-13,x+2,y-14,x+3,y], '#635744',1,'#958774');
        if(C.memorial===1)path([x,y-13,x,y-26,x+11*k,y-23,x,y-18], '#483d29',.6,k<0?'#868cb8':'#ba7259')
      }
    }
    if(s.steps.rope>=4)for(const k of ['arch','north']){
      const at=DT.maps.waste.points[k];if(inView(at)){lantern(at.x-16,at.y-17);word(at.x-16,at.y-35,'索道','#ffe3a0',7)}
    }
    if(s.i>=20){
      const r=DT.maps.waste.points.river,h=DT.maps.waste.points.camp;
      if(inView(r,160)){
        const stream=[];
        for(let j=-17;j<=17;j++)stream.push(r.x+j*10,r.y+Math.sin(j*.33)*11+j*2);
        path(stream,'#594e48',11);path(stream,'#49747e',8);path(stream,'#97d7cd',2);
        littleBoat({x:r.x+24,y:r.y+10},true)
      }
      if(inView(h)){
        d.person(c,h.x-52,h.y+11,'hunter','human',1,false,.94);
        d.person(c,h.x-31,h.y+3,'warrior','kuafu',-1,false,.97);chest({x:h.x-73,y:h.y+8});
        word(h.x-49,h.y-34,'归来的商队','#f3dda1',7)
      }
    }
 }
 return {next,act,tick,event,draw}
}
