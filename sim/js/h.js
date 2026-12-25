/* 手感量尺。放在 tools/lib.js 后面一起跑。
   feel(ch,{secs,n,seed,drive}) 打一段木桩，记下每一次出手、每一次亮键、空转、资源、爆发。
   drive：best 代打循环（自己也按基础技，爆发好了就开，顺手按折返箭）
          auto 全自动；  none 只开基础自动什么都不按
          glow 只开基础自动，亮了的键（含爆发键的金翼）0.3 秒后按
          ready 基础自动 + 亮的先按，别的输出键好了就按，不攒不等，0.3 秒反应
          sbest 基础自动开着，代打循环每 0.25 秒看一眼，只按非基础技的键 */
const KEYOF=id=>id==='w_execute'?'w_rend':id;
const NODMG=new Set(['w_charge','w_taunt','w_wall','w_reflect','w_mount','w_bash','pl_light','pl_hammer','pl_shield','pl_ward','pl_taunt','pl_corona','pl_dawn',
  'p_mend','p_hot','p_ward','p_purify','p_bloom','p_bell','m_blink','m_counter','m_freeze','h_roll','h_conc','h_trap','r_evade','r_kick']);
const dmgKey=(p,id)=>!!id&&(p.role==='tank'&&(id==='w_bash'&&p.flags.t_bastion||id==='pl_hammer'&&p.flags.khOrange==='paladin0')||!NODMG.has(id)||id==='m_freeze')&&!(id==='p_prayer'&&!p.flags.t_hexflame)&&!(id==='m_ring'&&!p.flags.t_firering)&&!(id==='pl_ground'&&p.flags.t_holyspring);
function dress(cls,ti,{core=1,com=1,gear='T3',lv=40}={}){
  const ch=makeChar(cls,{tree:ti,gear,lv});ch.khOrT={};
  if(core){const a=khOrangeId(cls,ti);ch.eq[ITEM[a].slot]=a;ch.khOrT[a]=core}
  if(com){const b=khOrangeComId(cls);ch.eq[ITEM[b].slot]=b;ch.khOrT[b]=com}
  return ch
}
// 画面上哪些键在亮。和 ui/hud.js 画技能盘的条件逐条对应
function glowMap(g,p){
  const m=new Map(),or=khOrKeys(g,p),aim=g.byId[p.target];
  for(let i=0;i<SK_SLOTS;i++){
    const id=p.sk[i];if(!id)continue;
    const proc=g.khProc&&khProcView(g,id);if(proc)m.set(id,'强化');
    const ex=id==='w_rend'&&khWarExecute(g,p,aim);
    if(ex&&!m.has(id)&&p.res>=khSkillCost(g,p,'w_execute'))m.set(id,khWarSudden(g,p)?'猝死':'斩杀线');
    if(or.swap[id])m.set(id,'变招');else if(or.hot.has(id)||ex&&or.hot.has('w_execute')){if(!m.has(id)||m.get(id)==='斩杀线')m.set(id,'橙装')}
    if(id==='pl_blade'&&khHammerPhase(aim)&&!(p.cds[id]>0)&&p.res>=khSkillCost(g,p,id)&&!m.has(id))m.set(id,'天罚之锤');
  }
  const b=p.sk[SK_SLOTS];if(SK[b]?.burst&&!khBurstLeft(g,p)&&!(p.cds[b]>0))m.set(b,'爆发');
  return m
}
const canPress=(g,p,id)=>{
  if(id===p.sk[SK_SLOTS])return !(p.cds[id]>0);
  const proc=g.khProc&&khReady(g,id),sk=SK[id],ex=id==='w_rend'&&khWarExecute(g,p,g.byId[p.target]);
  if(!proc?.bypass&&p.cds[id]>0&&!khOrKeys(g,p).swap[id])return false;
  // 资源差一点时照样按得下去：基础技占着公共冷却或读条时会排队，排队期间基础自动让路，读条结束后再等 0.7 秒
  const need=khSkillCost(g,p,ex?'w_execute':id);
  if(p.res<need){const wait=Math.max(p.gcd,p.cast?p.cast.dur-p.cast.t:0);
    if(!(p.khBasicGcd&&p.gcd>0&&sk.gcd||p.cast?.khBasic&&(sk.gcd||sk.cast>0))||p.res+(p.resRegen||0)*1.1*(wait+.55)<need)return false}
  if(sk.gcd&&p.gcd>.4&&!p.khBasicGcd)return false;
  if(p.cast&&!p.cast.khBasic&&(sk.gcd||sk.cast>0)&&p.cast.dur-p.cast.t>.4)return false;
  if(sk.range==='melee'){const t=g.byId[p.target];if(!t||dist(p,t)-t.r>p.r+MELEE_R)return false}
  if(id==='h_bite'&&!p.pet)return false;
  return true
};
const BOTAI0=botAI;botAI=function(G,u,dt){if(G.dummyParty&&u!==G.player)return;return BOTAI0(G,u,dt)};
function addParty(g,p,hp){
  g.dummyParty=1;const L=[];
  [['warrior',40,0],['rogue',30,50],['hunter',-160,60],['mage',-160,-60]].forEach(([c,x,y],i)=>{const a=mkHero(g,botSheet(c,40,'seal','木'+i),x,y,false);a.hpMax=Math.round(hp*(i?1.05:1.9));a.hp=a.hpMax;a.flags={};a.role=i?'dps':'tank';a.dummy=1;L.push(a)});
  g.tank=L[0];return L
}
let REC=null;
{const f=releaseSkill;releaseSkill=function(G,u,id,tg,basic,emp){
  if(REC&&u===G.player){const s=u.khOr,big=!!(s&&s.big&&(id==='m_pyro'&&s.key==='mage0'||id==='m_bolt'&&s.key==='mage1'));
    REC.push({t:G.t,id,basic:!!basic,emp:!!emp,big,lit:REC.lit?.has(KEYOF(id))||false,free:id==='w_execute'&&!u.khSpent})}
  return f.apply(this,arguments)}}
let WASTE=0,GAIN=0;
{const f=gainRes;gainRes=function(u,v){if(REC&&u.me9){WASTE+=Math.max(0,u.res+v-u.resMax);GAIN+=v}return f(u,v)}}
function setup(ch,{n=1,secs=180,seed=45119,auto=false,basic=false,stats}={}){
  mobAI=()=>{};
  const g=baseG('field',seed,{auto});g.khBasic=basic;g.calm=0;g.pull=true;g.manual=!auto;
  const p=mkHero(g,stats||charStats(ch),0,0,true);p.me9=1;const es=[];
  for(let i=0;i<n;i++){const e=mkMob(g,i?'tq_panzu':'t_fei',40,i?Math.cos(i*2.1)*45:0,i?Math.sin(i*2.1)*45:0,{face:0});
    e.kind=i?'mob':'boss';e.combat=true;e.hp=e.hpMax=1e10;e.def=Object.assign({},e.def,{prio:undefined});es.push(e)}
  const b=es[0];g.boss=b;p.target=b.id;
  p.x=p.px=CLS[p.cls].auto?.melee?-(b.r+p.r+8):p.cls==='hunter'?-280:-140;if(p.pet)p.pet.x=p.pet.px=p.x-30;
  for(const c of CLS_LIST)g.pb[CLS[c].buff]=secs+30;
  return {g,p,b,es}
}
const pressIdx=(g,p,id)=>{const i=p.sk.indexOf(id);if(i>=0)g.input.press.push(i)};
function feel(ch,o={}){
  const {secs=180,n=1,seed=45119,drive='best',react=.3,gap=.25,burst=true,hurt=0,hurtIv=1.5,hook,mv,back=true,late=0}=o;let gcdEnd=0;
  const {g,p,b,es}=setup(ch,{n,secs,seed,auto:drive==='auto',basic:!['best','auto'].includes(drive),stats:o.stats});
  const F=Math.round(secs/TICK),R={pr:[],burst:[],deadCd:{},deadRes:{},or:{},kind:{},lit:{},litT:{},edge:{},edgeN:0,idle:0,idleRes:0,idleCd:0,idleHold:0,cast:0,gcd:0,hi:0,lo:0,anyLit:0,litDead:0,regW:0,ticks:0,low:0,taken:0};
  REC=[];WASTE=GAIN=0;let ht=hurtIv,prev=new Map(),next=0;const seen={};
  const PT=o.party?addParty(g,p,p.hpMax):null,K=o.party||0;let pt=0,pw=0,ps=0;R.low1=1;R.hpSum=0;R.dead=0;
  const lastEdge={};
  for(let i=0;i<F&&p.alive;i++){
    for(const e of es)e.hp=Math.round(e.hpMax*(1-i/F));
    const now=o.noglow?new Map():glowMap(g,p);REC.lit=now;
    for(const id of now.keys())if(!prev.has(id)){seen[id]=g.t;if(g.t>.1){const k=id===p.sk[SK_SLOTS]?'爆发':now.get(id);R.edge[id]=(R.edge[id]||0)+1;R.kind[k]=(R.kind[k]||0)+1;if(k!=='爆发')R.edgeN++}}
    for(const id of prev.keys())if(!now.has(id))delete seen[id];
    prev=now;let lit=false;
    for(const [id,k] of now){R.litT[id]=(R.litT[id]||0)+1;if(k!=='爆发'){lit=true;
      const proc=g.khProc&&khReady(g,id),sw=khOrKeys(g,p).swap[id],ex=id==='w_rend'&&khWarExecute(g,p,b);
      if(!proc?.bypass&&!sw&&(p.cds[id]||0)>.05)R.deadCd[id]=(R.deadCd[id]||0)+1;
      else if(p.res<khSkillCost(g,p,ex?'w_execute':id))R.deadRes[id]=(R.deadRes[id]||0)+1}}
    if(lit)R.anyLit++;
    const bid=p.sk[SK_SLOTS];
    if(drive==='best'){
      soloAI(g,p,TICK);g.input.mx=p.mx;g.input.my=p.my;
      if(burst&&g.t>1&&!(p.cds[bid]>0))g.input.press.push(SK_SLOTS);
      if(back&&p.cls==='hunter'&&p.khOrC&&khHunBackOn(g,p.khOrC)&&g.t-p.khOrC.at>.35)pressIdx(g,p,'h_quick');
    }else if(drive==='glow'||drive==='ready'){
      g.input.mx=g.input.my=0;
      if(p.gcd>0)gcdEnd=g.t;
      if(g.t>=next&&(!late||p.gcd<=0&&g.t-gcdEnd>=late)){
        const L=[...now.keys()].filter(id=>g.t-(seen[id]??g.t)>=react&&(burst||id!==bid)&&canPress(g,p,id)&&!(p.queue&&p.queue.id===id));
        let id=L.find(x=>x===bid)||L[0];
        if(!id&&drive==='ready'){
          const cand=p.sk.slice(1,SK_SLOTS).filter(x=>dmgKey(p,x)&&canPress(g,p,x)&&(p.cds[x]||0)<=0&&!(x==='m_freeze'&&n<2)&&!(x==='r_exec'&&(p.cp||0)<4)&&!(x==='pl_judge'&&(hasBuff(b,'seal')?.n||0)<3&&p.flags.seal)
            &&!(x==='r_poison'&&(hasBuff(b,'poison',p.id)?.t>3&&(hasBuff(b,'poison',p.id)?.n||1)>=t2pcap(p)))&&!(x==='w_tear'&&hasBuff(b,'w_tear',p.id)?.t>1)&&!(x==='p_soulburn'&&!(hasBuff(b,'sear',p.id)&&hasBuff(b,'drain',p.id)))&&!(x==='p_drain'&&hasBuff(b,'drain',p.id)?.t>1)&&!(x==='h_rain'&&n<2&&p.res<80)&&!(x==='w_quake'&&n<2&&!p.flags.t_tripquake&&p.res<78));
          cand.sort((a,c)=>(skv(p,c,'cd')||0)-(skv(p,a,'cd')||0));
          id=cand.find(x=>!(p.queue&&p.queue.id===x));
          if(id){seen['c'+id]??=g.t;if(g.t-seen['c'+id]<react)id=null;else delete seen['c'+id]}
        }
        if(!id&&drive==='ready'&&p.role==='heal'){
          let l=1,h=0;for(const a of g.party)if(a.alive){const v=a.hp/a.hpMax;l=Math.min(l,v);if(v<.8)h++}
          const w=h>=3?['p_bloom','p_prayer','pl_dawn','pl_corona','p_mend','pl_light']:l<.9?['p_ward','pl_ground','p_hot','p_mend','pl_light']:[];
          id=w.find(x=>p.sk.includes(x)&&canPress(g,p,x)&&!(p.cds[x]>0)&&!(p.queue&&p.queue.id===x)&&!(x==='p_hot'&&g.party.every(a=>a.hp/a.hpMax>l+.01||hasBuff(a,'hot'))));
          if(id){seen['c'+id]??=g.t;if(g.t-seen['c'+id]<react)id=null;else delete seen['c'+id]}
        }
        if(id){g.input.press.push(p.sk.indexOf(id));next=g.t+gap}
      }
    }
    if(mv)mv(g,p,b,i);
    if(hook)hook(g,p,b,i);
    if(hurt&&(ht-=TICK)<=0){ht+=hurtIv;for(const e of es)if(p.alive)dealDmg(g,e,p,hurt/(e.pow*e.dmgK),{melee:1,phys:1})}
    if(PT){pt+=TICK;pw+=TICK;ps+=TICK;
      if(pt>=1.5){pt-=1.5;if(PT[0].alive)dealDmg(g,b,PT[0],PT[0].hpMax*.07*K,{raw:1})}
      if(pw>=12){pw-=12;for(const a of g.party)if(a.alive)dealDmg(g,b,a,a.hpMax*.3*K,{raw:1})}
      if(ps>=5){ps-=5;const a=PT[1+Math.floor(i/150)%3];if(a.alive)dealDmg(g,b,a,a.hpMax*.3*K,{raw:1})}
      let l=1;for(const a of g.party){if(!a.alive){R.dead++;a.alive=true;a.hp=Math.round(a.hpMax*.6);a.act=''}l=Math.min(l,a.hp/a.hpMax);R.hpSum+=a.hp/a.hpMax/g.party.length}R.low1=Math.min(R.low1,l)}
    if(p.res>=p.resMax-1e-6&&p.resRegen)R.regW+=p.resRegen*TICK*1.1;
    tickG(g);
    for(const e of g.ev){
      if(e.k==='khBurst'&&e.u===p.id){R.burst.push(g.t);REC.push({t:g.t,id:bid,burst:1})}
      else if(e.k==='khOr'&&e.u===p.id){R.or[e.kind]=(R.or[e.kind]||0)+1;if(e.kind==='return')REC.push({t:g.t,id:'h_quick',back:1,lit:true})}
      else if(e.k==='t2'&&e.e==='warsudden'&&e.u===p.id)R.or[p.khSuddenOr===p.khSuddenUntil?'必亮猝死':'几率猝死']=(R.or[p.khSuddenOr===p.khSuddenUntil?'必亮猝死':'几率猝死']||0)+1;
      else if(e.k==='dmg'&&e.t===p.id)R.taken+=e.v;
    }
    g.ev.length=0;R.ticks++;
    if(p.cast)R.cast++;else if(p.gcd>1e-6)R.gcd++;
    else{
      R.idle++;let res=false,hold=false;
      for(let k=0;k<SK_SLOTS;k++){const id=p.sk[k];if(!id||!dmgKey(p,id)||(p.cds[id]||0)>1e-6)continue;
        if(id==='r_exec'&&!(p.cp>0))continue;
        if(p.res<khSkillCost(g,p,id==='w_rend'&&khWarExecute(g,p,b)?'w_execute':id))res=true;else hold=true}
      if(hold)R.idleHold++;else if(res)R.idleRes++;else R.idleCd++;
    }
    if(p.res>=p.resMax*.95)R.hi++;if(p.res<=p.resMax*.12)R.lo++;
  }
  R.pr=REC.filter(e=>e.t>=0);REC=null;R.secs=g.t;R.dps=p.dmg/g.t;R.heal=p.heal/g.t;R.waste=WASTE;R.gain=GAIN;R.g=g;R.p=p;R.b=b;R.alive=p.alive;R.abs=0;
  return R
}
const BASEOF=cls=>CLS[cls].sk[0];
// 汇总：每分钟按键、有意义的、按键分布、集中度……
function digest(ch,R,cls){
  const base=BASEOF(cls),min=R.secs/60,keys={},mean={},n=R.pr.length;let m=0,off=0,lit=0;
  for(const e of R.pr){const k=KEYOF(e.id);keys[k]=(keys[k]||0)+1;const plain=k===base&&!e.emp&&!e.big;if(!plain){m++;mean[k]=(mean[k]||0)+1}if(!SK[k].gcd)off++;if(e.lit||e.emp||e.big)lit++}
  const H=o=>{const t=Object.values(o).reduce((a,c)=>a+c,0);let h=0;for(const v of Object.values(o))h-=v/t*Math.log(v/t);return t?Math.exp(h):0};
  const top=o=>{const t=Object.values(o).reduce((a,c)=>a+c,0),e=Object.entries(o).sort((a,b)=>b[1]-a[1])[0];return e?[e[0],e[1]/t]:['',0]};
  return {apm:n/min,mpm:m/min,off:off/min,litPress:lit/min,keys,mean,eff:H(keys),effM:H(mean),top:top(keys),topM:top(mean),
    idle:R.idle/R.ticks,idleRes:R.idleRes/R.ticks,idleCd:R.idleCd/R.ticks,idleHold:R.idleHold/R.ticks,cast:R.cast/R.ticks,gcd:R.gcd/R.ticks,
    edge:R.edgeN/min,anyLit:R.anyLit/R.ticks,hi:R.hi/R.ticks,lo:R.lo/R.ticks,dps:R.dps}
}
const avgO=(L)=>{const o={};for(const k in L[0]){if(typeof L[0][k]==='number')o[k]=L.reduce((a,x)=>a+x[k],0)/L.length;else if(k==='keys'||k==='mean'){const q={};for(const x of L)for(const j in x[k])q[j]=(q[j]||0)+x[k][j]/L.length;o[k]=q}}return o};
const tvd=(a,b)=>{const A=Object.values(a).reduce((x,y)=>x+y,0)||1,B=Object.values(b).reduce((x,y)=>x+y,0)||1;let d=0;for(const k of new Set([...Object.keys(a),...Object.keys(b)]))d+=Math.abs((a[k]||0)/A-(b[k]||0)/B);return d/2};
const nm=(id,f={})=>khBarName(id,SK[id],f);
