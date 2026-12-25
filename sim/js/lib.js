// —— 公用：木桩、群怪、A/B 对照 ——
loadGame();
const SPEC=[];for(const c of CLS_LIST)TREE[c].forEach((t,i)=>SPEC.push({cls:c,ti:i,n:CLS[c].n+'·'+t.n,role:t.role||'dps'}));
const ROT0=mobAI;
function mk(cls,ti,gear='T3',lv=40){const ch=makeChar(cls,{tree:ti,gear,lv});return ch}
/* mode: manual（AI 代按、能触发主修强化） / auto（全自动） / basic（只基础自动，不按别的） / basicB（基础自动+爆发好了就按） */
function sim(ch,{n=1,secs=60,seed=45119,mode='manual',hurt=0,hurtIv=1.5,mobs=false,boss='t_fei',rad=45,hpFrac=true,stats,onTick,move=false,buffs=true,kind='field'}={}){
  mobAI=()=>{};
  const ps=stats||charStats(ch);
  const g=baseG(kind,seed,{auto:mode==='auto'});g.khBasic=mode==='basic'||mode==='basicB';g.calm=0;g.pull=true;g.manual=mode!=='auto';
  const p=mkHero(g,ps,0,0,true);const es=[];
  for(let i=0;i<n;i++){const isB=i===0&&!mobs;const e=mkMob(g,isB?boss:'tq_panzu',40,i?Math.cos(i*2.1)*rad:0,i?Math.sin(i*2.1)*rad:0,{face:0});
    e.kind=isB?'boss':'mob';e.combat=true;e.hp=e.hpMax=1e10;e.def=Object.assign({},e.def,{prio:undefined});es.push(e)}
  const b=es[0];if(b.kind==='boss')g.boss=b;p.target=b.id;
  p.x=p.px=CLS[p.cls].auto?.melee?-(b.r+p.r+8):p.cls==='hunter'?-280:-140;if(p.pet)p.pet.x=p.pet.px=p.x-30;
  if(buffs)for(const c of CLS_LIST)g.pb[CLS[c].buff]=secs+30;
  const frames=Math.round(secs/TICK),casts={},ev0={},bySk={},M={dmg:0,heal:0,abs:0,taken:0,miss:0,crit:0,hits:0,low:0,nan:0,offers:0};let ht=hurtIv,maxBuff=0,err=null;
  const start={hp:p.hp};
  for(let i=0;i<frames;i++){
    if(hpFrac)for(const e of es)e.hp=Math.round(e.hpMax*(1-i/frames));
    if(mode==='manual'){soloAI(g,p,TICK);if(g.t>1&&!(p.cds[p.sk[SK_SLOTS]]>0))g.input.press.push(SK_SLOTS);g.input.mx=p.mx;g.input.my=p.my}
    if(mode==='basicB'&&g.t>1&&!(p.cds[p.sk[SK_SLOTS]]>0))g.input.press.push(SK_SLOTS);
    if(hurt&&(ht-=TICK)<=0){ht+=hurtIv;for(const e of es)if(p.alive)dealDmg(g,e,p,hurt/ (e.pow*e.dmgK),{melee:1,phys:1})}
    if(onTick)onTick(g,p,b,i);
    try{tickG(g)}catch(e){err=e;break}
    if(!Number.isFinite(p.hp)||!Number.isFinite(p.res)||p.res<-1e-6||p.res>p.resMax+1e-6||!Number.isFinite(p.x)||!Number.isFinite(p.shield)||p.shield<0)M.nan++;
    maxBuff=Math.max(maxBuff,p.buffs.length+b.buffs.length);
    if(p.resMax&&p.res<p.resMax*.1)M.low+=TICK;
    for(const e of g.ev){ev0[e.k]=(ev0[e.k]||0)+1;
      if(e.k==='sk'&&e.u===p.id)casts[e.id]=(casts[e.id]||0)+1;
      if(e.k==='dmg'&&e.s===p.id){M.hits++;if(e.crit)M.crit++}
      if(e.k==='dmg'&&e.t===p.id)M.taken+=e.v+(e.abs||0);
      if(e.k==='miss'&&e.t===p.id)M.miss++;
      if(e.k==='khProc'&&e.u===p.id)M.offers++}
    g.ev.length=0;
    if(hurt&&p.alive&&p.hp<p.hpMax*.5&&!p.t2dead){}
    if(!p.alive)break;
  }
  M.dmg=p.dmg;M.heal=p.heal;M.secs=g.t;M.dps=p.dmg/g.t;M.end=p.hp;
  return {M,casts,ev:ev0,g,p,b,es,err,maxBuff};
}
const SEEDS=n=>Array.from({length:n},(_,i)=>45119+1911*i);
function avg(ch,o={},runs=4){let d=0,h=0,t=0,low=0,ab=0,n=0,cr=0,hi=0;const c={};for(const s of SEEDS(runs)){const r=sim(ch,Object.assign({},o,{seed:s}));if(r.err)throw r.err;d+=r.M.dmg/r.M.secs;h+=r.M.heal/r.M.secs;t+=r.M.taken/r.M.secs;low+=r.M.low/r.M.secs;cr+=r.M.crit;hi+=r.M.hits;n++;for(const k in r.casts)c[k]=(c[k]||0)+r.casts[k]}
  for(const k in c)c[k]=+(c[k]/n).toFixed(1);return {dps:d/n,hps:h/n,tps:t/n,low:low/n,crit:hi?cr/hi:0,casts:c}}
/* —— 新规则试跑：第三层起只能点一系 —— */
const talCan_old=talCan;
const talRuleLock_new=(ch,t)=>(t.row||0)>=2&&Object.keys(ch.tal).some(k=>ch.tal[k]>0&&TAL[k]&&TAL[k].cls===ch.cls&&TAL[k].tree!==t.tree&&(TAL[k].row||0)>=2);
let RULE=0;talCan=function(ch,id){const t=TAL[id];if(RULE&&t&&talRuleLock_new(ch,t))return false;return talCan_old(ch,id)};
const thirdOf=(c,ti)=>[0,1,2].find(j=>j!==ti&&j!==botSub(c,ti));
function build(cls,ti,gear,rule,sub){RULE=rule;const ch=makeChar(cls,{tree:ti,gear});ch.tal={};delete ch.khMain;delete ch.otherBar;ch.bar=CLS[cls].sk.concat('');
  const a=sub??botSub(cls,ti),b=[0,1,2].find(j=>j!==ti&&j!==a);for(const j of rule?[ti,a,b]:[ti,a])for(const t of TREE[cls][j].t)for(let i=0;i<t.max;i++)if(!talAdd(ch,t.id))break;khMainSet(ch,ti);return ch}
const trees=ch=>[0,1,2].map(j=>talSpent(ch,j)).join('/');
