// 公会跑 A.days 天以后：游戏自己挑的十人平均装等、按装等挑十人的平均装等，和这支最强队打英雄每个首领的胜率（带已有练习次数）
const ch=mk('mage',{gear:'T3',lv:40,fac:A.fac||'seal'});G=null;const W=socWorld();guildNew(ch,'同舟',2,1);const g=ch.guild;khAutoState(g).first=true;for(const dg of KH_AUTO_RAIDS)for(const b of socBosses(dg))ch.dg[b]=1;
const start=new Date(clock.now);start.setHours(0,0,0,0);const R=[];
const ilOf=u=>khGuildIl(u.eq||u.p.kit?.eq||{});
for(let d=1;d<=(A.days||112);d++){for(const h of [20,21.45]){clock.now=start.getTime()+d*DAY+h*HR;socTick();for(const a of (g.app&&g.app.d===socDayN(socNow())?g.app.list:[]).slice()){if(guildFull(g))break;if(W.P[a.i].L<40){guildReject(ch,a.i);continue}khInviteApprove(a.i)}}
  if(d%28===0){const t=socNow(),q=khAutoTeam(W,g,'night',t,socR(W.seed,1)),av=khAutoAvailable(W,g,t).filter(x=>x.lv>=40);
    // 按装等挑：2 坦 2 奶 6 输出
    const s=av.map(x=>({...x,il:khGuildIl(x.p.kit?.eq||{})})).sort((a,b)=>b.il-a.il),used=new Set(),team=[];
    for(const [role,n] of [['tank',2],['heal',2],['dps',6]]){let k=0;for(const x of s){if(k>=n)break;if(used.has(x.p.i))continue;const tree=khChatSpec(x.p,role);if(tree<0||role==='dps'&&(TREE[x.p.c][tree].role||'dps')!=='dps')continue;used.add(x.p.i);team.push({p:x.p,m:x.m,lv:40,role,tree,practice:0});k++}}
    const avg=T=>+(T.reduce((a,u)=>a+ilOf(u),0)/Math.max(1,T.length)).toFixed(1);
    R.push({d,mem:g.mem.length,on:av.length,pick:avg(q.team),pickN:q.team.length,top:avg(team),topN:team.length,ge57:av.filter(x=>khGuildIl(x.p.kit?.eq||{})>=57).length});
    if(d===(A.days||112)&&team.length===10){const lead={p:team[0].p,m:team[0].m,...khAutoApt(W,team[0].p,team[0].m)},o={};
      for(const dg of KH_AUTO_RAIDS)for(const b of socBosses(dg)){let w=0,left=0;const N=A.n||12;for(let i=0;i<N;i++){for(const u of team)u.practice=u.m.practice?.[b]||0;const x=khAutoFight(W,team,dg,b,{...lead,teamwork:.5},socR(i,skHash(b),77),true);if(x.win)w++;left+=x.left}o[b]=[Math.round(w/N*100),Math.round(left/N)]}
      R.push(o)}}
  clock.now=start.getTime()+d*DAY+22.1*HR;KH_LIFE_POLL.delete(W);socTick();clock.now+=61e3;socTick()}
jl(R);
