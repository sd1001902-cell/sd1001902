/* 术士的团本装备：三档套装各六件，另有同名的戒指、饰品和法杖。形制、装等、绿字规则跟六个老职业一致。
   单独放在这里生成，不插进 sets.js 的循环，老职业的物品顺序、编号和首领掉落池才不会动。
   套装件登记在 KH_SET_BOSS，戒指、饰品、法杖登记在 KH_WL_DROP，队里有术士才进掉落池（khLootInfo）。
   套装效果在 combat/suit-warlock.js，橙装在 gear/orange.js 末尾挂接。没有传说武器。 */
KH_PATTERN.warlock=[
  ['幽灯','灯油渗进布纹，夜里也看得见针脚。','2f5a61 121b25 93b3a0 5cf5b8','引魂灯杖'],
  ['沉星','从天河倒灌的水里捞上来，至今没有干透。','2b5788 0f1a33 e6d9c4 9fecff','沉星骨杖'],
  ['残烛','王庭里最后一截蜡烛，照着没有名字的客人。','5f2c69 1d0e27 d9a650 ffc860','残烛法杖']
];
const KH_WL_DROP=Object.create(null);
{
  const shapes=[{head:'r0',hands:'r1',feet:'r1',legs:'r2',chest:'r4'},{head:'q7',hands:'q4',feet:'q1',legs:'q2',chest:'q8'}];
  const parts={head:'冠',hands:'护手',feet:'履',legs:'护腿',chest:'袍',shoulder:'肩帛'};
  for(const tier of KH_TIERS){
    const data=KH_WARDROBE[tier],[name,poem,colors,weapon]=KH_PATTERN.warlock[tier-1];
    const make=(i,slot,n,extra)=>{
      const {boss,bn}=DUNGEON[data.dg].stages[i],id='set'+tier+'_warlock_'+slot,{u,...rest}=extra;
      addItem({id,n,q:3,il:data.il[i],lv:40,slot,from:boss,d:poem,source:bn||MOB[boss].n.split(' · ').pop(),
        setCls:'warlock',look:{pal:colors.split(' ').map(s=>'#'+s),u},...rest});
      return [boss,id];
    };
    data.slots.forEach((slot,i)=>{
      if(!slot)return;
      const model=shapes[tier===1?0:1][slot],[boss,id]=make(i,slot,name+'·'+parts[slot],{at:'cloth',setTier:tier,u:model?model+'_'+slot:''});
      KH_SET_BOSS[boss].warlock=id;
    });
    for(const [slot,i,n,extra] of [
      ['ring',tier===3?6:1,name+(tier===3?'·王冠戒指':'遗戒'),{u:''}],
      ['trinket',tier===3?5:4,name+(tier===3?'·回声饰品':'玉佩'),{u:'',crit:tier===1?5:6}],
      ['weapon',5,weapon,{wt:'staff',u:(tier===1?'r6':'q5')+'_staff'}]]){
      const [boss,id]=make(i,slot,n,{legacyWeave:tier,...extra});
      (KH_WL_DROP[boss]||(KH_WL_DROP[boss]=[])).push(id);
    }
  }
}
