/* ================= 装备穿在人身上的样子（2026-12-15） =================
   八个可见部位按实际穿戴绘制。未装备肩甲或披风时，沿用初始胸甲缀饰。
   一件装备的样子 = 画法 k（跟着职业 × 阵营走：西陆板甲 / 东土札甲，尖帽 / 高冠……）
                  + 精致程度 e（0 白装；1–5 绿装五档；6 蓝装）+ 配色 c1 主 c2 暗 c3 饰 c4 披风盔缨
                  + 花样 v（用装备 id 算出来的固定数，同一件永远一个样）+ 单独设计 u。
   · 单独设计：下面的 WEAR_U 按装备 id 查（或者在 11_items.js 那件装备上直接写 look: {…}，格式一样）。
       { u: '画法名', pal: [c1, c2, c3, c4], e: 精致程度, fx: 出手的光 }——u 对应 UNQ 里同名的画法；
       只写 pal / e 不写 u 也行：形状走通用的，颜色用自己的。
   · 没有单独设计的：按 部位 + 材质 / 武器类型 + 档次 + 品质 走通用画法；高过五档的绿装和没单独设计的蓝装，
     再用 id 算出来的数换色调、挑花样，保证各不相同。
   · 用法：WEAR.look(职业, 种族, 阵营, { weapon: id, head: id, chest: id, hands: id, legs: id, feet: id, shoulder: id, back: id })
           → 一个能交给 FIG.draw / drawHuman / paintLook 的长相。WEAR.botEq(职业, 等级, 名字) 给电脑队友配一身。
   原来按档次的 FIG.look(种族, 行头, 档次) / mkLook(职业, 种族, 阵营, 档次) 一点没动（敌人、主城的人还用它）。 */
const WEAR = (() => {
/* @include art/wear/base.js */
/* @include art/wear/armour.js */
/* @include art/wear/helm.js */
/* @include art/wear/handheld.js */
/* @include art/wear/forge.js */
/* @include art/wear/rare.js */
/* @include art/wear/youdu.js */
/* @include art/wear/sky.js */
/* @include art/wear/field.js */
  // 只替换画笔会读取的外观，不在共享 spec 或原始 look 上着色。
  function vanity(base,cls,fac,plan,actor){
    const real=base.G;
    let gear;
    for(const slot of KH_VANITY_SLOTS){
      const key=slot==='weapon'?'wp':slot,part=real[key],row=plan[slot];
      if(!row||!part?.id)continue;
      let s=part;
      if(row.id&&row.id!==part.id&&Object.hasOwn(ITEM,row.id)){
        const it=ITEM[row.id];
        if(it.slot===slot&&canUse(cls,it))s=spec(row.id,cls,fac,actor)||part;
      }
      if(row.dye&&Object.hasOwn(KH_DYES,row.dye)&&khVanityPalette(s)){
        const {c,dark,trim}=KH_DYES[row.dye];
        s={...s,vanityDye:row.dye,c1:c,c2:dark,c3:trim,c4:c,tone:c};
      }
      if(s===part)continue;
      if(!gear)gear={...real,real};
      gear[key]=s;
      if(slot==='weapon'){
        gear.wpK=s.k;gear.offK=s.off;gear.wpHi=s.hi;gear.fx=s.fx||null;
      }
    }
    return gear?{...base,G:gear}:base;
  }
  return { look, vanity, spec, botEq, setEq, U: WEAR_U, hash, weaponOnly, trimPalette, mix };
})();

