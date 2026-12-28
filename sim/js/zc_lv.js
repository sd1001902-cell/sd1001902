// 低等级：六职业十八主修，单怪、双怪。接 ARG={lv:[..],modes:[..],n:怪数,pull:[1,2],specs}
loadGame();const A=JSON.parse(ARG||'{}'),MA0=mobAI;
function hero(cls,ti,lv,name='检查员'){const ch=newChar('seal','human',cls,name);ch.lv=lv;
  for(const j of botTrees(cls,ti))for(const t of TREE[cls][j].t)for(let n=0;n<t.max;n++)if(!talAdd(ch,t.id))break;
  khMainSet(ch,ti);lvLearn(ch);while(ch.bar.length<SK_SLOTS)ch.bar.push('');khMainBarRefresh(ch);ch.eq={...khBotStarter({c:cls,n:name,r:'human'},lv).eq};return ch}
const area=lv=>{for(const z of ['wastes','marsh','youshan','zhuolu'])for(const a of ZONES[z].areas)if(a.lv[0]<=lv&&lv<=a.lv[1])return [z,a];return ['zhuolu',ZONES.zhuolu.areas.at(-1)]};
for(const lv of A.lv)for(const cls of CLS_LIST)for(const ti of A.ti||[0,1,2])for(const mode of A.modes||['auto'])for(const pull of A.pull||[1]){
  const [z,a]=area(lv),mobs=[...new Set(a.mobs)].filter(m=>!MOB[m].elite),ch=hero(cls,ti,lv);const S={t:0,n:0,loss:0,die:0,idle:0,low:0,ft:0,rest:0};
  for(let s=0;s<(A.seeds||3);s++){SAVE.chars.length=0;addChar(ch);CH=ch;const g=G=baseG('field',45119+s*1911,{auto:mode==='auto'});g.khBasic=mode==='basic';g.calm=0;g.manual=mode!=='auto';const p=mkHero(g,charStats(ch),0,0,true);g.autoOpt={ax:0,ay:0,r:900,mobs:null,hold:false};
    for(let k=0;k<(A.n||6);k++){const m=mobs[k%mobs.length],L=[];for(let q=0;q<pull;q++){const e=mkMob(g,m,lv,p.x+(q?200:220),p.y+(q?60:0),{face:0});L.push(e)}
      p.target=L[0].id;p.hp=p.hpMax;const h0=p.hp,t0=g.t;let mn=1,taken=0,fired=false,n0=0;
      while(L.some(e=>e.alive)&&p.alive&&g.t-t0<90){
        for(const e of L)if(e.alive&&!e.combat){e.combat=true;e.threat[p.id]=10;e.target=p.id}
        if(!g.byId[p.target]?.alive)p.target=(L.find(e=>e.alive)||L[0]).id;
        if(mode==='best'){soloAI(g,p,TICK);g.input.mx=p.mx;g.input.my=p.my;const b=p.sk[SK_SLOTS];if(b&&!(p.cds[b]>0))g.input.press.push(SK_SLOTS)}
        else if(mode==='basic'){const e=g.byId[p.target],R=CLS[cls].auto?.melee?p.r+20:CLS[cls].rng-40;if(e&&dist(p,e)-e.r>R){const d=dist(p,e);g.input.mx=(e.x-p.x)/d;g.input.my=(e.y-p.y)/d}else g.input.mx=g.input.my=0}
        tickG(g);for(const e of g.ev)if(e.k==='dmg'&&e.t===p.id)taken+=e.v;g.ev.length=0;
        const can=p.sk.slice(0,SK_SLOTS).some(id=>id&&!(p.cds[id]>0)&&p.res>=khSkillCost(g,p,id)&&!/taunt|charge|blink|roll|evade|wall|ward|purify|mend|light|hot|trap/.test(id));
        S.ft++;if(!p.cast&&p.gcd<=0&&!can)S.idle++;if(p.res<p.resMax*.12)S.low++;}
      if(!p.alive){S.die++;S.n++;S.loss+=1;p.alive=true;p.act='';p.hp=p.hpMax;for(const e of L)e.alive=false;continue}
      S.n++;S.t+=g.t-t0;S.loss+=taken/p.hpMax;g.zones.length=0;const x=g.t;g.autoOpt.hold=true;while(g.t-x<4){g.input.mx=g.input.my=0;tickG(g);g.ev.length=0}g.autoOpt.hold=false}
  }
  out(JSON.stringify({lv,key:cls+ti,mode,pull,t:+(S.t/Math.max(1,S.n-S.die)).toFixed(1),loss:Math.round(S.loss/S.n*100),die:S.die,n:S.n,idle:Math.round(S.idle/S.ft*100),low:Math.round(S.low/S.ft*100),sk:ch.bar.filter(Boolean).length,hp:charStats(ch).hpMax}))}
