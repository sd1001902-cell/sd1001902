// 伪王「偷招」：影卫在场时玩家少一个键（最近用过的、有冷却、不是基础技/打断/嘲讽/位移），抢回后冷却清零
const CF=JSON.parse(ARG);let steal=null,used={},SW={};
const BAN=/taunt|charge|step|blink|roll|bash|hammer|counter|conc|kick/;
const c0=castSk;
castSk=(g,u,id,loud,basic)=>{
  if(u===g.player&&CF.on&&steal===id)return 'cd';
  const r=c0(g,u,id,loud,basic);
  if(u===g.player&&r==='ok'){used[id]=g.t}
  return r;
};
const t0=NT_THRONE.tick;let last=null;
NT_THRONE.tick=(g,b,n,dt)=>{
  t0(g,b,n,dt);if(n.type!=='nt_king')return;
  if(n.cast&&n.cast!==last&&n.cast.kind==='king'){last=n.cast;const p=g.player;
    const c=p.sk.slice(0,SK_SLOTS).filter(id=>id&&SK[id]&&id!==CLS[p.cls].sk[0]&&SK[id].gcd&&SK[id].cd>0&&!SK[id].intr&&!BAN.test(id)&&used[id]);
    c.sort((x,y)=>used[y]-used[x]);steal=c[0]||null;if(steal)SW[SK[steal].n]=(SW[SK[steal].n]||0)+1}
  if(!n.cast&&steal){if(CF.on)g.player.cds[steal]=0;steal=null}
};
for(const [cls,ti] of CF.cls){let d=0,w=0,t=0;SW={};let e='';for(let i=0;i<CF.n;i++){steal=null;used={};last=null;const r=raidRun({dg:'night',boss:'nt_king',gear:'T3',heroic:true,cls,ti,i,master:6});const me=r.party[0];d+=me.dps+me.hps;w+=r.win;t+=r.t;if(r.err)e=r.err}
 out(cls+ti+(CF.on?' 偷':' 原')+' 每秒'+Math.round(d/CF.n)+' 胜'+w+'/'+CF.n+' '+Math.round(t/CF.n)+'秒 '+Object.entries(SW).map(x=>x.join('')).join(' ')+e)}
