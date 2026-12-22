// 自主开团优先会内真实成员，十人团最后一两席可邀请同阵营外援。筹备阶段不改装备、天赋、忠诚度或主随机数。
// 个人底子随世界编号固定，出勤和带团积累有限经验。任命本身不提高战斗属性。
function khAutoApt(W,p,m){
  const rng=socR(W.seed,p.i,24011),skill=p.skill??socSkill0(W.seed,p.i,p.p);
  const ran=clamp(m?.autoRuns||0,0,24),led=clamp(m?.autoLed||0,0,16);
  const v=khLifeTrait(p);
  // 领导、战术、公正、责任、人缘
  const bias=({
    vet:  [12,12,  2, 8,  2], help: [ 5, 2, 16,12, 13], chat: [ 8,-4,  0, 1, 18],
    new:  [-8,-9,  4, 0,  2], lurk: [-7, 3,  1, 6, -8], trade:[ 3, 1,-10, 2,  0],
    show: [ 4, 0, -8,-3,  4], moan: [-2,-3, -6,-9,-10], chill:[-4, 0,  8, 0,  3]
  })[v]||[0,0,0,0,0];
  const score=(i,n)=>clamp(Math.round(n+bias[i]+(m?.khDrill?.[i]||0)*4+(rng()-.5)*24),0,100);
  return {
    command:score(0,31+skill*37+led*.85+ran*.2),
    tactics:score(1,18+skill*61+ran*.48+led*.3),
    fair:score(2,58+skill*9),
    duty:score(3,35+skill*22+(p.act??.6)*19+ran*.3),
    pop:score(4,48+skill*12+led*.5)
  };
}
function khAutoAvailable(W,g,t){
  if(!g||!W||!Number.isFinite(t))return [];
  const owner=CH?.guild===g?CH:SAVE.chars.find(c=>c.guild===g);
  if(!owner)return [];
  const d=socDayN(t),seen=new Set(),list=[];
  for(const m of g.mem){
    const p=W.P[m.i];
    if(!p||p.i!==m.i||seen.has(m.i)||p.f!==owner.fac||!TREE[p.c]||!SOC_SCHED[p.s])continue;
    if(g.auto?.busy?.[t]?.includes(m.i)||m.j>d||m.t>t||khLifeTrust(m)<36||!socOnline(W,p,t))continue;
    seen.add(m.i);list.push({p,m,lv:socLv(W,p,t)});
  }
  return list;
}
function khAutoTeam(W,g,dg,t,R){
  const D=DUNGEON[dg];
  if(!D)return {team:[],lead:null,why:'副本暂不可用'};
  const raid=!!D.raid,need=raid?2:1,min=D.min||D.lv;
  const rows=khAutoAvailable(W,g,t).filter(x=>x.lv>=min);
  if(!rows.length)return {team:[],lead:null,why:'暂无可出勤的 '+min+' 级以上成员'};
  // 指定团长优先带自己的团；缺席时由副会长或有经验的在线成员接手。
  const staff=raid?'captain':'mentor';
  let lead=null,best=-Infinity;
  for(const row of rows){
    const {p,m}=row,a=khAutoApt(W,p,m),post=m.office;
    row.apt=a;
    const weight=post===staff?200:post==='vice'?100:post==='trial'?-18:post==='elite'?4:0;
    const value=weight+.37*a.command+.3*a.tactics+.19*a.duty+.09*a.pop+.05*khLifeTrust(m)+R()*5;
    if(value>best){best=value;lead={p,m,...a}}
  }
  // 对每个候选人只做一次“选或不选”，同时比较所有合法分工。十人团最多 63 种
  // (坦克数、治疗数、输出数) 状态，避免枚举阵容，亦不让圣骑士抢掉唯一治疗位。
  const max=[need,need,3*need],roles=['tank','heal','dps'];
  const stride=[1,need+1,(need+1)**2],size=stride[2]*(3*need+1);
  const dp=Array(size);dp[0]={value:0};
  const drops=socBosses(dg).flatMap(b=>DROP[b]||[]);
  for(const {p,m,lv,apt} of rows){
    const style=khLifeTrait(p),office=m.office;
    const link=g.khBonds?.[khBondKey(p.i,lead.p.i)]?.[0]||0;
    const affinity=Math.min(10,link)*(style==='lurk'?1.2:.72);
    let prefer=raid?(style==='vet'?5:style==='new'?-2:0):(style==='help'||style==='new'?5:0);
    if(style==='trade'||style==='show'){
      const who={cls:p.c,lv,eq:p.kit?.eq||{}};
      prefer=drops.some(x=>{
        const it=ITEM[x.id];if(!it||!canUse(p.c,it))return false;
        const slot=khEquipSlot(who,it);
        return khCanSlot(who,it,slot)&&itemScore(it,who)>itemScore(ITEM[who.eq[slot]],who);
      })?6:-5;
    }
    const il=p.kit?.eq?khGuildIl(p.kit.eq):lv;
    const fit=raid?clamp((il-D.lv)*.6,-9,8):Math.max(-8,-Math.abs(lv-D.lv)*.5);
    const rank=office==='elite'?(raid?7:3):office==='trial'?(raid?-4:-2):0;
    const value=(lead.p===p?500:0)+fit+rank+prefer+affinity+.12*khLifeTrust(m)+
      .09*apt.duty+(raid?.14:.04)*apt.tactics+R()*10;
    const base=botTree(p.c,p.n);
    const specs=roles.map(r=>khChatSpec(p,r));
    for(let j=size-1;j>=0;j--){
      const prev=dp[j];if(!prev)continue;
      for(let k=0;k<3;k++){
        const tree=specs[k];
        if(tree<0||Math.floor(j/stride[k])%(max[k]+1)===max[k])continue;
        const idx=j+stride[k],score=prev.value+value+(tree===base?5:0);
        if(dp[idx]&&dp[idx].value>=score)continue;
        dp[idx]={value:score,prev,p,m,lv,k,tree};
      }
    }
  }
  // 缺人也要给出真实缺口。先最大化已就位人数，再优先填坦、奶，最后比较配合。
  let at=size-1;
  if(!dp[at]){
    let maxValue=-Infinity;
    for(let j=0;j<size;j++)if(dp[j]){
      const dps=Math.floor(j/stride[2]),support=j%stride[1]+Math.floor(j/stride[1])%stride[1];
      const score=10000*(support+dps)+1000*support+dp[j].value;
      if(score>maxValue){maxValue=score;at=j}
    }
  }
  const team=[],missing=max.slice();
  for(let r=dp[at];r.prev;r=r.prev){
    const {p,m,lv,k,tree}=r;
    team.push({p,m,lv,role:roles[k],tree,practice:0});missing[k]--;
  }
  if(raid&&team.length>=8&&team.length<10){
    const fac=lead.p.f,names=new Set(team.map(u=>u.p.n));
    const bench=W.P.filter(p=>p.f===fac&&!names.has(p.n)&&p.n!==CH?.name&&!socInMyGuilds(p.i)&&
      !guildCooling(g,p.i,t)&&!g.auto?.busy?.[t]?.includes(p.i)&&socLv(W,p,t)>=LV_CAP&&socOnline(W,p,t));
    // 联合检查剩余职责，避免多专精成员顶了另一位的唯一可用位置。
    const jobs=missing.flatMap((n,j)=>Array(n).fill(j));
    const pick=(k,used)=>{
      if(k===jobs.length)return true;
      const role=roles[jobs[k]];
      for(const p of bench){
        const tree=khChatSpec(p,role);
        if(tree<0||used.has(p.i))continue;
        used.add(p.i);
        if(pick(k+1,used)){
          team.push({p,m:{i:p.i},lv:LV_CAP,guest:true,role,tree,practice:0,eq:socEq(p,LV_CAP)});
          missing[jobs[k]]--;return true;
        }
        used.delete(p.i);
      }
      return false;
    };
    pick(0,new Set());
  }
  team.sort((a,b)=>roles.indexOf(a.role)-roles.indexOf(b.role)||a.p.i-b.p.i);
  const lack=missing.map((n,j)=>n?n+' 名'+ROLE_N[roles[j]]:'').filter(Boolean);
  const why=lack.length?'到位 '+team.length+'/'+need*5+'，缺'+lack.join('、'):'';
  return {team,lead,why};
}

