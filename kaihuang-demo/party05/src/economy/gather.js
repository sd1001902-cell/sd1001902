// 五门共用一份角色记录。场景读条不入档，只有成功结算才占用资源。
khEco.add('gather',(()=>{
  const names={mine:'采矿',herb:'采药',skin:'剥皮',wood:'伐木',fish:'钓鱼'};
  const skills=Object.keys(names),need=[0,5,15,30],maxXP=50;
  const rank=xp=>need.filter(n=>xp>=n).length;
  const known=(book,key)=>!!book.skills?.includes(key);
  const xpOf=(book,key)=>book.xp?.[key]||0;
  const itemOf=n=>khEco.catalog[n.skill+n.tier];
/* @include economy/gather/records.js */
/* @include economy/gather/field.js */
/* @include economy/gather/panel.js */
  return {valid,open,draw,tap,tick,skin}
})());
