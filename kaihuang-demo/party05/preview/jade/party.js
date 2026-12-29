// 与浏览器和本地实战回归共用的临时队伍。
function jadeCharacter(cls){
  const ch=newChar('star','zhong',cls,cls==='mage'?'沧月':cls==='warrior'?'青锋':'听风');
  ch.lv=LV_CAP;ch.qd.q11=1;lvLearn(ch);
  ch.eq={weapon:KH_LEGEND[cls]};
  for(const part of KH_WEAVE_PARTS.filter(Boolean))ch.eq[part]='set'+KH_TIERS.at(-1)+'_'+cls+'_'+part;
  SAVE.set.snd=0;SND_ON=false;SAVE.set.khBasic=1;
  khMountGrant(ch,'horse');addChar(ch);
  ch.keystone={dg:'xuangong',lv:3,wk:weekKey(Date.now())}
}
