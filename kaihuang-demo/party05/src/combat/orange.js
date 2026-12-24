/* 天赋橙装的战斗效果（物品和掉落在 gear/orange.js）。玩家和装等达标的电脑队友都能触发（队友的资格在 guild/equipment.js 的 khBotOrange），
   只在野外和副本里生效，竞技场、战场不生效。每个人各记各的进度，挂在目标身上的蛊卵、魂火按主人分开存。
   入口都是单独一行：engine.js 的 ev（放技能、处决）、dealDmg（打出伤害、挨打、减伤、橙装护盾）、healU（治疗），tick.js 每一拍。
   橙装自己打出的伤害、治疗带 khOr，不再触发任何橙装、传说武器和主修强化；伤害统计记在橙装名下（ledger 的键就是物品 id）。
   追加伤害先排队，等这次伤害结算完（含击杀）再打出去，免得一下打死两次。 */
const KH_OR_NAME={warrior0:'龟甲',warrior1:'开天',warrior2:'血浪',paladin0:'金纹',paladin1:'金乌',paladin2:'神将',
  hunter0:'鹰羽',hunter1:'灵狼',hunter2:'毒沼',rogue0:'影印',rogue1:'蛊卵',rogue2:'影分身',
  priest0:'青莲',priest1:'金莲',priest2:'魂火',mage0:'凤火',mage1:'寒髓',mage2:'雷环'};
const khOrKeyId=k=>'khor_'+k.slice(0,-1)+'_'+k.slice(-1);
function khOrReady(g,u){
  return !!u&&(u===g.player||u.kind==='bot'&&u.team===0)&&u.alive&&!!u.flags?.khOrange&&g.state==='play'&&(g.kind==='field'||g.kind==='dungeon')
}
function khOrState(u){
  const k=u.flags.khOrange;
  if(!u.khOr||u.khOr.key!==k)u.khOr={key:k,id:khOrKeyId(k),n:0,sum:0,list:[]};
  return u.khOr
}
// 这一下伤害、治疗算哪一招（伤害统计的记账，见 statistics.js）
function khOrSrc(g,u){const L=g.led;return L&&L.cu===u.id?L.ck||'':''}
// 目标身上的蛊卵、魂火按主人分开存，两名同主修的人打同一个目标互不相扰。
const khOrEgg=(t,u)=>t?.khOrEggs?.[u.id]||0,khOrLamp=(t,u)=>t?.khOrLamps?.[u.id]?.n||0;
function khOrFoe(e){return !!e&&e.team===1&&e.alive&&!e.reset&&!e.fly&&!(e.down>0)}
function khOrFoes(g,x,y,r,skip){
  return g.units.filter(e=>e!==skip&&khOrFoe(e)&&e.combat&&len2(e.x-x,e.y-y)-e.r<=r)
}
function khOrPulse(g,u,t,kind,pts,extra){
  if(u!==g.player&&kind==='charge')return;      // 队友攒层数不报事件，状态栏只画玩家自己的
  ev(g,Object.assign({k:'khOr',kind,key:u.flags.khOrange,u:u.id,t:t?.id||u.id,x:t?.x??u.x,y:t?.y??u.y,pts:pts||0},extra||null))
}
function khOrQueue(g,u,t,amt,o){
  if(!(amt>=1)||!khOrFoe(t))return;
  (g.khOrQ||(g.khOrQ=[])).push({u,t,amt:Math.round(amt),thr:o?.thr||1});
}
function khOrFlush(g){
  if(g.khOrBusy||g.khOrDepth>0||!g.khOrQ?.length)return;
  g.khOrBusy=1;
  try{
    for(let i=0;i<g.khOrQ.length&&i<96;i++){
      const q=g.khOrQ[i],u=q.u,t=q.t;
      if(!khOrFoe(t)||g.state!=='play')continue;
      const args=[g,u,t,q.amt,{raw:1,nocrit:1,khEcho:1,khOr:1,thr:q.thr}];
      if(q.weapon)args[4].khWeapon=1;
      if(g.led)ledRun(g,u,q.led||u.khOr?.id||'other',dealDmg,null,args,0);else dealDmg.apply(null,args);
    }
  }finally{g.khOrQ.length=0;g.khOrBusy=0}
}
function khOrHealTo(g,u,v,amt){
  if(!v?.alive||!(amt>=1))return 0;
  g.khOrBusy=(g.khOrBusy||0)+1;
  try{return g.led?ledRun(g,u,u.khOr?.id||'other',healU,null,[g,u,v,amt,1],0):healU(g,u,v,amt,1)}
  finally{g.khOrBusy--}
}
function khOrLow(g,n,from,r){
  return g.party.filter(v=>v.alive&&(!from||dist(from,v)<=r)).sort((a,b)=>a.hp/a.hpMax-b.hp/b.hpMax).slice(0,n)
}
// 直线上的敌人（从 a 往 b 的方向，长 len、半宽 w）
function khOrLine(g,a,b,len,w,skip){
  const d=Math.max(1,dist(a,b)),dx=(b.x-a.x)/d,dy=(b.y-a.y)/d;
  return g.units.filter(e=>{
    if(e===skip||!khOrFoe(e)||!e.combat)return false;
    const x=e.x-a.x,y=e.y-a.y,al=x*dx+y*dy;
    return al>0&&al<len&&Math.abs(x*dy-y*dx)<e.r+w
  })
}
// 射线从施法时的位置出发。小鲲延迟取原方向上当前仍在战斗的敌人。
function khOrSpikeNeed(g,u){return u.flags.khOrT>=3&&khBurstKey(g,u)==='m_winter'?6:10}
function khOrIce(g,p,t,amt){
  const s=p.khOr,d=Math.max(1,dist(p,t)),dx=(t.x-p.x)/d,dy=(t.y-p.y)/d;
  const ice={x:p.x,y:p.y,dx,dy,until:g.t+6};
  if(p.flags.khOrT>=3)ice.echo={at:g.t+.4,amt:amt*.35,tid:t.id};
  s.list.push(ice);if(s.list.length>2)s.list.shift();
}
function khOrSkate(g,u){
  if(u?.flags?.khOrange!=='mage1'||!(u.flags.khOrT>=2)||!khOrReady(g,u)||u.stun>0||u.kb||u.dash||u.swal>0)return false;
  const s=u.khOr;if(!s)return false;
  for(const f of s.list){
    if(f.until<=g.t)continue;
    const x=u.x-f.x,y=u.y-f.y,h=x*f.dx+y*f.dy;
    if(h>=-5&&h<=640&&Math.abs(x*f.dy-y*f.dx)<=45){
      s.grace=Math.min(g.t+.18,f.until);
      return true;
    }
  }
  return s.grace>g.t;
}
function khOrFireEnd(g,p,s){
  const f=s.fire,t=g.byId[f.tid];s.fire=null;
  if(f.sum<1)return;
  if(khOrFoe(t)){f.x=t.x;f.y=t.y;khOrQueue(g,p,t,f.sum)}
  for(const e of khOrFoes(g,f.x,f.y,130,t))khOrQueue(g,p,e,f.sum*.5);
  if(p.flags.khOrT>=2){
    const near=khOrFoes(g,f.x,f.y,240,t).sort((a,b)=>dist(f,a)-dist(f,b)).slice(0,2);
    for(const e of near)khOrQueue(g,p,e,f.sum*.2);
    if(p.flags.khOrT>=3)s.bird={tid:f.tid,until:g.t+8};
  }
  khOrPulse(g,p,null,'phoenix',Math.round(f.sum),{x:f.x,y:f.y})
}
function khOrFireHit(g,p,t,v,crit,o,k,s){
  const tier=p.flags.khOrT;
  if(k==='m_pyro'&&o.khFrom==='m_pyro'){
    if(tier>=2&&s.fire?.sum>=1)khOrFireEnd(g,p,s);
    if(!s.fire){
      s.fire={tid:t.id,until:g.t+6,cap:g.t+10,sum:0,x:t.x,y:t.y};khOrPulse(g,p,t,'mark')
    }
  }else if(k==='m_bolt'&&o.khFrom==='m_bolt'){
    if(s.fire?.tid===t.id){
      if(crit&&tier>=2)s.fire.until=Math.min(s.fire.until+1,s.fire.cap);
      s.fire.sum+=v*(tier>=2?.47:.5);khOrPulse(g,p,t,'feed',Math.round(s.fire.sum))
    }
    if(s.bird?.until>g.t){
      const v0=g.byId[s.bird.tid],aim=khOrFoe(v0)&&v0.combat?v0:t;
      s.bird.tid=aim.id;khOrQueue(g,p,aim,v*.08);
      khOrPulse(g,p,aim,'dive',1,{fx:aim.x+36,fy:aim.y-36});
    }
  }
}
// 满充连环电布桩。每根分别追击范围内一个敌人，两桩夹线额外命中沿途其他怪物。
function khOrStake(g,p,t){
  if(!(p.flags?.khOrT>=2)||p.flags.khOrange!=='mage2'||!khOrReady(g,p)||!khOrFoe(t))return;
  const s=khOrState(p);
  s.list=s.list.filter(f=>f.until>g.t).slice(-1);
  const dx=s.list.length&&s.list[0].x<t.x?45:-45;
  s.list.push({x:t.x+dx,y:t.y,until:g.t+8});
  khOrPulse(g,p,t,'stake',s.list.length);
}
function khOrLightning(g,p,t,s,amt){
  const strikes=new Set(),posts=s.list.filter(f=>f.until>g.t);
  for(const f of posts){
    const aim=khOrFoes(g,f.x,f.y,150).sort((a,b)=>dist(f,a)-dist(f,b))[0];
    if(!aim)continue;
    khOrQueue(g,p,aim,amt);strikes.add(aim);
    khOrPulse(g,p,aim,'spark',1,{fx:f.x,fy:f.y});
  }
  if(posts.length===2)for(const e of khOrLine(g,posts[0],posts[1],Math.min(450,dist(...posts)),35)){
    if(!strikes.has(e))khOrQueue(g,p,e,amt*.5);
  }
  if(p.flags.khOrT>=3){
    s.dragons=(s.dragons||0)+1;
    if(s.dragons%3===0){
      s.awake={until:g.t+6,next:g.t+1,hits:6,free:3,amt:amt*.72};
      khOrPulse(g,p,t,'awake');
    }
  }
}
function khOrMagicTick(g,p,s){
  const t=g.byId[p.target];
  if(s.key==='mage0'){
    if(s.bird){
      if(g.t>=s.bird.until)s.bird=null;
      else if(!khOrFoe(g.byId[s.bird.tid])&&khOrFoe(t)&&t.combat)s.bird.tid=t.id;
    }
    const f=s.fire;if(!f)return;
    const v=g.byId[f.tid];if(khOrFoe(v)){f.x=v.x;f.y=v.y}
    if(g.t>=f.until||!khOrFoe(v))khOrFireEnd(g,p,s);
    return;
  }
  if(s.key==='mage1')for(const f of s.list){
    const echo=f.echo;if(!echo||echo.at>g.t)continue;
    f.echo=null;
    const end={x:f.x+640*f.dx,y:f.y+640*f.dy};
    for(const e of khOrLine(g,f,end,640,34))khOrQueue(g,p,e,e.id===echo.tid?echo.amt:echo.amt*.5);
    khOrPulse(g,p,null,'echo',1,{fx:f.x,fy:f.y,x:end.x,y:end.y});
  }
  if(s.list.length&&s.list[0].until<=g.t)s.list=s.list.filter(f=>f.until>g.t);
  const a=s.awake;
  if(a?.hits&&a.next<=g.t+1e-7){
    a.next++;a.hits--;
    if(khOrFoe(t)&&t.combat){khOrQueue(g,p,t,a.amt);khOrPulse(g,p,t,'spark',1,{fx:p.x,fy:p.y})}
  }
  if(a&&a.until<=g.t+1e-7)s.awake=null;
}
/* ---------- 打出伤害、挨打（dealDmg 结算之后） ---------- */
function khOrHit(g,src,tg,v,crit,o){
  if(o.khOr||g.khOrBusy)return;
  // 挨打的人和出手的人各看各的橙装，玩家和电脑队友同一套规则。
  if(tg.flags?.khOrange==='warrior0'&&khOrReady(g,tg)){
    // 玄武背甲：挨一下浮一片龟甲
    const s=khOrState(tg);
    if(src&&src.team!==tg.team&&v>0&&s.n<10){s.n++;if(s.n%2===0||s.n===10)khOrPulse(g,tg,tg,'charge',s.n)}
  }
  const P=src;
  if(!P?.flags?.khOrange||tg===P||!(v>0)||tg.team===P.team||!khOrReady(g,P))return;
  const s=khOrState(P),key=s.key;
  const k=khOrSrc(g,P),once=()=>s.fired===g.tick?false:(s.fired=g.tick,true);
  const execute=o.khFrom==='w_execute'&&o.melee&&!o.khPeriodic&&!o.khExtra&&!o.khEcho&&!o.raw;
  switch(key){
    case 'warrior0':
      if(k==='w_bash'&&s.n>0&&once()){
        const n=s.n;s.n=0;P.khOrDr=.015*n;P.khOrDrT=g.t+6;
        khOrQueue(g,P,tg,v*.2*n,{thr:2});addThreat(tg,P,v*P.thr);
        khOrPulse(g,P,tg,'turtle',n)
      }
      break;
    case 'warrior1':
      // 双流血需同属出招者。斩杀不累加也不消耗每四次断岳保留的开天。
      if(execute&&hasBuff(tg,'w_tear',P.id)?.t>0&&hasBuff(tg,'w_deep',P.id)?.t>0&&once()){
        khOrQueue(g,P,tg,v*.10);khOrPulse(g,P,tg,'axe')
      }else if(k==='w_cleave'&&s.ready&&once()){
        s.used=g.tick;khOrQueue(g,P,tg,v);
        for(const e of khOrFoes(g,P.x,P.y,190,tg)){
          const a=Math.abs(((datan2(e.y-P.y,e.x-P.x)-P.face+PI*3)%(PI*2))-PI);
          if(a<1.1)khOrQueue(g,P,e,v*.5)
        }
        khOrPulse(g,P,tg,'axe')
      }
      break;
    case 'warrior2':
      if((k==='w_bloodblade'||execute)&&once()){
        const n=P.stk?.id==='fury'?P.stk.n:0;if(!n)break;
        const amt=v*(execute?.02:.06)*n;khOrQueue(g,P,tg,amt);
        for(const e of khOrLine(g,P,tg,460,30,tg))khOrQueue(g,P,e,amt);
        khOrPulse(g,P,tg,'wave',n,{fx:P.x,fy:P.y})
      }
      break;
    case 'paladin0':
      if(k==='pl_ground'&&!(s.cd>g.t)){
        if(++s.n>=30){
          s.n=0;s.cd=g.t+15;
          P.khOrSh=Math.round(P.hpMax*.12);P.khOrShT=g.t+10;P.khOrShK='oath';P.khOrShBy=P.id;P.khOrShAbs=0;
          khOrPulse(g,P,P,'oath')
        }else if(s.n%10===0)khOrPulse(g,P,P,'charge',s.n)
      }
      break;
    case 'paladin2':
      if(k==='pl_strike'&&o.melee)s.strike=s.strike?s.strike*.75+v*.25:v;
      if(k==='pl_judge'&&once()){
        const b=hasBuff(tg,'seal');
        if(b&&b.n>=3){
          const fresh=!(s.guard?.until>g.t);
          s.guard={until:g.t+8,next:fresh?g.t+.6:s.guard.next,tid:tg.id};
          khOrPulse(g,P,P,'guard',fresh?1:0)
        }
      }
      break;
    case 'hunter0':
      if(k==='h_aim'&&!o.khEcho&&!o.khPeriodic&&tg.id===P.target){
        s.list.push(v*.2);if(s.list.length>3)s.list.shift();
        khOrPulse(g,P,P,'charge',s.list.length)
      }
      break;
    case 'hunter1':
      if(k==='pet'&&tg.id===P.pet?.tid){
        const n=s.list.filter(t=>t>g.t).length;
        if(n){khOrQueue(g,P,tg,v*.3*n);if(!(s.fx>g.t)){s.fx=g.t+1.2;khOrPulse(g,P,tg,'cub',n)}}
      }
      break;
    case 'hunter2':
      if(k==='h_bomb'&&once()){
        s.list.push({x:tg.x,y:tg.y,dps:v*.15,until:g.t+6,next:g.t+1});
        if(s.list.length>3)s.list.shift();
        khOrPulse(g,P,tg,'swamp')
      }
      break;
    case 'rogue0':
      if(k==='r_exec'&&o.melee&&s.execT!==g.tick){s.execT=g.tick;s.exec=v;s.execTg=tg.id}
      break;
    case 'rogue1':
      if(o.khPoison){const E=tg.khOrEggs||(tg.khOrEggs={});E[P.id]=(E[P.id]||0)+v*.2}
      else if(k==='r_exec'&&o.melee&&khOrEgg(tg,P)>0){
        const amt=tg.khOrEggs[P.id];tg.khOrEggs[P.id]=0;khOrQueue(g,P,tg,amt);khOrPulse(g,P,tg,'egg')
      }
      break;
    case 'rogue2':
      if(o.melee&&s.until>g.t){
        khOrQueue(g,P,tg,v*.1);
        if(!(s.fx>g.t)){s.fx=g.t+.8;khOrPulse(g,P,tg,'cloneHit')}
      }
      break;
    case 'priest2':
      if(o.khPeriodic==='sear'||o.khPeriodic==='drain'){
        const M=tg.khOrLamps||(tg.khOrLamps={}),L=M[P.id]||(M[P.id]={n:0,sum:0});
        L.n++;L.sum+=v;
        if(L.n>=20){
          const amt=L.sum*.26;L.n=0;L.sum=0;khOrQueue(g,P,tg,amt);
          const b=hasBuff(tg,'sear',P.id)||hasBuff(tg,'drain',P.id);
          if(b)for(const e of khOrFoes(g,tg.x,tg.y,150,tg))if(!hasBuff(e,'sear',P.id))addBuff(e,'sear',8,{dps:b.dps,by:P.id,acc:0});
          khOrPulse(g,P,tg,'lamp')
        }else if(L.n%5===0)khOrPulse(g,P,tg,'charge',L.n)
      }
      break;
    case 'mage0':
      if(o.khPeriodic)break;
      khOrFireHit(g,P,tg,v,crit,o,k,s);
      break;
    case 'mage1':
      if(k==='m_ice'&&(o.khFrom==='m_ice'||o.khFrom==='m_shatter')){
        s.sum+=v*.1;s.n++;
        const count=khOrSpikeNeed(g,P);
        if(s.n<count){if(s.n%2===0)khOrPulse(g,P,P,'charge',s.n/2);break}
        const amt=s.sum*(P.flags.khOrT>=2?2.08:1.5);s.n=0;s.sum=0;
        if(P.flags.khOrT>=2)khOrIce(g,P,tg,amt);
        khOrQueue(g,P,tg,amt);if(tg.kind==='mob')stunMob(tg,2);
        for(const e of khOrLine(g,P,tg,640,34,tg)){khOrQueue(g,P,e,amt*.5);if(e.kind==='mob')stunMob(e,2)}
        khOrPulse(g,P,tg,'spike',0,{fx:P.x,fy:P.y})
      }
      break;
    case 'mage2':
      if(!k||o.khPeriodic||o.khEcho||tg.id!==P.target||k==='pet'||k==='auto'||k==='other'||k==='tal')break;
      s.n++;s.sum+=v;
      if(s.n<7){khOrPulse(g,P,P,'charge',s.n);break}
      {
        const amt=s.sum*.034,list=[tg,...khOrFoes(g,tg.x,tg.y,240,tg).sort((a,b)=>dist(a,tg)-dist(b,tg)).slice(0,3)];
        s.n=0;s.sum=0;
        for(let i=0;i<3;i++)khOrQueue(g,P,list[i%list.length],amt);
        if(P.flags.khOrT>=2)khOrLightning(g,P,tg,s,amt);
        khOrPulse(g,P,tg,'dragon',list.length,{ids:list.map(e=>e.id)})
      }
      break;
  }
}
/* ---------- 放技能、处决（ev 里的 sk、finish） ---------- */
function khOrAct(g,P,o){
  if(!khOrReady(g,P)||g.khOrBusy)return;
  const s=khOrState(P),key=s.key,tg=g.byId[o.t];
  if(o.k==='finish'){
    if(key!=='rogue0'||s.execT!==g.tick)return;
    const t=g.byId[s.execTg];
    if(!(o.n>=5)||!t||!behind(P,t))return;
    if(++s.n<3){khOrPulse(g,P,t,'charge',s.n);return}
    s.n=0;for(let i=0;i<3;i++)khOrQueue(g,P,t,s.exec*.15);
    khOrPulse(g,P,t,'shadow');khOrFlush(g);
    return
  }
  const id=o.id;
  switch(key){
    case 'warrior1':
      if(id!=='w_cleave')break;
      if(s.ready){if(s.used===g.tick){s.ready=false;s.n=0}break}
      if(++s.n>=3){s.ready=true;khOrPulse(g,P,P,'charge',3)}
      break;
    case 'hunter0':
      if(id==='h_quick'&&s.list.length&&khOrFoe(tg)){
        for(const a of s.list)khOrQueue(g,P,tg,a);
        khOrPulse(g,P,tg,'feather',s.list.length,{fx:P.x,fy:P.y});s.list=[];khOrFlush(g)
      }
      break;
    case 'hunter1':
      if(id==='h_bite'){
        s.list=s.list.filter(t=>t>g.t);s.list.push(g.t+10);if(s.list.length>3)s.list.shift();
        khOrPulse(g,P,P.pet||P,'cubcall',s.list.length)
      }
      break;
    case 'rogue2':
      if(id==='r_step'||id==='r_phantom'){const fresh=!(s.until>g.t);s.until=g.t+6;if(fresh)khOrPulse(g,P,P,'clone')}
      break;
    case 'priest0':
      if(id==='p_hot'&&tg){const b=hasBuff(tg,'hot');if(b&&b.by===P.id)(s.hots||(s.hots={}))[tg.id]={until:g.t+b.t,sum:0}}
      break;
    case 'priest1':
      if(id==='p_ward'&&tg&&tg.shield>0){tg.khOrW0=tg.shield;tg.khOrWBy=P.id}
      break;
  }
}
/* ---------- 治疗（healU 结算之后）：full 是这一口本来要加多少，v 是实际加上的 ---------- */
function khOrHeal(g,P,tg,v,full,raw,periodic){
  if(g.khOrBusy||!khOrReady(g,P))return;
  const s=khOrState(P),k=khOrSrc(g,P);
  if(s.key==='paladin1'&&k==='pl_light'&&!raw){
    const over=full-v;if(!(over>0))return;
    s.sum+=over*.5;
    if(!s.rel&&s.sum>=P.hpMax*.6){s.rel={n:6,next:g.t,amt:s.sum/6};s.sum=0;khOrPulse(g,P,P,'sun')}
  }else if(s.key==='priest0'&&k==='p_hot'&&periodic){
    const h=s.hots?.[tg.id];if(h)h.sum+=full
  }
}
/* 庇护结束（打碎或到时间）：挡下的三成化成金莲，飞给血最少的另一个人 */
if (typeof wardEnd === 'function') { const f = wardEnd; wardEnd = function (G, u) {
  const by=u.khOrWBy,P=by?G.byId[by]:null,w0=u.khOrW0||0,left=Math.max(0,u.shield||0);
  u.khOrWBy=0;u.khOrW0=0;
  const r=f.apply(this,arguments);
  if(P&&khOrReady(G,P)&&P.flags.khOrange==='priest1'){
    const amt=Math.round((w0-left)*.3),to=khOrLow(G,3,u,420).find(v=>v!==u);
    if(amt>=1&&to){to.khOrSh=amt;to.khOrShT=G.t+8;to.khOrShK='lotus';to.khOrShBy=P.id;to.khOrShAbs=0;khOrState(P);khOrPulse(G,P,to,'lotusShield',0,{fx:u.x,fy:u.y})}
  }
  return r } }
/* 橙装护盾（圣誓护腕、金钟残片）：先于普通护盾挡伤害，挡下的算挂盾人的治疗 */
function khOrAbsorb(g,src,tg,d){
  if(!(tg.khOrShT>g.t)){tg.khOrSh=0;return d}
  const take=Math.min(d,tg.khOrSh),owner=g.byId[tg.khOrShBy];
  tg.khOrSh-=take;tg.khOrShAbs=(tg.khOrShAbs||0)+take;d-=take;
  if(owner&&take>0){
    owner.heal+=take;const L=g.led,cu=L?.cu,ck=L?.ck;
    if(L)L.at(owner.id,owner.khOr?.id||'other');
    ev(g,{k:'heal',s:owner.id,t:tg.id,v:take,khAbsorb:1});
    if(L){L.cu=cu;L.ck=ck}
  }
  if(tg.khOrSh<=0){
    tg.khOrSh=0;
    if(tg.khOrShK==='oath'&&khOrReady(g,owner)){
      for(const e of khOrFoes(g,tg.x,tg.y,150))khOrQueue(g,owner,e,tg.khOrShAbs);
      khOrPulse(g,owner,tg,'oathFire')
    }
  }
  return d
}
/* ---------- 每一拍 ---------- */
function khOrTick(g){
  for(const u of g.party)if(u.khOrSh>0&&!(u.khOrShT>g.t))u.khOrSh=0;
  for(const u of g.party)if(u.flags?.khOrange||u.khOr)khOrTickOne(g,u);
  khOrFlush(g)
}
function khOrTickOne(g,P){
  if(!khOrReady(g,P)){if(P?.khOr)P.khOr=null;return}
  if(!g.led&&typeof ledNew==='function')g.led=ledNew();
  const s=khOrState(P);
  switch(s.key){
    case 'paladin1':{
      const r=s.rel;if(!r||g.t<r.next)break;
      const low=khOrLow(g,3),v=low[(6-r.n)%Math.max(1,low.length)];
      if(v){khOrHealTo(g,P,v,r.amt);khOrPulse(g,P,v,'drop')}
      r.n--;r.next+=.5;if(r.n<=0)s.rel=null;
      break
    }
    case 'paladin2':{
      const q=s.guard;if(!q)break;
      if(g.t>=q.until){s.guard=null;break}
      if(g.t<q.next)break;
      q.next+=3;
      const t=khOrFoe(g.byId[P.target])&&g.byId[P.target].combat?g.byId[P.target]:g.byId[q.tid];
      if(!khOrFoe(t))break;
      khOrQueue(g,P,t,.7*(s.strike||190*P.pow));khOrPulse(g,P,t,'hammer');
      break
    }
    case 'hunter2':
      for(const w of s.list){
        if(g.t<w.next||g.t>w.until+.01)continue;
        w.next+=1;
        for(const e of khOrFoes(g,w.x,w.y,110))khOrQueue(g,P,e,w.dps);
        khOrPulse(g,P,null,'bog',0,{x:w.x,y:w.y})
      }
      s.list=s.list.filter(w=>w.until>g.t);
      break;
    case 'priest0':{
      for(const id in s.hots||{}){
        const h=s.hots[id];if(g.t<h.until+.15)continue;
        delete s.hots[id];
        const t=g.byId[id];
        if(t?.alive&&h.sum>0){s.list.push({x:t.x,y:t.y,at:g.t+1.5,amt:h.sum*.35});khOrPulse(g,P,t,'seed')}
      }
      if(!s.list.length)break;
      for(const l of s.list){
        if(g.t<l.at)continue;l.done=1;
        for(const v of khOrLow(g,4,l,150))khOrHealTo(g,P,v,l.amt);
        khOrPulse(g,P,null,'lotus',0,{x:l.x,y:l.y})
      }
      s.list=s.list.filter(l=>!l.done);
      break
    }
    case 'mage0':case 'mage1':case 'mage2':khOrMagicTick(g,P,s);break;
  }
}
function khOrReset(g){
  if(g.khOrQ)g.khOrQ.length=0;
  for(const u of g.party){u.khOr=null;u.khOrSh=0;u.khOrDrT=0}
}
// 一次伤害结算完（含击杀）再打出排着的追加伤害
// 嵌套的伤害（溅射、反弹）里不打，等最外层那一下结算完再打。
if (typeof dealDmg === 'function') { const f = dealDmg; dealDmg = function (G) {
  G.khOrDepth=(G.khOrDepth||0)+1;
  let r;
  try{r=f.apply(this,arguments)}finally{G.khOrDepth--}
  if(!G.khOrDepth&&G.khOrQ?.length&&!G.khOrBusy)khOrFlush(G);
  return r } }
