/* 战士和刺客。一次机会只消费一次；多段、持续和残影伤害各自标明来源。 */
function khFrontBlock(g,u,foe) {
  if (!foe || foe.team===u.team) return;
  khSuBlocked(g,u);
  const p=khPath(g,u);
  if (p?.ti===0 && p.cls==='warrior') khRevenge(g,u,p);
}
function khRevenge(g,u,p) {
  const full=p.rank>=2;
  khOffer(g,u,{reset:true,free:full,mult:full?1.6:1.2,data:{threat:full?5:3},
    desc:full?'震地立即就绪，不耗怒气，伤害提高 60%，额外产生仇恨。':'震地立即就绪，伤害提高 20%。'});
}
// 只在真正掉血时更新滑动窗口。同帧分摊的多个伤害合并，护盾不算伤害。
function khFrontHurt(g,u,d) {
  const p=khPath(g,u);
  if (!p || p.ti!==0 || p.rank<3 || p.s.lock>g.t) return;
  const s=p.s, q=s.hurt||(s.hurt=[]), t=g.t;
  let first=0;
  while (first<q.length && t-q[first]>5+1e-7) { s.sum-=q[first+1]; first+=2 }
  if (first) q.splice(0,first);
  if (q[q.length-2]===t) q[q.length-1]+=d;
  else q.push(t,d);
  s.sum=(s.sum||0)+d;
  if (s.sum<u.hpMax*.30) return;
  q.length=0; s.sum=0; s.lock=t+25;
  khPathShield(g,u,p,Math.round(u.hpMax*.15),8,'不屈意志');
}
function khFrontSunder(g,u,e,inc,cap) {
  if(inc===1 && khBurstKey(g,u)==='w_break')inc++;
  const prev=hasBuff(e,'sunder',u.id)?.n||0, n=inc?Math.min(cap,prev+inc):cap;
  addBuff(e,'sunder',12,{n,by:u.id});
  if (u!==g.player || n<cap) return;
  const p=khPath(g,u);
  if (p?.ti!==1 || p.cls!=='warrior' || (prev>=cap && (inc || p.rank<4))) return;
  // 破军一次命中多名目标，储存各自的满层收益，但只送一次断岳。
  const a=khReady(g,'w_cleave'), same=!inc && p.s.army===a && a;
  const data=a?.data||{full:{}};
  data.full[e.id]=n;
  if (same) return;
  const full=p.rank>=2;
  const next=khOffer(g,u,{reset:true,free:full,mult:full?1.45:1,data,
    desc:full?'断岳免怒气，伤害提高 45%。重斩引爆后，对原目标仍按满层计算。':'断岳立即就绪。对原目标保留满层破甲伤害。'});
  if (!inc) p.s.army=next;
}
function khFrontCleave(g,u,e,m,a,primary=true) {
  const live=hasBuff(e,'sunder',u.id)?.n||0, n=a?.data?.full?.[e.id]||live;
  // heroMul 已按当前层数算过每层 5%，仅补齐差额；不改真实破甲，不影响后续攻击。
  const extra=n>live?(1+.05*n)/(1+.05*live):1;
  const alive=e.alive;
  const khRift=primary&&n>=3 ? .15 : 0;
  dealDmg(g,u,e,270*m*(1+.2*n)*(e.hp<e.hpMax*.3?1.15:1)*extra,{phys:1,melee:1,khRift});
  if (!a || !alive || e.alive || !u.alive || a.data?.won || !(khPath(g,u)?.rank>=3)) return;
  a.data.won=true;
  if (u.sk.includes('w_charge')) u.cds.w_charge=0;
  gainRes(u,30);
}
// 裂锋和斩杀共用原来的按钮，命中事件、花费和战报各自独立。
function khWarDps(u){
  return u?.cls==='warrior' && (u.flags.khBranch===2 || u.flags.khBranch===3);
}
// 百分数。首领高血时只调常规伤害，低血时只调斩杀主击，不叠加各档。
const KH_WAR_PHASE={
  2:{early:17,execute:[75,105,140]},
  3:{early:14,execute:[85,110,140]}
};
function khWarBossPhase(g,u,t){
  if(t?.kind!=='boss'||t.team!==1||u.team!==0||!khWarDps(u)||
     (g.kind!=='field'&&g.kind!=='dungeon')||/^(pvp|arena|bg)$/i.test(g.mode)||!(t.hpMax>0))return 0;
  const rule=KH_WAR_PHASE[u.flags.khBranch];
  if(t.hp>=t.hpMax*.30)return -rule.early;
  return rule.execute[t.hp<t.hpMax*.10?2:t.hp<t.hpMax*.20?1:0];
}
function khWarBossMul(g,u,t,o){
  if(o.raw||o.khExtra||o.khOr||o.khWeapon||o.khEcho||o.khShatter)return 1;
  const phase=khWarBossPhase(g,u,t);
  if(o.khFrom==='w_execute')return phase>0&&khWarDirectHit(o)?1+phase/100:1;
  return phase<0?1+phase/100:1;
}
// 几率亮的猝死要有天赋、手动才能用。刑天战纹亮的那一次全自动和队友也能用，橙装进度一清就作废。
function khWarSudden(g,u){
  if(!(u.khSuddenUntil>g.t+1e-7)||!u.alive||!khWarDps(u))return false;
  if(u.khSuddenOr===u.khSuddenUntil)return u.khOr?.sud===u.khSuddenUntil;
  return !g.auto&&(u.flags.khBranch===2?!!u.flags.t_warpath:!!u.flags.t_critdmg);
}
// 直接攻击和普攻才算一下。反射、装备追击、崩甲、附加和持续伤害都不算。
function khWarDirectHit(o){
  return !!(o.melee||o.khWarDirect)&&!(o.raw||o.khShatter||o.khExtra||o.khOr||o.khWeapon||o.khEcho||o.khPeriodic);
}
function khWarTarget(u,t){
  return t2ok(u,t)&&!t.fly&&!t.m7down&&!(t.down>0)&&!(t.swal>0)&&!t.def?.sunk;
}
function khWarExecute(g,u,t){
  return !!(khWarDps(u)&&u.sk?.includes('w_rend')&&
    (khWarSudden(g,u)||(khWarTarget(u,t)&&t.hp<t.hpMax*.30)));
}
function khWarHit(g,u,t,amount,crit,o){
  // 只收直接攻击和普攻，反射、装备追击、溢怒、持续伤害不能再触发。
  if(!khWarDps(u)||u!==g.player||!u.alive||u.team===t.team||!(amount>0)||!khWarDirectHit(o))return;
  const arms=u.flags.khBranch===2;
  if(arms&&crit&&u.flags.t_sunder5&&t.hp>0){
    const b=hasBuff(t,'w_deep',u.id),n=Math.min(3,(b?.t>0?b.n:0)+1);
    addBuff(t,'w_deep',6,{n,by:u.id,dps:53*n,acc:b?.t>0?b.acc:0}).lsk='w_deep';
  }
  if(g.auto||!(arms?u.flags.t_warpath:u.flags.t_critdmg)||!u.sk.includes('w_rend')||
     u.khSuddenNext>g.t+1e-7||g.rnd()>=.08)return;
  u.khSuddenUntil=g.t+8;u.khSuddenNext=g.t+10;
  ev(g,{k:'t2',e:'warsudden',u:u.id,x:u.x,y:u.y});
}
function khWarBleed(g,t,b,dt){
  const step=b.id==='w_tear'?3:1;
  b.acc+=dt;
  if(b.t<1e-7)b.t=0;
  if(b.acc<step-1e-7)return;
  b.acc=Math.max(0,b.acc-step);
  const u=g.byId[b.by];
  if(!u||!khWarTarget(u,t))return;
  dealDmg(g,u,t,b.dps*step,{nocrit:1,phys:1,khFrom:b.id,khSkill:b.id,khPeriodic:b.id});
}
function khWarStrike(g,u,id,t,m){
  u.act='atk';
  const execute=id==='w_execute',rage=execute?u.khSpent:0,free=execute&&rage===0;
  const armor=execute&&hasBuff(t,'sunder',u.id);
  const khRift=armor?.t>0&&armor.n>=3 ? .30 : 0;
  const extra=(free?50:rage)-20;
  const power=execute?(u.flags.khBranch===2?385+37*extra:375+16*extra):85;
  const hit=dealDmg(g,u,t,power*m,{phys:1,melee:1,khRift,khFrom:id,khSkill:id});
  if(hit&&t.alive&&u.flags.sunder)khFrontSunder(g,u,t,1,t2cap(u));
  if(!execute&&hit&&t.alive){
    const b=hasBuff(t,id,u.id);
    addBuff(t,id,15,{by:u.id,dps:170*m,acc:b?.t>0?b.acc:0}).lsk=id;
  }
  ev(g,{k:'t2',e:execute?'warexec':'wartear',u:u.id,t:t.id,x:t.x,y:t.y,fx:u.x,fy:u.y,crit:hit<0,free,rage});
}
// 血怒叠满后原层数不消耗；同样数量的新增血怒才能再送一次血刃。
function khFrontFury(g,u,max) {
  const prev=u.stk?.id==='fury'?u.stk.n:0;
  addStk(u,'fury',max,8);
  if (u!==g.player || u.cls!=='warrior') return;
  const p=khPath(g,u);
  if (p?.ti!==2 || p.rank<2) return;
  const s=p.s;
  if (prev<max) s.gain=0;
  if (u.stk.n<max || (prev>=max && (s.gain=(s.gain||0)+1)<max)) return;
  s.gain=0;
  if (!khOffer(g,u,{reset:true,mult:1.4,desc:'血刃立即就绪，伤害提高 40%，恢复自身生命上限的 5%。'})) return;
  const b=hasBuff(u,'berserk');
  if (!b || p.rank<3) return;
  if ((b.khExtend||0)<3) { b.t+=1; b.khExtend=(b.khExtend||0)+1 }
  if (p.rank>=4 && u.flags.t_ragesea && u.t2s?.bz) u.t2s.bzCrit+=2;
}
function khFrontDirect(u,src,tg,o) {
  return src===u && tg.team!==u.team && !o.raw && !o.nocrit && !o.khExtra && (o.melee || o.phys && o.khSkill);
}
khRegister('warrior',[
  {
    name:'复仇', id:'w_quake', color:'#ffd46b', skills:['w_quake'],
    steps:['成功格挡或盾反后，震地立即就绪，伤害提高 20%。',
      '盾牌猛击将震地增伤提高至 60%，不耗怒气，仇恨倍率从 3 提至 5。',
      '不屈意志在 5 秒内损失 30% 生命后，给予 15% 生命护盾，持续 8 秒，冷却 25 秒。',
      '施放镇岳时立即获得一次复仇。'],
    after(g,u,p,id) { if (p.rank>=4 && id==='w_mount') khRevenge(g,u,p) }
  },
  {
    name:'破绽', id:'w_cleave', color:'#ff9769', skills:['w_slash','w_cleave'],
    steps:['自己的破甲叠满，刷新断岳。破甲引爆后，原目标仍按满层计算。',
      '毁灭打击使本次断岳免怒气，伤害提高 45%。',
      '乘胜追击使强化断岳击杀时刷新冲锋、返还 30 怒气，每次施放最多一次。',
      '破军命中已有满层破甲的敌人，也能触发破绽。'],
    after(g,u,p,id) { if (id==='w_army') p.s.army=null }
  },
  {
    name:'嗜血', id:'w_bloodblade', color:'#ff674d', skills:['w_bloodblade'],
    steps:['连续两次直接暴击进入狂乱，普通攻击速度提高 25%，持续 4 秒。',
      '血怒叠满即刷新血刃，伤害提高 40%，恢复 5% 生命。保持满层时每再攒一轮也触发。',
      '怒火延续使每次嗜血延长狂暴 1 秒，同一轮最多延长 3 秒。',
      '点出怒海后，狂暴期间每次嗜血为结束时的怒浪多计两次暴击。'],
    hit(g,u,p,src,tg,d,crit,o) {
      if (!khFrontDirect(u,src,tg,o)) return;
      const s=p.s;
      if (crit && s.one) {
        if (!hasBuff(u,'khFrenzy') && u.autoT>0) u.autoT*=.8;
        addBuff(u,'khFrenzy',4); s.one=false;
      } else s.one=crit;
    },
    after(g,u,p,id,tg,a) {
      if (a && id==='w_bloodblade' && u.alive) healU(g,u,u,u.hpMax*.05,1);
    },
    note(g,u,p) {
      if (p.rank>=2 && u.stk?.id==='fury' && u.stk.n>=t2fury(u)) return '嗜血 '+(p.s.gain||0)+'/'+t2fury(u);
      return p.s.one?'狂乱 1/2':'';
    }
  }
]);

function khFrontExec(g,u,tg,m,n,a) {
  const shadow=a?.data?.echo && n===5 && tg.hp<tg.hpMax*.25, melee=khKnifeFar(u)?0:1;      // 飞刃远处放出的不算近战
  const hit=dealDmg(g,u,tg,(50+72*n)*m*(tg.hp<tg.hpMax*.35?1.6:1),{phys:1,melee});
  const dmg=hit<0?-hit-1:hit;
  if (dmg>0 && u.alive && (u.flags.t_windblade || u.flags.t_backcut)) {
    let count=0;
    for (const e of t2foes(g,u,tg.x,tg.y,120)) {
      if(e===tg || !khFrontEnemy(u,e))continue;
      dealDmg(g,u,e,(50+72*n)*m*.5,{phys:1,melee,khExtra:1});
      if(++count===3)break;
    }
  }
  if (shadow && dmg>0 && tg.alive && u.alive) {
    dealDmg(g,u,tg,dmg*.3,{raw:1,nocrit:1,khEcho:1,khExtra:1,khOr:1});      // 按实际伤害算的，橙装的出手倍数不再乘一遍
  }
}
function khAmbush(g,u,p) {
  const mod=p.rank>=2?1.5:1.2;
  khOffer(g,u,{mult:mod,data:{echo:p.rank>=3},
    desc:'处决直接伤害提高 '+(p.rank>=2?50:20)+'%。'+(p.rank>=3?'目标生命低于 25% 时，五星处决追加 30% 残影伤害。':'')});
}
function khFrontEnemy(u,e) {
  return t2ok(u,e) && e.combat && !e.fly && !(e.down>0) && !e.m7down && !(e.swal>0);
}
// 只扩散到交战中的近敌。用固定三格选择最近的目标，大片怪群也不对全场排序。
function khPlague(g,u,tg,layers) {
  const list=[];
  for (const e of g.units) {
    if (e===tg || !khFrontEnemy(u,e)) continue;
    const r=dist(e,tg);
    if (r>200+e.r) continue;
    let i=list.length;
    while (i>0 && dist(list[i-1],tg)>r) i--;
    if (i===3) continue;
    list.splice(i,0,e);
    if (list.length>3) list.pop();
  }
  if (!list.length) return;
  for (const e of list) t2poison(g,u,e,layers);
  ev(g,{k:'t2',e:'spread',x:tg.x,y:tg.y,ids:list.map(e=>e.id)});
}
// 影步原地标记。不改变当前技能冷却；影返消失后仍按原影步的冷却继续。
function khShade(g) {
  const p=g?.khPathState;
  const z=p?.cls==='rogue' && p.ti===2 && p.owner===g.player?.id && p.stage===g.stage &&
    p.arena===khProcArena(g) && khProcActor(g,g.player) && p.s.shade;
  return z && z.until>g.t+1e-7?z:null;
}
khRegister('rogue',[
  {
    name:'绝影', id:'r_exec', color:'#e8adff', skills:['r_cut','r_exec'],
    steps:['从背后打出撕裂暴击，使下一次处决直接伤害提高 20%。',
      '致命处决将直接伤害加成提高至 50%。',
      '一击毙命使五星强化处决命中生命低于 25% 的目标时，残影追加本次直接伤害的 30%。',
      '施放无影时立即获得绝影。'],
    hit(g,u,p,src,tg,d,crit,o) {
      if (src===u && crit && o.khFrom==='r_cut' && behind(u,tg)) khAmbush(g,u,p);
    },
    after(g,u,p,id) { if (id==='r_phantom' && p.rank>=4) khAmbush(g,u,p) }
  },
  {
    name:'剧毒渗透', id:'r_poison', color:'#abef62', skills:['r_poison'],
    steps:['自己的淬毒累计造成 6 次有效伤害，使下次淬毒额外结算 1 秒毒伤。',
      '毒液爆发改为额外结算 3 秒。保留原持续时间，额外伤害不计入下一轮。',
      '瘟疫扩散使强化淬毒命中已满层目标时，将毒素传给附近最多 3 个交战敌人。',
      '敌人在蛊身的随行毒雾内时，强化淬毒再结算 1 秒。'],
    hit(g,u,p,src,tg,d,crit,o) {
      if (src!==u || !o.khPoison || !(d>0)) return;
      p.s.ticks=(p.s.ticks||0)+1;
      if (p.s.ticks<6) return;
      p.s.ticks=0;
      khOffer(g,u,{desc:'下一次淬毒额外结算 '+(p.rank>=2?3:1)+' 秒毒伤，原毒素不缩短。'});
    },
    before(g,u,p,id,tg,a) {
      if (!a || id!=='r_poison') return;
      const b=hasBuff(tg,'poison',u.id);
      p.s.spread=p.rank>=3 && b && (b.n||1)>=t2pcap(u);
    },
    after(g,u,p,id,tg,a) {
      if (!a || id!=='r_poison' || !tg?.alive) return;
      const b=hasBuff(tg,'poison',u.id);
      if (!b) return;
      if (p.s.spread) khPlague(g,u,tg,b.n||1);
      let seconds=p.rank>=2?3:1;
      if (p.rank>=4 && u.flags.t_plaguebody && g.fz.some(z=>z.k==='cloud' && z.follow===u.id && z.t>0 && dist(u,tg)<=z.r+tg.r)) seconds++;
      dealDmg(g,u,tg,b.dps*seconds,{raw:1,nocrit:1,khExtra:1});
    },
    note(g,u,p) { return '渗透 '+(p.s.ticks||0)+'/6' }
  },
  {
    name:'影返', id:'r_step', color:'#bba8ff', skills:['r_step'],
    steps:['影步在原地留下 6 秒残影。4 秒内首次直接暴击回复 5 能量。',
      '4 秒内两次直接暴击触发影之共鸣。残影消失前再按影步返回，返回后 5 秒内的新影步不触发共鸣。',
      '影返时恢复 30 能量，残影对当前交战目标追加一击。不会刷新影步暴击加成。',
      '点出风影后，疾风期间只需一次直接暴击即可激活影返。'],
    check(g,u,p,id,a) {
      if (id!=='r_step' || !a?.self) return;
      return !!khShade(g)?.ready && !(u.kb || u.swal>0 || hasBuff(u,'root'));
    },
    before(g,u,p,id,tg,a) {
      if (id!=='r_step') return;
      if (!a?.self) {
        p.s.shade={x:u.x,y:u.y,until:g.t+6,ready:false,n:0,locked:p.s.next>g.t+1e-7};
        return;
      }
      const z=p.s.shade, ox=u.x, oy=u.y, e=g.byId[u.target];
      p.s.shade=null; p.s.next=g.t+5;
      u.x=z.x; u.y=z.y; clampB(g,u); u.px=u.x; u.py=u.y;
      ev(g,{k:'blink',u:u.id,ox,oy});
      if (p.rank>=3) {
        gainRes(u,30);
        if (khFrontEnemy(u,e) && len2(e.x-ox,e.y-oy)<=420+e.r)
          dealDmg(g,u,e,130,{phys:1,nocrit:1,khExtra:1});
      }
      return true;
    },
    hit(g,u,p,src,tg,d,crit,o) {
      const z=p.s.shade;
      if (!z || z.ready || z.until-g.t<2-1e-7 || !crit || !khFrontDirect(u,src,tg,o)) return;
      if (++z.n===1) gainRes(u,5);
      if (p.rank<2 || z.locked || (z.n<2 && !(p.rank>=4 && u.flags.t_windshadow && hasBuff(u,'flurry')))) return;
      z.ready=!!khOffer(g,u,{self:true,bypass:true,strict:true,free:true,dur:z.until-g.t,
        desc:'再次点击影步返回残影处。保留原冷却，不会重新获得暴击率加成。'+(p.rank>=3?'影返时恢复 30 能量，残影追击当前目标。':'')});
    },
    note(g,u,p) {
      const z=p.s.shade;
      if (p.s.next>g.t+1e-7) return '影返 '+Math.ceil(p.s.next-g.t)+'秒';
      return z && !z.locked && !z.ready && z.until-g.t>=2 && p.rank>=2?'共鸣 '+z.n+'/2':'';
    }
  }
]);

