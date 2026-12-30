/* 术士的橙装。peel、order、husk、rate 是术士专有的时刻，由 combat/warlock.js 问。 */
// 忘川骨笛：剥魂缩短爆发冷却。两系爆发共用冷却，一起减
khOrDefine('warlock0',{
  peel(g,u,s,t){
    const cut=s.tier>=3?1.5:1;
    for(const [id] of KH_BURST.warlock)if(u.cds[id]>0)u.cds[id]=Math.max(0,u.cds[id]-cut);
    s.n++;khOrPulse(g,u,t,'flute',cut);
  },
  husk(g,u,s,x){return s.tier>=2&&khBurstKey(g,u)==='wl_frenzy'?x+.05:x},
  hud(g,u,s){
    const on=khBurstLeft(g,u);
    if(on)return {label:'骨笛',value:Math.ceil(on)+'秒',fraction:on/SK.wl_frenzy.dur,steps:1,hue:'#c9a6ff',t:on,tip:'万咒噬身生效中。'+(s.tier>=2?'每道生魂的反馈多 5 个百分点。':'')};
    return {...khOrIdle(g,u,'wl_frenzy','骨笛','#c9a6ff'),tip:'每剥下一道生魂，万咒噬身的冷却缩短 '+(s.tier>=3?1.5:1)+' 秒。'};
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
