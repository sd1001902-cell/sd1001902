// 乱来一通：随时死人、重整、换模式、换装换主修、换人，每拍查状态有没有共用、残留、坏数
const SPEC9=[];for(const c of ['warrior','paladin','priest','mage','hunter','rogue'])for(const t of [0,1,2])SPEC9.push([c,t,TREE[c][t].role||'dps']);
const bag9={};const hit=(k,why)=>{const b=bag9[k]||(bag9[k]={n:0,ex:[]});b.n++;if(b.ex.length<4)b.ex.push(why)};
function state9(g,u){return u===g.player?g:u}
function check9(g,tag){
  const P=g.party;
  for(const u of P){
    const o=state9(g,u),w=tag+' '+nm9(g,u)+' t'+g.t.toFixed(1);
    for(const k of ['x','y','hp','hpMax','res','pow','shield','crit','armor','gcd'])if(!Number.isFinite(u[k]))hit('坏数 '+k,w);
    if(o.khPathState&&(o.khPathState.owner!==u.id||o.khPathState.cls!==u.cls))hit('主修状态不是本人',w);
    if(o.khProc&&(o.khProc.owner!==u.id||!u.sk.includes(o.khProc.info.id)&&khReady(g,o.khProc.info.id,u)))hit('强化不是本人',w);
    if(o.khBurst&&o.khBurst.owner!==u.id)hit('爆发不是本人',w);
    if(u!==g.player&&u.khGlint)hit('队友有闪光',w);
    if(!u.alive){for(const k of ['khProc','khPathState','khBurst'])if(o[k])hit('倒地还留着 '+k,w);if(u.khOr&&(u.khOr.n>0))hit('倒地还留着橙装进度',w+' '+JSON.stringify(u.khOr).slice(0,80));if(u.shield>0||u.khOrSh>0&&u.khOrShT>g.t)hit('倒地还有盾',w+' '+u.shield+'/'+u.khOrSh)}
    if(u.sk.some(id=>id&&!SK[id]))hit('技能栏有不认识的',w);
  }
  const seen=new Map(),scan=(u,ob,pre,d)=>{for(const k of Object.keys(ob)){const v=ob[k];if(!v||typeof v!=='object'||Object.isFrozen(v))continue;if(['def','mods','race','sk','info','d','power','stage'].includes(k)&&d)continue;
    const s=seen.get(v);if(s&&s[0]!==u)hit('两人共用一个对象 '+s[1]+' / '+pre+k,tag+' '+nm9(g,s[0])+' 与 '+nm9(g,u));else if(!s)seen.set(v,[u,pre+k]);
    if(d<1&&['khSu','khOr','khOrC','khPathState','t2s','t2c','ai','gear','flags','pet'].includes(k)&&!P.includes(v))scan(u,v,pre+k+'.',d+1)}};
  for(const u of P)scan(u,u,'',0);
  for(const q of g.proj)if(q.khBoost&&q.khBoost.owner!==undefined&&q.khBoost.owner!==q.s)hit('弹道带着别人的强化',tag);
  if(g.khPathState)scan(g.player,{khPathState:g.khPathState,khProc:g.khProc,khBurst:g.khBurst},'G.',0);
}
function fresh9(g,why){ // 整队重整或过关以后，谁身上都不该有上一把的东西
  for(const u of g.party){const o=state9(g,u),w=why+' '+nm9(g,u);
    if(o.khProc)hit('重整后还有强化',w);if(o.khBurst)hit('重整后还有爆发',w);
    if(o.khPathState&&Object.keys(o.khPathState.active).length)hit('重整后还有主修层数',w);
    for(const k of ['shield','khOrSh','cp','hot','steady','khSuddenUntil','khShell','khPyroIcd','khOrK','khOrKeep'])if(u[k]>0&&!(k==='khSuddenUntil'&&u[k]<=g.t)&&!(k==='khPyroIcd'&&u[k]<=g.t))hit('重整后残留 '+k,w+' '+u[k]);
    for(const k of ['stk','khPathWall','khWardSource','queue','cast','dash','kb','khSuVeils','chase'])if(u[k])hit('重整后残留 '+k,w);
    if(u.buffs.length)hit('重整后残留增益',w+' '+u.buffs.map(b=>b.id));
    if(u.khOr&&(u.khOr.n||u.khOr.sum||u.khOr.list?.length))hit('重整后残留橙装进度',w);
    if(u.t2z?.length)hit('重整后残留地面法术',w);
    if(u.t2s)for(const k of ['quake','phx','rl','loc','bz','dis'])if(u.t2s[k])hit('重整后残留 t2s.'+k,w);
    const cd=Object.entries(u.cds).filter(([k,v])=>v>0);if(cd.length)hit('（留意）重整后冷却还在走',w+' '+cd.length+' 个');
  }
}
const rare=()=>{const out=[];for(const [k,v] of Object.entries(CH.khCrewGear||{}))for(const id of Object.values(v.eq||{}).concat(v.reserve||[]))if(ITEM[id]?.khOrange)out.push(k+' '+id);for(const p of SAVE.soc?.P||[])if(p.kit)for(const id of Object.values(p.kit.eq||{}))if(ITEM[id]?.khOrange)out.push('P'+p.i+' '+id);return out};
function fuzz9(o,i){
  const R=mkRng(9001+i*77),pickS=r=>{const L=SPEC9.filter(x=>x[2]===r);return L[Math.floor(R()*L.length)]};
  const mine=SPEC9[i%18],mates=[];for(const r of ['tank','heal','dps','dps','dps'])mates.push(r);mates.splice(mates.indexOf(mine[2]),1);
  const M=mates.map((r,j)=>r===mine[2]&&j%2===0?mine.slice(0,2).concat(1+Math.floor(R()*3)):pickS(r).slice(0,2).concat(1+Math.floor(R()*3)));
  if(M.filter(m=>(TREE[m[0]][m[1]].role||'dps')==='dps').length>=2&&R()<.6){const d=M.filter(m=>(TREE[m[0]][m[1]].role||'dps')==='dps');d[1][0]=d[0][0];d[1][1]=d[0][1]}
  const g=crew9({cls:mine[0],ti:mine[1],mates:M,tier:1+i%3,dg:o.dg[i%o.dg.length],lv:o.lv,s:i});
  const kits=()=>JSON.stringify(CH.khCrewGear),kit0=kits();let err='',stages=0,wipes=0,ops={};
  const tag=o.dg[i%o.dg.length]+(o.lv||'')+'#'+i+' '+mine[0]+mine[1];
  check9(g,tag);let st=g.stageI;
  try{
    for(let k=0;k<30*o.sec&&!g.result;k++){
      tickG(g);
      for(const e of g.ev)if(e.k==='stage')stages++;g.ev.length=0;
      if(k%4===0)check9(g,tag);
      if(g.state==='wipe'){wipes++;ops['重整']=(ops['重整']||0)+1;retryStage(g);fresh9(g,tag+' 团灭重整');continue}
      if(g.state!=='play')continue;
      const fight=g.units.some(e=>e.team===1&&e.alive&&e.combat);
      if(k%90===89){const x=R(),op=x<.12?'死人':x<.2?'撤退':x<.32?'换模式':x<.4?'摇杆':x<.5?'换装':x<.58?'换主修':x<.66?'重绑':x<.72&&!o.lv?'换人':x<.74?'全灭':'';
        if(op)ops[op]=(ops[op]||0)+1;
        if(op==='死人'){const u=g.party[Math.floor(R()*5)];if(u.alive&&fight)kill(g,u)}
        else if(op==='全灭'&&fight)for(const u of g.party)if(u.alive)kill(g,u);
        if(op==='撤退'&&fight){retryStage(g);fresh9(g,tag+' 主动撤退')}
        if(op==='换模式'){khSetMode(Math.floor(R()*3))}
        if(op==='摇杆'){g.input.mx=R()<.5?0:R()*2-1;g.input.my=g.input.mx?R()*2-1:0}
        if(op==='换装'){const s=['head','chest','legs','weapon'][Math.floor(R()*4)],e2=outfit(R()<.5?'T1':'T3',CH.cls,mine[1]).eq;if(e2[s]!==undefined){CH.eq[s]=e2[s];refreshHero(g,charStats(CH))}}
        if(op==='换主修'){const t=Math.floor(R()*3),c2=outfit('T3',CH.cls,t);CH.tal=c2.tal;if(c2.khMain!==undefined)CH.khMain=c2.khMain;lvLearn(CH);khMainBarRefresh(CH);refreshHero(g,charStats(CH));g.bar=CH.bar}
        if(op==='重绑'){const u=g.party.find(u=>u.kind==='bot');const b=[u.pow,u.hpMax,u.crit,u.armor,u.dmgP].join();khGuildBind(u,true);khGuildBind(u,true);if(b!==[u.pow,u.hpMax,u.crit,u.armor,u.dmgP].join())hit('重绑后属性变了',tag+' '+nm9(g,u)+' '+b+' → '+[u.pow,u.hpMax,u.crit,u.armor,u.dmgP].join())}
        if(op==='换人'&&!fight){const u=g.party.find((u,j)=>u.kind==='bot'&&j===Math.floor(1+R()*4))||g.party.find(u=>u.kind==='bot');const old=u.name,[c,t]=pickS(roleOf(u));const m=crewPerson('替补'+k,c);m.sp=t;crewJoin(g,u,{m});for(const q of ['khProc','khPathState','khBurst','khSu','khOr'])if(u[q])hit('换人后还带着上一位的 '+q,tag);if(u.name===old)hit('没换成',tag)}
        if(k%270===89){khSetMode(2);g.input.mx=g.input.my=0}
      }
    }
  }catch(e){err=String(e.stack||e).split('\n').slice(0,6).join(' | ')}
  const r=rare();if(r.length)hit('存档的队友装备里混进橙装',tag+' '+r[0]);
  if(kits()!==kit0&&!ops['换人'])hit('没结算存档就变了',tag);
  return {tag,t:+g.t.toFixed(0),stages,wipes,ops,res:g.result,err};
}
if(A9.fz)for(let i=A9.from||0;i<(A9.from||0)+(A9.n||1);i++){let r;try{r=fuzz9(A9,i)}catch(e){r={i,err:String(e.stack||e).split('\n').slice(0,6).join(' | ')}}out(JSON.stringify(r))}
if(A9.fz)out(JSON.stringify({bag:bag9}));
