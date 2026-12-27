// 六种处理：right 正常打 / wrong 副坦完全不管 / late 失守后才补 / single 单坦+队友替挡 / alone 单坦没人帮 / none 双坦倒
const A=JSON.parse(ARG);const S9=['t_fei','t_taowu','t_tuo','t_qiongqi','t_lei','t_hundun','t_yong','t_taotie','tq_xiqu','tq_kunpeng','tq_xiangliu','tq_chen','tq_zhurong','tq_ge','tq_chiyou','tq_gonggong','nt_gargoyle','nt_wolf','nt_count','nt_witch','nt_rider','nt_siren','nt_king'];
const MODE=id=>YD_HANDOFF[id]?.[1]||TQ_RELAY[id]?.[1]||NT_BREAKER[id]?.[1];
function run9(id,sc,i){
  const {g,b,dg}=mkScene(id,{i,...A.o});const P=g.player;
  let phaseLine=id==='t_fei'?.23:A.line||.80;      // 蜚第三档才有换手
  const mode=MODE(id);let t0=g.t,job=null,jt=0,broke=0,done=0,tank=null,off=null,log=[],dead=[],dmg={},stat0,calls=[],leftover='',killed=false,maxP=0;
  const isBad=()=>{const j=jobOf(g);if(!j)return false;if(j.k==='rup')return true;if(j.k==='sky')return !!j.q.broken;if(j.k==='court')return !!j.q.failed;return false};
  for(let k=0;k<30*(A.sec||70)&&g.state==='play'&&b.alive;k++){
    const t=g.t-b.combatT;
    if(t>11.5&&!job)setHp(g,b,Math.min(phaseLine,.80));else holdHp(g,b,job?phaseLine-.02:.83);
    if(!job)for(const u of g.party)if(u.alive){u.hp=u.hpMax}
    const j=jobOf(g);
    if(j&&!job){job=j.q;jt=g.t;tank=j.q.tank||j.q.u;off=g.tanks.find(u=>u!==tank);stat0={...statOf(g)};
      if(id==='t_fei'){}
    }
    if(job&&!done){
      if(isBad()&&!broke)broke=g.t;
      if(sc==='wrong'||sc==='late'&&!broke){
        if(mode==='swap'){for(const x of g.tanks){x.cds[TANK_TAUNT[x.cls]]=5}
          if(j?.q?.relay?.blind||id==='t_hundun'){}}
        if(mode==='stay'||mode==='heal'){if(tank.alive&&tank.hp>tank.hpMax*.3&&g.t>jt+7)tank.hp=Math.round(tank.hpMax*.3)}
      }
      if(sc==='late'&&broke&&mode==='swap'){off.cds[TANK_TAUNT[off.cls]]=0}
      if((sc==='wrong'||sc==='late'&&!broke)&&(mode==='pair'||mode==='apart'||mode==='split')&&off.alive&&tank.alive){
        const want=mode==='pair'?260:20,a=datan2(tank.y-b.y,tank.x-b.x)+(mode==='pair'?PI:0);
        off.x=off.px=mode==='pair'?b.x+dcos(a)*130:tank.x+15;off.y=off.py=mode==='pair'?b.y+dsin(a)*130:tank.y+10}
      if((sc==='single'||sc==='alone')&&!killed&&g.t>jt+.2){killed=true;kill(g,off,b)}
      if(sc==='alone')for(const u of g.party)if(u.alive&&!isTank(g,u)&&tank.alive&&dist(u,tank)<100){const a=datan2(u.y-tank.y,u.x-tank.x);u.x=u.px=tank.x+dcos(a)*130;u.y=u.py=tank.y+dsin(a)*130}
      if(sc==='none'&&!killed&&g.t>jt+1){killed=true;for(const x of g.tanks)if(x.alive)kill(g,x,b)}
      if(!j){done=g.t}
    }
    drivePlayer(g,b,{play:'bot'});tickG(g);if(g.ev.length&&g.state==='play'&&b.alive)crewEvents(g);
    for(const e of g.ev){
      if(e.k==='die'&&g.byId[e.u]?.team===0&&job)dead.push((g.byId[e.u]===tank?'原坦':g.byId[e.u]===off?'副坦':roleOf(g.byId[e.u]))+'@'+(g.t-jt).toFixed(1));
      if(e.k==='dmg'&&job&&!done&&g.byId[e.t]?.team===0){const u=g.byId[e.t],w=u===tank?'坦':u===off?'副':'团';const kk=w+':'+(e.n||'');(dmg[kk]||=[]).push(e.v/u.hpMax)}
      if(e.k==='khDuty'&&job)calls.push((g.t-jt).toFixed(1)+e.text);
    }
    g.ev.length=0;
    if(done&&g.t>done+(sc==='none'?0:6))break;
    if(sc==='none'&&job&&g.t>jt+40)break;
  }
  const st=statOf(g),d={};for(const k of Object.keys(st))if(typeof st[k]==='number'&&st[k]!==(stat0?.[k]||0))d[k]=st[k]-(stat0?.[k]||0);
  const j2=jobOf(g);
  const sum={};for(const k in dmg){const a=dmg[k];sum[k]=a.length+'x'+Math.round(a.reduce((x,y)=>x+y,0)/a.length*100)}
  const keep=Object.fromEntries(Object.entries(sum).filter(([k])=>/前震|破甲|裂伤|迸裂|接手|合接|失守|崩甲|追创|追击|连震|冲击|崩解|替挡|破阵|余震|回响|分担|横扫|震荡|余波/.test(k)));
  out(JSON.stringify({id,mode,sc,i,job:job?+(jt-b.combatT).toFixed(0):null,broke:broke?+(broke-jt).toFixed(1):0,end:done?+(done-jt).toFixed(1):null,st:d,dead,state:g.state,why:g.bpWhy||g.night?.reason||'',alive:liveP(g).length,strikes:g.bp?.strikes||g.night?.faults||0,wing:g.bp?.wingFault,left:j2&&done?j2.k:'',swap:!!g.r3?.swap,...(A.v?{dmg:keep,calls:calls.slice(0,A.v>1?20:6)}:{})}));
}
for(const id of A.ids||S9)for(const sc of A.sc||['right','wrong','late','single','alone','none'])for(let i=(A.from||0);i<(A.from||0)+(A.n||1);i++){try{run9(id,sc,i)}catch(x){out(JSON.stringify({id,sc,i,fail:String(x.stack||x).slice(0,500)}))}}
