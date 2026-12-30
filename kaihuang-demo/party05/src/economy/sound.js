// 由采集、战利品和拍卖行在成功结算后触发。每种音色只在首次需要时合成一个短缓冲。
khEco.add('sound',(()=>{
  const lengths={gather:205,skin:240,fish:295,loot:195,rare:390,bid:145,buy:205,sold:315,return:260};
  const sr=22050;
  let device,bank;
  function make(key){
    const frames=ms=>Math.round(ms*sr/1000);
    const buffer=AC.createBuffer(1,frames(lengths[key]),sr),out=buffer.getChannelData(0);
    // 短敲击的衰减共振。起止频率不同可模拟气泡、水滴和皮革绷紧后的回弹。
    function tap(at,ms,hz,level,end=hz){
      const start=frames(at),n=frames(ms);
      for(let i=0;i<n;i++){
        const t=i/n,phase=2*Math.PI*i/sr*(hz+(end-hz)*t*.5);
        const env=Math.min(1,i/26,(n-1-i)/110)*Math.exp(-5*t);
        out[start+i]+=Math.sin(phase)*level*env
      }
    }
    // 独立的确定性噪声，双重平滑后相减。只取需要的摩擦频段，不用战斗随机数。
    let seed=173;
    function brush(at,ms,level,edge){
      const start=frames(at),n=frames(ms);
      let grain=0,body=0;
      for(let i=0;i<n;i++){
        seed=(Math.imul(seed,1664525)+1013904223)>>>0;
        grain+=(seed/2147483648-1-grain)*edge;
        body+=(grain-body)*.09;
        const t=i/n;
        out[start+i]+=(grain-body)*level*Math.min(1,t*7)*(1-t)*(1-t)
      }
    }
    function bronze(at,hz,level,ms){
      tap(at,ms,hz,level);
      tap(at,ms*.62,hz*1.59,level*.54);
      tap(at,ms*.34,hz*2.71,level*.25);
      brush(at,23,level*.93,.65)
    }
    switch(key){
      case 'gather': // 折取草茎、木片轻碰
        brush(0,103,.17,.58);brush(48,151,.14,.5);brush(81,29,.125,.57);
        tap(44,77,493,.105,380);tap(55,108,1050,.05,978);tap(88,62,677,.069);break;
      case 'skin': // 两次粗细不同的刮擦，皮革回弹
        brush(0,123,.26,.34);brush(57,126,.124,.31);brush(89,149,.225,.41);
        tap(135,98,271,.115,156);tap(138,55,655,.052,419);break;
      case 'fish': // 出水声与先后溅落的水滴
        brush(0,184,.185,.4);brush(39,142,.112,.43);tap(5,86,272,.135,592);
        tap(43,63,412,.075,874);tap(81,104,747,.073,1117);tap(184,94,1154,.045,1620);break;
      case 'loot': // 袋口收拢、搭扣合上
        brush(0,121,.21,.46);tap(36,117,238,.11,169);
        bronze(72,1089,.072,118);break;
      case 'rare': // 玉石清响，比普通收取多留一段泛音
        tap(0,384,1136,.112);tap(1,302,1141,.046);
        tap(4,245,2673,.057);tap(38,280,3411,.048);tap(76,300,2275,.049);break;
      case 'bid': // 木槌落案与一次轻弹
        tap(0,140,385,.15,251);tap(0,67,871,.072);brush(0,48,.14,.56);
        tap(72,65,448,.063,389);break;
      case 'buy': // 铜钱落入钱袋，碰撞渐密、渐轻
        bronze(0,1670,.091,104);bronze(64,1320,.08,92);bronze(102,918,.071,99);
        brush(69,132,.126,.4);break;
      case 'sold': // 两声相叠的清亮铜铃
        bronze(0,837,.098,159);bronze(96,1261,.113,214);break;
      case 'return': // 纸封滑回，轻落两下，区别于战斗警报
        brush(0,220,.2,.43);tap(36,118,530,.102,426);
        tap(121,131,302,.125,224);tap(121,75,678,.043);break;
    }
    return buffer
  }
  function play(key,auto=false){
    // 乐谱试听可临时开启 SND_ON，不得绕过玩家保存的静音选择。
    if(typeof key!=='string'||!Object.hasOwn(lengths,key)||!SND_ON||SAVE?.set?.snd===0||
       !AC||AC.state!=='running'||document.hidden||!KHS.fx||!khVol('fx',84))return;
    if(device!==AC){device=AC;bank=Object.create(null)}
    const now=AC.currentTime;
    let clip=bank[key],src;
    // 只合并自动收取的普通物品。两秒内连来的视为同批，持续收取时每八秒最多再提醒一次。
    // 不补播、不占用别的提示音名额。手动点击、图纸和稀有收获走原来的间隔。
    const batch=key==='loot' && auto===true;
    if(batch && clip && now<clip.until){
      clip.until=Math.min(now+2,clip.limit);
      return
    }
    if((clip&&now<clip.next)||!khFxAllowed())return;
    try{
      if(!clip)bank[key]=clip={buffer:make(key),next:0};
      src=AC.createBufferSource();src.buffer=clip.buffer;
      src.connect(KHS.fx);
      src.onended=()=>src.disconnect();
      src.start();
      clip.next=now+Math.max(.22,clip.buffer.duration);
      if(batch){clip.until=now+2;clip.limit=now+8}
    }catch(_){
      // 声卡切换、分配失败都不能打断领取或交易。
      src?.disconnect?.()
    }
  }
  return {play}
})());
