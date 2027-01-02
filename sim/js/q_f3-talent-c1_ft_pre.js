// 首领场次里试算：坦克护甲折血（cap）、两套 T2 力度（t2）
function PRE3(q){const f0=khApplyStats;khApplyStats=function(ch,o,base,rating,armor){const r=f0(ch,o,base,rating,armor);const ex=Math.max(0,base+armor/(armor+1200+20*ch.lv)-.6);if(q.cap&&ex>0&&o.role==='tank')o.hpMax=Math.round(o.hpMax*(1+ex*.5));return r};
 if(q.t2)for(const k in q.t2)KH_SUIT_K[k]=[.5,q.t2[k],.5]}
