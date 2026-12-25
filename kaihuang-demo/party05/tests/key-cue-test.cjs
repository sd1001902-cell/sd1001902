'use strict';
// node tests/key-cue-test.cjs [index.html]。亮键教不教得对、按不按得动，以及跟着改的几条手感规则。只用临时角色和木桩。
const {readFileSync}=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const file=process.argv[2]||'index.html';
const raw=readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)?.[1];
assert(raw,'找不到 05 版程序');
function run(){
  const {ok,equal:eq,deepEqual:same}=assert;
  const near=(a,b,why,e=1e-6)=>ok(Math.abs(a-b)<=e,why+'：'+a+' 应为 '+b);
  mobAI=()=>{};
  function hero(cls,ti){
    const ch=newChar('seal','human',cls,'试键');ch.lv=LV_CAP;lvLearn(ch);
    for(const b of botTrees(cls,ti))for(const t of TREE[cls][b].t)while(talAdd(ch,t.id)){}
    ok(khMainSet(ch,ti));return ch
  }
  const sheets={},sheet=(cls,ti)=>sheets[cls+ti]||(sheets[cls+ti]=charStats(hero(cls,ti)));
  // 一只首领木桩，不暴击，不带橙装
  function scene(cls,ti,{kind='field',boss=true,core=0,com=0}={}){
    const st=sheet(cls,ti),flags={...st.flags};
    if(core){flags.khOrange=cls+ti;flags.khOrT=core}
    if(com){flags.khOrCom=cls;flags.khOrComT=com}
    const g=G=baseG(kind,45119,{auto:false});g.khBasic=true;g.calm=0;g.pull=true;g.rnd=()=>.999;
    const p=mkHero(g,{...st,flags,sk:st.sk.slice()},0,0,true),b=mkMob(g,'t_fei',40,50,0,{face:0});
    b.kind=boss?'boss':'mob';b.combat=true;b.hp=b.hpMax=1e8;b.abil=[];if(boss)g.boss=b;p.target=b.id;p.res=p.resMax;
    return {g,p,b,hot:()=>khOrKeys(g,p).hot,
      go(sec){for(let i=Math.round(sec/TICK);i-->0;){p.autoT=99;g.calm=0;tickG(g)}}}
  }

  // —— 刺客：满点收尾，没满补毒，影步好了就影步。没橙装的人也亮 ——
  for(const ti of [0,1,2]){
    const {g,p,b,hot}=scene('rogue',ti);
    p.cp=5;ok(hot().has('r_exec')&&!hot().has('r_poison'));
    p.cp=3;ok(!hot().has('r_exec')&&hot().has('r_poison'));
    addBuff(b,'poison',12,{by:p.id,n:t2pcap(p),dps:1,acc:0});ok(!hot().has('r_poison'),'毒叠满就不催');
    hasBuff(b,'poison',p.id).t=1.5;ok(hot().has('r_poison'),'快断了再催');
    if(p.sk.includes('r_step')){ok(hot().has('r_step'));p.cds.r_step=3;ok(!hot().has('r_step'));p.cds.r_step=0;
      if(ti!==1){addBuff(p,'shcrit',4);ok(!hot().has('r_step'),'影袭还在就不催')}}
    // 能量不够：键不亮，基础自动先攒着
    p.cp=5;p.res=khSkillCost(g,p,'r_exec')-1;ok(!hot().has('r_exec'));
    ok(!khBasicReady(g,p,'r_cut',b.id),'攒处决');
    p.res=khSkillCost(g,p,'r_exec')+khSkillCost(g,p,'r_cut');ok(khBasicReady(g,p,'r_cut',b.id),'两样都够就接着打');
    p.sk[p.sk.indexOf('r_exec')]='';p.res=khSkillCost(g,p,'r_cut');ok(khBasicReady(g,p,'r_cut',b.id),'没带处决不等');
    p.target=0;eq(hot().size,0,'没有目标不亮');
  }
  {const {g,p,hot}=scene('rogue',2);p.cp=5;g.kind='arena';eq(hot().size,0,'对战不提示')}
  // —— 游猎、咒 ——
  {const {p,hot}=scene('hunter',2);for(const id of ['h_quick','h_bomb'])if(p.sk.includes(id)){ok(hot().has(id),id);p.cds[id]=2;ok(!hot().has(id),id)}}
  for(const ti of [0,1])eq(scene('hunter',ti).hot().size,0,'另外两系照旧');
  {
    const {g,p,b,hot}=scene('priest',2,{com:1});g.t=9;ok(hot().has('p_drain'));addBuff(b,'drain',6,{by:p.id,dps:1,acc:0});ok(!hot().has('p_drain'));
    khOrTick(g);p.khOrC.until=g.t+9;const h=[...hot()];ok(h.includes('p_smite'));ok(!h.includes('p_mend')&&!h.includes('p_hot'),'静心不催输出去奶人');
    // 亮着的强化差一点法力，在熄掉之前攒得够才让基础技停手
    const a={info:{id:'p_drain'},until:g.t+8};const was=khReady;khReady=(q,id)=>id==='p_drain'?a:null;
    p.res=khSkillCost(g,p,'p_drain')+khSkillCost(g,p,'p_smite')-1;p.resRegen=9;eq(khSaveFor(g,p,['p_drain'],'p_smite'),true);
    p.res=0;p.resRegen=0;eq(khSaveFor(g,p,['p_drain'],'p_smite'),false,'攒不够就别等');khReady=was
  }
  // —— 亮着按不按得动 ——
  {
    const {g,p}=scene('hunter',0),id='h_aim';
    ok(khKeyLive(g,p,id,null,null));p.cds[id]=2;ok(!khKeyLive(g,p,id,null,null));ok(khKeyLive(g,p,id,{bypass:true},null),'无视冷却的强化照样能按');
    p.cds[id]=0;p.res=0;ok(!khKeyLive(g,p,id,null,null));ok(khKeyLive(g,p,id,null,{n:'变招'}),'变招自己管冷却和资源')
  }
  // —— 影返：对首领两次影步至少隔 4 秒，小怪和对战不限 ——
  for(const [boss,kind,left] of [[true,'field',3],[false,'field',0],[true,'arena',0]]){
    const {g,p,b}=scene('rogue',2,{boss,kind});
    if(!p.flags.t_shadowloop)continue;
    g.t=20;p.khStepAt=19;p.cds.r_step=5;for(let i=0;i<9;i++)khStepSoon(g,p,b);
    near(p.cds.r_step,left,(boss?'首领 ':'小怪 ')+kind);
    p.cds.r_step=1;khStepSoon(g,p,b);ok(p.cds.r_step<=1,'只会变快，不会变慢')
  }
  // —— 守誓的裁决：更勤更轻，只管玩家自己的野外和副本 ——
  {
    const hit=(ti,kind,who)=>{const {g,p,b}=scene('paladin',ti,{kind}),u=who?mkHero(g,sheet('paladin',ti),0,0,false):p;u.target=b.id;g.rnd=()=>.999;
      const was=b.hp;releaseSkill(g,u,'pl_strike',b,false);return [was-b.hp,khOrCd(g,u,'pl_strike'),khSkillCost(g,u,'pl_strike')]};
    const old=hit(0,'arena'),me=hit(0,'field'),bot=hit(0,'field',1),ret=hit(2,'field');
    near(old[1],2,'对战冷却');near(me[1],1.4,'冷却');near(bot[1],2,'队友照旧');near(ret[1],2,'惩戒照旧');
    near(me[2],Math.round(old[2]*.7),'法力',1);
    near(me[0]/bot[0],KH_QUICK.k*khPathPower({cls:'paladin',lv:40},0).dmg,'每下七成',1e-2);near(KH_QUICK.k*2,2-KH_QUICK.cut,'少的冷却和轻的伤害对得上')
  }
  // —— 牧师救人：自动读的圣击让路，只剩一口气的放完 ——
  for(const ti of [0,1,2]){
    const start=()=>{const S=scene('priest',ti),{g,p,b}=S;p.hp=p.hpMax*.4;p.cds.p_smite=0;eq(castSk(g,p,'p_smite',false,true),'ok');ok(p.cast?.khBasic);p.gcd=0;return S};
    let {g,p}=start();
    const id=p.sk.includes('p_ward')?'p_ward':p.sk.find(k=>k&&SK[k].tg==='ally'&&!SK[k].burst);
    if(!id)continue;
    castSk(g,p,id,true);
    if(ti===2)ok(p.cast?.khBasic&&p.queue?.id===id,'输出主修照旧排队');else ok(!p.cast?.khBasic&&!p.queue&&g.ev.some(e=>e.k==='sk'&&e.id===id&&e.u===p.id),'立刻放出');
    if(ti===2)continue;
    ({g,p}=start());p.cast.t=p.cast.dur-.2;castSk(g,p,id,true);ok(p.cast?.khBasic&&p.queue?.id===id,'最后一口气照样放完');
    ({g,p}=start());p.res=0;castSk(g,p,id,true);ok(p.cast?.khBasic,'放不出来就别打断自己');
    ({g,p}=start());p.gcd=.6;castSk(g,p,id,true);ok(!p.cast&&p.queue?.id===id,'公共冷却里先排上');near(p.queue.t,1.3,'只等公共冷却',1e-6)
  }
  // —— 巨型冰刺刚亮的两秒留给玩家 ——
  {
    const {g,p,b,go}=scene('mage',1,{core:1});go(.1);p.khOr.n=KH_MG.lances;go(TICK*2);
    ok(!khBasicReady(g,p,'m_bolt',b.id),'先留着');g.t+=KH_MG.wait+.05;ok(khBasicReady(g,p,'m_bolt',b.id),'等不到再替他放')
  }
  // —— 平板上技能盘收小，手机不变 ——
  {
    const at=(w,h)=>{CSSW=w;CSSH=h;const k=Math.min(h/400,w/640);LW=w/k;LH=h/k;hudLayout();return HUD.btn.concat([HUD.buff,HUD.cyc,HUD.pot]).map(q=>({x:q.x*k,y:q.y*k,r:q.r*k}))};
    const far=L=>Math.max(...L.slice(0,8).map(q=>Math.hypot(q.x-L[0].x,q.y-L[0].y)));
    const phone=at(844,390),pad=at(1180,820);
    near(phone[0].r,32*.975,'手机不变',.01);ok(far(pad)/far(phone)<1.45&&pad[0].r>phone[0].r,'平板最多大三成半');
    for(const L of [phone,pad,at(667,375),at(1366,1024)]){
      for(const q of L)ok(q.x-q.r>=0&&q.x+q.r<=CSSW&&q.y-q.r>=0&&q.y+q.r<=CSSH,'出了屏幕');
      L.forEach((a,i)=>L.forEach((c,j)=>{if(j>i)ok(Math.hypot(a.x-c.x,a.y-c.y)>=a.r+c.r-1,'两个键叠在一起')}))
    }
  }
  // —— 装备评分按主修实测权重，电脑队友照旧 ——
  {
    const base=Object.values(ITEM).find(i=>i.slot==='ring'&&i.lv>=40&&!i.khOrange&&i.green),piece=(k,v)=>({...base,id:'zz',green:{[k]:v}});
    const s=(ch,k)=>itemScore(piece(k,100),ch)-itemScore(piece(k,0),ch);
    const mage=hero('mage',1),war=hero('warrior',1),tank=hero('warrior',0);
    near(s(mage,'pen'),0,'法师不要破甲');ok(s(war,'pen')>80);ok(s(mage,'mastery')>2*s(mage,'crit'),'冰法精通胜过暴击');
    near(s(tank,'mastery'),49,'坦克照旧');near(s({cls:'mage',role:'dps'},'mastery'),49,'电脑队友照旧')
  }
}
new vm.Script(raw.replace('/* party05-end */',()=>'loadGame();SND_ON=false;('+run.toString()+')();'),{filename:file}).runInNewContext({assert,console,setInterval(){},window:{addEventListener(){}},navigator:{},document:{head:{insertAdjacentHTML(){}},querySelectorAll(){return []}}},{timeout:60000});
console.log('通过 · 刺客、游猎、咒的亮键和攒资源，按不动不闪，影步间隔，守誓裁决，牧师救人让路，巨型冰刺留两秒，平板技能盘，装备评分');
