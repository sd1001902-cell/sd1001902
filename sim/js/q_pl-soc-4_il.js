(async()=>{born();await pump(2000);
const P=SAVE.soc.P,now=clock.now;
const q={drafts:{},preferred:{},faces:new Map(),heroic:false};MEET.roster(q,'youdu',0);
const R=q.pool.filter(m=>real(m)).slice(0,14),il=m=>{const o=khGuildOutfit(m,LV_CAP,false,true);return [o.il,khGuildOutfit(m,LV_CAP).il,khGuildIl(SAVE.khMarket?.people?.[m.id]?.out?.eq||{}),socIl(P[m.id],40),!!P[m.id].kit]};
const a=R.map(il);out('名单里的居民 '+R.length);
const B=[];const S=q.S;const used=new Set();
for(let i=0;i<S.length;i++){if(S[i].self){B[i]=q.B[i];continue}const m=q.pool.filter(x=>!used.has(x.n)).map(m=>{const sp=(TREE[m.c][m.sp]?.role||'dps')===S[i].r?m.sp:TREE[m.c].findIndex(t=>(t.role||'dps')===S[i].r);return sp<0?null:{...m,sp}}).filter(Boolean).sort((x,y)=>real(y)-real(x))[0];used.add(m.n);B[i]=m}
CH.meetStone={'10_0':B.map(m=>m.self?null:m),pick10:0};
const g=startRaid('youdu',raidBosses('youdu')[0],7,{heroic:false});khRelEnter(g);
const row=t=>out(t+' '+B.filter(real).map(m=>m.n+':'+il(m).join('/')+':场上'+g.party.find(u=>u.soc===m.id)?.il).join('  '));
row('进本');g.khTogether=null;G=g;khQueueLoot(raidBosses('youdu')[0],false);const k=CH.khLoot[0];row('打完一王');
for(const r of k.rolls){out('掉 '+ITEM[r.id].n+ITEM[r.id].il+' 归 '+(r.rolls[r.win]?.n)+' '+JSON.stringify(r.rolls.map(v=>v.n+v.choice)).slice(0,300));khDecideRoll(CH,r,'pass');if(!r.won&&r.win>=0&&khRollUpgrade(CH,k,r,r.rolls[r.win]))khGuildGrant(CH,k,r,r.rolls[r.win],false);k.index++}
row('分完装');G=null;SCREEN='city';clock.now+=6*3600e3;socEnsure();await pump(2000);row('六小时后');clock.now+=864e5;socEnsure();await pump(3000);row('一天后');
})().catch(e=>out('ERR '+e.stack));
