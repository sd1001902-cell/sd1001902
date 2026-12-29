/* 消失的河流 · 三段现场行动。经验只在原章节结算，战斗中途退出只重开当前一小队。 */
function Gate8(d){
  const z='waste',s=d.state.story,P=d.p,progress=s.gate8||={};
  const at=(x,y)=>DT.snap(z,x*1.5,y*1.5);
  const stop=(pt,title,label,body,yes,no,token)=>({at:pt,title,label,body,yes,no,token});
  const fight=(pt,title,lead,packs,skip)=>({at:pt,title,lead,packs,skip});
  const make=()=>{
    const reverse=!!s.eastStart,one=(x,y)=>at(reverse?1480-x:x,y);
    const car=[
      stop(one(953,665),'一辆没有车轮的车','问盐商','木轮滚下土坡，半车盐正在化。只剩一把麸皮，蹄印却都冲着水囊。','蘸水拌麸皮，引开追兵','留作干粮，沿车辙硬闯','bait'),
      fight(one(900,700),'护住盐袋','拦下前哨，小心左右两侧',[['wolf','juru'],['boar'],['wolf','wolf']],'bait'),
      stop(one(828,735),'缺了半边的轮辋','检查辐条','只找到了半只木轮。断茬上沾着松脂。车夫说左边坡地有成堆的旧木，右边尽是浮石。','找带松脂的旧辐条','拆石堆下的木板','wheel'),
      fight(one(744,739),'旧车场的觅食者','赶走啃咬辐条的野兽',[['juru','zhuru'],['boar','wolf'],['juru','wolf']],'wheel'),
      stop(one(690,704),'绑轮','拧紧麻绳','轮轴松动。短绳能扎紧轮辋，长绳可以拖车。若只用长绳捆车轮，就得绕过深沟。','短绳扎轮，长绳牵车','先把两道绳全绑上','tow'),
      fight(one(787,672),'浅滩下的暗流','替车夫清出过河的浅道',[['d_shuima'],['huashe','juru'],['d_shuima','wolf']],'tow'),
      stop(one(843,644),'看得见水的河床','标记浅道','旧渠通往驿站，盐车过水后在哪卸货？那面红旗底下是兽角，别靠近。','把车带到碎石堤','向红旗靠拢','slope'),
      fight(one(907,627),'坡上的红旗','赶走冲下坡的山膏，留意红线',[['boar','juru'],['boar'],['wolf','wolf']],'slope'),
      stop(one(960,666),'商队的河图','交回木轮','盐商把标着浅滩的河图卷好。“等你们找到干涸的源头，我还走这条路。”','收好河图')
    ];
    const shrine=[];
    const rings=[
      [[665,344],[596,316],[640,281],'暮碑','西面祭台刻着夕阳。铜镜旁，黑灰顺着落日的方向飘向一条石缝。','镜面朝西','镜面朝东','阀下是两根铜绳。西绳发烫，东绳冰凉。要让热气散进石缝，应该放开哪根？','松开西绳','松开东绳',[['robber','xbow'],['zaochi'],['zealot','xbow']]],
      [[786,395],[853,396],[880,348],'水碑','南面祭台落满尘土。轻轻敲击石盆，只有低处那枚音孔传来水声。','堵高孔，听低孔','敞开两孔','盆里漂出一片枯叶，叶尖对准北边的老石桥。叶子旋转时，暗渠又响了起来。','叶尖朝北固定水盘','顺水转动水盘',[['huashe','d_shuima'],['shard','shard'],['acolyte','zealot']]],
      [[947,313],[1005,282],[928,275],'晨碑','东面祭台没有火，只有一道窄缝。日光直射晶片会惊醒石兽。','以衣袖遮光','让晶片迎着太阳','手背上现出两道影子。平行时石门在震，交叉时石门静了下来。要让它再次沉睡。','交叉两束光','让两束光平行',[['shard','mingshe'],['cboar'],['zealot','acolyte']]]
    ];
    for(const [a,b,c,name,line,yes,no,line2,yes2,no2,groups] of rings){
      shrine.push(stop(at(...a),name+' · 寻印','察看碑文',line,yes,no,name),
        fight(at(...b),name+' · 破阵','断掉供给，优先打远处的施法者',groups,name),
        stop(at(...c),name+' · 封印','合上石槽',line2,yes2,no2,name+'合'),
        fight(at(...c),name+' · 残响','将守碑人引离石槽',[['acolyte'],['shard']],name+'合'))
    }
    shrine.push(stop(at(804,347),'三碑一脉','拼合拓片','三块拓片合在一起，门环上显出一只断手。门后那尊巨像还记得自己曾保护谁吗？','压住最后一道封印'));
    const medic=d.ch.cls==='priest'||d.ch.cls==='paladin';
    const cross=[
      stop(at(938,423),'没有归队的人','放下吊篮','石柱旁压着三双鞋。救出的商人说还有人困在下游，两支火把隔水相望。','绑上引路的白绳','只带火把探路','rope'),
      fight(at(1037,481),'浑水中的爪印','保护吊篮，提防狌狌的砸击',[['bibi','xingxing'],['yonghe'],['xingxing','bibi']],'rope'),
      stop(at(1123,444),'溪边的绣鞋','救出织娘','织娘的脚被石头磨伤。她认出了绳结，愿意带你找到第二个人。',medic?'施法止血，扶她上岸':'用鞋带和木片固定脚踝','背她冲过兽道','splint'),
      fight(at(1179,375),'紧追的攀爬兽','带织娘绕开岩柱',[['yonghe','bibi'],['xingxing'],['xingxing','yonghe']],'splint'),
      stop(at(1107,322),'倒挂的鞋底','拉起渡工','渡工抓着一根松动的树枝。天已经暗下来，水兽沿着火光聚到岸边。','熄火，让渡工抓住白绳','点亮两支火把','dark'),
      fight(at(1068,267),'桥头救援','别让水兽把渡工逼回河里',[['xuangui'],['shengyu','d_shuima'],['xuangui','qitu']],'dark'),
      stop(at(1068,148),'无人穿的小鞋','接住孩子','孩子在北岸躲了很久。他指着河心，几块碎木上画着一封信。这是写给南岸等候的母亲的。','把木片收进怀中','用木片点起求援的火','letter'),
      fight(at(989,106),'背水而战','守住孩子身后的堤坝',[['qitu','d_shuima'],['acolyte','xbow'],['zealot']],'letter'),
      stop(at(924,86),'等候的人','确认三人平安','渡工带大家坐上小船。织娘把白绳绕成结，给你留作上游的路标。回断拱与同伴一起放下最后的桥板。','送他们离岸')
    ];
    return {10:car,15:shrine,18:cross}
  };
  let arc=null,game=null,tag='',group=[],escort=null;
  const active=()=>d.zone===z&&d.nativeGame&&d.fight?.spawnTrial;
  function pick(){
    const i=s.i;
    if(!(i===10||i===15||i===18))return null;
    arc||=make();
    const state=progress[i]||={step:0,wave:0,flags:{}};
    const rows=arc[i],node=rows[state.step];
    if(!node)return null;
    const count=node.packs?node.packs.length-Number(!!state.flags[node.skip]):0;
    return {i,state,node,count,total:rows.length}
  }
  function target(){
    if(game!==d.nativeGame||!active())return null;
    return group.find(a=>!a.gone&&a.hp>0)||null
  }
  function current(){
    const a=pick();if(!a)return null;
    const {node:n,state:r,count,total}=a,m=target(),stage=(r.step+1)+'/'+total;
    return {id:'main',type:'main',done:false,zone:z,gate8:true,trial:!!count,title:n.title+' · '+stage,
      at:m?{x:m.x,y:m.y}:n.at,radius:18,label:'',
      desc:count?n.lead+'　'+(r.wave+1)+'/'+count:n.label+' · '+({10:'护送盐车',15:'封住三碑',18:'断桥搜救'})[a.i]}
  }
  function pause(){
    if(tag&&game===d.nativeGame)d.fight.endTrial(tag);
    tag='';group=[];escort=null
  }
  function ready(){
    return active()&&(!s.track||s.track==='main')&&P.hp>0
  }
  function finish(r){
    r.step++;r.wave=0;d.fresh=0;d.save()
  }
  function action(){
    if(!ready())return null;
    const a=pick();if(!a||a.count)return null;
    const {node:n,state:r,i}=a;
    const usable=()=>ready()&&s.i===i&&pick()?.node===n&&dDist(P,n.at)<=18&&DT.clear(z,P,n.at);
    if(!usable())return null;
    const answer=good=>{
      if(!usable())return;
      if(n.token){
         r.flags[n.token]=good?1:0;
         if(good)d.toast(i===15?'石槽静了，少一队守卫':i===10?'兽群绕道了，趁现在走':n.token==='rope'?'吊篮稳住了，避开一队追兵':'救出一人，避开一队追兵');
         else d.toast('脚步声越来越近，要准备多打一队了')
      }
      finish(r)
    };
    return {id:'gate8',label:n.label,act(){
      if(!usable())return;
      const rows=[[n.yes,()=>answer(true)]];
      if(n.no)rows.push([n.no,()=>answer(false)]);
      if(i===10)d.narrate(n.title,n.body,rows);else d.dialog(n.title,n.body,rows)
    }}
  }
  function event(k,u){
    if(k==='death'){pause();return}
    if(k!=='kill'||!tag||u.tag!==tag||!group.includes(u))return;
    group=group.filter(v=>v!==u);
    if(group.length)return;
    const a=pick();tag='';
    if(!a?.count)return;
    const r=a.state;
    r.wave++;
    // 通过险段才有一次救援，利用每波已结算的存档位防止反复领取和刷怪。
    const game=d.nativeGame;
    if(game)for(const h of game.party){
      if(h.alive&&h.hp<h.hpMax&&dDist(P,{x:h.x/d.K,y:h.y/d.KY})<90)healU(game,null,h,h.hpMax*(a.i===18?.26:.22),1)
    }
    if(r.wave>=a.count){
      finish(r);d.toast(a.i===15?'封印稳定，去下一处石碑':'暂时安全，带队往前走')
    }else{
      d.toast('同伴替你止血 · 当心另一侧');d.save()
    }
  }
  function followers(a){
    if(a.i===10)return a.state.step>0?1:0;
    if(a.i===18)return Math.min(3,Math.max(0,Math.floor((a.state.step-1)/2)));
    return 0
  }
  // 救援队列只沿刚走过的脚印行走，不抄近路穿越栏杆、岩石或桥边深水。
  function trail(a){
    if(!followers(a)){escort=null;return}
    if(!escort)escort=[];
    const last=escort[escort.length-1];
    if(last&&dDist(last,P)<2.9)return;
    if(last&&!DT.clear(z,last,P))escort.length=0;
    escort.push({x:P.x,y:P.y});
    if(escort.length>30)escort.shift()
  }
  function tick(){
    if(game!==d.nativeGame){pause();game=d.nativeGame}
    if(!ready()){if(tag||escort)pause();return}
    const a=pick();if(!a){if(tag||escort)pause();return}
    const {i,node:n,state:r}=a;
    trail(a);
    if(!a.count)return;
    const dist=dDist(P,n.at);
    if(tag){if(dist>208)pause();return}
    if(dist>42||!DT.clear(z,P,n.at))return;
    const key='gate8/'+i+'/'+r.step+'/'+r.wave;
    const level=i===10?4:i===15?7:8;
    const lv=Math.max(level-1,Math.min(d.ch.lv,level));
    const pack=n.packs[r.wave];
    const map=DT.maps.waste.points;
    for(let j=0;j<pack.length;j++){
      const dx=(j?1:-1)*(15+(r.wave%2)*5),dy=(r.wave%2?-1:1)*14;
      let unit=null;
      for(const [x,y] of [[dx,dy],[dx,-dy],[dx*.5,0],[0,0]]){
        const t=DT.snap(z,n.at.x+x,n.at.y+y);
        if(dDist(map.ruins,t)<64||!DT.clear(z,t,n.at)||!DT.clear(z,P,t))continue;
        unit=d.fight.spawnTrial({id:pack[j],at:t,lv,tag:key,dmgK:pack.length>1?.78:1});if(unit)break
      }
      if(unit)group.push(unit)
    }
    if(group.length){
      tag=key;
      for(const m of group)engage(game,m.u,game.player)
    }
  }
  function draw(c){
    if(!ready())return;
    const a=pick();if(!a)return;
    const t=d.t,p=a.node.at,x=p.x,y=p.y;
    const folk=(at,n,cls,race,moving=false)=>{
      if(!d.nativeArt?.people||dDist(at,P)>340)return;
      PineRender.resident(d,{...at,name:n,cls,race,moving,face:P.face},!tag&&dDist(P,at)<74,false)
    };
    const walker=[['织娘','priest','elf'],['渡工','warrior','human'],['小七','hunter','qingqiu']];
    if(escort)for(let j=0;j<followers(a);j++){
      const location=escort[escort.length-1-6*(j+1)];
      if(location&&dDist(location,P)>10)folk(location,...(a.i===10?['盐商','rogue','human']:walker[j]),P.moving)
    }
    if(dDist(P,p)>330)return;
    c.save();c.translate(x,y);c.lineJoin='round';c.lineCap='round';
    const poly=(points,fill,col,w=1)=>{
      c.beginPath();c.moveTo(points[0],points[1]);
      for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
      if(fill){c.fillStyle=fill;c.closePath();c.fill()}
      if(col){c.strokeStyle=col;c.lineWidth=w;c.stroke()}
    };
    const ring=(x,y,r,h,fill,col,w=1)=>{
      c.beginPath();c.ellipse(x,y,r,h,0,0,2*Math.PI);
      if(fill){c.fillStyle=fill;c.fill()}
      if(col){c.strokeStyle=col;c.lineWidth=w;c.stroke()}
    };
    const gold='#ffd894',cold='#a5edff',ink='#342c2b';
    const hue=a.count?'#ff9164':a.i===15?cold:gold;
    ring(0,0,14,7,'#271e2680',hue);
    if(a.i===10){
      for(let j=0;j<4;j++){
        const u=j*Math.PI/4;
        poly([Math.cos(u)*10,Math.sin(u)*5,-Math.cos(u)*10,-Math.sin(u)*5],null,'#ac8551',1.4)
      }
      ring(0,0,10,5,null,ink,2.6);ring(0,0,10,5,null,'#d8b77b',1.5);ring(0,0,2,1.5,gold,ink)
    }else if(a.i===15){
      poly([-6,0,-6,-13,-3,-18,4,-18,6,-12,6,0,0,2],'#625e69','#292a3a');
      poly([0,-17,4,-10,0,-5,-4,-10],'#395977',cold);
      poly([0,-16,1,-10,0,-6],null,'#e4fcff',1.4);
      for(let j=0;j<3;j++)ring((j-1)*7,4,2.6,1.3,a.state.step>=4*(j+1)?gold:'#605467',cold,.6)
    }else{
      const pos=a.state.step;
      if([2,4,6].includes(pos))folk(p,...walker[pos/2-1]);
      poly([-8,1,-8,-20,-2,-24,4,-20,4,-5],null,'#ddbc8c',1.8);
      poly([-13,-8,-2,-5,8,-8,5,-1,-2,1,-11,-1],'#896148',ink);
      poly([-10,-7,-2,-5,4,-6],null,'#f5eac3')
    }
    if(!tag&&dDist(P,p)>28){
      c.translate(0,-30+1.4*Math.sin(3*t));
      poly([0,0,-4,-5,0,-12,4,-5],hue,ink,1.2)
    }
    c.restore()
  }
  return {current,action,event,draw,pause,target,tick}
}
