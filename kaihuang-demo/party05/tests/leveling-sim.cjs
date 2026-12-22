'use strict';
// node tests/leveling-sim.cjs index.html [每级采样秒数=120] [职业或all] [主修序号或dps] [种子]
// 按每级绿装、同级怪区测自动击杀和实际经验。只算野外与离线，不含跑路、交任务、打副本。
// 每昼夜 90 分钟在线，随后 12 小时离线。固定每级采样，按该级经验速度估算，非真人通关时长。
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const [file='index.html',seconds='120',cls='all',spec='dps',seed='4111']=process.argv.slice(2);
const js=fs.readFileSync(file,'utf8').match(/<script>\s*([\s\S]*?\/\* party05-end \*\/[\s\S]*?)<\/script>/)[1];
function run({seconds,cls,spec,seed}){
  loadGame();
  function sample(c,t,lv){
    const ch=newChar('seal','human',c,'历练');ch.lv=lv;
    for(const j of botTrees(c,t))for(const q of TREE[c][j].t)for(let i=0;i<q.max;i++)if(!talAdd(ch,q.id))break;
    lvLearn(ch);
    if(lv>1)for(const s of SLOTS){
      const id=greenFor(c,s,tierOf(lv));
      if(ITEM[id]&&mayEquip(ch,ITEM[id]))ch.eq[s]=id;
    }
    const zone=zoneFor(ch),a=ZONES[zone].areas.slice().sort((a,b)=>Math.abs(a.lv[0]+a.lv[1]-2*lv)-Math.abs(b.lv[0]+b.lv[1]-2*lv))[0];
    const g=newField(charStats(ch),ch.fac,seed+lv,{auto:true,zone,at:[a.x,a.y]});
    g.autoOpt={ax:a.x,ay:a.y,r:AUTO_R,mobs:null,hold:false};
    g.auto=true;
    let kills=0,xp=0,deaths=0;
    for(let i=0;i<seconds/TICK;i++){
      tickG(g);
      for(const e of g.ev){
        if(e.k==='kill'){
          xp+=fieldKillXp(e,lv);kills++;
        }
        if(e.k==='die'&&e.u===g.player.id)deaths++;
      }
      g.ev.length=0;
    }
    assert(xp>0,c+' '+lv+'级在'+a.id+'无击杀，请增加采样时长');
    return {kills,deaths,rate:xp/seconds};
  }
  for(const c of (cls==='all'?CLS_LIST:[cls])){
    const t=spec==='dps'?TREE[c].findIndex(t=>(t.role||CLS[c].role)==='dps'):+spec;
    assert(t>=0&&t<3);
    const rates=[],ch=newChar('seal','human',c,'练级');
    let kills=0,deaths=0,online=0;
    for(let l=1;l<LV_CAP;l++){
      const r=sample(c,t,l);rates[l]=r.rate;kills+=r.kills;deaths+=r.deaths;
      online+=xpNeed(l)/r.rate;
    }
    const levels=[];
    while(ch.lv<LV_CAP&&levels.length<12){
      let left=5400;
      while(left>.0001&&ch.lv<LV_CAP){
        const rate=rates[ch.lv],need=xpNeed(ch.lv)-ch.xp;
        const time=Math.min(left,need/rate);left-=time;
        gainXp(ch,Math.round(time*rate));
      }
      let line=ch.lv+'级（在线'+Math.round(90-left/60)+'分）';
      if(ch.lv<LV_CAP){
        const r=idleCalc(ch,ch.last+12*3600e3);assert(r);
        line+='→'+ch.lv+'级';
      }
      levels.push(line);
    }
    console.log(c,TREE[c][t].n,'每小时击杀',Math.round(kills*3600/(LV_CAP-1)/seconds),'采样死亡',deaths,
      '纯在线',+(online/3600).toFixed(2)+'小时','第'+levels.length+'天',levels.join('、'));
    if(details)console.log(JSON.stringify(rates.map(x=>Math.round(x*100)/100)));
  }
}
const node={classList:{add(){},remove(){}},querySelectorAll(){return []}};
const env={assert,console,details:!!process.env.DETAILS,window:{addEventListener(){}},setInterval(){},requestAnimationFrame(){},performance:{now:()=>0},
  document:{head:{insertAdjacentHTML(){}},querySelector(){return node},querySelectorAll(){return []}},
  localStorage:{getItem(){return null},removeItem(){},setItem(){}}};
vm.runInNewContext(js.replace('/* party05-end */',()=>';globalThis.run='+run+';'),env);
env.run({seconds:+seconds,cls,spec,seed:+seed});
