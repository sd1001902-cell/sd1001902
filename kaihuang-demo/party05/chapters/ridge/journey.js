// 书中的任务名、顺序和章节由 BOOK 提供，下面只写每步能做的事。
// 坐标使用底图上的像素。任务存档只保留步骤序号，不保存单位及寻路引用。
const Journey=(()=>{
  const act=(id,x,y,verb,desc,who,text)=>({id,x,y,verb,desc,who,text,kind:'talk'});
  const walk=(id,x,y,desc,msg,altKill='')=>({id,x,y,desc,msg,altKill,verb:'到达',kind:'go'});
  const air=(id,x,y,desc,msg,altKill='')=>({id,x,y,desc,msg,altKill,verb:'滑翔',kind:'flight'});
  const fight=(id,x,y,mtype,name,desc,msg,form='')=>({id,x,y,mtype,name,desc,msg,form,verb:'迎战',kind:'battle'});
  const use=(id,x,y,form,desc,msg,alt=null)=>({id,x,y,form,desc,msg,alt,verb:alt?'绕行':'化身',kind:'power'});
  const alarm=(a,hazard)=>({...a,hazard});
  const main=[
    // 20–22　空橇回来了
    [act('s01',290,234,'询问','问陆伯谁把空橇送了回来','驿丞陆伯','两条狗自己拉回来的。你看，系药橇的绳子只剩半截了！送药的六个人，一个也没回来。'),
     act('s01',201,195,'查验','查看空橇后面的绳结','陆伯','这断口还挂着冰碴。狗脖子上的铜铃也丢了，顺着橇印去黑水滩瞧瞧。')],
    [act('s02',318,147,'拾取','从岸边冰缝取出铜铃','巡山人','犬铃！我刚才听见对面有人敲冰。你摇两下，看他应不应。'),
     act('s02',437,144,'摇铃','在水边摇两下铜铃','黑水滩','叮、叮。风声里传来两声闷响。隔了一会儿，试风崖那边又敲了两下。')],
    [air('s03',540,207,'推摇杆飞过冰沟，落到对岸雪坡','越过冰沟，敲冰声就从雪坡下传来。')],
    [act('s03',761,218,'救人','扒开雪坡上的松雪，拉出阿青','驿卒阿青','总算有人听见了！药橇滑进了松林，剩下五个都追下去了。我还能走，跟你一道去。')],
    // 22–24　先降落在哪一侧，只影响救援顺序。
    [air('s04',432,294,'向左飞，鹿蹄溪在上，翻车坳在下','两边林下有条小径，救完这边再去另一边。')],
    [fight('s05',329,174,'xuanhu','玄狐','避开甩尾，赶走药橇边的玄狐','玄狐松嘴跑了。捡起它叼着的短橇杆，能把橇板撬起来。'),
     act('s05',478,143,'撬橇','用短橇杆撬起橇板，救出两人','被困的驿卒','使劲！好，再抬高一点……我们俩都出来了。橇子轻了不少，有包药掉进了溪里。')],
    [walk('s06',543,176,'踩着浅石走到溪弯','水里有人举着一只油布包。'),
     act('s06',438,201,'接药','站到浅石上接住药包','落水的驿卒','接稳！别管我的腿，先把药搁在石头上。'),
     act('s06',322,259,'拉人','抓住驿卒的手，把他拉上岸','落水的驿卒','好险！幸好你先接了药。这只手冻得快握不住了。')],
    [act('s06',566,263,'合箱','在溪口装好药，查看断销','阿青','算上我，四个都在这儿了。岑队长和老五往北找人帮忙去了。你瞧，橇底的铁销断了，得去风炉镇。')],
    // 24–26　瀑布旁的主路可直接过湖。
    [air('s07',279,212,'飞向谷底冒白汽的黑石滩','铜管漏气了，管箍下钻出了蚩鼠。'),
     fight('s07',556,271,'chishu','蚩鼠','击退守在铜管旁的蚩鼠','蚩鼠丢下一把扳手，钻进了石缝。上方的管箍还在漏气。'),
     act('s07',525,137,'拧紧','用扳手拧紧松动的管箍','地火谷','嘶嘶声停了。你把扳手挂回管架，镇上铁炉的烟囱重新冒出了烟。')],
    [act('s08',301,175,'递交','把断掉的铁销交给石锐','铁匠石锐','这个尺寸好打。来，踩两脚风箱，趁火旺我给你锻一根。'),
     act('s08',397,165,'鼓风','踩风箱，等石锐打出新销','石锐','趁热敲进去，冷了就牢了。你们那两个同伴也来问过路，说是要去冰镜湖。'),
     act('s08',526,245,'装销','把新销敲进药橇底下','阿青','拉得动了！你先去湖上找人，我押着药橇追你。')],
    [act('s09',549,247,'辨认','查看瀑布边的湿绳','湖边渔夫','你认得这绳结？那就快上去。跟着绳走旁边的石阶，别进正中那扇门。'),
     walk('s09',137,199,'沿救生绳上石阶，绕过洞门','绳子绕过了瀑布，另一头一直伸向冰镜湖。')],
    [act('s10',285,188,'系绳','把绳尾系在渔棚的木桩上','湖边渔夫','快看，那冰缝里有只手！我守着桩，你从侧边拉他。'),
     act('s10',552,241,'救人','拉紧救生绳，救出第五人','驿卒老五','岑队长把绳子给了我，独自翻蜂崖求援去了。上面全是蜂巢，他这会儿还没回来……')],
    // 26–28　走木栈打退骄虫，也能绕至梯顶。
    [air('s11',511,232,'滑到巢后，或沿木栈击退骄虫','绕到了巢后，崖边木架上卷着一架绳梯。','jiaochong|fengzi')],
    [alarm(act('s12',355,219,'引开','引开蜂群，离开脚下的红圈','蜂崖','蜂群从石缝里直冲下来。螫雨要落了，快从旁边绕到绳梯去！'),'circle'),
     walk('s12',514,145,'躲开螫雨，绕到木架旁','蜂群扑了个空，绳扣就在手边。'),
     act('s12',559,134,'放梯','解开绳扣，把绳梯放到崖底','蜂崖','梯子放到底，岩壁下传来三声敲击。云梯村脚下有人在等你。')],
    [act('s13',230,264,'搀扶','循敲击声找到领队岑远','领队岑远','我这脚站不住。借我搭把手，送我到村口的台阶上。'),
     walk('s13',307,182,'扶岑远上坡，送他到村里','村医接住了岑远。六个送药人都找到了！')],
    [act('s13',307,182,'拆线','拆开岑远的护腕，取出药方','岑远','缝在里头的油布还干着。方子上圈了红点的那几味，今晚就得用。'),
     act('s13',338,289,'分药','和阿青照方挑出急用的药','阿青','你带这小包先飞过去。大箱我背，咱们在山顶雪驿碰头。')],
    // 28–30　东天口交接给草原地图。
    [walk('s14',406,228,'追到爪印突然消失的岩石旁','松枝落下一团雪。玄豹正伏在前面！'),
     fight('s14',595,157,'xuanbao','玄豹','横移躲开扑击，护住背药的阿青','玄豹退进松林，阿青背着药箱过了山脊。')],
    [walk('s15',174,223,'到断桥边，查看桥头的脚印','断桥旁有串浅脚印，沿侧坡也能过沟。'),
     walk('s15',247,50,'退回桥头，沿上坡绕过断口','前面就是对岸的路绳。'),
     act('s15',588,224,'放绳','解开路绳，接阿青过沟','阿青','拽着绳就稳了！瞧，飞雪台的红绸飘起来了，你带小包先走。')],
    [air('s16',432,206,'从羽纹高台飞往山顶雪驿','雪驿就在前面，急用的药还好好地揣在怀里。'),
     act('s17',318,188,'送药','进前院，把急用药交给桑榆','驿医桑榆','正好，水刚烧开。你闻闻，第一碗药煎好了。阿青也进门了，快去摇铃报平安吧。')],
    [act('s17',524,173,'报平安','摇响门前驿铃，给山下报平安','桑榆','六个人都平安，药也到了。咦，关外那位牧人怎么还站在风口？'),
     act('s18',568,164,'询问','到东天口找守在关口的牧人','牧人阿岚','往年这会儿，蹄声吵得人睡不着。今年我连只鹿都没看见。陪我到关外瞧一眼吧。'),
     act('s18',432,111,'查看','走出东天口，查看空荡的兽道','阿岚','一枚新印子都没有。下山去南风坡吧，沿彩布找找鹿群在哪儿掉了头。')],
    // 30–32　第一种化身。
    [walk('g01',193,325,'沿南风坡的彩布走到坡口','布条往东飘，盾下的草却倒向山脚。'),
     act('g01',392,253,'拨草','拨开倒伏的草，检查蹄印','南风坡','月牙形的蹄印在旧盾前转了半圈，整群鹿都往回走了。你摘下一把带着小牙印的青草，去逐水营找阿岚。')],
    [act('g02',262,171,'询问','到逐水营找牧人阿岚','阿岚','这小家伙昨晚就来了，一声接一声地叫。把南风坡的草递给它，蹲低些。'),
     act('g02',329,210,'蹲下','在帐边蹲下，让小鹿闻闻草','阿岚','它叫了两声！慢点儿，小家伙……跟上它，看看它想往哪儿去。')],
    [walk('g03',437,272,'沿深蹄印走向谷壁','谷壁上刻着一头低下长角的巨犀。'),
     act('g03',231,133,'触摸','触摸石壁上的巨犀刻纹','阿岚','把手按进蹄印。对，就像那头巨犀，低下头，朝谷口冲一次！'),
     use('g03',308,180,'rhino','化身巨犀，朝谷口施展冲撞','一阵碎土从脚边飞过。长角原的小鹿正等着你。')],
    [use('g04',448,201,'rhino','用巨犀冲撞裂石，或绕行侧坡','裂石散开，小鹿穿过缺口，直奔河边。',
       [walk('g04',275,136,'沿犀群走过的侧坡靠近石堆','侧面露出一块能撬动的薄石。'),
        act('g04',383,143,'撬石','从侧面撬松碎石','长角原','几块碎石顺着斜坡滚开了，小鹿从裂口一跃而过。')])],
    // 32–34　护送时允许借石柱绕路。
    [act('g05',315,239,'辨认','检查岸边没入水中的半枚蹄印','饮马滩','泥里只有半个印子。另一半被水冲没了，得从沙洲往回看。'),
     walk('g05',211,181,'走到浅滩中间，回望沙洲','水下还有一排浅印，沿着沙洲弯向白瀑湾。')],
    [walk('g06',424,176,'跟小鹿走到白瀑前','水声太响，得绕到突出的岩石后面去。'),
     act('g06',253,146,'静听','贴着背水的石壁听鹿鸣','白瀑湾','一声，又一声。小鹿竖起耳朵，朝风蚀林那边探出了头。')],
    [alarm(act('g07',446,224,'引狼','走进林口，引正面的狼扑过来','风蚀林','正面的狼已经伏低了身子。另一头绕到了侧面，快去堵住小鹿旁边的缺口！'),'pounce'),
     walk('g07',277,157,'侧移到石缝前，挡住绕路的狼','你守住了缺口，小鹿从你身后钻了过去。')],
    [walk('g07',169,226,'绕到石柱背后，或击退追来的狼','追赶的狼被甩开了，小鹿已经出了林口。','wolf'),
     walk('g08',288,203,'跟着小鹿爬上巨骨坡','草坡上露出一排巨大的肋骨，蹄印从下面穿了过去。')],
    // 34–36　虎扑和普通战斗都能救下小鹿。
    [walk('g08',201,157,'从肋骨下方穿过去','细小的蹄印旁，还藏着几道更深的爪痕。'),
     act('g08',491,241,'辨踪','在碎骨边辨认分开的足迹','巨骨坡','小鹿还在沿小路走。狼从外侧兜了个圈，想抢在它前面。')],
    [act('g09',432,132,'触摸','触碰虎踞岩壁上的爪印','虎踞岩','指尖正好嵌进了虎爪。伏低身子，再看金穗海，只有两道草痕在逆着风动。'),
     walk('g09',535,207,'走到岩台边，看清草里动静','猛虎已经盯住了逆风而行的狼。')],
    [fight('g10',534,187,'wolf','潜行的狼','锁定鹿道上的狼，猛虎扑击或迎战','狼退回草里。小鹿沿着水边的石阶跑了下去。','tiger')],
    [walk('g11',423,219,'沿石阶下谷，到残轮旁的分岔口','车轮还卡在水里。树根那头传来两声短鸣。'),
     walk('g11',480,145,'退到树根旁，让出小路','小鹿一头扎进母鹿怀里。鹿群却挤在岸边，过不了河。')],
    // 36–38　疏通支流。
    [walk('g12',608,177,'循海鸟找到干涸的旧河口','河床里只剩晒白了的卵石。'),
     act('g12',420,253,'溯流','沿露出的卵石找到旧支流','望海崖','沙里埋着半截车辐，和独木丘那只残轮一样宽。旧支流断了，水全挤进了鸣石峡。上游传来一阵闷响。')],
    [walk('g13',243,225,'循闷响沿河岸窄道往上走','越往上走，水撞石头的声音越响。'),
     act('g13',493,134,'远眺','登上红石坡，眺望万蹄渡','鸣石峡','几块倒石堵住了支流口。大鹿能跳过去，幼鹿每一次都退了回来。')],
    [walk('g14',551,227,'跟着巨猿找到它起跳的石台','巨猿从岸边跃起，台上留下了一只湿掌印。'),
     act('g14',421,147,'触摸','把手贴在石台上的掌印里','猿栖涧','掌印比你的手大了好几圈。学着巨猿的样子，屈膝，朝河堤跳过去。'),
     use('g14',353,181,'ape','化身巨猿，向侧面施展跳砸','脚下的土堤震了震。顺着堤岸就能到万蹄渡。')],
    [use('g15',449,216,'ape','用巨猿跳砸裂石，或沿岸绕行','裂石轰然散开。支流恢复通水，主河道露出了一排浅滩。',
       [walk('g15',573,143,'沿岸找到支撑倒石的窄石','有一道水线从窄石底下渗出来。'),
        act('g15',490,147,'推石','推走底下的窄石','万蹄渡','倒石顺势滚了下去。河水重新分成两股，鹿群开始踏过浅滩。')])],
    // 38–40　主线只引开雷兕，精英战留给支线。
    [walk('g16',424,179,'守在断戟门旁，等第一批鹿通过','蹄声突然乱了，门外的长草朝两边倒去。'),
     act('g16',543,249,'追踪','沿着门外压倒的草寻找动静','断戟门','湿土里露出一截断戟，戟上也有南风坡的盾纹。远处闪过一道白光，鹿群全停下了。雷声从伏雷原传来。')],
    [alarm(act('g17',421,222,'引开','到空地引开正对鹿群的雷兕','伏雷原','长角对准了你。等它低下头，马上往旁边闪！'),'charge'),
     walk('g17',334,132,'避开冲锋，退到空地侧面','雷兕冲过了空地，鹿道空出来了。')],
    [walk('g17',290,261,'绕到谷口外侧，追上落后的小鹿','草丛里又钻出一头狼，紧跟着幼鹿不放。'),
     fight('g17',587,225,'wolf','追鹿的狼','赶走追咬幼鹿的狼','母鹿在谷口回应了小鹿。'),
     walk('g17',441,130,'退到路旁，先让鹿群进谷','鹿群从身旁跑过。谷里有人在朝你招手。')],
    [act('g18',305,237,'报信','在归牧谷向阿岚报平安','阿岚','听，还是那两声鹿鸣！咱们往旁边站站。等它们过来，我把这条路标彩布编成披肩扣送你。'),
     walk('g18',202,164,'站到兽道旁，等熟悉的身影','母鹿和小鹿带着兽群归谷。万蹄声中，阿岚给你别上了彩布披肩扣。')]
  ];
  const sides={
    s00:[act('s02',224,149,'打捞','在回水湾捞起一封湿信','黑水滩','信上的墨都洇开了，信尾还依稀认得一个“陆”字。'),
         act('s01',290,234,'交信','回松雪驿请陆伯辨认笔迹','陆伯','是我闺女寄来的！她说今年织了条新围巾。信封里还夹着一小截红线呢。')],
    s01:[walk('s03',316,148,'沿两行细爪印绕到矮松后','两只耳鼠一溜烟蹿走了，松针下露出一角麻布。'),
         act('s03',213,207,'拉出','拉出松枝下的粮袋','试风崖','袋子上烙着一枚犬爪印。把线头再系紧一点，橇犬今晚的口粮就保住了。')],
    s02:[fight('s04',599,166,'baishou','白首','到旧哨背坡，避开白首的虎爪','白首收起双爪飞远了。林下那条近路又能走了。')],
    s03:[walk('s05',429,212,'沿药橇的滑沟往回找','沟边滚落的松果都被风吹到了同一块石头后。'),
         act('s05',257,139,'采摘','摘下背风石旁的雪莲','翻车坳','你掐下盛开的一朵，把另一枚花苞留在了石缝里。')],
    s04:[fight('s07',584,154,'wulie','乌鬣','引乌鬣扑空，等虎啸结束再近身','乌鬣转身没入山谷，管道工从藏身的石头后走了出来。')],
    s05:[act('s09',443,199,'辨认','查看瀑布后石门上的旧字','守门人','门里就是黑水玄宫。今天要去湖边，放下门旁的梯子就能少走一大段。'),
         act('s09',665,187,'放梯','松开木闩，放下通向冰镜湖的梯子','守门人','梯脚落稳了。回湖边的渔夫，再不用绕着瀑布爬了。')],
    s06:[fight('s12',220,180,'fengjun','蜂君','进侧洞挑战蜂君，避开螫雨','嗡鸣声渐渐平息。采蜜人重新挑起了蜜桶。')],
    s07:[walk('s13',464,151,'从村后木梯登上晒药台','药架上有一撮小小的耳毛。'),
         fight('s13',567,182,'ershu','偷药的耳鼠','从晒药架下赶走耳鼠','耳鼠扔下药根逃了，药农趁着天晴摊开了新药。')],
    s08:[air('s17',308,233,'从门外的回程木台飞回云梯村','兜里的护腕已被风吹干，岑远就在村口。'),
         act('s13',307,182,'归还','把拆开的护腕还给岑远','岑远','我听见驿铃了。下次上山，还用它包药方。我得在内侧多缝一道线。')],
    s09:[act('s01',236,280,'系铃','把铜铃系回橇犬的颈带上','陆伯','你听，还是这个脆声儿。哎，跑慢点！它想给你领路呢。'),
         walk('s01',526,282,'跟着橇犬跑到第一个弯道','橇犬回头等你，铜铃又响了两下。')],
    g00:[act('g01',746,222,'取布','从坡边的矮树上取下彩布','南风坡','一条褪了色的布带缠在树枝上，断口和坡口的路标正好对上。'),
         act('g01',171,316,'系紧','把彩布重新系到坡口的木杆上','阿岚','这回打个双结，风再大也吹不跑了。站在营边都能看见它。')],
    g01:[walk('g02',146,263,'从外侧绕到落单小羊的身后','小羊看见了你，朝帐篷迈了两步。'),
         walk('g02',264,207,'跟着小羊往帐篷边走','大羊叫了一声，小羊撒开蹄子跑回羊群。')],
    g02:[act('g05',244,192,'扛起','把湿沙洲上的盐袋扛起来','饮马滩','袋底快被水浸透了。岸上的木槽旁边还有一块干地。'),
         act('g05',593,158,'放回','把盐袋放到高岸干燥处','饮马滩','盐袋靠着木槽立稳，白色的盐粒一颗也没漏出来。')],
    g03:[fight('g07',624,245,'huier','灰耳','在外圈石柱间挑战灰耳，小心回扑','灰耳带着残狼跑远，几只野兔从石柱后探出头来。')],
    g04:[walk('g08',295,158,'走到巨骨背风的一面','骨缝里有什么东西晃了一下。'),
         act('g08',199,223,'拾取','从骨缝中捡起铜镜','牧人','认得这只小羊吧？是我的镜子。咦，背面这两道牛角纹……我爹说是蚩尤留下的。可我爹又没见过他。')],
    g05:[act('g11',465,165,'拾果','捡起巨树下落熟的果子','独木丘','老鹿伸着脖子，还是够不到树上的果子。树根旁正好落了一颗。'),
         act('g11',342,266,'放下','把熟果搁在老鹿身旁的矮石上','独木丘','老鹿先闻了闻，然后一口叼走了果子。')],
    g06:[walk('g12',260,186,'沿海鸟盘旋的石阶走下去','守阶人指了指朝海的一道拱门。'),
         act('g12',166,152,'辨认','记下流波海墟的入口','守阶人','涨潮时水会漫过最下面的两级台阶。记住这扇门，等同伴到齐了再进去。')],
    g07:[act('g14',239,168,'拾果','去洞口拾回滚远的野果','猿栖涧','小猿伸长了胳膊，又不敢离开大猿身边。'),
         act('g14',606,221,'递给','把果子递给石台边的小猿','猿栖涧','小猿双手抱着果子，蹬了两下石壁就爬回了高台。')],
    g08:[walk('g16',292,208,'从门楼北边的岔口上山','山路拐弯处露出一排青铜门钉。'),
         act('g16',380,141,'辨认','记住北极天柜的青铜门','守门人','老人说黄帝的车从这道门过去了。我在这儿守了三十年，只见过往回走的车辙。想去北极天柜，等同伴到齐再进门。')],
    g09:[fight('g17',587,214,'leisi','雷兕','挑战雷兕，躲开冲锋和随后的落雷','最后一道雷光消散了。雷兕转身离开，草地上只留下一行焦痕。')]
  };
  const trail=act('g17',432,229,'查验','沿折断的草叶检查地上焦痕','伏雷原','焦痕一直通向远处的空地。雷兕已经离开，鹿群前面的路空出来了。');
  // 沿途的猎物按据点计数，不挤占已经存档的对话、飞行与化身步骤。
  // 平时路过顺手清怪也算，之后切换支线或读档不会白打。
  // 地点、故事中的击杀、可选围猎、首次目标。围猎按原支线规则发金币。
  const patrol={
    m01:['s02',12,20,'清理冰岸'],s01:['s03',12,20,'赶走偷粮的野兽'],
    s02:['s04',14,22,'清理旧哨背坡'],m05:['s05',16,26,'守住翻车坳'],m07:['s06',12,20,'护送伤员'],
    s04:['s07',14,24,'驱散地火谷兽群'],m11:['s10',14,22,'守住渔棚'],
    m13:['s12',16,26,'驱散崖边蜂群'],m16:['s14',16,26,'保护运药队'],m17:['s15',12,20,'清出过桥的路'],
    g00:['g01',12,20,'驱赶坡上野兽'],g01:['g02',12,20,'守住羊圈'],m22:['g03',14,24,'循蹄印清路'],
    m23:['g04',16,26,'击退堵路的野兽'],g02:['g05',12,20,'守住盐袋'],g03:['g07',16,26,'赶走灰耳的兽群'],
    m28:['g08',14,24,'清理巨骨坡'],m30:['g10',16,26,'保护落单的小鹿'],
    m33:['g13',14,22,'打通河岸'],g07:['g14',12,20,'保护幼猿'],g08:['g16',14,22,'清理山门'],m38:['g17',16,26,'护送鹿群']
  };
  // 每张地图只在两个章首设等级要求，可做支线、自由狩猎或下副本。
  const limits={m08:24,m16:28,m28:34,m36:38};
  const fields={s:['s02','s04','s05','s07','s10','s11','s12','s14'],g:['g03','g05','g06','g08','g10','g13','g14','g16','g17']};
  const jobs={},patrolAt={};
  for(const [key,[id,need,more,desc]] of Object.entries(patrol)){
    const again=id+'hunt';
    patrolAt[id]=key;
    jobs[key]={id,need,desc,kind:'hunt',verb:'迎战'};
    jobs[again]={...jobs[key],parent:key,need:more,desc:'击败附近野兽'};
    sides[again]=[jobs[again]];
  }
  function hunts(k=map()){
    return Object.entries(jobs).filter(([,v])=>v.parent&&v.id[0]===k&&has(v.parent))
      .map(([key,v])=>({key,id:v.id,n:hunted(key),need:v.need,lv:QPts[v.id].lv,done:has(key)}))
      .sort((a,b)=>Number(a.done)-Number(b.done)||Math.abs(a.lv-CH.lv)-Math.abs(b.lv-CH.lv))
  }
  const hunted=key=>Math.max(0,Math.min(jobs[key].need,QL.state.hunts?.[key]|0));
  function nextHunt(key){
    const lv=limits[key];
    if(CH.lv<lv){
      const spots=fields[lv<30?'s':'g'];
      const id=spots.reduce((a,b)=>Math.abs(QPts[a].lv-CH.lv)<=Math.abs(QPts[b].lv-CH.lv)?a:b);
      const desc=id[0]==='g'?lv+'级续主线 · '+QPts[id].n+'练级':lv+'级继续 · 支线、围猎或副本';
      return {id,lv,kind:'train',verb:'迎战',desc}
    }
    return jobs[key]&&hunted(key)<jobs[key].need?jobs[key]:null
  }
  function huntPoint(t){
    const q=game()?.ridge,center=QPts[t.id];
    if(!q||!nearMap(t.id))return center;
    // 追最近的活怪。清完一轮后回到营地外围，等野怪自然刷新。
    let aim=null,gap=Infinity;
    for(const e of game().units){
      if(!e.wildPoint||e.zoneId!==t.id||e.wildPoint.road||e.elite||!e.alive||e.reset)continue;
      const d=dist(game().player,e);
      if(d<gap){gap=d;aim=e}
    }
    return aim||q.wild?.posts?.find(p=>p.id===t.id&&!p.road)?.home||center
  }
  const formsAt={rhino:[22,2,'冲撞'],tiger:[29,1,'扑击'],ape:[34,2,'跳砸']};
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const keyOf=n=>'m'+String(n).padStart(2,'0');
  const game=()=>typeof G!=='undefined'?G:lastGame;
  let lastGame=null,installed=false;
  // 沿用野外单位的属性和技能处理，不生成团本首领。
  function install(){
    if(installed||typeof MOB==='undefined')return;
    MOB.huier={...MOB.wolf,n:'灰耳',elite:1,art:['dy','heju',1.55],hp:12100,dmg:176,iv:1.65,r:20,spd:150,
      abil:[{k:'line',n:'飞扑',wind:1.2,len:295,w:62,dmg:370,first:1.2,cd:9},
            {k:'line',n:'回扑',wind:1.05,len:298,w:65,dmg:415,first:3.8,cd:9}]};
    MOB.leisi={n:'雷兕',elite:1,art:['dyb','xiqu',.84],hp:14600,dmg:190,iv:1.9,r:32,spd:121,aggro:155,
      abil:[{k:'line',n:'奔雷冲',wind:1.45,len:356,w:72,dmg:475,first:1.6,cd:10},
            {k:'circleT',n:'落雷',cnt:2,self:1,r:73,delay:1.42,dmg:404,first:4.4,cd:10}]};
    installed=true;
  }
  function progress(){
    const s=QL.state;
    s.sides??={};
    const j=s.journey??={};
    j.parts??={};j.paths??={};
    return j;
  }
  // 正式角色共享一份存档。任务步骤的键全局唯一，只切换主线计数与追踪项。
  function map(){
    const s=QL.state;
    if(s.journey?.map)return s.journey.map;
    return s.main>20||s.main===20&&s.id?.[0]!=='s'?'g':'s';
  }
  function count(k){
    const s=QL.state,j=s.journey;
    if(j?.map&&j.map!==k)return j.maps[k].main;
    if(k==='g')return Math.max(20,s.main||0);
    // 直接进入草原的旧角色不能凭等级判为雪山已通关。
    if(!j?.map&&map()==='g')return s.visits?.s18?20:0;
    return Math.min(20,s.main||0);
  }
  function selectMap(k){
    if(k!=='s'&&k!=='g')return false;
    const s=QL.state,j=progress(),old=map();
    if(!j.maps)j.maps={s:{main:count('s'),track:''},g:{main:count('g'),track:''}};
    const last=j.maps[old],next=j.maps[k];
    last.main=count(old);
    last.track=s.track||'';
    if(old==='s')last.air=s.airTrip;
    if(old!==k){
      retire();
      delete s.airTrip;
      if(k==='s'&&next.air)s.airTrip=next.air;
    }
    j.map=k;
    s.main=next.main;
    s.track=next.track||'';
    if(s.track&&(s.track[0]!==k||!Object.hasOwn(sides,s.track)||has(s.track)||blocked(s.track)))s.track='';
    return true;
  }
  function mainKey(n=QL.state.main){
    if(n>=40||n>=20&&QL.state.journey?.map==='s')return '';
    return keyOf(progress().right&&(n===5||n===6)?11-n:n);
  }
  function has(key){
    if(Object.hasOwn(sides,key))return !!QL.state.sides?.[key];
    if(!/^m[0-3][0-9]$/.test(key))return false;
    const n=Number(key.slice(1));
    const done=count(n<20?'s':'g');
    if(done===6&&(n===5||n===6))return mainKey(5)===key;
    return n<done;
  }
  function blocked(key){
    if(jobs[key]?.parent&&!has(jobs[key].parent))return '先完成当地任务';
    if((key==='s08'||key==='s09')&&!has('m19'))return '完成「没来的兽群」后可回访';
    return '';
  }
  // 已完成任务与任务内步骤构成物品交接凭据。旧存档也可还原，不占装备包格子。
  const handoffs={
    s:[
      ['橇犬铜铃','m01',1,'s09',1],['短橇杆','m05',1,'m05',2],
      ['油布药包','m06',2,'m07',1],['断铁销','m07',1,'m09',1],
      ['管箍扳手','m08',2,'m08',3],['新铁销','m09',2,'m09',3],
      ['救生绳','m10',1,'m11',2],['岑远的护腕','m15',1,'s08',2],
      ['油布药方','m15',1,'m15',2],['急用药包','m15',2,'m18',2],
      ['落水的信','s00',1,'s00',2]
    ],
    g:[
      ['南风坡的青草','m20',2,'m21',2],['路标彩布','g00',1,'g00',2],
      ['盐袋','g02',1,'g02',2],['熟果','g05',1,'g05',2],['野果','g07',1,'g07',2],
      ['彩布披肩扣','m39',2]
    ]
  };
  function items(k=map()){
    const reached=(key,n)=>!!key&&(has(key)||(QL.state.journey?.parts?.[key]||0)>=n);
    return (handoffs[k]||[]).filter(([,a,b,c,d])=>reached(a,b)&&!reached(c,d)).map(r=>r[0]);
  }
  function summary(k=map()){
    if(k==='s'){
      if(has('m19'))return '药已送达 · 东天口通往涿鹿之野';
      if(has('m18'))return '六人平安 · 药已送达';
      const n=+has('m03')+2*has('m05')+has('m06')+has('m11')+has('m14');
      return '救回驿卒 '+n+'/6'+(has('m15')?' · 送药上山':'');
    }
    if(has('m39'))return '万蹄归谷 · 收到彩布披肩扣';
    if(has('m35'))return '浅滩重现 · 护送兽群归谷';
    if(has('m31'))return '母子团聚 · 寻找过河的浅滩';
    return has('m21')?'跟着小鹿寻找母鹿':'沿兽道寻找失踪的鹿群';
  }
  function practice(){
    if(map()!=='g')return '';
    const target=limits[mainKey()]||(has('m39')?40:0);
    if(CH.lv>=target)return '';
    const tasks=BOOK.g.chapters.flatMap(ch=>ch.side).map(([name,,n],i)=>({name,key:'g0'+i,id:'g'+n}));
    const ready=tasks.filter(t=>!has(t.key)&&QPts[t.id].lv<=CH.lv);
    const side=ready.sort((a,b)=>QPts[b.id].lv-QPts[a.id].lv)[0];
    const hunt=hunts('g').find(h=>!h.done&&h.lv<=CH.lv);
    const suggestion=side?QPts[side.id].n+'支线「'+side.name+'」':hunt?QPts[hunt.id].n+'围猎':'同级野兽';
    return '当前 '+CH.lv+' 级，'+(target===40?'可继续升至 40 级':target+' 级继续主线')+'。推荐'+suggestion+'，也可组队进副本。';
  }
  function unlocked(form){
    if(!Object.hasOwn(formsAt,form))return false;
    const [n,min]=formsAt[form];
    const done=count('g');
    return done>n||done===n&&(progress().parts[keyOf(n)]||0)>=min;
  }
  function forms(){return Object.keys(formsAt).filter(unlocked)}
  function active(){
    const k=QL.state.track;
    return Object.hasOwn(sides,k)&&!has(k)&&!blocked(k)?k:mainKey();
  }
  function current(){
    const key=active();
    if(!key)return null;
    if(jobs[key]?.parent){
      const step=jobs[key];
      return {key,side:true,title:QPts[step.id].n+'围猎',part:0,steps:sides[key],step};
    }
    const j=progress(),side=key[0]!=='m',n=Number(key.slice(1));
    const group=side?key[0]:n<20?'s':'g',index=side?n:n%20;
    const lines=BOOK[group].chapters[side?index>>1:index>>2];
    const title=(side?lines.side[index%2]:lines.main[index%4])[0];
    const path=j.paths[key]||'';
    const normal=side?sides[key]:main[n];
    const steps=path==='foot'&&normal[0].alt?normal[0].alt:
      key==='m37'&&has('g09')?[trail]:normal;
    const part=steps[j.parts[key]]?j.parts[key]:0;
    return {key,side,title,path,part,steps,step:(!part&&nextHunt(key))||steps[part]};
  }
  function nearMap(id){
    const here=game()?.ridge?.id||QL.state.id;
    return !here||here[0]===id[0];
  }
  function point(a){
    const raw=QXY(a.id,a.x,a.y);
    // 两张地图在不同的碰撞网格中；未切图前保持目标的原始世界坐标。
    return typeof QGeo!=='undefined'&&QGeo&&nearMap(a.id)?QGeo.snap(raw.x,raw.y):raw;
  }
  // 鹿道上的伏兵、谷口追鹿的狼各有自己的巡游点。图钉跟着该只狼，出手、扑击和击杀认同一个目标。
  // 清路时若先杀了它，继续引到窝点，迎战时沿用原刷新逻辑补位。
  function quarry(a){
    if(a.kind!=='battle'||a.id[0]!=='g'||!nearMap(a.id))return null;
    const g=game(),anchor=point(a);
    if(!g?.ridge)return null;
    let post=null,d=240;
    if(a.mtype==='wolf')for(const p of g.ridge.wild?.posts||[]){
      if(p.id!==a.id||p.type!==a.mtype||p.road)continue;
      const gap=dist(p.home,anchor);
      if(gap<d){post=p;d=gap}
    }
    // 精英冲出去后仍追踪原单位，回头再点迎战不会从原地召出第二只。
    const enemy=post?g.byId[post.uid]:g.units.find(u=>u.alive&&u.questTarget===a);
    return {post,enemy,home:post?.home||anchor};
  }
  function isQuarry(a,u){
    const q=quarry(a);
    return q?.post?q.enemy===u:u.questTarget===a;
  }
  function target(){
    install();
    const c=current();
    if(!c)return null;
    const a=c.step;
    if(a.kind==='hunt'||a.kind==='train'){
      const p=huntPoint(a);
      return {key:c.key,side:c.side,part:0,title:c.title,desc:a.need?a.desc+' '+hunted(c.key)+'/'+a.need:a.desc,
        verb:a.verb,id:a.id,x:p.x,y:p.y,r:140,kind:a.kind,lv:a.lv,need:a.need,uid:p.wildPoint?p.id:null};
    }
    const q=quarry(a),p=q?(q.enemy?.alive&&!q.enemy.reset?q.enemy:q.home):point(a);
    let desc=a.desc;
    if(c.key==='m01'&&!c.part)desc=(QL.state.fac==='star'?'跟夸山':'跟石锤')+'沿岸边冰缝找铜铃';
    if(c.key==='m05'&&!c.part&&has('m06'))desc='沿林下小径到翻车坳，赶走玄狐';
    if(c.key==='m06'&&!c.part&&has('m05'))desc='沿林下小径到鹿蹄溪，踩浅石过溪';
    return {key:c.key,side:c.side,part:c.part,title:c.title,desc,verb:a.verb,id:a.id,x:p.x,y:p.y,
      r:a.kind==='go'?54:a.kind==='battle'?113:a.kind==='flight'?68:77,
      kind:a.kind,form:a.form||'',mtype:a.mtype||''};
  }
  const save=()=>QL.save?.();
  const hint=msg=>{if(msg&&typeof toast==='function')toast(msg)};
  function match(c){
    const now=current();
    return now&&now.key===c.key&&now.step===c.step&&now.part===c.part;
  }
  function track(key=''){
    if(key&&(!Object.hasOwn(sides,key)||has(key)))return false;
    if(key&&QL.state.journey?.map&&key[0]!==map())return false;
    if(key&&blocked(key)){hint(blocked(key));return false}
    if(key===QL.state.track)return true;
    retire();
    QL.state.track=key;
    save();
    return true;
  }
  function inReach(t,g=game(),extra=0){
    if(!t||!g?.player||g.player.alive===false||!nearMap(t.id)||dist(g.player,t)>t.r+extra)return false;
    return t.id[0]!=='g'||QGeo.clear(g.player.x,g.player.y,t.x,t.y);
  }
  // 在两个交互之间也存档。支线切换不重置其他任务的步骤。
  function stepOn(c,msg=c.step.msg){
    if(!match(c))return false;
    const j=progress(),s=QL.state;
    if(c.part+1<c.steps.length){
      QL.cancel?.();
      j.parts[c.key]=c.part+1;
      if(c.step.hazard)warn(c);
      if(c.key==='m29'||(c.key==='m22'||c.key==='m34')&&c.part===1){
        const f=c.key==='m29'?'tiger':c.key==='m22'?'rhino':'ape';
        if(typeof Beast!=='undefined')Beast.enter(f);
      }
      QL.status?.();
      save();
      hint(msg||target()?.desc);
      return true;
    }
    delete j.parts[c.key];
    delete j.paths[c.key];
    if(c.step.kind==='flight'&&s.airTrip===c.step.id)delete s.airTrip;
    if(c.side){
      s.sides[c.key]=true;
      s.track='';
    }else{
      s.main++;
      if(j.map)j.maps[j.map].main=s.main;
    }
    QL.done({key:c.key,title:c.title,side:c.side,hunt:!!c.step.parent,msg:msg||''});
    return true;
  }
  function fly(id,choice=''){
    const c=current();
    if(!c||c.step.kind!=='flight'||c.step.id!==id)return false;
    if(id==='s04'){
      const right=choice==='right'||choice==='up'||choice==='s06'||!choice&&game()?.ridge?.id==='s06';
      progress().right=right;
      return stepOn(c,right?'先救鹿蹄溪里的人，再走林下小径去翻车坳。':'先去抬药橇，再走林下小径去鹿蹄溪。');
    }
    return stepOn(c);
  }
  function power(form,origin,hits){
    const c=current(),t=target(),g=game();
    if(!c||!unlocked(form)||Beast.form!==form||!hits?.has||!nearMap(t.id)||!g?.player||g.player.alive===false||!origin||
       !Number.isFinite(origin.x)||!Number.isFinite(origin.y))return false;
    const reaches=(spot,r)=>[origin,g.player].some(p=>dist(p,spot)<=r&&QGeo.clear(p.x,p.y,spot.x,spot.y));
    // 走上侧坡后依然可以用原来的兽形解围，不重复发奖、不重置其他任务。
    if(c.path==='foot'&&!c.side){
      const first=main[Number(c.key.slice(1))]?.[0];
      if(!first?.alt||first.form!==form)return false;
      const rock=point(first);
      if(!reaches(rock,77))return false;
      const j=progress();delete j.paths[c.key];delete j.parts[c.key];
      return stepOn(current())
    }
    if(!t.form||t.form!==form)return false;
    // 招牌技回调发生在落地后，起手或落点靠近任务区都视为有效。
    if(!reaches(t,t.r))return false;
    if(t.kind==='battle'){
      const hit=g.units?.some(u=>u.zoneId===t.id&&u.mtype===t.mtype&&!u.wildPoint?.road&&!u.retreating&&
        hits?.has(u.id)&&isQuarry(c.step,u));
      if(!hit){hint('选中潜行的狼再扑击，或用职业技能击退它');return false}
    }
    return stepOn(c);
  }
  function engageTarget(c,t){
    const a=c.step,g=game();
    const q=quarry(a);
    if(q?.enemy?.alive&&q.enemy.reset){hint(a.name+'正在返回');return false}
    let mob=q?.enemy?.alive?q.enemy:null,d=240;
    if(!q)for(const u of g.units||[]){
      if(!u.alive||u.zoneId!==t.id||u.mtype!==a.mtype||u.retreating||u.journeyActor||u.wildPoint?.road)continue;
      const delta=dist(u,t);
      if(delta<d){d=delta;mob=u}
    }
    if(!mob&&(!q||q.post)&&typeof QWild!=='undefined')mob=QWild.summon(g,t.id,a.mtype,t);
    if(!mob)mob=QL.enemy(t.id,a.mtype,a.x,a.y,a.name);
    if(!mob){hint('目标尚未出现，请稍后再试');return false}
    if(q&&!q.post)mob.questTarget=a;
    if(t.id[0]==='g'&&!QGeo.clear(g.player.x,g.player.y,mob.x,mob.y)){hint('目标在障碍后，沿路靠近再迎战');return false}
    if(g.input)g.input.target=mob.id;
    g.player.target=g.player.pick=mob.id;
    if(typeof engage==='function'&&!mob.combat&&!mob.reset)engage(g,mob,g.player);
    hint('已锁定'+a.name+'，用技能迎战');
    return true;
  }
  function kill(mob){
    if(!mob?.mtype||mob.alive===true||mob.retreating||mob.journeyCredit||mob.journeyActor||mob.wildPoint?.road)return false;
    if(mob.zoneId?.[0]==='g'&&(mob.team!==1||mob.alive!==false||!(mob.hp<=0)||game()?.byId?.[mob.id]!==mob))return false;
    const c=current();
    const job=mob.wildPoint&&!mob.elite&&mob.team===1&&mob.hp<=0;
    let changed=false;
    if(job&&patrolAt[mob.zoneId]){
      // 首轮顺路计数。额外围猎须玩家选择，可随时换回主线，离开后进度保留。
      const key=c?.step.parent&&c.step.id===mob.zoneId?c.key:patrolAt[mob.zoneId],t=jobs[key];
      if(!has(key)&&!progress().parts[key]&&hunted(key)<t.need){
        const s=QL.state;s.hunts??={};s.hunts[key]=hunted(key)+1;
        changed=true;mob.journeyCredit=true;
        if(c?.key===key&&hunted(key)===t.need){
          if(t.parent)return stepOn(c,'围猎完成');
          hint(t.desc+'完成 · '+(target()?.desc||'继续探索'))
        }
        QL.status?.();save()
      }
    }
    if(!c||c.step.id!==mob.zoneId||c.step.kind==='hunt'||c.step.kind==='train'){
      return changed
    }
    const a=c.step;
    if(a.kind==='battle'&&a.id[0]==='g'&&!isQuarry(a,mob))return changed;
    if(a.mtype!==mob.mtype&&!(a.altKill&&a.altKill.split('|').includes(mob.mtype))){
      return changed
    }
    mob.journeyCredit=true;
    return stepOn(c,c.key==='m12'?'挡路的骄虫飞散了，顺着栈道走到蜂崖。':a.msg);
  }
  function activate(){
    const c=current(),t=target(),g=game();
    if(!c||!inReach(t,g,3))return false;
    const a=c.step;
    switch(a.kind){
      case 'go':return stepOn(c);
      case 'battle':return engageTarget(c,t);
      case 'hunt':case 'train':{
        const e=g.byId[t.uid];
        if(!e?.alive){hint('附近的兽群正在返回');return false}
        g.input.target=g.player.target=g.player.pick=e.id;
        if(!e.combat&&!e.reset&&QGeo.clear(g.player.x,g.player.y,e.x,e.y))engage(g,e,g.player);
        return true
      }
      case 'flight':hint('起飞后落在标记处');return false;
      case 'power':{
        if(a.alt){
          progress().paths[c.key]='foot';
          save();
          hint(a.alt[0].desc);
          return true;
        }
        if(typeof Beast!=='undefined'&&Beast.form!==a.form)Beast.enter(a.form);
        hint('按下「'+formsAt[a.form][2]+'」试一试');
        return true;
      }
      default:{
        const owner=progress();
        let answered=false;
        const speech=c.key==='m05'&&has('m06')?'再抬高一点……好，我们俩都出来了！你连掉进溪里的药也找回来了，快去溪口合箱吧。':a.text;
        QL.say(a.who,speech,()=>{
          if(answered||progress()!==owner)return;
          answered=true;
          stepOn(c);
        });
        return true;
      }
    }
  }
  // 主线引开灰耳和雷兕时，仅使用一次锁定的冲锋。独立支线才结算精英战。
  let raid=null;
  function retire(){
    if(!raid)return;
    const {g,actor,zone}=raid;
    raid=null;
    const zoneIndex=g.zones?.indexOf(zone)??-1;
    if(zoneIndex>=0)g.zones.splice(zoneIndex,1);
    if(!actor||!actor.alive)return;
    actor.retreating=true;
    // 退走不走伤亡函数，也不结算掉落或支线。
    const i=g.units?.indexOf(actor)??-1;
    if(i>=0)g.units.splice(i,1);
    if(g.byId)delete g.byId[actor.id];
    if(g.player.target===actor.id)g.player.target=0;
    if(g.player.pick===actor.id)g.player.pick=0;
    if(g.input?.target===actor.id)g.input.target=0;
  }
  function warn(c){
    const g=game(),p=g?.player;
    if(!p)return;
    const hazard=c.step.hazard;
    const z={x:p.x,y:p.y,t:1.65,s:0,dmg:Math.round((p.hpMax||1000)*.095)};
    if(hazard==='circle'){
      if(typeof addZone==='function')addZone(g,{...z,kind:'circle',n:'螫雨',r:80});
      return;
    }
    const big=hazard==='charge';
    retire();
    const type=big?'leisi':has('g03')?'wolf':'huier';
    const actor=QL.enemy(c.step.id,type,big?612:632,big?223:208,big?'雷兕':type==='wolf'?'草狼':'灰耳');
    if(!actor)return;
    actor.journeyActor=true;
    // 短暂借用退战保护，不让自动索敌把剧情里的冲锋当成支线精英战。
    actor.reset=true;
    actor.aggro=0;
    actor.abil=[];
    actor.spd=0;
    actor.face=Math.atan2(p.y-actor.y,p.x-actor.x);
    // 以真实站位锁定冲锋。起点到玩家之间若有石柱，先从玩家一侧露头，终点停在下一面墙前。
    const ux=Math.cos(actor.face),uy=Math.sin(actor.face);
    const range=dist(actor,p);let start=range,extra=132;
    while(start>0&&!QGeo.clear(p.x,p.y,p.x-ux*start,p.y-uy*start))start=Math.max(0,start-8);
    actor.x=actor.px=p.x-ux*start;actor.y=actor.py=p.y-uy*start;
    while(extra>0&&!QGeo.clear(actor.x,actor.y,p.x+ux*extra,p.y+uy*extra))extra=Math.max(0,extra-8);
    const len=start+extra;
    const line={...z,kind:'line',x:actor.x,y:actor.y,n:big?'奔雷冲':'飞扑',a:actor.face,len,w:big?72:58,phys:1};
    const zone=addZone(g,line);
    raid={g,actor,line,zone,time:0};
  }
  function tick(g,dt){
    lastGame=g;
    if(raid){
      if(g!==raid.g||!raid.actor.alive||g.player?.alive===false){retire()}
      else{
        const {actor,line}=raid;
        raid.time+=dt;
        const u=Math.min(1,Math.max(0,(raid.time-line.t)/.42));
        if(u>0){
          const x=line.x+Math.cos(line.a)*line.len*u,y=line.y+Math.sin(line.a)*line.len*u;
          actor.x=x;actor.y=y;
          if(u>=1)retire();
        }
      }
    }
    if(!g?.player||g.player.alive===false||g.state&&g.state!=='play')return;
    // 选的是落点。尚未开始施救时，走林间小径换到另一侧也可先救眼前的人。
    if(QL.state.main===5&&!QL.state.track){
      const j=progress(),other=j.right?'s05':'s06';
      if(!j.parts.m05&&!j.parts.m06&&g.ridge?.id===other&&dist(g.player,QXY(other))<305){
        j.right=!j.right;
        save();
        QL.status?.();
      }
    }
    const c=current();
    g.ridge.hunt=(c?.step.kind==='hunt'||c?.step.kind==='train')?c.step.id:null;
    if(c?.step.kind==='go'&&inReach(target(),g))stepOn(c);
  }
  return {install,forms,unlocked,has,mainKey,target,inReach,activate,track,fly,power,kill,tick,selectMap,map,items,summary,practice,blocked,hunts};
})();
