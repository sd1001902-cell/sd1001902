/* 术士的橙装。bite、order、rate 是术士专有的时刻，由 combat/warlock.js 问。数值在 KH_WL.flute。 */
// 忘川骨笛（用户 2026-12-31 定）：跟着咒跳，不靠剥魂。只算当前目标身上的咒，传染出去的不算，不然怪一多大招转得太快。
// 两系爆发共用冷却，一起减。齐跳和三魂俱裂那种连跳不再触发，免得自己喂自己。
khOrDefine('warlock0',{
  bite(g,u,s,t){
    const F=KH_WL.flute,wait=u.cds.wl_frenzy>0;
    if(u.target!==t.id||!wait&&s.tier<2||g.rnd()>=F.p)return;
    let cut=0,more=0;
    if(wait){cut=Math.min(F.cut,u.cds.wl_frenzy);for(const [id] of KH_BURST.warlock)if(u.cds[id]>0)u.cds[id]=Math.max(0,u.cds[id]-F.cut)}
    if(s.tier>=3&&khBurstKey(g,u)==='wl_frenzy'){
      const a=khBurstState(g,u);
      if(s.song!==a){s.song=a;s.long=0}
      more=Math.min(F.more,F.max-s.long);
      if(more>0){s.long+=more;a.until+=more}
    }
    s.n++;khOrPulse(g,u,t,'flute',cut,{more});
    if(s.tier>=2)for(const b of khWlSpreadOf(u,t))if(t.alive)khWlBite(g,u,t,b,2);
  },
  hud(g,u,s){
    const F=KH_WL.flute,on=khBurstLeft(g,u),how='当前目标身上的诅咒每跳一次，有 '+stPct(F.p)+' 几率让万咒噬身的冷却缩短 '+F.cut+' 秒'+(s.tier>=2?'，三种诅咒一起再跳一次':'')+'。';
    if(on)return {label:'骨笛',value:Math.ceil(on)+'秒',fraction:Math.min(1,on/SK.wl_frenzy.dur),steps:1,hue:'#c9a6ff',t:on,tip:'万咒噬身生效中。'+(s.tier>=3?'这时触发会让它多持续 '+F.more+' 秒，一次最多延长 '+F.max+' 秒。':how)};
    return {...khOrIdle(g,u,'wl_frenzy','骨笛','#c9a6ff'),tip:how};
  }
});
// 禹鼎残耳：三兽齐时下令返魄，下一次号令来得更快
khOrDefine('warlock1',{
  order(g,u,s,t,all){
    if(!all)return;
    khWlGain(u,2);s.n++;
    if(s.tier>=2)s.fast=g.t+5;
    khOrPulse(g,u,t,'cauldron',2,{dur:s.tier>=2?5:1.2});
  },
  rate(g,u,s,x){return s.fast>g.t?x*1.1:x},
  hit(g,u,s,t,v,crit,o){
    if(s.tier>=3&&o.khFrom==='wl_order'&&o.khBeast==='qi'&&o.khWlAll&&!o.khWlQuake)khOrQueue(g,u,t,v*.2,{s});
  },
  hud(g,u,s){
    const n=u.wl?.beasts.length||0;
    return {label:'禹鼎',value:n>=3?'返 2 魄':n+'/3',fraction:n/3,steps:3,hue:'#ffc46b',hot:n>=3&&u.res>=khSkillCost(g,u,'wl_order')?['wl_order']:[],
      tip:'三兽齐时下令，返还 2 魄。'+(s.tier>=2?'之后 5 秒内异兽攻速提高 10%。':'')+(s.tier>=3?'最后一砸再落一次，伤害为两成。':'')};
  }
});
// 鬼市腰牌：魂魄护体期间边走边引导
khOrDefine('warlockC',{
  after(g,u,s,id){if(id==='wl_shell'){s.until=g.t+KH_WL.shell.dur+(s.tier>=3?3:0);khOrPulse(g,u,u,'nightpass',1,{dur:s.until-g.t})}},
  move(g,u,s,id){return s.until>g.t&&(id==='wl_drain'||id==='wl_bolt')?true:undefined},
  cd(g,u,s,x,id){return id==='wl_shell'&&s.tier>=2?Math.max(0,x-8):x},
  hud(g,u,s){
    const left=s.until-g.t;
    if(left>0)return {label:'腰牌',value:Math.ceil(left)+'秒',fraction:left/(KH_WL.shell.dur+(s.tier>=3?3:0)),steps:1,hue:'#9fe0b0',t:left,tip:'现在可以边走边抽魂、边走边放摄魂弹。'};
    return {...khOrIdle(g,u,'wl_shell','腰牌','#9fe0b0'),tip:'放出魂魄护体后，可以边走边抽魂、边走边放摄魂弹。'};
  }
});
