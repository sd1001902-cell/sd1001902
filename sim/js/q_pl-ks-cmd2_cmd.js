// 指挥盘六格逐个试。全用正式入口 khRaidOrder，和手指点盘同一个函数
popup=()=>{};const say=(k,v)=>out(JSON.stringify({k,v}));const FE=[];feed=s=>FE.push(s);toast=s=>FE.push('!'+s);
const A_=JSON.parse(ARG),want=k=>!A_.only||A_.only.includes(k);
const note=g=>g.khOrder?.note?.msg||'';
function enter(dg,o={}){const {g}=build({dg,lv:o.lv||12,gear:o.gear||'T2',crew:'apply',aff:o.aff||['none'],cls:o.cls||'mage',mode:'auto'},o.i||0);khLeadSet(o.haul||2);
  if(o.basic){setAuto(false);g.khBasic=true;g.auto=false;g.manual=false}else{g.auto=true;g.manual=false}return g}
const run=(g,s,f)=>{for(let n=0;n<30*s&&g.state==='play';n++){tickG(g);twContext(g);const r=f&&f(g,n);metaEvents();g.ev.length=0;if(r)return n/30}return null};
const mobs=g=>g.units.filter(e=>e.team===1&&e.alive&&e.combat&&!e.reset);
// 基础自动：下令拉三组
if(want('pull'))for(const dg of KS_DG)for(const k of [1,2,3]){const g=enter(dg,{basic:1});run(g,1);const ok=khRaidOrder(g,'pull'+k),n0=note(g),c=g.tw.chain;const ids=c?.ids.slice();
  let max=0,t1=null,hit=null,far=0;const t=run(g,60,g=>{max=Math.max(max,g.tw.chain?.count||0);if(t1==null&&g.pull)t1=g.t;if(hit==null){const e=mobs(g)[0];if(e)hit=e.target===g.tank.id?'坦克':e.target===g.player.id?'玩家':'其他'}far=Math.max(far,dist(g.player,g.tank));return g.tw.chain?.phase==='packed'||g.tw.chain?.phase==='hold'});
  const ph=g.tw.chain?.phase,m=mobs(g).length,end=run(g,90,g=>!g.pull&&!mobs(g).length);const idle=run(g,20,g=>!!g.tw.chain||g.pull);
  say('拉'+k+' '+dg,{ok,提示:n0,计划:ids?.length,接上:max,聚好秒:t,阶段:ph,怪数:m,先打谁:hit,最远掉队:Math.round(far),清完秒:end,清完后自己又开:idle,倒:g.ks.deaths})}
// 正在打的时候点「拉三组」，打完会不会接着拉
if(want('next'))for(const basic of [1,0]){const g=enter('xiong',{basic,haul:1});khRaidOrder(g,'pull1');run(g,40,g=>mobs(g).length>0);const r=khRaidOrder(g,'pull3'),m=note(g);run(g,120,g=>!g.pull&&!mobs(g).length);const q=run(g,25,g=>(g.tw.chain?.ids.length||0)>0);say('打着时点拉三组·'+(basic?'基础自动':'全自动'),{r,提示:m,打完后多久又拉:q,组数:g.tw.chain?.ids.length||0})}
// 跟我走
if(want('follow'))for(const when of ['plan','gather','fight']){const g=enter('xiong',{haul:3});run(g,60,g=>when==='plan'?g.tw.chain?.phase==='plan':when==='gather'?g.tw.chain?.phase==='gather'&&g.tw.chain.count===1:g.tw.chain?.phase==='packed');
  const c0=g.tw.chain?.count,left0=g.tw.chain?.ids.length,r=khRaidOrder(g,'follow'),m=note(g),p0=mobs(g).length;let more=0;run(g,6,g=>{more=Math.max(more,new Set(mobs(g).map(e=>e.twIdx)).size)});run(g,100,g=>!g.pull&&!mobs(g).length);const t0={x:g.tank.x,y:g.tank.y};const again=run(g,15,g=>g.pull||!!g.tw.chain);
  // 玩家走开，坦克跟不跟
  const e=khLeadPick(g);let df=null;if(e){const s=[g.player.x,g.player.y];khAtlas(g).walk?.(g,...plane(e));run(g,5);df=[Math.round(dist(g.player,{x:s[0],y:s[1]})),Math.round(dist(g.player,g.tank))]}
  say('跟我走·'+when,{r,提示:m,当时接了:c0+'/'+left0,之后最多几组:more,全自动还开着:g.auto,打完坦克自己又开:again,玩家走了多远和坦克离玩家:df})}
// 绕行
if(want('skip'))for(const dg of KS_DG)for(const basic of [0,1]){const g=enter(dg,{basic,haul:1});run(g,2);const near=[...g.tw.loaded].filter(i=>!khLeadBoss(g.tw.packs[i])&&groups[i][3]&&khLeadPack(g,i).length).map(i=>({i,d:Math.min(...khLeadPack(g,i).map(e=>dist(e,g.player)))})).sort((a,b)=>a.d-b.d);
  const r=khRaidOrder(g,'skip'),m=note(g),ids=[...(g.tw.skip||[])];if(basic)khRaidOrder(g,'pull1');
  let broke=null,who='';const t=run(g,240,g=>{for(const i of ids)if(g.tw.packs[i]?.some(e=>e.combat)){broke=g.t;const e=g.tw.packs[i].find(e=>e.combat);who=e?.target===g.player.id?'玩家':e?.target===g.tank.id?'坦克':'其他';return 1}if(basic&&!g.pull&&!mobs(g).length&&!g.tw.chain)khRaidOrder(g,'pull1')});
  say('绕行 '+dg+(basic?' 基础':' 全自动'),{r,提示:m,绕的组:ids,镇压值:ids.map(i=>groups[i][3]/100),'240秒内惊动了':t,被谁:who,当时镇压:g.ks.sup/100,首领倒:Object.values(g.tw.bossGroups).filter(i=>g.tw.beaten[i]).length,st:g.state})}
// 一口气绕几组：最多能绕掉几组
if(want('skipmax'))for(const dg of KS_DG){const g=enter(dg);run(g,1);let n=0,msg='';for(const i of [...g.tw.loaded]){if(khLeadBoss(g.tw.packs[i])||!groups[i][3])continue;const e=khLeadPack(g,i)[0];if(!e)continue;if(khRaidOrder(g,'skip',e.id))n++;else{msg=note(g);break}}let tot=0;for(const i of g.tw.loaded)tot+=groups[i][3]||0;say('最多绕几组 '+dg,{绕了:n,停在:msg,全图镇压合计:tot/100,小怪组数:[...g.tw.loaded].filter(i=>groups[i][3]).length,共加载:g.tw.loaded.size})}
// 集火：开打后点最后面那只，看输出转不转
if(want('focus'))for(const af of [['none'],['taotie'],['xiangliu'],['kunhua'],['jiuying'],['bifang'],['xingtian']]){const R=[];for(let i=0;i<6;i++){const g=enter(KS_DG[i%5],{aff:af,haul:2,i});run(g,90,g=>g.tw.chain?.phase==='packed'||g.tw.chain?.phase==='hold');run(g,1.5);const M=mobs(g).filter(e=>e.kind==='mob');if(M.length<3)continue;const e=M.slice().sort((a,b)=>b.hp/b.hpMax-a.hp/a.hpMax||b.hp-a.hp).at(-1);const cnt={};
    const D=g.party.filter(u=>u!==g.player&&roleOf(u)==='dps');let on0=D.filter(u=>u.target===e.id).length;const ok=khRaidOrder(g,'focus',e.id);let on=0,all=0;const hp0=e.hp;const td=run(g,8,g=>{for(const u of D)if(u.alive){all++;if(u.target===e.id)on++}return !e.alive});R.push([ok?1:0,M.length,on0+'→',+(on/Math.max(1,all)).toFixed(2),td==null?'没死':+td.toFixed(1)])}say('集火 '+af,R)}
// 撤令
if(want('cancel')){const g=enter('xiong',{haul:3});run(g,60,g=>g.tw.chain?.phase==='gather');const c=g.tw.chain?.count,k=khRaidOrder(g,'cancel'),m=note(g);let mx=0;run(g,8,g=>{mx=Math.max(mx,new Set(mobs(g).map(e=>e.twIdx)).size)});run(g,90,g=>!g.pull&&!mobs(g).length);const q=run(g,20,g=>!!g.tw.chain);say('撤令',{k,提示:m,当时:c,之后最多几组:mx,打完又拉几组:g.tw.chain?.ids.length,q,auto:g.auto})}
