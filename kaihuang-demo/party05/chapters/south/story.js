/* 南境 · 星落之晨。故事状态保存在角色档，场景临时站位与动作绝不跨图。 */
const DawnStory=d=>{
  const ch=d.ch,s=d.state.story,p=d.p,W='waste',seal=ch.fac==='seal',
    home=seal?'pine':'peach',capital=seal?'bell':'sun',leader=seal?'海因':'姜离',
    village=seal?'松风村':'桃溪村',town=seal?'钟塔城':'扶桑营',scout=seal?'老乔':'石肩',
    first=seal?'mill':'ferry',rescue=seal?'barn':'bridge',trace=seal?'tracks':'fox';
  if(!Number.isInteger(s.i)||s.i<0||s.i>21)s.i=0;
  for(const key of ['steps','fails','kills','found','tips','props','visits','pineLeads'])if(!s[key]||typeof s[key]!=='object')s[key]={};
  // 旧档中这五条委托的第二步已经领过奖励。新档由 book8 标识，保留实际的中途进度。
  if(!s.book8)for(const id of ['tools','tithe','shards','rope','pillar']){
    if(s.steps[id]===2)s.steps[id]=4
  }
  // 旧版药篓只有一步，已经领过的奖励不要重复结算。
  if(!s.pineJournal){
    if(s.steps.herbs===1)s.steps.herbs=2;
    s.pineJournal=1;
  }
  const other=seal?{name:'小满',cls:'hunter',race:'elf'}:{name:'细雨',cls:'mage',race:'qingqiu'};
  function setCompanion(a){if(a?.name&&a.cls&&a.race)s.friend={...a}}
  const friend=()=>s.friend||other;
  const companion=()=>s.i>=5?friend():null;
  const cart=seal&&typeof PineLayout!=='undefined'?PineLayout.objects.find(o=>o.t==='prop'&&o.id===1):null;
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const coord=(z,k)=>typeof k==='string'?DT.maps[z].points[k]:k;
  const point=k=>coord(W,k);
  const near=(z,k,r=24)=>d.zone===z&&dist(p,coord(z,k))<=r&&DT.clear(z,p,coord(z,k));
  const offsets=new Map();
  function offset(z,k,dx,dy){
    const key=z+'/'+(typeof k==='string'?k:k.x+','+k.y)+'/'+dx+'/'+dy;
    if(!offsets.has(key)){
      const a=coord(z,k),len=Math.hypot(dx,dy);
      let best=a,score=0;
      for(const angle of [0,.36,-.36,.8,-.8,1.57,-1.57,2.2,-2.2,Math.PI]){
        const b=DT.snap(z,a.x+dx*Math.cos(angle)-dy*Math.sin(angle),a.y+dy*Math.cos(angle)+dx*Math.sin(angle));
        if(!DT.clear(z,a,b))continue;
        const value=Math.min(len,dist(a,b))-Math.abs(angle)*len*.08;
        if(value>score){score=value;best=b}
        if(score>=len*.97)break;
      }
      offsets.set(key,best)
    }
    return offsets.get(key)
  }
  let entered='',active='',pulse=0,crystal=0,guideText='',guideUntil=0,idle=0,travel=0,phase=0,follow=null,recheck=0,crowd=[],fox=null,fauna=null,guest=null;
  function cartSpot(friend){
    if(!cart)return offset(home,rescue,friend?-17:32,0);
    const anchor=coord('pine','barn');
    return offset('pine','barn',cart.x-anchor.x-(friend?cart.w*.62:13),cart.y-anchor.y+(friend?10:18))
  }
  function rescueHelper(){
    if(d.zone!==home)return;
    if(s.i===3||s.i===4){
      if(guest)return;
      const base=cartSpot(true);
      guest={...base,...friend(),base,k:rescue,face:1,moving:false};
      crowd.push(guest)
    }else if(guest){
      crowd.splice(crowd.indexOf(guest),1);
      guest=null
    }
  }
  const skills={
    warrior:'拉开几步，用冲锋拦住它',paladin:'站稳，用圣疗恢复生命',priest:'用愈合照顾受伤的人',
    mage:'边退边用冰刺减速',hunter:'移动时也能速射',rogue:'淬毒后接撕裂',warlock:'先挂咒再抽魂，躲开时咒照样烧'
  };
  const clue=(k,str,t=4,force=false)=>{
    if(s.muted||(!force&&s.tips[k]))return;
    s.tips[k]=1;guideText=str;guideUntil=d.t+t;
  };
  const guided=()=>!s.muted;
  if(ch.cls==='warlock')Object.defineProperty(skills,'warlock',{get:()=>khWlTi(ch)?'站远读摄魂弹，满七魄就下号令':'先挂咒再抽魂，躲开时咒照样烧'});
  function guide(on=true){s.muted=!on;s.tips={};guideText='';guideUntil=0;idle=0;travel=0;d.save()}
  function award(xp,gold=0,item='',pot=0,source='星落之晨'){
    const notes=[];
    if(xp>0){
      const earned=gainXp(ch,xp);
      if(earned.v)notes.push('经验 +'+earned.v);
      if(earned.up){
        notes.push(ch.lv+' 级');
        if(ch.lv===2)clue('talent','天赋已开启，脱战再点',6);
        if(ch.lv===6)clue('spec','同系投满五点可定主修',6);
        if(ch.lv===8)clue('ride','点坐骑，领青骢马',7)
      }
    }
    if(gold){ch.gold+=gold;notes.push('金币 +'+gold)}
    if(pot){const before=ch.pot;ch.pot=Math.min(POT_MAX,ch.pot+pot);if(ch.pot>before)notes.push('药水 +'+(ch.pot-before))}
    if(item&&ITEM[item]){
      const put=addItem2(ch,item,{source,hold:true});
      let status='';
      if(put==='full'){khStashPut(ch,{id:item});khRemember(ch,item,{source});status='·待领取'}
      if(put==='bag'&&khSingleUp(ch,item)&&!khFitProtected(ch,ch.eq[khEquipSlot(ch,ITEM[item])])&&equip(ch,ch.bag.lastIndexOf(item)))status='·已穿戴';
      notes.push(ITEM[item].n+status);
    }
    d.fight.stats();
    if(notes.length){
      d.fx(p.x,p.y-30,notes.slice(0,2).join('　'),'#ffdf91');
      if(notes.length>2)d.fx(p.x,p.y-43,notes.slice(2).join('　'),'#a5f5d4')
    }
  }
  // 村内不变，保证职业教学正常开启。主线合计 12728，约为从 1 升到 10 级所需经验的四成。
  const xp=[150, 189, 185, 130, 150, 156, 192, 164, 349, 327, 142, 996, 1245, 676, 1067, 462, 961, 1387, 1103, 2484, 213];
  const supply=[150, 189, 185, 130, 150, 156, 270, 230, 490, 460, 200, 1400, 1750, 950, 1500, 650, 1350, 1950, 1550, 3490, 300];
  const flags={0:[1],2:[2],5:[3],8:[5],10:[4],11:[6],12:[7,8,9],14:[10],15:[11]};
  const items={2:['hands',0],5:['feet',0],8:['wolf'],10:['legs',1],11:['chest',2],12:['head',2],14:['badge'],18:['back',3],20:['ring',4]};
  const book=s.book8||(s.book8={main:0,side:0,wild:0,events:0,fieldKills:0});
  function finishCombat(){if(active){const prev=active;active='';d.fight.finish(prev)}}
  function pass(i,msg){
    if(i!==s.i)return false;
    // 旧荒原已交任务不重复发奖。只兑现已完成待交的旧任务，其余按新剧情结算。
    let paid=false;
    s.i++;s.part=0;finishCombat();s.track='';crystal=0;guideUntil=0;idle=0;phase=0;
    for(const old of flags[i]||[]){
      const id='q'+old;
      if(ch.qd[id])paid=true;
      else if(ch.q[id]&&qState(ch,QBY[id])==='ready'){
        const r=qTurnIn(ch,id);
        if(r){
          paid=true;book.main+=r.xp;d.fight.stats();
          d.fx(p.x,p.y-30,'交付「'+QBY[id].n+'」  经验 +'+r.xp+'  金币 +'+r.gold,'#ffdf91')
        }
      }
      delete ch.q[id];ch.qd[id]=1
    }
    if(!paid)book.main+=xp[i];
    const reward=items[i];
    const id=!reward?'':reward[0]==='wolf'?'b_q5_'+CLS[ch.cls].wt:reward[0]==='badge'?'g_trk_2':greenFor(ch.cls,...reward);
    if(!paid)award(xp[i],i===0?5:Math.ceil(supply[i]/65),id,i===0?3:i===6||i===10?2:0);
    d.friends?.completed(i,xp[i],items[i]);
    if(msg)d.toast(msg);
    d.save();return true
  }
  const mobStages={1:first,3:rescue,8:'wolves',9:'boars',14:'cult',17:'arch'};
  const mobKeys={mill:'wolf',ferry:'juru',barn:'juru',bridge:'wolf',wolves:'greymane',boars:'boar',pit:'hook',crystal:'shardmom',cult:'acolyte',arch:'xingxing'};
  const fork=()=>{
    if(d.zone===W){
      for(const k of ['pit','crystal'])if(dist(p,point(k))<102)return k;
    }
    return s.road==='east'?'crystal':'pit'
  };
  const stoneAt=k=>k==='arch'?offset(W,k,17,5):offset(W,k,-5,17);
  const mateAt=k=>k==='arch'?offset(W,k,-17,5):offset(W,k,-6,-17);
  const lure=k=>s.props[k]?k:k==='pit'?offset(W,k,11,-1):offset(W,k,-11,-1);
  const highWater=()=>phase%5.4<2;
  function ask(i,title,body,answers){
    d.stop();
    d.narrate(title,body,answers.map(([label,fn])=>[label,()=>{if(i===s.i&&d.zone===(i<6?home:W))fn()}]))
  }
  function failTip(i,m){
    s.fails[i]=(s.fails[i]||0)+1;
    d.toast(m);d.save()
  }
  const main=(title,desc,zone,at,label='',radius=23)=>({id:'main',type:'main',title,desc,zone,at,label,radius,done:false});
  // 存在当下场景里的可选路线与分步调查。每个步骤都可以独立存档，
  // 切换区域、复活或对话中途退出时，只恢复已操作过的机关。
  const subs={
    2:seal?[
      ['mill',-46,-32,'停转的水车','从木料堆找一根撬杆','挑选工具','磨坊主说，水车停在半途，上面还有半槽水。短铁钉使不上劲，得找能把轴撬起来的东西。','取长木杆','你找到了趁手的木杆']
    ]:[
      ['ferry',-60,-3,'不肯顺流的船','在渡头拦下发光的纸船','接住纸船','船底明明没有破洞，船舱里却积了一汪蓝水。纸上画着堰头的两扇竹闸。','对照水路','纸船指向上游的分水堰']
    ],
    5:seal?[
      ['bridge',-194,0,'桥上的蓝线','在旧木桥西端找磨损的麻绳','拾起麻绳','沾了粉的麻绳拖过桥面，一路消失在东岸。拉车的马还在，是什么把货袋拖走了？','跟到对岸','麻绳末端有深深的爪印']
    ]:[
      ['bridge',-73,-8,'桥上的白影','跟着白狐朝西边走','抬起竹筐','白狐叼着条沾满蓝粉的布，从筐边一跃而过。筐底留着一只很大的脚印。','记下大小','跟到狐鸣林比对足迹']
    ],
    7:[
      ['camp',-221,-34,'落星驿的残旗','沿驿道找第一缕蓝色布条','比对布条','布角还裹着半块冻硬的麦饼。驿道上只剩三排狼印，灰毛挂在枯草尖上。','拨开长草','第二条线索在狼窝坡']
    ],
    9:[
      ['boars',-49,14,'被困的车夫','先听车夫说清山膏的冲势','询问车夫','山膏低头时，让红线穿过朽木再横移。若山膏倒下，还能用绞盘。','我来引开它','站在朽木后，红线出现就往旁边闪']
    ],
    10:[
      ['boars',32,-15,'断开的绞盘','在车轮旁找备用绳套','挂上绳套','车轮上缠着一圈麻绳。先套住最重的那根朽木，再回车旁拉动绞盘。','压紧活结','绳套已挂好，回到车旁']
    ],
    11:[
      ['river',-61,64,'井底有人吹哨','沿河床找发出尖声的裂口','听一听','贴在裂口边能听见一长一短两声回响。像有两盏灯在河底呼应。','请同伴帮忙','你踩蓝晶，同伴去金晶']
    ],
    12:[
      ['river',-5,17,'西循车辙，东查晶脉','查看两条路线，选一条调查','选择路线']
    ],
    13:[
      ['cult',-68,19,'营地外的配水箱','先看管道从哪里进入营地','辨识管线','配水箱背面有两枚符。一枚吸走粮车漏出的晶粉，另一枚让星力沿水管倒灌。','辨清流向','顺着发热的管子去找阀门']
    ],
    14:[
      ['cult',-17,14,'截断祭祷','打断祭徒，或解开西侧绳结','割开西绳']
    ],
    16:[
      ['arch',-61,9,'被洪水困住的人','向守桥人借一副绳梯','接过绳梯','桥墩下还剩一辆车。浪头冲上来时会把绳梯卷走。等水线退下再放，我来接人。','看准退潮','蓝色水线退下时，放下绳梯']
    ],
    19:[
      ['north',161,78,'断渠尽头','在北桥上游查看星流方向','观察流向',seal?'一缕蓝光正逆流钻进封环的缺口。那枚从轮轴里取出的星屑，边缘恰好吻合。':'两个村子在南边。树叶朝南漂时，导流盘就能把星流送还两村。','标记缺口','最后一步，在北桥下修复水道']
    ]
  };
  // 逐星从东岸入村，先处理刺鬃车队。第七版中途角色保留原来已经进行的狩猎顺序。
  const reverse=!seal&&(s.eastStart??=s.i<7);
  if(reverse){
    mobStages[8]='boars';mobStages[9]='wolves';
    subs[7]=[['camp',172,-55,'东驿的木哨','追查沿路散落的木哨','听哨音','两短一长，是草甸上的车夫在求救。','往草甸走','哨声来自车轮旁']];
    subs[8]=subs[9];delete subs[9];delete subs[10]
  }
  const stages={};
  function sub(){
    const i=s.i;
    if(!subs[i]||s.part||i===10&&s.props.boars)return null;
    if(!stages[i]){
      const [k,x,y,title,desc,label]=subs[i][0],z=i<6?home:W;
      const a=coord(z,k);
      // 驿道残旗、河床裂口与上游断渠跟随地貌扩展。其余机关相对角色的交互距离保持原值。
      const scale=DT.maps[z].scale||1;
      const at=i===7||i===11||i===19?DT.snap(z,a.x+x*scale,a.y+y*scale):offset(z,k,x,y);
      stages[i]=main(title,desc,z,at,label,i===12?23:16)
    }
    return stages[i]
  }
  function subAction(i){
    const [,,,title,,,body,btn,msg]=subs[i][0];
    const commit=(message,road='')=>{
      if(i!==s.i||s.part)return;
      s.part=1;s.track='';phase=0;guideUntil=0;
      if(road)s.road=road;
      d.toast(message);d.save()
    };
    if(i===12){
      const rows=[
        ['西 · 盗墓坑',()=>commit('向西找吊笼，用铁钩开锁','west')],
        ['东 · 晶簇地',()=>commit('向东找矿壳，引晶刺破壳','east')]
      ];
      if(s.road==='east')rows.reverse();
      const dive=road&&!cleared(index.fishLamp);
      if(dive)rows.push(['井下 · 找船影',()=>{if(track('fishLamp'))d.track()}]);
      return ask(i,'同一条暗渠，两条线索','西路引飞钩撞锁或击败铁钩，东路引晶刺破壳。奖励相同，行记可换路。'+
        (dive?'井里还传来了桨声。可以先沿井壁下去找船，回来再选路。':''),rows)
    }
    if(i===14)return commit('一侧松开了，去割东绳或打断祭徒');
    return ask(i,title,body,[[btn,()=>commit(msg)]])
  }
  const basin=typeof Basin8==='undefined'||!d.native?null:Basin8(d,{main,coord,offset,near,home,seal,first,rescue,trace});
  function task(){
    const detour=basin?.next();if(detour)return detour;
    const gate=d.gate8?.current();
    if(gate)return {id:'main',type:'main',done:false,...gate,label:''};
    if(s.i===19&&s.part&&d.wind&&!s.priestDown){
      if(ch.lv<8)return practice(8);
      return {...main('断流祭司 · 烛渊','破引流石柱，躲开河床裂隙',W,d.wind.point()||point('north')),priest:true}
    }
    if(s.i===21&&ch.lv<10)return practice(10);
    const inner=sub();if(inner)return inner;
    const f=friend().name;
    if(reverse){
      if(s.i===7)return main('车轮上的木哨','循着哨声去刺鬃草甸',W,offset(W,'boars',-44,15),'查看断木');
      if(s.i===8)return main('给车夫让条路','引山膏撞木，或击败山膏',W,'boars');
      if(s.i===9)return main('伏在草丛里的旗','去西坡救送信人，躲开灰鬃的扑击',W,'wolves');
      if(s.i===10)return main('最后的送信人','替送信人包扎伤口',W,offset(W,'wolves',41,11),'扶起送信人')
    }
    switch(s.i){
      case 0:return main('第一声异响','走近'+leader+'，领取随身药水',home,'watch','和'+leader+'说话');
      case 1:return main(seal?'缆绳上的牙印':'被追赶的船家',seal?'往东北去水车坊，赶走猲狙':'到桃花渡赶走狙如',home,first);
      case 2:return main('会发光的水',seal?'扳动木杆，查看转轴':'追着纸船去分水堰',home,seal?'mill':'dam',seal?'撬开转轴':'调整闸门');
      case 3:return main('还有人被困',seal?'麦仓东侧有狙如，赶走它':'赶走竹栈桥上的猲狙',home,rescue);
      case 4:return main('还好你听见了',seal?'去麦仓门口，帮忙推车':'到桥头拉紧断筏的绳子',home,cartSpot(false),seal?'推开粮车':'拉回断筏',17);
      case 5:return main('蓝粉爪印',seal?'过旧木桥，到狼踪坡辨认足迹':'跟着白狐，到狐鸣林看爪印',home,trace,'辨认足迹');
      case 6:return main('两张半截的货单','到落星驿，把残页交给'+scout,W,'camp','拼起货单');
      case 7:return main('谁拖走了货袋','沿破布条查到狼窝坡',W,offset(W,'wolves',49,9),'查看货袋');
      case 8:return main('灰鬃嘴里的半面旗','躲开跃扑，优先击败小狼',W,'wolves');
      case 9:return main('给车夫让条路','引山膏撞木，或击败山膏',W,'boars');
      case 10:return main('翻倒的货车',s.props.boars?'朽木撞断了，放下车架':'用车绞盘移走朽木',W,'boars',s.props.boars?'放下车架':'转动绞盘');
      case 11:return main('河底的两盏灯','站稳蓝晶，与'+f+'分踩 2 秒',W,stoneAt('river'));
      case 12:{
        const k=fork(),east=k==='crystal',ok=!!s.props[k];
        return main('一张货单，两种查法',ok?(east?'取走泉眼中的引水符':'救出账房，拿到账册'):east?'东引晶刺破壳，或西追铁钩':'西引飞钩开锁，或东查晶脉',W,lure(k),ok?(east?'取引水符':'救出账房'):'')
      }
      case 13:return main('谁偷走了河水',s.branch==='pit'?'用账册核对抽水管线':'用引水符照出闸口',W,offset(W,'cult',-34,10),'检查水管');
      case 14:return main('截断祭祷','再拉断东绳，或阻止祭徒施法',W,offset(W,'cult',34,7),'拉断东绳',14);
      case 15:return main('遗迹的门','向星坑下行，点亮入口路标',W,'ruins','点亮路标');
      case 16:return main('最后一辆车',highWater()?'洪峰正在冲过，等水退':'水位降低了，快放绳梯',W,offset(W,'arch',-36,-1),'放下绳梯',17);
      case 17:return main('守住桥墩','赶走抢绳索的狌狌',W,'arch');
      case 18:return main('合力过桥','与'+f+'再踩一次蓝晶',W,stoneAt('arch'));
      case 19:return main('把河还给村子',seal?'到北桥下的裂口合上封环':'到北桥下的裂口引回星流',W,'north',seal?'嵌入星屑':'拨动导流盘');
      case 20:return main('驿站来信','和'+f+'拆开家书',W,'north','拆开家书');
      default:return {...main('星落之晨 · 终','去青岚泽，或回'+town+'看看',W,'toMarsh'),done:true}
    }
  }
  const choice=(i,yes,ok,no,why)=>[[yes,ok],[no,()=>failTip(i,why)]];
  function mainAction(){
    if(basin?.next()){s.track='';return basin.act()}
    if(s.i===19&&s.part&&d.wind&&!s.priestDown||s.i===21&&ch.lv<10)return false;
    const i=s.i,f=friend().name;
    if(sub())return subAction(i);
    if(reverse&&i===7)return ask(7,'求救的哨声','断木上的獠牙还在滴血。山膏会朝站得最近的人冲来，借它的力撞开断木。',[['寻找车夫',()=>pass(7,'车轮后有人')]]);
    if(reverse&&i===10)return ask(10,'最后的送信人','“我在另一岸看见了同样的假信。两村都在追查对方，却没有人往河底看。”',[['去看地下水管',()=>pass(10,'两张货单都指向枯河床')]]);
    switch(i){
      case 0:return ask(0,leader+' · '+(seal?'守望哨':'听潮楼'),seal?'拿好药水。水车又卡住了！磨坊西边有只猲狙，嘴里叼着半截缆绳。':'拿好这三瓶药水。桃花顺流往下，纸船怎么往上漂？快看，狙如把船家堵在桃花渡了！',[['我去看看',()=>pass(0,'随身药水 ×3　跟上异响')]]);
      case 2:return ask(2,seal?'水车坊 · 卡死的轮轴':'分水堰 · 逆行的纸船',seal?'蓝光卡在轴心里。粗木杆能把车轮顶高，拉缆绳却只会越缠越紧。':'纸船带着蓝光逆流而来。主渠通往稻田，支渠尽头放着一只空鱼篓。让蓝光流向哪里？',choice(2,seal?'压下木杆':'打开支渠',()=>pass(2,seal?'星屑取出了，水车只转了半圈':'鱼篓里捞到一片蓝色星屑'),seal?'收紧缆绳':'打开主渠',seal?'绳子绷紧了，试试木杆':'稻苗被冲歪了，试试支渠'));
      case 4:return ask(4,f+' · '+(seal?'麦仓':'竹栈桥'),seal?'一、二……搭把手！推开这辆车。那群野兽跟着我跑了一里路，叼走了半张货单。':'这头绳子给你！等我抓牢，往岸上拉。那只白狐一路追着一张沾了蓝粉的货单。',[[seal?'一起推':'拉他上来',()=>pass(4,f+' 获救了，递给你半张湿漉漉的货单')]]);
      case 5:return ask(5,seal?'狼踪坡 · 被翻过的草窝':'狐鸣林 · 白狐回头',seal?'一串爪印深陷在湿草里，另一串已经干透。哪一串能看清蓝粉？':'白狐在松软的落花上打转。石板上的脚印只有一层浮灰，落花下却闪着微光。',choice(5,seal?'翻开湿草':'拨开落花',()=>pass(5,'爪印里满是蓝粉，一直通往落星驿'),seal?'检查干土':'擦净石板','这里什么都没有，找找湿润的地方'));
      case 6:{
        const spare=!cleared(index.tools)&&visible(index.tools);
        const begin=()=>pass(6,f+' 入队　补给了两瓶药水');
        const rows=[[reverse?'循哨声向东':'追踪货袋',begin]];
        if(spare)rows.push(['先找驿卒',()=>{if(begin()&&track('tools'))d.track()}]);
        return ask(6,scout+' · 落星驿','拼上了！'+(seal?'桃溪村':'松风村')+'的货也送往祭坛。'+
          (reverse?'东边传来车队求援的哨声。':'袋口有星骸粉，狼把货拖往西边了。')+
          (spare?'驿卒的马也自己跑回来了，旁边的马鞍上沾着墨。':''),rows)
      }
      case 7:return ask(7,'车队的最后一袋货','灰鬃叼着车队的旗。看准它压低肩膀的动作，离开爪印圈。它一嗥叫，先帮我对付小狼。',[['掀开破布',()=>pass(7,'小心跃扑！')]]);
      case 10:return ask(10,'车夫 · 刺鬃草甸',s.props.boars?'撞得好！你把车架放下来，我来拉缰绳。':'山膏倒了，朽木还堵着路。摇动绞盘，我把绳套扔过去。',[[s.props.boars?'放下车架':'一起绞开朽木',()=>pass(10,'车辙下面藏着一根引水管')]]);
      case 12:{
        const k=fork();if(!s.props[k])return false;
        return ask(12,k==='pit'?'吊笼里的账房':'碎裂的晶壳',k==='pit'?'账册给你。黑墨登记货车，朱砂登记运水的铜管。那条管子还在抽水。':'泉眼里压着引水符。只有双鱼纹还在发亮，水正朝信徒营地流去。',[[k==='pit'?'拿好账册':'收起引水符',()=>{s.branch=k;pass(12,'顺着管线，找到抽干河水的人')}]]);
      }
      case 13:{
        const west=s.branch==='pit';
        return ask(13,'信徒营地 · 止水阀',west?'两根短管分别涂着黑墨和朱砂。账房说过，黑墨记货车，朱砂记水管。':'一枚引水符照亮了两根铜管，双鱼纹在游动，单鱼纹已有裂缝。',choice(13,west?'扳动朱砂阀':'压住双鱼纹',()=>pass(13,'祭徒要重启机关了！'),west?'扳动黑阀':'压住单鱼纹','这条管子是空的，再看看手里的证据'));
      }
      case 14:return pass(14,'绳索崩断，最后一台抽水机停了');
      case 15:return ask(15,'星陨遗迹 · 五人本','门外有人呼救。可沿外环救人，或组队挑战巨像。首胜计入「看守者」。',[['沿外环救人',()=>pass(15,'已记录路标　从东侧去断拱')],['组队进遗迹',()=>{if(pass(15,'已记录路标'))d.dungeon()}]]);
      case 16:
        if(highWater()){failTip(16,'浪头太高，等蓝色水线退下再放');return}
        return pass(16,'绳梯架好了！狌狌正往这边来');
      case 19:return ask(19,seal?'封环 · 最后一块星屑':'导流盘 · 两村共饮',seal?'封环的缺口正对星坑。把从水车上取下的蓝色星屑嵌进去，封住裂口，让河床重新蓄水。':'导流盘上，两条刻痕在南边分岔。水要流回两座村庄，该把星力引向哪里？',choice(19,seal?'嵌进缺口':'朝南转动',()=>pass(19,seal?'裂口合拢，远处传来水车的吱呀声':'两道水光分向东西，桃溪河灯亮了'),seal?'堵住河道':'朝北转动','水位还在上涨，重新调整'));
      case 20:return ask(20,village+' · 平安信',(seal?'今年第一袋新麦磨好了，水车一刻没停。带上封环余下的碎屑到钟塔城，矮人工匠在星钟塔等你。':'渡口已经复航，船家托白狐捎来一盏河灯。回扶桑营时，把它放在逐日台，叫整座城都看见。')+(road&&ch.lv>=8?'\n篙手托你再帮一趟，修索、校水、接人，护送第一班渡船。也可稍后从行记加入。':''),[['收好家书',()=>pass(20,'星落之晨完成　可在坐骑里领青骢马')],...(road&&ch.lv>=8?[['帮忙复航',()=>{if(pass(20)&&road.follow())d.track()}]]:[]),['领取坐骑',()=>{if(pass(20,'星落之晨完成'))d.city('mount')}]]);
    }
    return false
  }
  // 支线按地标和局部偏移定位。手绘地形变化时，机关自动吸附到同一片可行走地面。
  // 路线中的每一步都有独立的观察或行动，不用先到发布者那里接单。
  const sideList=[],index=Object.create(null);
  const step=(z,k,x,y,label,body,choices=null)=>({z,k,x,y,label,body,choices});
  function side(id,title,reward,steps,opt={}){
    const def={id,title,reward,steps,...opt};
    sideList.push(def);index[id]=def
  }
  const route=(z,k,label,body,options=null)=>step(z,k,19,-11,label,body,options);
  const puzzle=(yes,no,why)=>({yes,no,why});
  side('grain','迟归的粮船',120,[
    route('bell','port','搬下第一袋麦','船工拦住你。粮船搁浅了半晌，麦袋的封口都湿了。请挑一袋还能磨面的带去蓝帆集市。',puzzle('挑干燥的上层','挑最重的一袋','重的那袋吸饱了海水，换另一袋吧。')),
    route('bell','market','交给面包师','面包师把松风村的蓝旗挂在摊前。第一炉刚好够分给西港的船工。')
  ]);
  side('chime','迟了一拍的钟',145,[
    route('bell','tower','听钟摆','钟摆敲了两短一长，鸣锣台的报时锣总比它慢半拍。试着把节拍告诉司锣人。'),
    route('bell','arena','敲报时锣','司锣人递来一把小槌。方才的钟摆是什么节拍？',puzzle('短、短、长','长、短、短','最后一下钟声久久不散。'))
  ]);
  side('sealPatrol','拾回巡守印',150,[
    route('bell','battle','辨认兵符','只有半枚兵符，背面刻着东门卫队的羽冠。把它送到东门。'),
    route('bell','gate','验看印记','东门守卫拿出另一半。两枚合拢，上面有三道斜痕。把痕数报给广场西侧的守誓人。'),
    step('bell','plaza',-248,-28,'完成交接','守誓人看着兵符问，旧伤留了几道痕？',puzzle('三道','两道','别漏掉边缘的细痕。'))
  ]);
  side('stars','星钟背面',175,[
    route('bell','stone','抄下星刻','石背只写着「逆时针绕一刻，西港可见」。'),
    step('bell','port',-34,-6,'对准铜星盘','盘面有十二枚刻度，长针指向十二。将它逆时针转过四分之一圈。',puzzle('拨到九','拨到三','逆时针要向左转。'))
  ]);
  side('foxlight','跑掉的三盏风灯',165,[
    step('sun','market',29,-13,'接住青灯','小贩追得气喘吁吁。还有两盏，一盏顺西桥跑了，一盏追着鼓声跑了。'),
    route('sun','gate','捉住金灯','灯芯晃动，灯面露出一只狐狸的右耳。'),
    route('sun','battle','托住红灯','三盏灯凑成三只小狐狸。小贩把它们系到灯市的绸带上。')
  ]);
  side('day','春分的影子',130,[
    route('sun','plaza','对准日晷','逐日台上，朝阳从海上升起。日晷的影子会落在哪边？',puzzle('西桥','东渡口','影子总在太阳的另一侧。')),
    step('sun','gate',-21,3,'拾取树叶','一片金叶落在刻线尽头。叶背写着「明年春分，再来看我」。')
  ]);
  side('roots','一瓢东海水',130,[
    route('sun','port','舀一瓢海水','守树人需要盐晶护根，一瓢足矣。'),
    route('sun','tree','晒出盐晶','水瓢旁摆着木盆和黑石板。要尽快在日头下晒干，选哪一样？',puzzle('摊薄在黑石板上','整瓢倒进木盆','水摊得越薄，干得越快。'))
  ]);
  side('oath','两座擂台',210,[
    route('sun','arena','拓下武印','东土的比武规矩写在擂台石缝里。「胜负揭晓，方可低头行礼。」听说西陆也有相同的一句。'),
    step('bell','arena',-23,-5,'并排比对武印','两枚武印叠在一处，边缘分毫不差。阵营尚未分裂时，这两块石头本出自同一座山。')
  ]);
  // 松风村四条支线采用实景坐标。第一段可从药师、信封、铜铃或足迹直接开始。
  const villageStep=(x,y,n,label,body,choices)=>step('pine',{x,y,n},0,0,label,body,choices);
  const farmer={x:460,y:344,n:'麦田小屋'},pawEnd={x:1205,y:710};
  const yellowPlot={x:651,y:724};
  const trail=[[1144,430],[1199,433],[1254,467],[1260,508],[1280,559],[1259,613],[1258,666],[1252,692],[1205,710]];
  let tracks=null;
  function traceSpots(){
    if(tracks)return tracks;
    tracks=[];
    for(let i=1;i<trail.length;i++){
      const [l,t]=trail[i-1],[r,b]=trail[i];
      const count=Math.ceil(Math.hypot(r-l,b-t)/21);
      for(let j=0;j<count;j++){
        const a={x:l+(r-l)*j/count,y:t+(b-t)*j/count};
        if(DT.free('pine',a.x,a.y))tracks.push(a);
      }
    }
    return tracks
  }
  side('herbs','朵拉的药篓',70,[
    villageStep(773,820,'药圃','帮忙收药','朵拉掀开空药篓。“牧童划破了手。沿石路往西找药畦，摘最靠近路边的紫苏。上头那排黄花有毒，别碰。”'),
    villageStep(651,780,'西边药畦','采下药叶','草叶上的露珠还没干，篓底压着一张朵拉写的纸条。“湿叶子可不能捂在一起。”',puzzle('摊在竹帘上','扎紧篓口','药叶湿透了，得让风吹进去。'))
  ],{pot:2,rumor:'南边药圃，朵拉正在翻找空药篓',result:'朵拉把紫苏摊开晾着。牧童的手已经包扎好了。'});
  side('millSong','麦芒写的信',92,[
    villageStep(296,302,'西边麦田','捡起麦穗信','风把一封信吹进了麦地，纸上画着一只小猪。背面只有一行字。“爹，我平安到钟塔城了。把咱家那面小蓝旗挂出来，我就知道你收到了。”'),
    villageStep(farmer.x+17,farmer.y+6,farmer.n,'把信递给老麦','“这只猪，我闺女从小就这么画。”老麦拆开信，拿出两面旧旗。你还记得她在信里说了什么吗？',puzzle('挂上蓝旗','挂上红旗','老麦把信翻过来。她说城墙上也能看见那一抹蓝。'))
  ],{rumor:'西北麦田，有封信被风吹到了田埂边',result:'麦田小屋挂起了蓝旗。站在城墙上的姑娘能看见它。'});
  side('pineRope','跑丢的羊铃',122,[
    villageStep(315,722,'哨西牧场','拾起羊铃','路边传来一声轻响。羊铃的皮绳断了，草地上的两只羊一直盯着你身后。东边的牧童正踮着脚张望。'),
    villageStep(378,752,'牧童身边','唤回羊群','“小的那只受过惊，大声一响就往林子里钻。”牧童在掌心轻轻碰了一下铜铃。轮到你了。',puzzle('轻摇一下','用力拍铃','小羊吓得缩进草丛。等它缓一缓，轻轻摇铃。'))
  ],{rumor:'守望哨往西，两只羊一直不肯归栏',result:'羊群回到了牧童身边。小羊脖子上又系上了铃铛。'});
  side('paw','两种足迹',110,[
    villageStep(1144,430,'旧木桥东头','分辨足迹','泥地里有两种足迹。大爪印拐向狼踪坡，成双的小脚印却朝南去了。老乔捡起一撮带血的白毛。“是只小兔，别让它又踩进猎套。”'),
    villageStep(pawEnd.x,pawEnd.y,'下游小屋','松开猎套','小兔一挣扎，细绳就勒得更紧。竹片压住了绳扣，另一头系在木桩上。',puzzle('先托起竹片','直接拽兔腿','绳套又收紧了，试着先松开绳扣。'))
  ],{rumor:'旧木桥东头，泥里印着两种脚印',result:'小兔挣脱了猎套，在下游小屋外的草地上安了家。'});
  side('tea','细枝的两味茶',70,[
    route('peach','herb','帮忙晒茶','细枝的药架上，一层通风，一层挨着火。桃花只能阴干，才留得住香。',puzzle('挂在通风层','靠近火盆','这把花焦了，试试另一处。'))
  ],{pot:2});
  side('paper','纸船有归处',100,[
    step('peach','dam',-28,9,'捞起纸船','船底写着船家的小名，笔画被水化开了。'),
    route('peach','ferry','归还纸船','船家笑了。每年今日，女儿都给他折一只小船，盼他平安到岸。')
  ]);
  side('fox','不肯进村的白狐',110,[
    step('peach','fox',-26,5,'听白狐叫','白狐盯着你手里的饭团，却不敢上前。',puzzle('放下饭团，退两步','伸手摸它','白狐钻进了花丛，再退远一点。')),
    step('peach','bridge',-27,-4,'拾起小木梳','白狐衔来一把掉进溪里的小木梳。'),
    step('peach','watch',30,8,'交给听潮楼','这正是姜离小时候遗失的那把，上面的桃花刻痕还在。')
  ]);
  side('boatSong','听潮调',125,[
    step('peach','ferry',-28,2,'听船家哼唱','船家轻敲两下竹篙，停一拍，再敲一下。'),
    step('peach','bridge',36,0,'敲响竹桥','桥的另一端传来三声应和。你该怎么回应？',puzzle('二、停、一','一、停、二','前两拍挨在一起。'))
  ]);
  // 荒原委托各有现场入口。独立进度，可任意穿插，完成后不重置。
  const fieldStep=(x,y,n,label,body,choices)=>step(W,{...DT.snap(W,x*1.5,y*1.5),n},0,0,label,body,choices);
  const outpost=(k,dx,dy,label,body,p)=>step(W,k,dx,dy,label,body,p);
  const crossroad=(left,right,id)=>({yes:left,no:right,decision:id});
  // 顺路猎获也算数。复用已记录的本人击杀，不要求先接任务，不设额外通行门槛。
  const patrols={
    millHunt:{min:3,anchor:'wolves',ids:['wolf','juru'],count:6,title:'西坡狼患',xp:360},
    pitHunt:{min:5,anchor:'pit',ids:['robber','xbow'],count:8,title:'追回驿货',xp:640},
    archHunt:{min:7,anchor:'arch',ids:['xingxing','yonghe','bibi'],count:10,title:'断拱护路',xp:940},
    fordHunt:{min:9,anchor:'north',ids:['xuangui','shengyu','d_shuima','qitu'],count:12,title:'北汊清障',xp:1040}
  };
  const patrolCount=q=>Math.min(q.count,q.ids.reduce((n,id)=>n+(s.kills[id]||0),0));
  for(const [id,q] of Object.entries(patrols))side(id,q.title,q.xp,[
    outpost(q.anchor,-12,8,'向巡守交差','路清了。运粮的车队今晚就能动身。')
  ],{min:q.min,need:'patrol'});
  function quarry(){
    const q=patrols[s.track];return q&&patrolCount(q)<q.count?q.ids:null
  }
  side('tools','驿卒的空马鞍',700,[
    route(W,'camp','解下空马鞍','驿马回来了，马鞍下全是碎木屑。鞍侧的信袋不见了。有人骑着它冲进东面的荆棘，又徒步走了回来。'),
    fieldStep(866,839,'驿道转角','辨认蹄印','向东的蹄印深，向西的浅。驿卒掉下马后，马自己回了驿站。人在哪里？',puzzle('沿深印往东走','沿浅印追马','空马已经回来了，向东时马背上还有人。')),
    fieldStep(986,778,'东坡荆棘','撬开断轴','车辕下探出一只沾满墨的手。撬起断轴后，驿卒却只顾着摸自己怀里的信袋。'),
    outpost('boars',-43,23,'把信袋还给他','“我写了二十七封平安信。没来得及写的，是给我娘的那一封。” 他把最后一张空白信纸收进怀里。')
  ],{min:3,pot:2,result:'驿卒得救了，他终于给母亲写了封信。'});
  side('teeth','荒原巡猎',700,[outpost('wolves',26,22,'交给猎手','猎手把两排爪印压进一片软泥。狼群和山膏朝同一个方向逃跑，山腹里有什么比它们更可怕的东西。')],{min:3,need:'hunt'});
  side('boatBed','埋在沙里的船',700,[
    fieldStep(716,691,'干涸的浅湾','刨开沙土','沙里露出半片船舷，船腹的贝壳都已经干透。船上画着一只少了尾巴的银鱼。'),
    fieldStep(693,616,'沉船桅杆','找回船牌','船牌上有两层字。正面刻着“商货三百斤”，背面另写着“老人孩子先上”。'),
    fieldStep(811,563,'码头旧址','比对木桩','栈桥上有两排系缆柱，一边是货栈，一边挂着银鱼的尾巴。哪边是船主的泊位？',puzzle('系在银鱼旁','送去货栈','鱼尾和那艘船的缺口正好吻合。')),
    outpost('river',30,-8,'挂回船牌','最后一趟船卸掉了所有货，带走了两岸的孩子。岸边一位老妇替你系好绳结。“那天我也在船上。”')
  ],{min:5});
  side('lastWater','最后一桶水',700,[
    fieldStep(842,660,'晒裂的水井','接住水桶','守井人捧出最后一桶水。“对岸有个伤兵，浅滩上也还有一车人。” 选好之后，同伴会照顾另一边。',crossroad('去救伤兵','护送商队','water')),
    fieldStep(884,572,'两军旧营','分出半壶水','同伴从断裂的水管里又接了半壶。有人在命令撤军后，把仅剩的井绳留给了陌生人。'),
    fieldStep(762,538,'水管裂口','给来人留绳','把桶系在井绳上，埋下指路的小石堆。明天经过的人就能自己汲水了。')
  ],{min:5});
  side('tithe','第十三只箱子',1200,[
    outpost('pit',-18,34,'核对铜箱','整队十二辆车，每车一箱。清册里却有十三个编号，最后一个抄了两次。'),
    fieldStep(316,471,'废弃绞架','查验封泥','封泥背面压着两片麦叶。只有运水的桶才会用湿麦叶防漏，木箱里藏的究竟是什么？'),
    fieldStep(564,479,'枯井边','撬开箱盖','箱底有根细铜管，另一头伸进了祭坛。账房在木板背后写了四个字，水比金贵。'),
    outpost('cult',1,32,'揭开假账','祭坛后是多出的那只箱子。箱底的编号和哪个一样？',puzzle('十二','十三','假箱子用的是最后一个旧号。'))
  ],{min:6});
  side('bones','巨兽之死',1200,[
    fieldStep(199,594,'西坡兽骸','检查断骨','骨缝里嵌着一小截生锈的箭头。伤口早已愈合，真正致命的伤在另一边。'),
    fieldStep(110,604,'巨兽脊背','翻看肋骨','最后一根肋骨朝外炸开。骨头的内侧裹着一层蓝色的盐。'),
    fieldStep(239,481,'旧盐池','试验晶盐','清水碰到晶盐便长出尖刺。若是有人从外面射箭，骨头会朝哪一边碎？',puzzle('向内，另有死因','向外，是箭伤','骨头从腹腔里面被刺穿了。')),
    fieldStep(357,515,'西坡营火','向猎户示警','“这些年，我们一直在追一头并不存在的凶兽。” 猎户拔起长矛，把一块禁饮的木牌钉进盐池。')
  ],{min:6});
  side('shards','找回河床的颜色',1200,[
    outpost('crystal',-38,-8,'遮住矿灯','把手挡在灯前，一缕蓝光直指河床。'),
    fieldStep(1326,557,'矿道岔口','转过矿镜','蓝光经过两面矿镜，最后落在东崖脚下。只有斜放的镜面能让光越过石壁。',puzzle('斜靠在石缝里','平铺在地上','平放只能照亮头顶。')),
    fieldStep(1377,711,'东崖剥落层','取出映像石','一整块码头的倒影被冻在石头里，连船尾甩起的浪花都一动不动。'),
    outpost('river',4,39,'洗去晶粉','洗净的石片显出一尾银鱼，原来这里曾经是一座小码头。')
  ],{min:6});
  side('other','另一半真相',1200,[step(W,'pit',0,0,'留下见闻','')],{late:13});
  side('penitent','不愿祈祷的人',1200,[
    outpost('cult',-54,-25,'解开布条','一个年轻人藏在祷帐后。“他们说，交了井契，全村就有水。可他们要我把井填上。”'),
    fieldStep(648,386,'祷帐背面','藏好井契','夜巡只搜带星纹的包袱，尚未盖印的粮袋无人过问。',puzzle('塞入粮袋','藏进星纹包袱','巡夜人只查带星纹的东西。')),
    fieldStep(592,306,'北河以南的小径','给他指路','年轻人换上船工的衣服，攥着那张沾水的纸。'),
    fieldStep(663,235,'古道出口','目送归人','“我想回家挖口井。浅一点，娘一个人也能提水。” 他提起包袱，一路没再回头。')
  ],{late:14});
  side('rope','两头的绳结',1400,[
    outpost('arch',32,-1,'解下断绳','三股绳只断了一股，能再用一次。沿断拱向北找几根生麻，先补上断口。'),
    fieldStep(1006,324,'东桥南坡','拧出麻线','旧绳向右捻，新麻要与旧绳反向才不易松开。',puzzle('向左搓麻','向右搓麻','两头同向，一拉就散。')),
    fieldStep(1092,246,'东桥南端的索道','修好索环','铁环一紧，原本沉在水里的绳索浮了上来。这条索道直通北桥。'),
    outpost('north',55,14,'系紧渡头','船家系住最后一块跳板。从断拱到北桥的索道已恢复，可以双向通行。')
  ],{min:8,result:'断拱和北桥分水口之间可乘索道。'});
  side('pillar','两岸同源',1400,[
    route(W,'westPier','拓下旧河碑','旧水线高过头顶。旧碑背面刻着「东渡、西津，同脉分流」，下面的船家姓名已经磨平了。'),
    fieldStep(576,94,'归舟渡北坡','拓下半方印','印文里只有一半太阳，缺口处留着一根细长的针。'),
    fieldStep(912,76,'中桥东侧碑道','合拢石印','另一面石印上只有半口钟，两块合在一起，正好是一枚古老的日晷。'),
    outpost('north',27,8,'校准水位','东岸木柱上有两条刻痕。石碑记录枯水时的下限，不能再往下放水。',puzzle('停在下刻痕','把闸彻底打开','要留下维持两岸的水位。'))
  ],{min:8});
  side('northBoat','北汊的空船',1400,[
    fieldStep(489,132,'北汊浅湾','查看系缆','空船沿断缆漂向对岸的石滩。船舱里传来三声闷响。沿岸留下两行脚印，一大一小。'),
    fieldStep(422,181,'北汊对岸石滩','掀开暗板','船夫的儿子在夹层里睡了一夜。他说父亲是向上游找人的。'),
    fieldStep(342,101,'西桥北坡','辨认灯号','河面有灯，一长两短是求救，两长一短是平安。岸上的小孩用力挥手，要报平安。',puzzle('两长一短','一长两短','别发出求救信号。')),
    fieldStep(615,159,'归舟渡','送他们上船','船夫从芦苇荡里划回来。“青岚泽的芦苇开始发黑了。” 他从船尾取下一支，断口透出熟悉的蓝光。')
  ],{min:8});
  side('raid','两军相遇',700,[outpost('river',-42,10,'递交战报','守军记下了对方经过的山口。回驿站篝火旁就可以休战。')],{min:5,need:'pk'});
  side('contest','猎场归属',1200,[outpost('pit',21,34,'核对猎签','猎签已记下你的名字。同阵营仍能并肩狩猎。')],{min:5,need:'steal'});
  side('lamp','故乡回音',520,[seal?
    route('bell','tower','交出星屑','工匠把最后一小粒星屑嵌进擒纵轮。星钟再次响起，城外水车转过第一圈。'):
    route('sun','plaza','点燃河灯','夸父的鼓点传到神木下。枝头的灯从低到高亮起，一直照到东渡口。')],{late:21});
  side('letter','家书的回信',415,[seal?
    step('pine','mill',26,-4,'尝尝新麦面包','磨坊主撕开一块新面包，热气里有松针的清香。磨盘又开始唱歌了。'):
    step('peach','ferry',26,0,'放走一盏河灯','这一次，船上的灯和水上的桃花漂向了同一个方向。')],{late:21,gift:seal});
  side('sentinel','看守者',0,[step(W,'ruins',0,0,'领取首胜礼','遗迹中最后一尊碎星巨像已经倒下，归途路标留住了你的名字。')],{late:16});
  // 无路标的十二处藏物。第一次必须自己看到金色光点，发现后才允许用行记找回。
  const finds=[
    ['bell',895,874,'烧黑的齿轮','铁匠的手稿藏在齿缝里。星钟第一次试鸣时，整个西港的海鸥都飞了起来。','港口向东，找打铁声'],
    ['bell',821,430,'许愿的铜子','一枚铜子压在喷泉北岸，刻着「盼母亲平安归来」。港口传来汽笛声。','绕到喷泉背后'],
    ['sun',1237,234,'海风铃','沿东崖升起的风吹动一只旧铜铃。铃舌是一条小鱼，朝着海。','誓石台西北的临海小路'],
    ['sun',993,260,'日晷上的羽毛','神木东殿藏着一根金羽。它投下的影子总指向远方的陨石坑。','神木东侧，登上殿前石阶'],
    ['pine',278,386,'空巢的第一枚蛋','你用麦秆挡住了穿堂风。过了一会儿，衔着羽毛的雀鸟回到了巢边。','西边麦田往南，跟着飘落的羽毛走'],
    ['pine',539,881,'石缝里的松花蜜','你取走了木塞上刻着麦穗的旧蜜罐，留了整块新蜜给过冬的蜂群。','药圃西南边，追着金色的蜜蜂走'],
    ['peach',592,126,'桃花源头','山涧中有一瓣不肯漂走的桃花。石缝里藏着半只银镯。','分水堰往西过桥，沿上游河岸往北找'],
    ['peach',365,704,'偷鱼的小爪子','稻田背后落着几片银鳞，湿脚印一直通往水獭的巢穴。','百草堂向西北，沿稻田走到溪水边'],
    [W,172,692,'火堆边的乳牙','洞口的小牙上还没长出锋刃。灰鬃一直守着的，原来是这处巢穴。','狼窝坡向西走到火光边'],
    [W,1307,433,'一页观星簿','簿上画着一座倒悬于空中的废墟，残页写着「天倾之日，众星将返」。','晶簇地东北，绕上远端石径'],
    [W,1210,785,'铜铃里的麦穗','麦穗磨得发白，小小的铃舌却从未生锈。是车夫给女儿做的风铃。','草甸东南，找遗落的车铃'],
    [W,460,170,'旅人留下的桨','桨柄上有两种字迹。一边写着归期，一边刻着来接他的人。','沿北汊往石滩走']
  ];
  const findCache={};
  const secretChoices={
    find10:['听铜铃','风铃里塞了一截麦秆，铃身写着「禾在，风方响」。','留下麦秆','抽掉麦秆','秆子正是铃舌。'],
    find11:['打捞木桨','湿木遇火容易开裂。怎样留下两种字迹？','阴干后拓印','架到火上烤','桨柄开始起毛了。'],
    find0:['拂去炉灰','一小片铜轮被黑灰封住了。沿着齿口的划痕，有一串几乎看不清的笔迹。','用干布蘸灰轻拓','浇水清洗','水把字迹冲散了，先等铜轮晾干。'],
    find1:['捞起铜子','泉底的铜钱穿着一根新红线。石栏上写着「取愿者，留下自己的祝福」。','系上祝福，放回池里','把铜钱收进口袋','铜子被红线牵住了，另一头一直连着池底。'],
    find2:['解开风铃','海风吹得很急，铃舌却被绳子缠住了。绳结上有一条鱼尾。','顺着鱼尾解开','扯断挂绳','铃身摇摇欲坠，先托住铃舌再解绳。'],
    find3:['查看金羽','金羽被风吹得转个不停，石阶上留有一道细长的羽形凹槽。','把羽毛嵌进凹槽','举起羽毛追风','影子一直在动，得找个地方把羽毛固定。'],
    find6:['拾起花瓣','上游的落花都朝同一侧漂，只有这一瓣打着旋。下面的石缝透着银光。','拨开石缝中的细沙','捞走全部花瓣','又有花瓣打着旋。银光还在石缝里。'],
    find7:['查看鱼鳞','草茎上一排湿漉漉的小爪印忽然断了。水边有只小家伙抱着半尾银鱼。','退到草丛外等它离开','伸手要回银鱼','水花一闪，小家伙躲起来了。别惊着它。'],
    find8:['辨认小牙','火堆旁留着一枚乳牙，洞里还传来细细的呼吸声。','拓下牙印，用草叶盖好','进洞追查','脚步声刚响，洞口就传来压低的呜咽。'],
    find9:['展开观星簿','星图和眼前的山脊正好相反。纸角写着「山在水中，天在脚下」。','翻过薄纸，对着光看','按原样摊在地上','墨点和山脊仍然是反的，试着翻一面。'],
    find4:['查看鸟巢','麦秆被风吹得快要散架。巢里有一枚还温着的蛋，枝头传来一声声急促的叫声。','用麦秆护住鸟巢','带走鸟蛋','枝头的小雀不肯离开，它还在等你把蛋放回去。'],
    find5:['拨开松枝','石缝里放着一罐封好的陈蜜，旁边一窝蜂正忙着往新巢里送花粉。只够带回去一样。','取封好的蜜罐','割下整块蜂巢','一只蜜蜂拦在刀尖前。那是蜂群过冬的口粮。']
  };
  const relics=z=>findCache[z]||(findCache[z]=finds.map(([zone,x,y,title,body,clue],n)=>
    {
      if(zone!==z)return null;
      const scale=DT.maps[z].scale||1;
      return {id:'find'+n,zone,at:DT.snap(z,Math.round(x*scale),Math.round(y*scale)),title,body,clue,type:'secret',label:secretChoices['find'+n]?.[0]||'拾取藏物'}
    }).filter(Boolean));
  const discovered=a=>({...a,done:s.found[a.id]===2,desc:s.found[a.id]===2?a.body:a.clue});
  const pineSides=sideList.filter(a=>a.rumor);
  const legends={
    tea:'百草堂，茶筐下压着一张晒制方子',paper:'分水堰，水闸边有纸船搁浅了',
    fox:'狐鸣林，有只白狐在找丢东西的人',boatSong:'桃花渡，岸边响起三声竹篙声',
    grain:'西港，船员为湿透的麦袋发愁',chime:'星钟塔，远处的锣慢了半拍',
    sealPatrol:'巡守营，巡守官在捡半片兵符',stars:'星刻碑，背面有几道古怪的刻痕',
    foxlight:'灯市，追风灯的小贩跑丢了鞋',day:'逐日台，顺着日晷找金叶',
    roots:'东渡口，守树人托船夫取海水',oath:'演武台，石缝里藏着两城共同的旧誓',
    boatBed:'枯河床，从沙下挖出一块残破的船板', lastWater:'河床东井，有人守着最后一桶水',
    bones:'西侧兽骸，肋骨的断口朝向外面',penitent:'祭坛后帐，有人在悄悄割断旗绳',
    northBoat:'西北汊口，空船上传来微弱的敲击',pillar:'旧河碑，背面有枯水时的老刻度',tools:'落星驿，一匹马驮着空鞍回来了',
    tithe:'盗墓坑，有人多报了一只货箱',shards:'晶簇地，矿灯下的石片闪着银光',
    rope:'断拱，渡船还差一根完好的缆绳'
  };
  const rumorsByZone={pine:pineSides};
  for(const [id,rumor] of Object.entries(legends)){
    const a=index[id],z=a.steps[0].z;
    a.rumor=rumor;(rumorsByZone[z]||=[]).push(a);
    // 旧档角色已在行记里见过这些委托。转换时不抹掉线索。
    if(!s.southernLeads&&s.visits[z])s.pineLeads[id]=1
  }
  s.southernLeads=1;
  function rumors(){
    return (rumorsByZone[d.zone]||[]).filter(a=>visible(a)&&!known(a)).map(a=>({id:a.id,zone:d.zone,at:sideTask(a).at,title:a.title,desc:a.rumor}))
  }
  function search(){
    // 发现时只在行记留一笔，不打断移动、替换追踪目标或抢走主线提示。
    // 反向探索先到下游时，从猎套旁也能查出足迹，不必先跑一趟旧木桥。
    if(d.zone==='pine'&&!s.steps.paw&&s.pineLeads.paw!==2&&near('pine',pawEnd,56)){
      s.pineLeads.paw=2;
      if(!active&&!s.muted&&!d.fight.info().battle&&d.t>=guideUntil)clue('leadpaw','下游小屋旁传来细细的挣扎声',3);
      d.save()
    }
    for(const a of rumorsByZone[d.zone]||[]){
      if(!visible(a)||s.pineLeads[a.id]||s.steps[a.id])continue;
      const pos=a.steps[0],at=typeof pos.k==='string'?offset(pos.z,pos.k,pos.x,pos.y):pos.k;
      if(dist(p,at)>102)continue;
      s.pineLeads[a.id]=1;
      if(!active&&!d.fight.info().battle&&!s.muted&&d.t>=guideUntil&&(s.i>0||travel>.25))clue('lead'+a.id,'行记已记下 · '+a.title,3);
      d.save()
    }
    for(const a of relics(d.zone))if(!s.found[a.id]&&near(d.zone,a.at,59)){
      s.found[a.id]=1;
      if(!active&&!d.fight.info().battle&&(!d.noticeEnd||d.t>d.noticeEnd))d.toast('附近有微光 · '+a.title);
      d.save();
    }
  }
  function collect(a){
    if(!a||!near(d.zone,a.at,17)||s.found[a.id]!==1)return false;
    const r=secretChoices[a.id];
    const submit=()=>{
      if(!near(a.zone,a.at,17)||s.found[a.id]!==1)return;
      s.found[a.id]=2;
      const n=Object.values(s.found).filter(v=>v===2).length;
      if(s.track===a.id)s.track='';
      award(0,n===finds.length?100:15);
      d.toast(n===finds.length?'南境拾遗 · 十二件藏物集齐':'南境拾遗　'+n+' / '+finds.length);
      d.save()
    };
    const choices=[[r?.[2]||'拓入行记',submit]];
    if(r){
      const wrong=[r[3],()=>{if(s.found[a.id]===1&&near(a.zone,a.at,17))failTip(a.id,r[4])}];
      if(a.zone!=='pine'&&Number(a.id.slice(4))%2)choices.unshift(wrong);else choices.push(wrong)
    }
    d.dialog(a.title,r?.[1]||a.body,choices);
    return true
  }
  function archive(){
    const chapters=[
      [2,'第一声异响',home,seal?'猲狙咬住了缆绳，水车突然不动了。':'一只发光的纸船正逆流而上。'],
      [3,'会发光的水',home,seal?'转轴里卡着一枚星屑，上游的水却停了。':'空鱼篓里留下了一枚发光的星屑。'],
      [7,'还好你听见了',home,'救下'+friend().name+'，拼起了两村的货单。'],
      [9,reverse?'给车夫让条路':'灰鬃嘴里的半面旗',W,reverse?'救出车底的幸存者。':'从灰鬃口中夺回带血的旗角。'],
      [11,reverse?'最后的送信人':'给车夫让条路',W,reverse?'从兽群中救出受伤的送信人。':s.props.boars?'山膏替车队撞开朽木。':'用绞盘移开了挡路的朽木。'],
      [12,'河底的两盏灯',W,'一人一盏，照亮了河底的两条岔路。'],
      [13,'两种查法',W,s.branch==='pit'?'吊笼大开，账房交出了朱砂账本。':'从晶母看守的泉眼取回引水符。'],
      [15,'谁偷走了河水',W,'抽水机关停下，信徒的计划落空。'],
      [16,'遗迹的门',W,'入口路标已点亮。星陨遗迹开放。'],
      [19,'最后一辆车',W,'绳梯架好，最后一个人安全过桥。'],
      [21,'把河还给村子',W,seal?'合拢封环，水车又转了起来。':'星流逆转，桃溪村的灯亮了。']
    ];
    return chapters.filter(a=>s.i>=a[0]).map(([n,title,zone,desc])=>({id:'ch'+n,type:'main',title,zone,desc,done:true}))
  }
  function visible(a){return s.i>=(a.late||0)&&ch.lv>=(a.min||1)&&(!a.requires||a.requires())}
  // 已经探索过的区域保留线索。历史存档中途追踪的任务不会从行记里消失。
  function known(a){
    if(a.gift)return false;
    if(s.i>=21||s.track===a.id||s.steps[a.id]||cleared(a))return true;
    return a.rumor?!!s.pineLeads[a.id]:!!s.visits[a.steps[0].z]
  }
  const cleared=a=>a.id==='sentinel'?!!ch.qd.q12:(s.steps[a.id]||0)>=a.steps.length;
  const road=d.native?RiverRoad(d,{side,step,fieldStep,crossroad,offset,near,index,visible,cleared,sideTask,patrolReady:id=>patrolCount(patrols[id])>=patrols[id].count}):null;
  const alternate=()=>s.branch==='crystal'?'pit':'crystal';
  function sideTask(a){
    const spot=basin?.next(a.id);
    if(spot)return {...spot,id:a.id,type:'side',title:a.title,desc:spot.title+' · '+spot.desc,reward:a.reward};
    const stage=Math.min(s.steps[a.id]||0,a.steps.length-1),u=a.steps[stage];
    let at=typeof u.k==='string'?offset(u.z,u.k,u.x,u.y):u.k,label=u.label,n=coord(u.z,u.k).n,desc=label+' · '+n;
    if(a.id==='lastWater'&&stage===1&&s.water===1){
      at=DT.snap(W,1214,1003);label='救治伤兵';desc=label+' · 旧井营地'
    }
    if(a.id==='paw'&&stage===0&&s.pineLeads.paw===2){
      at=pawEnd;label='察看猎套';desc='察看猎套 · 下游小屋'
    }
    if(a.steps.length>1)desc+=' '+(stage+1)+'/'+a.steps.length;
    if(a.need==='river'&&!Hollow.proof(d,a.id)){
      at=Hollow.rim();label='';
      desc=a.id==='fishLamp'?'沿井壁下去，问千灯埠的守灯人':'从井沿下去，追查盐镜里的眼睛'
    }else if(a.need==='patrol'){
      const q=patrols[a.id],n=patrolCount(q);
      if(n<q.count){
        label='';at=q.anchor;
        const target=d.zone===W&&d.nativeGame?.units.filter(u=>u.alive&&u.pineActor&&!u.pineActor.story&&!u.pineActor.sum&&!u.pineActor.rare&&q.ids.includes(u.mob)&&u.lv<=ch.lv+1)
          .sort((a,b)=>dDist(p,a.pineActor)-dDist(p,b.pineActor))[0]?.pineActor;
        if(target)at={x:target.x,y:target.y};
        desc='击退'+q.ids.map(id=>MOB[id].n).join('或')+' '+n+'/'+q.count
      }
    }else if(a.id==='other'){
      at=alternate();
      if(!s.props[at]){
        label='';desc=at==='pit'?'取回账册，补全证据':'击碎矿壳，取回引水符'
      }else desc='在'+point(at).n+'取回另一条线索';
    }else if(a.id==='sentinel'){
      if(!(s.firstBoss||ch.dg?.golem)){label='';at='ruins';desc='五人 · 击败碎星巨像'}
      else if(ch.lv<10){label='';at='ruins';desc='首胜已记，10 级领赏'}
      else desc='遗迹门前领首胜礼'
    }else if(a.need==='hunt'&&(!s.kills.wolf||!s.kills.boar)){
      label='';at=s.kills.wolf?'boars':'wolves';desc=s.kills.wolf?'狩猎一头山膏':'狩猎一头猲狙'
    }else if(a.need==='pk'&&!s.pk){label='';at='river';desc='在荒原击败一名敌对冒险者'}
    else if(a.need==='steal'&&!s.steal){label='';at='pit';desc='从敌对阵营手中抢下猎物'}
    const done=cleared(a);
    if(done)desc=a.result||(a.id==='other'?'两地的证据指向了同一座祭坛。':u.body);
    return {id:a.id,title:a.title,desc,reward:a.reward,zone:u.z,at,done,type:'side',label:done?'':label,radius:a.rumor?26:21}
  }
  function canDo(q){
    if(near(q.zone,q.at,q.radius))return true;
    if(q.basin)return false;
    if(q.zone!==d.zone)return false;
    if(q.zone!=='pine'){
      const a=index[q.id],u=a?.steps[s.steps[q.id]||0];
      if(!u||typeof u.k!=='string'||a.need||a.id==='other')return false;
      // 地标和附近居民都是合法交接点，远离地标的独立实物需走过去。
      return dist(coord(q.zone,q.at),coord(q.zone,u.k))<=24&&
        (near(q.zone,u.k,12)||crowd.some(n=>n.k===u.k&&dist(n,coord(q.zone,u.k))<28&&near(q.zone,n,19)))
    }
    const who=q.id==='herbs'&&!s.steps.herbs?'朵拉':q.id==='millSong'&&s.steps.millSong===1?'老麦':q.id==='pineRope'&&s.steps.pineRope===1?'牧童':'';
    return !!who&&crowd.some(a=>a.name===who&&near('pine',a,21))
  }
  function sideAction(a){
    if(!a||!visible(a)||cleared(a))return false;
    const task=sideTask(a);
    if(!task.label||!canDo(task))return false;
    if(task.basin){s.track=a.id;return basin.act()}
    const ix=s.steps[a.id]||0,u=a.steps[ix];
    let body=a.id==='other'?(alternate()==='pit'?'账册的最后一行字迹很淡。连看守水闸的人，也给家里留了一桶清水。':'引水符背面的鱼纹分成两支。信徒曾试图同时控制两条河。'):u.body;
    if(a.id==='paw'&&ix===0&&s.pineLeads.paw===2)body='成双的小脚印从北边一路过来。狼爪印早就断了，小兔却逃进了一个旧猎套。细绳的另一头还缠着一片弯曲的竹片。';
    if(a.id==='lastWater'&&ix===1)body=s.water===1?'你用半壶水洗净伤口。伤兵用很生硬的乡音说了句谢谢，手中攥着敌营的军牌。':'羊皮水袋一只只传到车尾，老车夫解下备用井绳，托你留给后面赶到的人。';
    function submit(decision){
      if((s.steps[a.id]||0)!==ix||cleared(a)||!visible(a)||!canDo(task))return;
      if(a.need==='river'&&(!Hollow.proof(d,a.id)||d.fight.info().battle))return;
      if(u.choices?.decision)s[u.choices.decision]=decision;
      s.steps[a.id]=ix+1;
      if(ix+1===a.steps.length){
        if(a.id==='sentinel'){
          delete ch.q.q12;ch.qd.q12=1;
          award(0,300,greenFor(ch.cls,'chest',4),0,'看守者')
        }else{book.side+=a.reward;award(a.reward,Math.ceil(a.reward/36),'',a.pot||0,a.title)}
        const resume=s.convoy===1&&s.track===a.id&&road?.line();
        if(s.track===a.id)s.track='';
        if(resume)road.follow();
        else if(s.convoy&&!s.track)delete s.convoy;
        if(!resume)d.toast(a.gift?'磨坊主送来一块热面包':a.result||'完成 · '+a.title)
      }else{
        s.track=a.id;
        d.toast('下一步 · '+sideTask(a).desc)
      }
      d.save()
    }
    let buttons=[[u.choices?.yes||'收下这份心意',submit]];
    if(u.choices?.decision)buttons=[[u.choices.yes,()=>submit(1)],[u.choices.no,()=>submit(2)]];
    else if(u.choices){
      const bad=[u.choices.no,()=>{if((s.steps[a.id]||0)===ix&&canDo(task))failTip(a.id,u.choices.why)}];
      if(a.id.charCodeAt(0)%2)buttons.push(bad);else buttons.unshift(bad)
    }else buttons[0][0]=ix+1===a.steps.length?'完成委托':'继续追查';
    d.dialog(a.title,body,buttons);return true
  }
  function routeRow(east){
    const k=east?'crystal':'pit';
    return {...main(east?'东路 · 借晶母的力':'西路 · 让铁钩打开牢门',s.props[k]?'取走证据':east?'靠近矿壳，引晶刺再横移':'站在吊笼前，飞钩甩出时侧闪',W,lure(k)),id:east?'east':'west'}
  }
  function log(){
    const rows=s.i===12&&!sub()&&!basin?.next()?[routeRow(false),routeRow(true)]:[task()];
    const option=road?.offers()[0],suggestion=option?.next?index[option.next]:option;
    const sides=sideList.filter(a=>visible(a)&&(known(a)||a.id===suggestion?.id)).map(sideTask);
    const priority=a=>a.done?4:a.id===s.track||a.id===suggestion?.id?0:a.zone===d.zone?1:2;
    for(const z of Object.keys(DT.maps))if(s.visits[z])for(const a of relics(z))if(s.found[a.id])sides.push(discovered(a));
    const run=road?.line();if(run)rows.push(run);
    return rows.concat(sides.sort((a,b)=>priority(a)-priority(b)),archive())
  }
  function track(id){
    if(id==='northRun')return !!road?.follow();
    if(s.i===12&&(id==='west'||id==='east')){
      s.road=id;s.track=''
    }else if(id==='main')s.track='';
    else if(index[id]&&visible(index[id])&&!cleared(index[id]))s.track=id;
    else if(s.found[id]===1)s.track=id;
    else return false;
    delete s.convoy;d.fresh=0;
    d.save();return true
  }
  function objective(){
    if(s.track&&index[s.track]&&visible(index[s.track])&&!cleared(index[s.track]))return sideTask(index[s.track]);
    if(s.track&&s.found[s.track]===1){
      const entry=finds[Number(s.track.slice(4))];
      if(entry)return discovered(relics(entry[0]).find(a=>a.id===s.track));
    }
    if(s.i===12&&s.road&&!sub()&&!basin?.next())return routeRow(fork()==='crystal');
    return task()
  }
  function hint(){
    const wind=d.wind?.info();if(wind&&s.i===19&&s.part&&!s.priestDown)return wind;
    if(s.muted)return '';
    if(d.t>=guideUntil&&d.zone===W&&wind)return wind;
    if(d.zone===W&&!s.track&&d.t>=guideUntil&&s.i>=7&&s.i<=14&&ch.lv<Math.floor(({7:3,8:4,9:4,10:4,11:5,12:6,13:7,14:7})[s.i]))return '前方敌人较强 · 任务里查看附近事件';
    if(d.zone===W&&s.i===12&&!s.track&&!d.state.hollow?.seen)return '井沿传来桨声 · 可向井婆打听船影';
    if(d.zone===W&&!s.track&&s.i===19&&s.part&&!s.priestDown&&ch.lv<8)return '8 级可挑战烛渊 · 推荐先做沿岸委托';
    if(d.zone===W&&s.i===21&&ch.lv<10&&!s.track)return '10 级可过北桥 · 行记可选委托';
    if(d.zone===W&&s.i>=15&&ch.lv<8&&!s.track&&d.t>=guideUntil)return '8 级可组队进遗迹 · 行记可选委托';
    if(s.i===0&&d.zone===home&&travel<.18)return seal?'拖动左侧摇杆，靠近海因':'拖动左侧摇杆，靠近姜离';
    if(d.t<guideUntil)return guideText;
    if(s.i===1&&!s.tips.cast&&active){
      if(d.zone===home&&dist(p,coord(home,first))>85)return d.trip?(seal?'沿路寻找水车坊':'去桃花渡，找被堵住的船家'):'点右上角任务可带路';
      return d.fight.info().target?'点亮起的第一招':seal?'点一下猲狙，进入战斗':'点一下拦路的小兽'
    }
    if(idle>12&&!d.fight.info().battle)return '点小地图下的目标，可自动带路';
    return ''
  }
  function actions(){
    const a=task(),out=[];
    if(a.label&&near(a.zone,a.at,a.radius))out.push(a);
    for(const r of relics(d.zone))if(s.found[r.id]===1&&near(r.zone,r.at,17))out.push(r);
    if((s.fails[s.i]||0)>=2&&!s.muted&&!s.demo?.[s.i]&&a.zone===d.zone&&dist(p,coord(a.zone,a.at))<100)
      out.push({id:'demo',label:'看提示',zone:d.zone,at:a.at});
    for(const z of sideList){
      if(!visible(z)||cleared(z))continue;
      const step=z.steps[s.steps[z.id]||0];
      if(!step||step.z!==d.zone)continue;
      const q=sideTask(z);
      if(q.label&&canDo(q)&&(z.need!=='river'||!d.fight.info().battle))out.push(q);
    }
    if(d.zone===W&&cleared(index.rope)&&!d.fight.info().battle&&(near(W,'arch',38)||near(W,'north',38)))out.push({id:'cable',label:near(W,'arch',38)?'索道至北桥':'索道至断拱'});
    if(s.steps.herbs===1&&near('pine',yellowPlot,22))out.push({id:'checkFlower',label:'辨认黄花',zone:'pine',at:yellowPlot});
    if(fauna&&fauna.canFeed())out.push({id:'pineFeed',label:'撒一把谷子',zone:'pine',at:fauna.hen});
    road?.addActions(out);
    out.sort((a,b)=>Number(b.id===s.track)-Number(a.id===s.track));
    return out.slice(0,3)
  }
  function hunting(){
    if(d.zone!==W)return null;
    let best=null,score=Infinity;
    for(const ent of d.nativeGame?.units||[]){
      const m=ent.pineActor;
      if(!m?.mob||!ent.alive||m.story||m.sum||m.rare||m.lv<ch.lv-2||m.lv>ch.lv+1)continue;
      const r=dist(p,m)+Math.abs(m.lv-ch.lv)*25+(m.claim&&m.claim!==ch.fac?150:0);
      if(r<score){score=r;best=m}
    }
    if(!best)return null;
    return {zone:W,at:{x:best.x,y:best.y},mob:best.mob,lv:best.lv,name:best.name,id:best.id}
  }
  function practice(level){
    const a=hunting(),side=road?.offers()[0];
    // 全自动远程在可开火的一侧停步，避开普通怪的近身警戒圈。手动与指定巡猎仍按原目标走。
    if(a&&level===10&&ch.lv>=8&&!s.track&&d.nativeGame?.auto&&!CLS[ch.cls].auto?.melee){
      const k=22/Math.max(22,dist(p,a.at));
      const at={x:a.at.x+(p.x-a.at.x)*k,y:a.at.y+(p.y-a.at.y)*k};
      if(DT.clear(W,a.at,at))a.at=at
    }
    const desc=side?.stage?'北河复航 · '+side.stage+(a?'，或猎'+a.name:''):side?(side.deliver?'可交付':'推荐')+'「'+side.title+'」'+(a?'，或猎'+a.name:''):
      a?'附近有'+a.name+'，或在行记选支线':'到附近事件接委托，亦可猎兽';
    return {...main('历练至 '+level+' 级',desc,W,a?.at||point(ch.lv<6?'river':ch.lv<8?'cult':'arch')),practice:true}
  }
  function info(){return {...objective(),hint:hint(),actions:d.fight.info().dead?[]:actions()}}
  function interact(id){
    if(d.fight.info().dead)return false;
    if(id==='cable'&&d.zone===W&&cleared(index.rope)&&!d.fight.info().battle){
      const dest=near(W,'arch',38)?'north':near(W,'north',38)?'arch':'';
      if(!dest||s.i===19&&s.part&&!s.priestDown)return d.toast('先解除祭坛的封锁');
      d.change(W,dest);d.toast('索道抵达 · '+point(dest).n);return true
    }
    if(id?.startsWith('assist-'))return !!road?.direct(id.slice(7));
    if(id?.startsWith('ask-'))return !!road?.patrol(id.slice(4));
    if(id==='northRun')return !!road?.offer();
    if(id==='rumorWell')return !!road?.rumor();
    if(id==='pineFeed')return !!fauna?.feed();
    if(id==='checkFlower'){
      if(s.steps.herbs!==1||!near('pine',yellowPlot,22))return false;
      d.toast('花下有刺，叶子带毒。紫苏在南边靠路的那一排。');return true
    }
    if(s.found[id]===1)return collect(relics(d.zone).find(a=>a.id===id));
    if(id==='main'){
      const q=task();
      if(!q.label||!near(q.zone,q.at,q.radius))return false;
      return mainAction()!==false
    }
    if(id==='demo'){
      const q=task(),tips={1:'点中附近的小兽，走到射程内。基础自动会反复使用'+(ch.cls==='warlock'?'「'+SK[khBasicId(ch)].n+'」':'第一招')+'。',3:skills[ch.cls],8:'等灰鬃伏低，在它扑出前横移离开爪印。等嗥叫结束，点选小狼先打。',9:'靠近亮着的木头，等山膏低头时再横移。让它撞开木头；直接打倒它也可以。',12:'走到黄色机关前，等瞄准线指向机关再往旁边走。矿壳和铁锁都能这样打开。',14:'从营地侧面绕行，直接点拉断绳索。',16:'等蓝色水线退到桥下，出现可放绳梯的提示再点。'};
      d.dialog('旅伴的提示',tips[s.i]||q.desc,[['标出位置',()=>{(s.demo||(s.demo={}))[s.i]=1;d.walk(q.zone,q.at)}]]);
      return true
    }
    return sideAction(index[id])
  }
  function event(kind,u={}){
    d.wind?.event(kind,u);basin?.event(kind,u);d.gate8?.event(kind,u);
    if(kind==='wildXP')book.wild+=u.xp||0;
    if(kind==='wind')book.events+=u.xp||0;
    if(kind==='kill'&&u.mob&&!u.story&&!u.sum)book.fieldKills++;
    if(kind==='pk'||kind==='steal'){s[kind]=(s[kind]||0)+1;d.save();return}
    if(kind==='ruins'){if(!s.firstBoss){s.firstBoss=1;d.toast(ch.lv>=10?'看守者首胜 · 去门前领赏':'首胜已记，10 级回门前领赏');d.save()}return}
    if(kind==='skill'){s.tips.cast=1;return}
    if(kind==='death'){s.fails[s.i]=(s.fails[s.i]||0)+1;crystal=0;follow=null;d.save();return}
    if(kind==='kill'&&u.mob&&!u.sum)s.kills[u.mob]=(s.kills[u.mob]||0)+1;
    if(!u.story||u.sum||!u.area||active!==u.area||u.mob!==mobKeys[u.area])return;
    if(kind==='windup'){
      const ability=u.ability||u.cast?.name;
      const msg=({跃扑:'离开爪印圈',嗥叫:'先打小狼',冲撞:'引到木头后，横移',飞钩:'站在锁前，等钩出再闪',裂地:'引晶刺去矿壳，再横移',星火:'打断或拉断绳索'})[ability];
      if(msg)clue('move'+ability,msg,2.5);
      return
    }
    if(kind==='interrupt'&&s.i===14&&u.area==='cult'){pass(14,'星火熄灭，抽水机关停转');return}
    if(kind!=='kill'&&kind!=='hitprop')return;
    const hit=kind==='hitprop';
    if(s.i===(reverse?8:9)&&u.area==='boars'){
      s.props.boars=hit?1:0;pass(s.i,reverse?'车夫获救 · 西坡还有求救声':hit?'撞开了！快放下车架':'山膏倒地，试试旁边的绞盘');return
    }
    if((s.i===12||s.i>12&&u.area===alternate())&&(u.area==='pit'||u.area==='crystal')){
      s.props[u.area]=hit?'trap':'kill';s.road=u.area==='pit'?'west':'east';finishCombat();
      d.toast(u.area==='pit'?'笼门已开，去取账册':'矿壳破碎，拿上引水符');d.save();return
    }
    if(hit||mobStages[s.i]!==u.area)return;
    const messages={1:seal?'猲狙松了口，轮轴还在冒蓝光':'船家得救了，快追那只纸船',3:'听！有人在求救',8:'残旗指向东边的刺鬃草甸',14:'祭徒倒下，河水流向了星坑',17:'最后一人上桥了，分踩晶石'};
    if(reverse&&s.i===9&&u.area==='wolves'){pass(9,'去看看受伤的送信人');return}
    if(messages[s.i])pass(s.i,messages[s.i])
  }
  function encounter(){
    rescueHelper();
    const pursuingOther=s.i>12&&s.branch&&!cleared(index.other)&&d.zone===W&&dist(p,point(alternate()))<69;
    if(!pursuingOther&&basin?.next()){if(active)finishCombat();return}
    let k=mobStages[s.i];
    if((s.i===(reverse?8:9)||s.i===12)&&sub())return;
    if(s.i===12)k=fork();
    else if(pursuingOther)k=alternate();
    if((k==='pit'||k==='crystal')&&s.props[k])k='';
    if(d.zone!==(s.i<6?home:W))k='';
    if(active&&active!==k)finishCombat();
    if(!k||active)return;
    const a=coord(d.zone,k);
    // 接任务时兽已在树林或田埂上，玩家接近后它才会跑进院子。
    if(d.zone===W&&dist(a,p)>(k==='pit'||k==='crystal'?19:92))return;
    const u=d.fight.start(k);
    if(!u)return;
    active=k;

    if(k==='pit'||k==='crystal')clue('trap'+k,k==='pit'?'引飞钩开笼门，也可击败他':'借晶刺破矿壳，无需击杀',5)
  }
  function enter(){
    entered=d.zone;active='';pulse=0;crystal=0;phase=0;idle=0;guideUntil=0;follow=null;fox=null;guest=null;recheck=0;
    s.visits[d.zone]=1;
    crowd=locals(d.zone).map(a=>({...a,base:a,face:1,moving:false}));
    if(d.zone==='bell'||d.zone==='sun')crowd.push(...Capital.locals(d.zone).map(a=>({...a,moving:false})));
    fauna=d.zone==='pine'?pineWildlife(d,crowd):null;
    for(const [origin,destination,cls,race,speed] of walks[d.zone]||[]){
      const from=fauna&&origin==='herb'?offset('pine',origin,-12,-26):coord(d.zone,origin);
      const to=fauna?offset('pine',destination,origin==='herb'?42:-71,origin==='herb'?16:-14):coord(d.zone,destination);
      const pts=(d.zone==='bell'||d.zone==='sun')?Capital.street(d.zone,from,to):DT.path(d.zone,from,to);
      if(!pts.length)continue;
      const path=[from,...pts];
      const j=d.zone==='pine'?0:(crowd.length*7)%(path.length-1);
      crowd.push({...path[j],cls,race,speed,path,at:j+1,step:1,face:1,moving:false,name:''})
    }
    for(const n of Capital.tutors(d.zone))crowd.push({...n,moving:false});
    if(ch.dg.golem)s.firstBoss=1;
    encounter()
  }
  function tick(dt){
    if(entered!==d.zone)enter();
    basin?.tick(dt);
    if(d.gate8){
      if(s.track||basin?.next())d.gate8.pause?.();else d.gate8.tick(dt)
    }
    phase+=dt;idle=p.moving?0:idle+dt;if(p.moving)travel+=dt;
    if((pulse-=dt)<=0){
      pulse=.15;encounter();search()
      if(p.hp>0&&p.hp<p.max*.4&&ch.pot)clue('potion','生命低，点药水',4);
      else if(s.i===2&&near(home,seal?'mill':'dam'))clue('look','靠近亮点，点一下');
      else if(s.i===3&&near(home,rescue,84))clue('class',skills[ch.cls],5);
      else if(s.i===5&&d.mode===1)clue('manual','在战斗模式选手动');
      else if(ch.lv>=5&&d.zone===W&&!d.fight.info().safe)clue('war','敌对阵营可交战，驿站安全',5);
    }
    moveFriend(dt);moveCrowd(dt);moveFox(dt);fauna?.tick(dt);
    if((s.i===11||s.i===18)&&d.zone===W&&!sub()){
      const k=s.i===11?'river':'arch';
      if(near(W,stoneAt(k),10)&&!p.moving&&!basin?.next()&&!d.gate8?.current()&&follow&&dist(follow,mateAt(k))<9){
        crystal+=dt;
        if(crystal>=2)pass(s.i,s.i===11?'双晶亮起 · 可查两岸，或从井沿下去找船影':'绳桥稳住了，车队全员获救')
      }else crystal=0
    }
  }
  // 白狐在竹桥西端等人，沿道路前往狐鸣林。玩家停下阅读或绕路时它会回头等候。
  function moveFox(dt){
    if(d.zone!=='peach'||seal||s.i!==5){fox=null;return}
    if(!fox){
      const start=offset('peach','bridge',-99,-20),end=offset('peach','fox',-17,-9);
      const path=DT.path('peach',start,end);
      // 回到中途存档时，优先在离玩家最近的路标继续引路。
      let from=start,at=0;
      if(s.part)for(let i=0;i<path.length;i++)if(dist(path[i],p)<dist(from,p)){from=path[i];at=i+1}
      fox={...from,path,at,face:-1,moving:false}
    }
    const a=fox,q=a.path[a.at];
    a.moving=false;
    if(!s.part||!q||dist(a,p)>71){
      a.face=p.x>a.x?1:-1;
      return
    }
    const f=Math.min(1,79*dt/Math.max(.01,dist(a,q))),next=DT.move('peach',a,(q.x-a.x)*f,(q.y-a.y)*f);
    if(Math.abs(next.x-a.x)>.03)a.face=next.x>a.x?1:-1;
    a.moving=dist(next,a)>.01;
    a.x=next.x;a.y=next.y;
    if(dist(a,q)<.15)a.at++
  }
  // 全自动已到本次交互点时留在原地等操作。只有当前目标有效，换追踪不再守着旧位置。
  function holding(){
    if(d.zone!==W)return false;
    if((s.i===11||s.i===18)&&!sub()&&near(W,stoneAt(s.i===11?'river':'arch'),10))return true;
    if(!d.native)return false;
    const q=d.q?.id===(s.track||'main')&&d.fresh>0?d.q:objective();
    if(!q.at||q.zone!==W||q.done)return false;
    if(q.label)return near(W,q.at,q.radius);
    return index[q.id]?.need==='river'&&near(W,Hollow.rim(),27)
  }
  function moveFriend(dt){
    if(d.zone!==W||s.i<7||s.i>=21){follow=null;return}
    const k=s.i===11&&!sub()?'river':s.i===18?'arch':'';
    const pad=k&&dist(p,point(k))<97;
    const goal=pad?mateAt(k):p;
    if(!follow||dist(follow,p)>390){
      const spot=DT.snap(W,p.x-11*p.face,p.y+4);
      follow={...(DT.clear(W,spot,p)?spot:p),face:p.face,moving:false,path:[]};
      recheck=0
    }
    const a=follow;
    a.moving=false;
    const visible=DT.clear(W,a,goal),stop=pad?0:18;
    let q=goal;
    if(!visible){
      if(recheck<=d.t){a.path=DT.path(W,a,goal);recheck=d.t+.5}
      while(a.path.length&&dist(a,a.path[0])<.3)a.path.shift();
      if(!a.path.length)return;
      q=a.path[0]
    }else{a.path.length=0;recheck=0}
    const len=dist(a,q);
    if(len<=.1||visible&&len<=stop+.2){if(!pad)makeRoom(a,dt,14);return}
    const ratio=Math.min(dt*(d.ride?107:78),len-(visible?stop:0))/len;
    const next=DT.move(W,a,(q.x-a.x)*ratio,(q.y-a.y)*ratio);
    if(Math.abs(next.x-a.x)>.02)a.face=next.x>a.x?1:-1;
    a.moving=dist(a,next)>.01;a.x=next.x;a.y=next.y
  }
  // 路人和玩家交会时，先侧让。全部位移仍过同一条碰撞检测。
  function makeRoom(a,dt,spacing,other=p){
    const r=dist(a,other);
    if(r>=spacing)return false;
    const h=Math.min(dt*63,spacing-r+.1),xx=r>.05?(a.x-other.x)/r:-p.face,yy=r>.05?(a.y-other.y)/r:0;
    let best=DT.move(d.zone,a,xx*h,yy*h);
    if(dist(best,other)<r+.1||(fauna&&!fauna.dry(best))){
      if(fauna&&!fauna.dry(best))best=a;
      for(const t of [-1,1]){
        const q=DT.move(d.zone,a,yy*h*t,-xx*h*t);
        if((!fauna||fauna.dry(q))&&dist(q,other)>dist(best,other))best=q;
      }
    }
    if(Math.abs(best.x-a.x)>.03)a.face=best.x>a.x?1:-1;
    a.moving=dist(best,a)>.04;a.x=best.x;a.y=best.y;return true
  }
  // 在玩家即将经过时向侧面让路，避免跟着玩家一路后退。
  function yieldPath(a,dt){
    if(!p.moving)return false;
    const vx=p.dirX||0,vy=p.dirY||0,dx=a.x-p.x,dy=a.y-p.y;
    const along=dx*vx+dy*vy,side=dy*vx-dx*vy;
    if(along<0||along>37||Math.abs(side)>17)return false;
    const step=Math.sign(side||1)*Math.min(78*dt,17.2-Math.abs(side));
    const pos=DT.move(d.zone,a,-vy*step,vx*step);
    if(dist(pos,a)<.025||(fauna&&!fauna.dry(pos)))return false;
    if(Math.abs(pos.x-a.x)>.03)a.face=pos.x>a.x?1:-1;
    a.x=pos.x;a.y=pos.y;a.moving=true;a.pause=d.t+.4;
    return true
  }
  const walks={
    bell:[['gate','market','hunter','elf',21],['tower','port','paladin','human',19],['battle','arena','warrior','dwarf',23],['market','stone','mage','human',17]],
    sun:[['tree','gate','paladin','kuafu',18],['port','arena','hunter','zhong',23],['market','stone','mage','qingqiu',19],['battle','tree','warrior','zhong',21]],
    peach:[['watch','herb','priest','qingqiu',19],['ferry','dam','hunter','zhong',16]]
  };
  function moveCrowd(dt){
    const threats=d.zone!=='bell'&&d.zone!=='sun'&&(d.fight.info().units||[]);
    for(const a of crowd){
      a.moving=false;
      if(a.station)continue;
      if(a.path&&d.weak)continue;
      if(threats){
        const enemy=threats.find(u=>u.mob&&dist(a,u)<29);
        if(enemy&&makeRoom(a,dt,29,enemy)){
          a.pause=d.t+1;a.bumped=!!a.path;a.detour=null;continue
        }
      }
      if(yieldPath(a,dt)||makeRoom(a,dt,16)){if(a.path)a.bumped=true;a.detour=null;continue}
      if(a.pause>d.t)continue;
      const target=a.base||a.path[a.at],distance=dist(target,a);
      if(distance<=.2){
        if(a.base)continue;
        if(a.at===a.path.length-1)a.step=-1;
        else if(a.at===0)a.step=1;
        if(a.at===0||a.at===a.path.length-1)a.pause=d.t+1.8;
        a.at+=a.step;a.bumped=false;
        continue
      }
      let dest=target;
      if((a.bumped||a.base)&&!DT.clear(d.zone,a,target)){
        if(!a.detour?.length&&(!a.planAt||d.t>=a.planAt)){
          a.detour=DT.path(d.zone,a,target);a.planAt=d.t+.55
        }
        while(a.detour?.length&&dist(a.detour[0],a)<.15)a.detour.shift();
        if(!a.detour?.length)continue;
        dest=a.detour[0]
      }else a.detour=null;
      const ratio=Math.min(1,(a.speed||24)*dt/Math.max(.001,dist(a,dest)));
      const next=DT.move(d.zone,a,(dest.x-a.x)*ratio,(dest.y-a.y)*ratio);
      // 让路后只在玩家真正走开时归位，避免原地来回挪步。
      if(dist(p,next)<16||(fauna&&!fauna.dry(next)))continue;
      if(threats&&threats.some(u=>u.mob&&dist(next,u)<29))continue;
      if(Math.abs(next.x-a.x)>.025)a.face=next.x>a.x?1:-1;
      a.moving=dist(a,next)>.02;a.x=next.x;a.y=next.y
    }
  }
  // 留在村镇的行人不进仇恨表。脚位和转身后的落点都以实际道路为准。
  const residents={
    pine:[['watch',12,-8,'warrior','human','海因'],['herb',-15,2,'priest','dwarf','朵拉'],['mill',37,8,'hunter','human','磨坊主'],['bridge',35,3,'hunter','elf','老乔'],['watch',-65,42,'hunter','dwarf','牧童'],[farmer,0,0,'warrior','dwarf','老麦']],
    peach:[['watch',18,0,'warrior','zhong','姜离'],['herb',-1,-20,'mage','qingqiu','细枝'],['ferry',-19,-1,'hunter','zhong','船家'],['fox',28,6,'hunter','kuafu','石肩']],
    waste:[['camp',-20,-8,'hunter',seal?'human':'kuafu',scout],['camp',42,3,'priest','elf','驿卒']],
    bell:[['market',-21,0,'priest','dwarf','面包师'],['tower',-14,10,'warrior','dwarf','星钟匠'],['plaza',-248,-28,'paladin','human','守誓人'],['gate',15,4,'paladin','human','卫兵'],['port',-15,5,'hunter','human','船工'],['arena',-22,6,'hunter','elf','司锣人'],['stone',-20,5,'mage','elf','拓碑人'],['battle',23,1,'warrior','dwarf','巡守官']],
    sun:[['market',15,8,'mage','qingqiu','灯贩'],['tree',-19,4,'priest','zhong','守树人'],['plaza',-248,-44,'warrior','kuafu','鼓手'],['port',-17,3,'hunter','zhong','船夫'],['gate',-35,1,'warrior','zhong','过客'],['arena',-17,9,'hunter','kuafu','武师'],['stone',-16,8,'mage','qingqiu','守碑人'],['battle',23,1,'warrior','kuafu','战旗官']]
  };
  const cache={};
  function locals(z){
    if(!cache[z])cache[z]=residents[z].map(([k,x,y,cls,race,name])=>({...(typeof k==='string'?offset(z,k,x,y):k),k,cls,race,name}));
    return cache[z]
  }
  function draw(c){
    const z=d.zone,i=s.i,t=d.t,motion=d.weak?0:t,q=task(),f=friend(),battle=d.fight.info().battle;
    const inView=(a,extra=0)=>Math.abs(a.x-p.x)<390+extra&&Math.abs(a.y-p.y)<212+extra;
    const ink='#261a18',gold='#ffe99a',aqua='#73faff';
    const oval=(x,y,w,h,fill,edge='',th=1)=>{
      c.beginPath();c.ellipse(x,y,w,h,0,0,6.28319);
      if(fill){c.fillStyle=fill;c.fill()}
      if(edge){c.lineWidth=th;c.strokeStyle=edge;c.stroke()}
    };
    function path(a,col,w,fill){
      c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);
      if(fill){c.closePath();c.fillStyle=fill;c.fill()}
      if(w){c.lineWidth=w;c.strokeStyle=col;c.stroke()}
    }
    function word(x,y,s,col='#fff7cc',size=7.1){
      if(d.label)return d.label(c,s,x,y,size,col);
      c.font='700 '+size+'px '+(typeof FONT!=='undefined'?FONT:'sans-serif');c.textBaseline='middle';c.textAlign='center';
      c.lineWidth=1.8;c.strokeStyle='#17222ce8';c.strokeText(s,x,y);c.fillStyle=col;c.fillText(s,x,y)
    }
    function jewel(x,y,col=aqua,r=5){
      path([x,y-r*1.4,x+r,y,x,y+r*1.15,x-r,y],ink,.9,col);
      path([x,y-r*1.3,x+.5*r,y,x,y+.65*r,x-.75*r,y],null,0,'#fffbe7');
      path([x+r,y,x,y+r*1.15,x,y],null,0,'#265682a8')
    }
    function folio(a,hot=false){
      const x=a.x,y=a.y-7+Math.sin(motion*3+x)*1.2;
      oval(x,a.y+1,5,1.5,'#1e201652');
      path([x-4,y-5,x+3.6,y-5,x+3.6,y+4,x-4,y+4],ink,.8,hot?'#ffec9c':'#e4f4da');
      path([x-4,y-4.4,x+3.6,y-4.4],'#a57031',1.3);
      path([x-4,y+3.5,x+3.6,y+3.5],'#a57031',1.1);
      jewel(x,y-.3,hot?'#ffa733':'#37d1bc',2.4)
    }
    function littleBoat(a,blue=false){
      const x=a.x,y=a.y-4+Math.sin(motion*3+x)*.6;
      oval(x,a.y+1,9.3,2.3,'#30282256');
      if(blue)oval(x,y+1,12.6,7,'#6ffbff52','#adfffd',.65);
      path([x-10,y-4,x-2,y-3,x+5,y-4,x+10,y-3,x+6,y+2,x-5,y+2],'#563f35',.8,'#fbdfaa');
      path([x-5,y-3,x+2,y-10,x+6,y-3],'#563f35',.8,blue?'#9de9ff':'#ffecc7');
      path([x-5,y+2,x-1,y-2,x+7,y-3],'#ac7a54',.64)
    }
    function basket(a,leaves=false){
      const x=a.x,y=a.y;
      oval(x,y,8,2.2,'#2719184f');
      path([x-8,y-9,x+8,y-9,x+6,y,x-6,y],ink,.75,'#b57436');
      oval(x,y-9,8,3.4,'#765332','#efb768',1.4);
      for(let i=-5;i<=5;i+=2.5)path([x+i,y-5.6,x+i*.84,y],'#724427',.65);
      path([x-6,y-3,x+6,y-3],'#f7c986',.85);
      if(leaves)for(let i=-2;i<=2;i++){
        const u=x+i*2.6,h=y-9+Math.cos(i*2);
        path([u-1,h,u-2,h-5,u+2,h-3,u+2,h],ink,.55,i%2?'#e999ac':'#91c05c')
      }
    }
    function tune(a){
      const x=a.x,y=a.y-8+Math.sin(motion*3);
      oval(x,a.y,5,1.6,'#2719184a');
      const bar=[x-3,y,x-3,y-8,x+4,y-10,x+4,y-2];
      path(bar,ink,2.6);path(bar,'#f4c473',1.55);
      for(const k of [0,1])oval(x-4.5+k*7,y-2*k,2.6,2.1,'#ffdf81',ink,.75)
    }
    function offering(a,id,hot){
      const n=s.steps[id]||0,x=a.x,y=a.y;
      if(id==='tea')basket(a,true);
      else if(id==='paper')littleBoat(a);
      else if(id==='boatSong'||id==='chime')tune(a);
      else if(id==='grain'||id==='tools'||id==='tithe')chest(a);
      else if(id==='foxlight'||id==='lamp'&&z==='sun'||id==='letter'&&z==='peach'){
        lamp(x,y-9+Math.sin(motion*3),['#3ccca9','#f3a02c','#e35347'][n]||'#e14b26')
      }else if(id==='fox'&&n===1){
        oval(x,y,7,1.7,'#35201555');
        path([x-7,y-6,x+7,y-6],ink,4);path([x-7,y-6,x+7,y-6],'#e49d63',2.6);
        for(let u=-6;u<=6;u+=2)path([x+u,y-5,x+u,y-1],'#924b29',1)
      }else if(id==='stars'||id==='day'){
        oval(x,y-4,8,5,'#794830',ink,.85);oval(x,y-5,7.7,5,'#d9a448','#fff4d8',.65);
        path([x-1,y-4,x+1,y-12,x+3,y-5],ink,.6,'#fae193');
        path([x-1,y-4,x-6,y-5],'#8a542d',1.1)
      }else if(id==='shards')jewel(x,y-6,aqua,5);
      else if(id==='fox'&&!n&&(!fox||dist(fox,a)<28)){/* 白狐本身就是线索。 */}
      else return folio(a,hot);
      jewel(x,y-20+Math.sin(motion*3+x)*1.2,hot?'#ffba45':'#76f0d0',3)
    }
    function lamp(x,y,tint='#e24828'){
      oval(x,y,4.8,5.8,tint,'#652b20',.8);
      oval(x,y+.5,2.3,4,'#ffd767');
      path([x-3.8,y-4.5,x+3.8,y-4.5],'#6f321c',1.25);
      path([x-3,y+4.5,x+3,y+4.5],'#6f321c',1.25);
      path([x,y+5,x,y+10],'#ffc859',1);
      oval(x,y,9,10,'#ffdc642c')
    }
    function paw(a){
      const x=a.x,y=a.y;
      oval(x,y,3.4,2.3,'#493f35');
      for(const j of [-1,0,1])oval(x+j*2.7,y-4+Math.abs(j),1.05,1.45,'#57412b');
      oval(x+1,y,1,.8,'#61e9ff')
    }
    function whiteFox(a){
      if(!inView(a)||dist(a,p)<6)return;
      const dark='#453450',coat='#fff9ed',leg=a.moving?Math.cos(motion*18)*2:0,tail=Math.sin(motion*5)*2;
      c.save();c.translate(a.x,a.y);c.scale(a.face,1);
      oval(0,0,8,2.1,'#3021295e');
      c.translate(0,-Math.abs(leg)*.54);
      path([-4,-3,-10,-3,-14,-6,-18,-14+tail,-13,-11+tail,-8,-11+tail,-4,-8],dark,.8,coat);
      path([-6,-4,-11,-5,-13,-8+tail,-8,-8+tail],null,0,'#d4ddf6');
      for(const j of [-1,1]){
        const x=j*3.7;
        path([x,-6,x+j*leg,-1],dark,2.7);
        path([x,-6,x+j*leg,-1],coat,1.4)
      }
      oval(0,-6,6.7,3.7,coat,dark,.85);
      path([1,-8,2,-16,6,-13,10,-16,10,-10,12,-8,8,-5,4,-5],dark,.85,coat);
      path([3,-14,5,-12,3,-11],null,0,'#f29897');
      oval(8,-10,.95,1.2,dark);oval(11.7,-8,.85,.72,dark);
      path([2,-9,5,-5],'#bb432d',1.4);oval(5,-4.7,1.1,1.1,gold,dark,.45);
      if(a.moving)path([11,-7.5,14,-6,13,-3,10,-4],dark,.45,'#6edefa');
      c.restore()
    }
    function chest(a){
      const x=a.x,y=a.y;
      oval(x,y+1,9.4,2.5,'#171f2360');
      path([x-8,y-10,x+8,y-10,x+8,y,x-8,y],ink,.85,'#a05726');
      path([x-8,y-10,x-4,y-13,x+10,y-13,x+8,y-10],ink,.85,'#f4b24f');
      path([x-7,y-6,x+7,y-6],'#4b2e21',1.5);
      for(const j of [-1,1])path([x+5.6*j,y-10,x+5.6*j,y],'#eab46e',1.4);
      jewel(x,y-6,gold,2.6)
    }
    function logBarrier(a){
      const x=a.x,y=a.y;
      path([x-11,y+3,x+12,y-6],ink,9);
      path([x-10,y+2,x+11,y-6],'#85502a',7);
      path([x-9,y,x+11,y-8],'#d69b5a',1.5);
      path([x-4,y,x-7,y-8,x-12,y-10],'#633c23',2);
      oval(x+11,y-6,3.6,4.5,'#f3c787',ink,1);oval(x+11,y-6,1.8,2.6,'','#ac7139',.9)
    }
    function prop(k){
      const a=point(k),x=a.x,y=a.y;if(!inView(a))return;
      oval(x,y,12,8,'#ffa82625',gold,1.1);
      if(s.props[k]){folio(a,true);return}
      if(k==='boars'){logBarrier(a);return}
      if(k==='crystal'){
        for(const j of [-1,1,0])jewel(x+j*5,y-7+Math.abs(j)*4,j?'#55bcff':'#778cfe',j?5.3:7);return
      }
      oval(x,y,10,3.8,'#291c16ab');
      path([x-8,y,x-8,y-12,x-5,y-16,x+5,y-16,x+8,y-12,x+8,y],ink,1.2,'#382e37');
      for(const j of [-6,-2,2,6])path([x+j,y,x+j*.8,y-15],'#d6b997',1.7);
      path([x-8,y-10,x+8,y-10],'#af8968',1.5);jewel(x,y-7,gold,3)
    }
    function flag(x,y){
      path([x,y,x,y-27],ink,2.25);
      path([x,y,x,y-27],'#d49d56',1.25);
      path([x,y-26,x+17,y-25+Math.sin(motion*3)*2,x+12,y-20,x+16,y-14,x,y-16],'#55391b',1,'#2455ad');
      jewel(x+6,y-20,gold,2.3)
    }
    function pad(a,pc,fraction){
      const x=a.x,y=a.y,col=pc?aqua:gold;
      oval(x,y,13.6,8.3,pc?'#0f6487bd':'#b98318ae','#193036',1.6);
      oval(x,y,12,7.4,'',col,1);
      jewel(x,y-3+Math.sin(motion*3.5),col,5);
      if(fraction>0){c.beginPath();c.ellipse(x,y,14.3,9,0,-Math.PI/2,Math.PI*(2*fraction-.5));c.strokeStyle='#faffcc';c.lineWidth=2.2;c.stroke()}
    }
    c.save();c.lineCap='round';c.lineJoin='round';
    if(z==='pine'){
      const {millSong:letter,pineRope:bell,paw:pawStage,herbs}=s.steps;
      if(letter>=2&&inView(farmer))flag(437,327);
      if(!letter&&inView(index.millSong.steps[0].k)){
        const x=296,y=302+Math.sin(motion*3)*.6;
        oval(x,303,9,3,'#231d145c');
        path([x-8,y-8,x+7,y-10,x+8,y-1,x-7,y+1],ink,.8,'#ffecb1');
        path([x-8,y-8,x,y-4,x+7,y-10],'#986235',.9);
        oval(x,y-4,1.9,1.7,'#ac401c','#692417',.5);
        path([x+3,y,x+10,y-11],'#754a2e',1.2);
        for(let j=0;j<3;j++)oval(x+6+j*1.6,y-5-j*2.3,1.9,1.1,gold,'#82512e',.45)
      }
      if(!bell&&inView(index.pineRope.steps[0].k)){
        c.save();c.translate(315,721);c.scale(.85,.85);
        oval(0,0,6.7,1.65,'#462b1775');
        c.rotate(-.28);
        path([-1,-10,-4,-13,-1,-15,3,-13,1,-10],'#6d3721',1.6);
        path([-1,-10,-4,-13,-1,-15,3,-13],'#e3a35f',.57);
        const brass=c.createLinearGradient(-5,0,5,0);
        for(const [u,col] of [[0,'#93531a'],[.19,'#e7a241'],[.31,'#fff1a0'],[.48,'#efad30'],[.86,'#a66323'],[1,'#e8a949']])brass.addColorStop(u,col);
        path([-6,-2,-4,-5,-3,-9,0,-11,3,-9,4,-5,6,-2],'#5f340f',.78,brass);
        oval(0,-2,6,1.4,'#633717','#ffd867',.6);oval(0,-1,1.6,1.55,'#cd862c','#633717',.6);
        path([-4,-4,0,-4.6,4,-4],'#ffe68d',.77);oval(-.6,-1.4,.67,.46,'#ffe39a');c.restore()
      }
      if(herbs===1&&inView(yellowPlot)){
        for(const [y,col] of [[724,'#fcd85e'],[780,'#df9eff']]){
          for(let k=-1;k<=1;k++){
            const x=651+10*k;
            path([x,y,x+k,y-7],'#27562e',1.4);
          oval(x+k-1.7,y-3.4,1.9,1.15,'#8bad44','#3f5c30',.5);
          for(let a=0;a<5;a++){
            const r=a*1.257;
            oval(x+k+Math.cos(r)*2.3,y-7+Math.sin(r)*2.1,1.65,1.55,col,'#70462c',.37)
          }
          oval(x+k,y-7,1.55,1.45,'#ffdd6e','#915237',.45);oval(x+k-.4,y-7.6,.62,.46,'#fffada');
          }
        }
      }
      if(herbs>=2&&inView(index.herbs.steps[0].k)){
        const x=810,y=801;
        for(const k of [1,-1])path([x+k*10,y,x+k*10,y-11],'#6e4023',1.7);
        path([x-12,y-11,x+12,y-11],'#945b34',1.9);
        for(const k of [-8,-4,0,4,8]){
          oval(x+k,y-7,1.5,3.7,'#638c3b','#385831',.6);
          oval(x+k,y-4,2.2,1.6,'#be86df','#5f3758',.55)
        }
      }
      if(pawStage===1&&p.x>810&&!battle){
        let k=0;
        for(const a of traceSpots()){
          k++;
          if(!inView(a)||dist(a,p)<8)continue;
          for(const j of [-1,1]){
            const x=a.x+j*2,y=a.y+(k%2?1:-1);
            oval(x,y,1.28,2.43,'#5e3b26cc','#eac59d',.36);
            if(!d.weak&&Math.sin(3*motion-k*.65)>.55)oval(x,y+.5,.65,.9,'#ffe99b')
          }
        }
      }
      if(!pawStage&&s.pineLeads.paw!==2&&inView(index.paw.steps[0].k))paw(index.paw.steps[0].k);
      if(pawStage!==2&&inView(pawEnd)){
        oval(1220,710,10,4,'','#755022',1.25);
        path([1227,710,1237,706,1238,700],'#674320',1.5);
        c.save();c.translate(1220,710);c.scale(-.9,.9);
        pineAnimal(c,{kind:'hare',seed:1},motion);c.restore()
      }
      for(const r of relics('pine')){
        if(!inView(r.at))continue;
        const {x,y}=r.at,done=s.found[r.id]===2;
        if(r.id==='find4'){
          oval(x,y,9,3.2,'#6a4722','#32210f',.7);
          for(let k=-2;k<=2;k++)path([x-8,y-2+k,x+7,y+1-k],'#d5a457',.7);
          oval(x,y-3,2.3,3.3,'#f6e9cd','#815b35',.6);
          if(done){
            oval(x+6,y-5,4.7,3.7,'#537995',ink,.7);oval(x+4,y-9,3.3,3.1,'#789cb4',ink,.7);
            path([x+1,y-10,x-2,y-8,x+2,y-8],ink,.55,'#ecbb4b');oval(x+3,y-10,.65,.65,ink)
          }else if(!d.weak)for(let k=0;k<3;k++){
            const u=(motion*.5+k*.33)%1;
            oval(x+Math.sin(k*2+motion)*6+5,y-25+23*u,.85,2.2,'#fff1d4','#815434',.4)
          }
        }else{
          if(!done){
            oval(x,y-4,5,5,'#b75b18',ink,.75);
            oval(x,y-5,4.7,2.8,'#ffb847');oval(x,y-10,4,1.6,'#d7a86c',ink,.65)
          }
          if(!d.weak)for(let k=0;k<3;k++){
            const u=motion*2.3+k*2,xx=x+5+Math.sin(u)*10,yy=y-9+Math.cos(u*2.6)*4;
            oval(xx,yy-1.6,1.8,1.3,'#fff9d0');
            oval(xx,yy,1.8,1.1,'#edba3e',ink,.58);path([xx,yy-.8,xx,yy+.8],ink,.6)
          }
        }
      }
    }
    if(z===W)road?.draw(c,{inView,lantern:lamp,word,path,oval,jewel},battle);
    fauna?.draw(c);basin?.draw(c,{word,jewel,chest,folio,littleBoat,paw,lantern:lamp,oval,path,inView});
    if(z===W&&!q.basin&&!q.gate8){
      if((i===11||i===18)&&!sub()){
        const k=i===11?'river':'arch',my=stoneAt(k),partner=mateAt(k);
        if(inView(my)){
          pad(my,true,crystal*.5);pad(partner,false,follow&&dist(follow,partner)<8?1:0);
          if(crystal>0)word(my.x,my.y+13,(2-crystal).toFixed(1)+' 秒',aqua);
        }
      }
      if(reverse?i===8:(i===9||i===10&&!s.props.boars))prop('boars');
      if(i===12||i>12&&!cleared(index.other)&&s.branch==='crystal')prop('pit');
      if(i===12||i>12&&!cleared(index.other)&&s.branch==='pit')prop('crystal');
      if(i===14){
        const a=q.at,b=point('cult');
        path([b.x,b.y-5,a.x,a.y],ink,2.6);path([b.x,b.y-5,a.x,a.y],'#ffda88',1.4);jewel(a.x,a.y-5,gold,4.7)
      }
      if(i===16&&!sub()&&inView(q.at)){
        const x=q.at.x,y=q.at.y;
        for(const s of [-1,1])path([x+4*s,y-14,x+4*s,y],'#613722',2);
        for(let a=0;a<4;a++)path([x-4,y-13+a*4,x+4,y-13+a*4],'#eabb76',1.5);
        if(highWater()){
          for(let j=0;j<3;j++){
            const v=phase%5.4*.5;
            const line=[];
            for(let x0=-24;x0<=24;x0+=2)line.push(x+x0,y-14+25*v-j*3+1.5*Math.sin(x0*.22+v*12+j));
            path(line,j===0?'#d9fcff':'#4dcdfa8f',2);
          }
        }else jewel(x,y-15,aqua,3.2)
      }
      if(i===7&&!sub()&&inView(q.at))chest(q.at);
      if(q.zone===z&&sub()&&inView(q.at)&&i!==14)folio(q.at,true);
      if(i===19||i===20){const a=point('north');jewel(a.x,a.y-6,i===19?aqua:gold)}
    }
    if(z===home){
      if(i===3||i===4){
        const a=coord(z,rescue);
        if(inView(a)){
          if(!seal){
            const b=cartSpot(true);
            // 受困者已在居民队列，绳索系在断筏横梁上。
            for(let j=0;j<3;j++){
              const y=a.y-6+j*3;
              path([a.x-26,y,a.x-7,y+2],'#614222',4);
              path([a.x-26,y,a.x-7,y+2],'#e4b45b',2)
            }
            path([b.x-5,b.y-7,b.x-5,b.y+2],ink,1.2);
            if(i===4){const stop=cartSpot(false);jewel(stop.x,stop.y-5+Math.sin(motion*3),gold,3.6)}
            path([a.x-14,a.y-1,a.x+1,a.y-6,a.x+20,a.y+1],'#75462b',2.2)
          }else if(i===4&&cart)jewel(cart.x-13,cart.y-7+Math.sin(motion*3.6),gold,3.4)
        }
      }
      if(i===5){
        for(let j=0;j<4;j++){
          const a=offset(z,trace,(seal?-1:1)*(j*10+6),j%2?3:-4);
          if(inView(a))paw(a);
        }
      }
    }
    if(z==='pine'){
      // 木料和麻绳都用任务自己的落脚点，接近时仍能看到实物。
      if(seal&&i===2&&sub()&&inView(sub().at)){
        const x=sub().at.x-15,y=sub().at.y-6;
        oval(x,y,14,4,'#30221273');
        for(const [dx,dy] of [[-2,-2],[3,1],[0,-6]]){
          const a=x-11+dx,b=y+dy;
          path([a,b,a+19,b-4],ink,5.9);path([a,b,a+19,b-4],'#945627',4.4);
          path([a,b-1.3,a+19,b-5.3],'#e4a766',1);
          oval(a,b,2.9,3,'#f9cd8b','#583217',.88);oval(a-.4,b,.98,1.1,'#b06632')
        }
        path([x-10,y-5,x+11,y-16],ink,3.2);path([x-10,y-5,x+11,y-16],'#ffda84',1.8);
        path([x+8,y-14,x+11,y-16],'#93ede9',2.1);
      }
      if(seal&&i===5&&sub()&&inView(sub().at)){
        const x=sub().at.x+12,y=sub().at.y-6;
        oval(x,y+1,10,3,'#1e17136b');
        for(let j=0;j<3;j++){
          const a=y-j*1.55;
          oval(x,a,7,3,'','#593419',2.8);oval(x,a,7,3,'','#f1be6f',1.4)
        }
        const loop=[x+5,y-5,x+10,y-1,x+15,y-3,x+19,y+1];
        path(loop,ink,3.2);path(loop,'#e2b067',1.8);
        for(let j=0;j<6;j++)oval(x+13+j*3,y+Math.sin(j*2)*3,.98,.69,aqua)
      }
      if(seal&&(i===1||i===3)&&phase<6&&!d.weak){
        // 惊鸟从哨塔飞往磨坊，再从屋檐飞向粮仓。
        for(let j=0;j<5;j++){
          const v=phase-j*.22;
          if(v<0||v>4.8)continue;
          const x=(i===1?482:612)+v*37+j*5,y=(i===1?666:480)-v*45-12*Math.sin(v*.89+j);
          const w=3.8*Math.sin(16*v);
          const wings=[x-6,y-1-w,x-3,y-2-w*.58,x,y,x+2,y-3-w*.52,x+6,y-3-w];
          path(wings,'#3e332d',2.3);path(wings,'#fff7dd',1.1)
        }
      }
    }
    if(z==='peach'){
      if(!seal&&i===2){
        if(sub()){if(inView(q.at))littleBoat(q.at,true)}
        else{
          const a=coord(z,'dam');
          if(inView(a)){
            // 短桩和分水板与可互动点在同一处，仔细看能发现支渠边的鱼篓。
            for(const dx of [-12,0,12]){
              path([a.x+dx,a.y-11,a.x+dx,a.y-2],ink,4.8);
              path([a.x+dx,a.y-11,a.x+dx,a.y-2],'#dd9d55',3.1)
            }
            path([a.x-12,a.y-7,a.x+12,a.y-7],'#754425',4.3);
            path([a.x-12,a.y-8,a.x+12,a.y-8],'#fcc976',2.1);
            jewel(a.x+6,a.y-12,aqua,3.9);basket(offset(z,'dam',20,6))
          }
        }
      }
      if(!seal&&i===5&&sub()&&inView(q.at))basket(q.at);
      // 桃溪村引路狐会回头等候，跟不上的人依然可以根据桥边的脚印追来。
      if(fox)whiteFox(fox);
      else if(!s.steps.fox||s.steps.fox===3)whiteFox({...offset('peach','fox',-17,-9),face:1});
      if(i>=20&&p.y>320){for(let j=0;j<5;j++){const v=(motion*.032+.21*j)%1;lamp(660+45*v,555+219*v+7*Math.cos(motion+j))}}
      else if(!seal&&i<2){
        // 靠近渡口时，浅溪里的纸船和花瓣朝相反方向漂。
        const v=i===2 ? .93 : (motion*.091)%1,x=971-93*v+3*Math.sin(motion*2),y=477+Math.sin(v*3.14)*3;
        for(let j=0;j<6;j++){
          const u=(motion*.069+j/6)%1;
          oval(872+100*u+5*Math.sin(j+motion),471+j*2.6,1.9,1.1,'#ffbbc4','#fff4ed',.4)
        }
        oval(x,y+1,13,7,'#74fcff4a','#a7ffffb5',.6);
        oval(x,y+3,10,2.4,'#72ecf490');path([x-9,y-3,x+9,y-3,x+5,y+2,x-4,y+2],'#2c5778',.7,'#feeed1');
        path([x-4,y-3,x+1,y-9,x+5,y-3],'#2c5778',.7,'#9de9ff')
      }
    }
    if(z==='bell'&&cleared(index.grain))flag(464,548);
    if(z==='sun'&&cleared(index.foxlight))for(let j=0;j<3;j++)lamp(428+j*14,577+Math.sin(motion*3+j)*2);
    if(z==='bell'&&cleared(index.chime)&&inView(coord(z,'arena'))){
      const a=coord(z,'arena');
      for(const n of [0,1,2]){
        const v=(motion+n*.35)%4;
        if(v<1.1)oval(a.x-19,a.y-30,3+v*15,2+v*9,'','#fff1a1',.95-v*.75)
      }
    }
    if(z==='sun'&&cleared(index.roots)&&inView(coord(z,'tree'))&&!d.weak){
      const a=coord(z,'tree');
      for(let n=0;n<7;n++){const v=(motion*.18+n*.16)%1;jewel(a.x+Math.sin(n*2.2)*39,a.y-v*58,'#ffea96',1.5)}
    }
    if(z===capital&&s.steps.lamp){
      if(seal){for(let j=0;j<3;j++){const v=(motion*.4+j/3)%1;oval(766,309,40*v,28*v,'','#fcea8d',1.2*(1-v))}}
      else for(let j=0;j<15;j++){const a=j*2.39;lamp(910+Math.sin(a)*158,220+Math.cos(a)*72+Math.sin(motion*2+a)*3)}
    }
    // 近景只画附近尚未做完的支线，战斗中隐藏与当前事件无关的路标。
    if(!battle){
      for(const r of relics(z))if(s.found[r.id]!==2&&inView(r.at)){
        const a=r.at,rad=2.5+.8*Math.sin(motion*4+a.x);
        oval(a.x,a.y,rad*2.3,rad*1.4,'#ffd56956','#fffcc6b5',.6);
        jewel(a.x,a.y-3,gold,rad);
        path([a.x-5,a.y-10,a.x+5,a.y-10],'#fffed9e0',.55);
        path([a.x,a.y-14,a.x,a.y-6],'#fffed9e0',.55)
      }
      for(const a of sideList){
        if(!visible(a)||cleared(a))continue;
        const next=a.steps[s.steps[a.id]||0];
        if(!next||next.z!==z)continue;
        const w=sideTask(a);if(!w.label||typeof w.at==='string'||dist(w.at,p)<10)continue;
        if(dist(p,w.at)>195)continue;
        if(q.zone===z&&dist(w.at,coord(z,q.at))<18)continue;
        // 逐日台日晷就在脚下，有靠近提示。不要在广场角色、接待员头顶之间再叠一枚图标。
        if(next.k==='plaza'&&z==='sun'&&dist(p,coord(z,'plaza'))<62)continue;
        if(z===W&&(w.basin?s.track===a.id:a.need==='river'||road?.hasFixture(a.id)))continue;
        if(z==='pine'&&a.rumor){
          // 地面本身就是线索，卷轴浮在实物上方，不压住可拾取的信件或羊铃。
          const medicine=a.id==='herbs'&&!s.steps.herbs;
          const x=w.at.x-(medicine?23:0),y=w.at.y-(medicine?24:21)+Math.sin(motion*3)*1.25;
          jewel(x,y,s.track===a.id?'#ffba45':'#6debd5',3.2)
        }else offering(w.at,a.id,s.track===a.id)
      }
    }
    for(const a of crowd){
      if(!inView(a)||(!a.station&&dist(p,a)<3)||a.path&&((!fauna&&battle)||d.weak))continue;
      d.person(c,a.x,a.y,a.cls,a.race,a.moving?a.face:p.x>a.x?1:-1,a.moving,z==='pine'?PineLayout.personScale:a.path ? .81 : .93);
      if(a.name&&!battle&&dist(p,a)<99&&(!fauna||i>0||a.name===leader||d.t>1.6)){
        word(a.x,a.y-(fauna?37:34),a.name,a.k==='watch'?gold:'#effbc5');
        if((a.name===leader&&i===0&&z===home)||(a.k==='camp'&&i===6))jewel(a.x,a.y-(fauna?49:46)+Math.sin(motion*3.6),gold,3.4)
      }
    }
    if(follow&&z===W&&i>=7&&i<=20&&inView(follow)&&dist(follow,p)>3){
      if(d.nativeArt)PineRender.resident(d,{...follow,...f},!battle&&dist(follow,p)<110,false);
      else{
        d.person(c,follow.x,follow.y,f.cls,f.race,follow.face,follow.moving,.88);
        if(!battle)word(follow.x,follow.y-33,f.name,'#aef8ec')
      }
    }
    c.restore()
  }
  function propTarget(x,y){
    if(d.zone!=='pine'){
      const z=d.zone,q=task();
      const site=road?.hit(x,y);if(site)return site;
      function hit(a,w=15,h=18){return a&&Math.abs(x-a.x)<w&&y>=a.y-h&&y<=a.y+6}
      // 点击实物、居民或任务标志都导航到对应可互动的位置。用户仍可自己绕路。
      if(q.zone===z&&q.label&&hit(coord(z,q.at),15,18))return q.at;
      for(const a of relics(z))if(s.found[a.id]!==2&&hit(a.at,12,17))return a.at;
      for(const sdef of sideList){
        if(!visible(sdef)||cleared(sdef))continue;
        const w=sideTask(sdef);
        if(w.zone===z&&w.label&&hit(coord(z,w.at),13,23))return w.at
      }
      const npc=crowd.find(a=>a.name&&hit(a,14,40));
      if(npc){
        if(npc.station)return Capital.approach(npc.kind,z);
        if(npc.k==='plaza')return npc;
        if(q.zone===z&&dist(coord(z,q.at),npc)<40)return q.at;
        if(typeof npc.k==='string'){
          if(npc.k==='herb'||npc.k==='camp')return npc.k;
          for(const a of sideList){
            if(!visible(a)||cleared(a))continue;
            const step=a.steps[s.steps[a.id]||0];
            if(step&&step.z===z&&step.k===npc.k)return sideTask(a).at
          }
          return npc.k
        }
      }
      if(z==='peach'&&fox&&hit(fox,19,20))return s.part?'fox':task().at;
      return
    }
    const i=seal?s.i:-1;
    if(i===2&&Math.hypot((x-683.6)*1.4,y-460.6)<34)return task().at;
    if(i===4&&cart&&Math.abs(x-cart.x)<cart.w/2+3&&y>=cart.y-cart.h&&y<=cart.y+5)return cartSpot(false);
    if((i===2||i===5)&&sub()){
      const a=sub().at;
      if(Math.abs(x-a.x+(i===2?15:-12))<19&&Math.abs(y-a.y+11)<15)return a
    }
    if(s.steps.herbs===1&&Math.abs(x-yellowPlot.x)<20&&Math.abs(y-yellowPlot.y)<15)return yellowPlot;
    if(!cleared(index.paw)&&Math.abs(x-1220)<14&&Math.abs(y-704)<14)return pawEnd;
    if(!s.steps.herbs&&Math.abs(x-750)<13&&Math.abs(y-796)<11)return index.herbs.steps[0].k;
    for(const a of pineSides){
      if(cleared(a))continue;
      const q=sideTask(a);
      if(Math.abs(x-q.at.x)<13&&y>=q.at.y-41&&y<=q.at.y+6)return q.at
    }
    for(const a of relics('pine'))if(s.found[a.id]!==2&&Math.abs(x-a.at.x)<12&&Math.abs(y-a.at.y+6)<14)return a.at
  }
  const secrets=()=>({total:finds.length,found:Object.keys(s.found).length,done:Object.values(s.found).filter(v=>v===2).length});
  function riverRows(){return road?['fishLamp','starShell'].map(id=>index[id]).filter(visible).map(sideTask):[]}
  return {enter,tick,draw,info,interact,event,log,track,holding,hunting,quarry,riverRows,choose:road?.choose,relics,rumors,propTarget,companion,setCompanion,guide,guided,secrets,
    residents:()=>crowd,residentsAt:locals,animals:()=>fauna?.animals||[]}
};

// 动物只在松风村创建。活动半径、觅食点都相对于真实脚点，不参与选敌、寻路或战利品。
function pineWildlife(d,crowd){
  const p=d.p,s=d.state.story,animals=[],sq=(a,b)=>(a.x-b.x)**2+(a.y-b.y)**2;
  const free=(a,b)=>DT.clear('pine',a,b);
  // 居民和小动物尽量留在可见地面。岩壁、屋顶的绘制范围大于地基，
  // 水渠则允许玩家涉水，但鸡群和路人不会被挤到水中。只登记相交的小格。
  const cover=new Map();
  for(const o of PineLayout.objects){
    if(o.t!=='house'&&o.t!=='tree'&&o.t!=='groves')continue;
    const canopy=o.t==='tree'&&o.id<4;
    const width=canopy?o.w*.39:o.w*.5+8;
    const left=o.x-width,right=o.x+width,top=o.y-o.h-4,bottom=o.y+4;
    const box={left,right,top,bottom,canopy};
    for(let i=Math.floor(left/64);i<=right/64;i++)for(let j=Math.floor(top/64);j<=bottom/64;j++){
      const id=j*32+i;
      if(!cover.has(id))cover.set(id,[]);
      cover.get(id).push(box)
    }
  }
  function dry({x,y},open=false){
    if(x>662&&PineLayout.wet(x,y,7)&&!PineLayout.bridges.some(([l,t,r,b])=>x>=l&&x<=r&&y>=t+4&&y<=b-4))return false;
    const group=cover.get((y>>6)*32+(x>>6));
    if(group)for(const o of group)if((open||!o.canopy)&&x>o.left&&x<o.right&&y>o.top&&y<o.bottom)return false;
    return true
  }
  function den(x,y){
    const initial=DT.snap('pine',x,y);
    if(dry(initial,true))return initial;
    for(let r=4;r<=52;r+=4)for(let i=0;i<12;i++){
      const q={x:x+Math.cos(i*.523599)*r,y:y+Math.sin(i*.523599)*r};
      if(dry(q,true)&&DT.free('pine',q.x,q.y)&&animals.every(a=>sq(a,q)>15**2))return q
    }
    return initial
  }
  function add(kind,x,y,size,face,pace,shy){
    const home=den(x,y),seed=animals.length*.873;
    const pad=({chick:3,hen:5,sheep:9,deer:9,hare:6})[kind]*size;
    const a={...home,kind,home,pad,size,face,pace,shy,seed,angle:seed,until:d.t+1+seed*.3,step:0};
    animals.push(a);return a
  }
  const hen=add('hen',363,711,1,1,10,11);
  add('chick',348,706,.93,1,15,9);
  add('chick',355,696,1,1,14,9);
  const flock=animals.slice();
  const sheep=[add('sheep',299,758,1,1,10,14),add('sheep',324,748,.81,-1,10,14)];
  add('hare',730,856,.86,1,17,31);
  add('hare',751,870,1,-1,18,34);
  add('deer',327,369,1,-1,15,46);
  add('deer',305,388,.71,1,18,39);
  add('hare',162,770,.9,1,17,34);
  add('hare',536,811,.96,1,17,35);
  let savedHare;
  function reunite(){
    if(!savedHare&&s.steps.paw===2)savedHare=add('hare',1220,710,.9,-1,16,22)
  }
  reunite();
  let grain=null,ring=!!(s.steps.pineRope>=2);
  function gather(first){
    for(const [i,a] of sheep.entries()){
      a.home=DT.snap('pine',i?375:350,i?774:763);
      if(first)Object.assign(a,a.home);
      else{
        a.returning=DT.path('pine',a,a.home);
        a.goal=null;a.until=0;
      }
    }
  }
  if(ring)gather(true);
  const canFeed=()=>s.i>0&&!grain&&!d.fight.info().battle&&sq(p,hen)<36**2&&free(p,hen);
  function feed(){
    if(!canFeed())return false;
    const r=Math.max(1,Math.sqrt(sq(p,hen)));
    grain={...DT.move('pine',p,(hen.x-p.x)*15/r,(hen.y-p.y)*15/r),until:d.t+6};
    for(const [i,a] of flock.entries()){
      const angle=i*2.094;
      const spot=DT.move('pine',grain,Math.cos(angle)*(i?6:9),Math.sin(angle)*(i?6:9));
      a.goal=free(a,spot)?spot:grain;
      a.until=grain.until;a.feeding=true;a.speed=30;
    }
    return true
  }
  function wander(a,away){
    const turn=away?Math.atan2(a.y-away.y,a.x-away.x):a.angle+=2.4;
    const origin=away?a:a.home,r=away?(a.shy>25?48:16):a.shy>25?20:10;
    for(const u of [0,.68,-.68,1.35,-1.35]){
      const dest={x:origin.x+r*Math.cos(turn+u),y:origin.y+r*.77*Math.sin(turn+u)};
      if(away&&sq(dest,a.home)>68**2||!free(a,dest)||!free(a.home,dest)||!dry(dest,true))continue;
      if(!dry({x:(a.x+dest.x)*.5,y:(a.y+dest.y)*.5}))continue;
      if(sq(dest,p)<a.shy**2||crowd.some(b=>sq(b,dest)<17**2)||animals.some(b=>a!==b&&sq(dest,b.goal||b)<(a.pad+b.pad+2)**2))continue;
      a.goal=dest;break
    }
    a.until=d.t+(away?1.7:3.2+Math.sin(a.angle));
    a.speed=away?(a.shy>25?60:31):a.pace;
  }
  function tick(dt){
    reunite();
    if(!ring&&s.steps.pineRope>=2){ring=true;gather(false)}
    if(grain&&grain.until<d.t){
      grain=null;
      for(const a of flock)a.feeding=false
    }
    for(const a of animals){
      a.walk=false;
      if(!a.returning&&(Math.abs(p.x-a.x)>410||Math.abs(p.y-a.y)>238))continue;
      if(a.returning){
        if(!a.goal){
          a.goal=a.returning.shift();a.speed=37;
          if(!a.goal){a.returning=null;a.until=d.t+2}
        }
      }else if(!a.feeding){
        const away=sq(p,a)<a.shy*a.shy?p:crowd.find(b=>sq(b,a)<13**2);
        if(away&&(!a.fleeUntil||a.fleeUntil<=d.t)&&free(a,away)){
          a.goal=null;wander(a,away);a.fleeUntil=d.t+.8
        }else if(!a.goal&&a.until<d.t)wander(a)
      }
      if(!a.goal){
        if(a.feeding&&grain)a.face=grain.x<a.x?-1:1;
        continue
      }
      const r=Math.sqrt(sq(a,a.goal)),k=Math.min(1,a.speed*dt/Math.max(.001,r));
      const dx=(a.goal.x-a.x)*k,dy=(a.goal.y-a.y)*k;
      let pos=DT.move('pine',a,dx,dy);
      // 受惊、归栏、吃谷子时也要看途中同伴的位置，避免两只动物叠在同一个脚点。
      const clear=q=>dry(q)&&!animals.some(b=>a!==b&&sq(q,b)<(a.pad+b.pad)**2&&sq(q,b)<sq(a,b));
      if(!clear(pos)){
        pos=null;
        for(const turn of [1,-1]){
          const side=DT.move('pine',a,-dy*turn,dx*turn);
          if(clear(side)&&sq(side,a)>.0001){pos=side;break}
        }
      }
      if(!pos){
        a.goal=null;a.until=d.t+.15;continue
      }
      const delta=Math.sqrt(sq(a,pos));
      if(Math.abs(pos.x-a.x)>.05)a.face=pos.x>a.x?1:-1;
      a.x=pos.x;a.y=pos.y;a.walk=delta>.01;a.step+=delta*(a.kind==='hare'?.42:.7);
      if(sq(a,a.goal)<.035||delta<.001)a.goal=null
    }
  }
  function draw(c){
    if(grain){
      c.fillStyle='#ffde73';
      for(let i=0;i<11;i++)c.fillRect(grain.x+Math.sin(i*9)*5,grain.y+Math.cos(i*2)*2,.95,.83);
    }
    for(const a of animals){
      if(Math.abs(p.x-a.x)>390||Math.abs(p.y-a.y)>220)continue;
      c.save();c.translate(a.x,a.y);c.scale(a.face*a.size,a.size);pineAnimal(c,a,d.t);
      if(ring&&a===sheep[1]){
        c.fillStyle='#c74928';c.fillRect(4,-8,6,1.5);
        c.beginPath();c.arc(7,-6,1.5,0,Math.PI*2);c.fillStyle='#f7ce6f';c.fill();
        c.strokeStyle='#824019';c.lineWidth=.55;c.stroke();
      }
      c.restore()
    }
  }
  return {draw,tick,animals,hen,canFeed,feed,dry}
}

function pineAnimal(c,a,t){
  const ink='#442d20',cream='#fff5da',gloss='#fffff5',warm='#d7ad7a',shade='#33251e55';
  const stride=a.walk?Math.sin(a.step):0,wave=t*2.8+a.seed;
  const bob=(a.walk?Math.abs(stride)*.64:Math.sin(wave)*.19);
  const eat=a.walk?0:Math.max(0,Math.sin(t*(a.feeding?8:3.6)+a.seed))**4;
  function oval(x,y,w,h,color,angle=0,width=0){
    c.beginPath();c.ellipse(x,y,w,h,angle,0,Math.PI*2);c.fillStyle=color;c.fill();
    if(width){c.strokeStyle=ink;c.lineWidth=width;c.stroke()}
  }
  function line(x1,y1,x2,y2,color,width){
    c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke()
  }
  function eye(x,y){
    oval(x,y,.8,1,'#271a16');oval(x+.22,y-.35,.26,.35,gloss)
  }
  if(a.kind==='hen'||a.kind==='chick'){
    const big=a.kind==='hen',scale=big?1:.59;
    c.scale(scale,scale);oval(.1,.1,6.7,1.7,shade);
    const v=big?eat*6.2:eat*3.7,x=(big?4.3:3.2)+v*.46,y=(big?-9.4:-7)+v-bob;
    for(const k of [-1,1]){
      const step=k*(1.4+stride*1.15);
      line(k,-3.9,step,-.5,'#864019',1.3);line(step,-.5,step+1,-.4,'#eda344',1)
    }
    if(big){
      oval(-5.5,-7.2-bob,1.6,3.7,'#244342',-.84,.7);
      oval(-5.3,-6.6-bob,1.3,3.1,'#5b7566',-1.23,.6)
    }
    oval(-.6,-5-bob,5.6,3.9,big?'#db7829':'#fcd05a',.1,.74);
    if(big){
      line(2,-6-bob,x,y,ink,5.6);line(2,-6-bob,x,y,'#ffd285',4.2);
      oval(x+.7,y+2,1,1.6,'#b42b22',0,.4);
      for(let i=-1;i<=1;i++)oval(x+1.13*i,y-2.6+Math.abs(i)*.55,.95,1.47,'#d43123',i*.4,.4)
    }
    oval(x,y,big?2.9:3.6,big?2.65:3.44,big?'#ffdf9d':'#ffe47a',0,.63);
    oval(x+3.05,y+.49,1.49,.8,'#f99b30',.18,.4);eye(x+.95,y-.36);
    oval(-1.5,-5.3-bob,3.48,2.25,big?'#ab4820':'#fff09f',-.35,.44);
    oval(-1.4,-6-bob,2.92,1,big?'#fcaa46':gloss,-.34);
    return
  }
  if(a.kind==='hare'){
    oval(0,.2,6,1.8,shade);
    const up=a.walk?Math.max(0,Math.sin(a.step))*3:bob,h=-7-up+eat*2.8;
    oval(-5,-4-up,2,2.3,gloss,0,.7);
    oval(-1,-4.3-up,5.6,4.2,cream,.15,.76);
    oval(-2.4,-1.14-up,3.4,1.31,warm,-.19,.55);
    for(const k of [-1,1]){
      const x=2.45+k*1.52-stride*2.1,rot=k*.3-stride*.46;
      oval(x,h-4,1.39,4.5,cream,rot,.64);oval(x,h-4,.68,3.1,'#ed9c8b',rot)
    }
    oval(3.4,h,3.7,3.32,gloss,0,.65);
    eye(4.65,h-.62);oval(6.8,h+.61,.68,.58,'#9a5246');return
  }
  const sheep=a.kind==='sheep';
  const leg=sheep?5.5:9.5,base=-(leg+3)-bob;
  oval(0,.25,10.7,2.8,shade);
  for(const i of [-1,1])for(const side of [-1,1]){
    const x=i*4.4+side*1.36,z=x+stride*i*side*2.1,y=-.3-(side<0?.9:0);
    line(x,base,z,y,ink,2.3);line(x,base,z,y-1.18,side<0?'#795436':'#c3976d',1.42)
  }
  if(sheep){
    oval(-8.1,base-1,2.35,2.61,cream,.28,.76);
    oval(-.6,base-.7,8.5,6.64,'#bc9874',0,.82);
    for(let j=0;j<7;j++){
      const angle=j*.9;oval(-.9+5.7*Math.cos(angle),base-1.55+3.3*Math.sin(angle),3.55,3.21,j<4?'#e7d7b9':cream);
    }
    oval(-1,base-2.47,6.4,3.65,cream);oval(-3,base-4,3.5,2.3,gloss);
    const x=7.47,y=base-1.2+eat*5;
    oval(x-3.6,y-1.4,2.8,1.3,'#836150',-.18,.63);
    oval(x,y,3.9,4.54,'#604339',-.42,.75);
    oval(x+.9,y+2.19,3.06,1.69,'#ae856b');oval(x+2.18,y+2.34,.5,.47,ink);
    eye(x+.84,y-.5);oval(x-.81,y-3.53,3.9,2.1,gloss,.14,.66);
    return
  }
  oval(-8.3,base-1.1,1.82,3.71,cream,-.62,.73);
  oval(-.5,base,9.37,5.41,'#b96331',.05,.81);
  oval(-.27,base+2.83,6.42,1.85,'#fed798',0);
  for(let j=0;j<6;j++)oval(-5+j*1.55,base-2+j%2*1.7,.8,.68,cream);
  const x=8.45+eat*2.37,y=base-7.6+eat*15;
  line(4,base,x,y,ink,6.53);line(4,base,x,y,'#bd6a34',5.36);
  if(a.size>.8){
    for(let i=0;i<2;i++){
      line(x-i*3,y-.8,x-2-i*3,y-7.2,'#714125',1.39);
      line(x-1-i*3,y-4,x+.8-i*3,y-6.2,'#714125',1.19)
    }
  }
  oval(x-3.1,y-1.78,3.2,1.47,'#f0bc75',.39,.63);
  oval(x,y,3.84,3.31,'#d69151',.4,.65);oval(x+2.38,y+1.79,2.94,1.75,cream,.49,.51);
  eye(x+.67,y-.43);oval(x+4.71,y+2.22,1.24,.87,ink)
}
