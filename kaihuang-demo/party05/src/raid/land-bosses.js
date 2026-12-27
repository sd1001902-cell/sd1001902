// 幽都狱、天倾墟。沿用每一场自己的先手招式，在真实动作结束或场上目标出现时发动追招。
// 每次战斗状态只挂在 g.bp 上；没有跨地图的时钟，不更改地图、仇恨、挑战与周锁。
const KH_LAND_BEATS={
  t_fei:['孢潮','黑土正在喷发，离开枯地。连片黑土越多，全队承受的疫伤越重。','裂蹄'],
  t_taowu:['铁桩回弹','铁桩绷断时碎石溅向后排，避开落点。残留铁链会加强震击。','断脊'],
  t_tuo:['回鼓','最后一拍结束，迅速离开余音落点。半血后还要躲一次跟拍。','沉鼓'],
  t_qiongqi:['嗅血','分摊完立即散开，贪食者脚下会炸出血雾。','饥爪'],
  t_lei:['羽烬','落岛后避开燃烧的落点，别站着等下一次振翅。','穿云喙'],
  t_hundun:['窍震','破窍后立刻散开，别让耳鸣追到人群。每多打开一窍，震波更重。','碎岳'],
  t_yong:['蒸泉','有水的泉眼能挡住蒸汽。焦渴越高，阵外受到的烫伤越重。','烈喙'],
  t_taotie:['空腹震','胃结出现时外场进金圈护住治疗，腹内仍先打胃结。','噬盾'],
  tq_xiqu:['踏林','冲锋后崩石飞向后排，躲出落点，被撞倒的树旁也有余震。','挑角'],
  tq_kunpeng:['潮汐回卷','退浪后让开岸边落水点，展翅时站对翅膀比躲水花优先。','裂浪'],
  tq_xiangliu:['毒脉','封颈与断歌优先，喷发前再离开毒血。留在场上的断颈会加强全团毒伤。','蛇牙'],
  tq_chen:['逆流滩','回流结束后离开旧影落点。每倒下一祝，波及的位置就多一处。','水锤'],
  tq_zhurong:['熔核余烬','熔核出现时避开余烬，尽快借炎吐清核。剩余熔核会增加全团火伤。','熔锤'],
  tq_ge:['护旗','单挑时其余队员在决斗圈外集合护旗，决斗者只管拆招。','斩甲'],
  tq_chiyou:['雾散伏兵','雾散后马上离开车辙与箭雨落点，夺到兵器能削弱伏兵。','破军'],
  tq_gonggong:['倒灌','撞柱后靠内圈集合挡住洪流，末段还能缓解水压。石柱断裂时，先上石墩避浪。','决堤']
};
(()=>{
  const {alive,pt,near,walk,circle,label,line}=tqPlanKit;
  const valid=u=>alive(u)&&!u.belly;
  function hurt(g,b,u,k,n){
    if(g.state!=='play'||!valid(u))return;
    // 此处采用减伤前的生命比例，不能再乘一次通用团本倍率。
    raidHit(g,b,u,k/(b.khRaidTune?.[2]||1),n)
  }
  function partyHit(g,b,k,n){
    for(const u of g.party)hurt(g,b,u,isTank(g,u)?k*.64:k,n)
  }
  const point=(g,p)=>{const v={x:p.x,y:p.y,r:18};clampB(g,v);return v};
  function plant(g,b,s,q,spots){
    // 由实际落点决定覆盖范围。站在同一点只生成一枚，踩重叠处也只算一次失误。
    for(const p of spots)if(p&&!q.points.some(v=>dist(p,v)<48))q.points.push(point(g,p));
    if(!q.points.length)q.points=[point(g,b)];
  }
  function begin(g,b,s,a,old){
    const team=g.party.filter(valid);
    const rear=team.filter(u=>!isTank(g,u)).sort((u,v)=>dist(v,b)-dist(u,b));
    if(!rear.length)return;
    const aim=rear[a.stats.cast%rear.length];
    const q={name:KH_LAND_BEATS[s.id][0],start:g.t,at:g.t+(g.heroic?2.8:3.3),points:[],r:90,avoid:true,jobs:new Map()};
    const splash=(n=2)=>rear.slice(0,n+(a.phase===3?1:0));
    const ring=(p,r,n)=>{
      q.r=r;q.need=n;q.avoid=false;q.points=[point(g,p)];q.at=g.t+4.7;
    };
    switch(s.id){
      case 't_fei':{
        const dead=s.fields.filter(f=>f.dead);
        q.plus=Math.min(.18,dead.length*.018);q.r=100;
        plant(g,b,s,q,dead.length?dead.slice(-3):[aim]);break
      }
      case 't_taowu':
        q.plus=s.posts.filter(v=>!v.broken).length*.035;
        plant(g,b,s,q,[...splash(1),...s.posts.filter(v=>v.broken).slice(-2)]);break;
      case 't_tuo':
        q.repeat=b.hp<=b.hpMax*.5;plant(g,b,s,q,splash());break;
      case 't_qiongqi':
        plant(g,b,s,q,[...rear.filter(u=>s.fed[u.id]>g.t).slice(0,3),aim]);break;
      case 't_lei':
        q.r=78;plant(g,b,s,q,old.wind?.islands||splash());break;
      case 't_hundun':
        q.plus=Object.keys(s.open).length*.04;plant(g,b,s,q,[...splash(1),aim]);break;
      case 't_yong':{
        const wells=s.wells.filter(v=>v.left>0);
        if(wells.length){q.r=108;q.avoid=false;q.water=true;q.points=wells.map(v=>point(g,v));q.at=g.t+4}
        else plant(g,b,s,q,splash());
        break
      }
      case 't_taotie':
        ring(g.heals.find(valid)||aim,124,g.heroic?3:2);break;
      case 'tq_xiqu':
        plant(g,b,s,q,[...splash(),old.ram?.to]);break;
      case 'tq_kunpeng':
        q.r=s.flying?66:104;plant(g,b,s,q,s.flying?[aim]:splash());break;
      case 'tq_xiangliu':
        q.r=68;plant(g,b,s,q,[...s.necks.slice(0,2),aim]);break;
      case 'tq_chen':
        plant(g,b,s,q,splash(1+s.lost.size));break;
      case 'tq_zhurong':
        q.r=75;plant(g,b,s,q,[...g.m7.cores,aim]);break;
      case 'tq_ge':{
        // 旗位在决斗圈的对面，保证两圈不相交。
        const p=pt(b.arena,datan2(b.arena.y-s.duel.y,b.arena.x-s.duel.x),Math.max(300,b.arena.r*.58));
        ring(p,126,g.heroic?4:3);q.skip=s.duel?.id;break
      }
      case 'tq_chiyou':
        q.plus=Math.max(0,3-s.taken.size)*.045;plant(g,b,s,q,[...splash(1),old.fog]);break;
      case 'tq_gonggong':ring(b.arena,175,g.heroic?4:3);break;
    }
    const action=q.water?'进泉雾':q.avoid?'离开红圈':q.need+' 人进金圈';
    khCall(g,'landBeat',q.name+' · '+action);
    a.event=q;a.stats.cast++;
  }
  function resolve(g,b,s,a,q){
    const team=g.party.filter(valid).filter(u=>u.id!==q.skip);
    const on=u=>q.points.some(p=>dist(p,u)<=q.r);
    const n=team.filter(on).length,miss=q.need&&n<q.need;
    let k=.19+.035*a.phase+(g.heroic?.045:0)+(q.plus||0);
    if(s.id==='tq_xiangliu')k+=Math.min(.15,s.necks.length*.055);
    if(s.id==='tq_zhurong')k+=Math.min(.18,g.m7.cores.length*.06);
    if(s.id==='tq_gonggong'&&q.need&&!miss&&s.ph===3)s.pressure=Math.max(0,s.pressure-.018);
    if(miss){a.stats.missed++;k+=.25;khCall(g,'landBreak',q.name+' · 人数不足',-1)}
    for(const u of team){
      const bad=q.avoid&&on(u),dry=q.water&&!on(u);
      if(bad||dry){a.stats.hit++;if(u===g.player)khReviewFault(g,s.id)}
      const extra=bad?.33:dry?.12+.02*Math.min(9,u.thirst||0):0;
      hurt(g,b,u,Math.min(.82,(isTank(g,u)?.58:1)*k+extra),q.name)
    }
    a.event=null;
    if(q.repeat){
      const p=team.find(u=>u===g.player)||team[0];
      if(p)a.event={name:'追鼓',start:g.t,at:g.t+2.6,points:[point(g,p)],r:100,avoid:true,jobs:new Map()}
    }
    if(a.phase>=2&&!q.repeat)a.echo={at:g.t+1.7,name:q.name+'余震',power:a.phase===2?.18:.26};
  }
  // 借用当前机制留下的空间与目标。时钟兜底只在没有冲突指令的空档触发。
  function follow(g,b,s,a,old){
    switch(s.id){
      case 't_fei':return s.rounds>0&&s.rounds%3===1&&g.t>=s.task?.at&&s.lastField!==s.task;
      case 't_taowu':return s.times.length>old.links||!s.post&&!g.r3.spread&&g.t>a.next;
      case 't_tuo':return old.drum&&!s.drum;
      case 't_qiongqi':return old.wave&&!s.wave;
      case 't_lei':return old.wind&&!s.wind;
      case 't_hundun':return old.dig&&!s.dig||!s.dig&&!s.cast&&g.t>a.next;
      case 't_yong':return s.wave&&s.next-g.t<20&&s.next-g.t>14;
      case 't_taotie':return !old.belly&&s.belly||s.phase===2&&!s.drum&&!s.wind&&g.t>a.next;
      case 'tq_xiqu':return old.ram&&!s.ram;
      case 'tq_kunpeng':return old.dive&&!s.dive||s.flying&&!s.shake&&g.t>a.next;
      case 'tq_xiangliu':return old.song&&!s.song;
      case 'tq_chen':return old.back&&!s.back;
      case 'tq_zhurong':return g.m7.cores.length&&s.core<21&&s.core>15;
      case 'tq_ge':return !old.duel&&s.duel;
      case 'tq_chiyou':return old.fog&&!s.fog||!s.fog&&g.t>a.next;
      case 'tq_gonggong':return old.jump&&!s.jump&&!s.wave||old.wave&&!s.wave||!s.ram&&!s.jump&&!s.wave&&!s.roar&&g.t>a.next;
    }
  }
  function advance(g,b,s,a,old){
    const fraction=s.all?s.all.reduce((v,e)=>v+(alive(e)?e.hp:0),0)/s.all.reduce((v,e)=>v+e.hpMax,0):b.hp/b.hpMax;
    a.phase=Math.max(a.phase,fraction<=.33?3:fraction<=.68?2:1);
    if(a.event&&g.t>=a.event.at)resolve(g,b,s,a,a.event);
    if(a.echo&&g.t>=a.echo.at){partyHit(g,b,a.echo.power,a.echo.name);a.echo=null}
    if(!a.event&&g.t>a.rest&&follow(g,b,s,a,old)){
      if(s.id==='t_fei')s.lastField=s.task;
      begin(g,b,s,a,old);a.next=g.t+28;a.rest=g.t+12;
    }
    if(a.heavy&&g.t>=a.heavy.at){
      hurt(g,b,a.heavy.u,.67+.047*a.phase+(g.heroic?.035:0),KH_LAND_BEATS[s.id][2]);
      a.stats.crush++;a.heavy=null
    }
    if(g.t<a.swing||a.heavy||b.stun>0||s.go||s.ram||s.duel||s.jump||s.drum||s.wind||s.dig||s.roar)return;
    const u=g.tanks.find(p=>valid(p)&&p.id===b.target)||g.tanks.find(valid);
    if(!u)return;
    a.heavy={u,at:g.t+2.85};a.swing=g.t+[0,25,22,18][a.phase];
    if(!a.event)khCall(g,'landHeavy',KH_LAND_BEATS[s.id][2]+' · 护住'+u.name)
  }
  function duty(g,b,s,u,q){
    if(!q||!valid(u)||u.id===q.skip||u===g.tank||s.id==='tq_kunpeng'&&s.flying)return 0;
    if(!q.avoid){
      const p=near(u,q.points);
      if(!p||q.water&&(!u.thirst||s.carry[u.id]))return 0;
      if(dist(u,p)<=q.r*.78)return dutyStand(g,u);
      return walk(g,u,p,q.r*.63)
    }
    if(!q.points.some(p=>dist(p,u)<q.r+13))return 0;
    let to=q.jobs.get(u.id);
    if(!to){
      let best=Infinity;
      for(let i=0;i<16;i++){
        const p=point(g,pt(u,i*TAU/16,q.r+41));
        let cost=dist(p,u)+dist(b,p)*.16;
        for(const z of q.points)cost+=8*Math.max(0,q.r+18-dist(p,z));
        if(s.id==='t_fei'&&ydFeiCover(s,p,14,true))cost+=400;
        if(cost<best){best=cost;to=p}
      }
      q.jobs.set(u.id,to)
    }
    return walk(g,u,to,9)
  }
  for(const id of Object.keys(KH_LAND_BEATS)){
    const plan=KH_PLANS[id],prev={...plan};
    plan.init=function(g,b,s){
      prev.init?.(g,b,s);
      if(!g.ks&&g.raid&&(g.dgId==='youdu'||g.dgId==='tianqing'))
        s.landPlan={rest:g.t+3,next:g.t+18,swing:g.t+9,phase:1,stats:{cast:0,hit:0,crush:0,missed:0}}
    };
    plan.tick=function(g,b,s,dt){
      const a=s.landPlan;
      if(!a)return prev.tick?.(g,b,s,dt);
      const {wind,drum,ram,duel,wave,song,back,belly,dive,fog,jump,dig}=s;
      const links=s.times?.length;
      prev.tick?.(g,b,s,dt);
      if(g.bp===s&&b.alive&&g.state==='play')advance(g,b,s,a,{wind,drum,ram,duel,wave,song,back,belly,dive,fog,jump,dig,links});
    };
    plan.task=function(g,b,s,u){return prev.task?.(g,b,s,u)||s.landPlan?.event};
    plan.duty=function(g,b,s,u){
      const q=s.landPlan?.event;
      // 避柱、避浪和水涡优先，平时的逆流站位让给集合。
      if(q&&id==='tq_gonggong'&&!s.ram&&!s.wave&&(!s.eddy||dist(u,s.eddy)>s.eddy.r+8))
        return duty(g,b,s,u,q)||prev.duty?.(g,b,s,u);
      return prev.duty?.(g,b,s,u)||duty(g,b,s,u,q)
    };
    plan.ground=function(c,g,b,s,t){
      prev.ground?.(c,g,b,s,t);
      const a=s.landPlan,q=a?.event;
      if(q)for(const p of q.points){
        const col=q.avoid?'#ff8568':q.water?'#82e4ec':'#ffda7a';
        circle(c,p,q.r,col,q.avoid?'#cf372334':q.water?'#28b5c32d':'#eca62734',2);
        circle(c,p,q.r*clamp((g.t-q.start)/(q.at-q.start),0,1),col,null,1.5);
      }
      if(a?.heavy&&valid(a.heavy.u))bpFootRing(c,a.heavy.u,21,'#ff6045',4,clamp((a.heavy.at-g.t)/2.85,0,1))
    };
    plan.draw=function(c,g,b,s,t){
      prev.draw?.(c,g,b,s,t);
      const a=s.landPlan,q=a?.event;
      if(q)for(const p of q.points){
        const time=Math.max(0,q.at-g.t).toFixed(1),n=q.need?g.party.filter(u=>valid(u)&&u.id!==q.skip&&dist(u,p)<=q.r).length:0;
        label(c,p,q.name+' '+(q.need?n+'/'+q.need+' ':'')+time,q.avoid?'#ffbc9a':'#fff4ae',-q.r*VIEW.z*KY-3);
      }
      if(a?.heavy&&valid(a.heavy.u))label(c,a.heavy.u,KH_LAND_BEATS[id][2]+' '+Math.max(0,a.heavy.at-g.t).toFixed(1),'#ffb393',-49)
    };
  }
})();
