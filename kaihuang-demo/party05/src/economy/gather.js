// 五门共用一份角色记录。场景读条不入档，只有成功结算才占用资源。
/* @include economy/craft.js */
/* @include economy/profession.js */
khEco.add('gather',(()=>{
  const names={mine:'采矿',herb:'采药',skin:'剥皮',wood:'伐木',fish:'钓鱼'};
  // 旧版任一已解锁品阶都不回退。采集次数与库存分开，买入和加工不会提升采集等级。
  const skills=Object.keys(names),maxXP=200,levels=[1,10,20,30];
  const prior={mine:[0,5,15,30],herb:[0,4,12,24],skin:[0,3,9,18],wood:[0,4,14,28],fish:[0,3,10,21]};
  const need={mine:[0,20,60,120],herb:[0,24,72,144],skin:[0,16,48,96],wood:[0,22,66,132],fish:[0,14,42,84]};
  const craft=khEco.get('craft'),grades=craft.grades;
  // 旧角色首次采集时只记一次原有品阶下限。保留实采次数，新角色不能沿用旧门槛。
  const floor=(b,k)=>b.legacy?b.legacy[k]||1:prior[k].filter(n=>xpOf(b,k)>=n).length;
  const rank=(b,k,ch=CH)=>Math.max(floor(b,k),need[k].filter((n,i)=>ch.lv>=levels[i]&&xpOf(b,k)>=n).length);
  const gap=(b,k,i)=>[levels[i]>CH.lv?'角色 '+levels[i]+' 级':'',xpOf(b,k)<need[k][i]?'再采 '+(need[k][i]-xpOf(b,k))+' 次':''].filter(Boolean).join('、');
  const known=(book,key)=>!!book.skills?.includes(key);
  const xpOf=(book,key)=>book.xp?.[key]||0;
  const itemOf=n=>khEco.catalog[n.skill+n.tier];
/* @include economy/gather/records.js */
/* @include economy/gather/fishing.js */
/* @include economy/gather/field.js */
/* @include economy/gather/panel.js */
  function progress(ch,key){
    if(!ch||!skills.includes(key))return null;
    const b=khEco.read(ch).gather,t=rank(b,key,ch);
    return {name:names[key],learned:known(b,key),xp:xpOf(b,key),tier:t,grade:grades[t-1],
      next:t<4?{level:levels[t],xp:need[key][t]}:null}
  }
  return {valid,open,panel,draw,tap,tick,skin,progress,motion,fishing}
})());
