// 新版：队友带成长记录（跟你一路打上来的固定队）。ARG.com.path=1 时生效
{const t0=team;team=function(dg,o={}){const r=t0(dg,o);let on=false;try{on=JSON.parse(ARG).com.path}catch(e){}
  if(on){const P={T1:{runs:10,best:4,normal:0xff,heroic:0},T2:{runs:20,best:8,normal:0xffff,heroic:0xff},T3:{runs:40,best:12,normal:0xffffff,heroic:0xffff}}[o.crewGear||o.gear];
    if(P)for(const m of r.B)if(!m.self){const f=khBotProfile(CH,m.id,m.n,m.c,m.r,40),k=f.key?CH.khCrewGear[f.key]:f.p.kit;k.path={...P};const c=khCrewProgress(k,40);k.path.core=c.core;k.path.common=c.common}}
  return r}}
