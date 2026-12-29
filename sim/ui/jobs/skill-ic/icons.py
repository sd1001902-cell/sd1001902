# 全部技能、天赋、套装、橙装、状态图标画成大表，并比对有没有画得一样的
import sys,os
from kh import *
import base64
JS=r"""(()=>{
const S=2.6,W=1500;const pages=[];const names={};
const sig=(draw)=>{const c=document.createElement('canvas');c.width=c.height=54;const g=c.getContext('2d');g.translate(27,27);g.scale(2,2);draw(g);const d=g.getImageData(0,0,54,54).data;let s='';for(let y=3;y<54;y+=6)for(let x=3;x<54;x+=6){const i=(y*54+x)*4;s+=String.fromCharCode(48+(d[i]>>5),48+(d[i+1]>>5),48+(d[i+2]>>5))}return s};
const lum=(draw)=>{const c=document.createElement('canvas');c.width=c.height=54;const g=c.getContext('2d');g.translate(27,27);g.scale(2,2);draw(g);const d=g.getImageData(0,0,54,54).data;const o=[];for(let y=1;y<54;y+=3)for(let x=1;x<54;x+=3){const i=(y*54+x)*4;o.push((d[i]*3+d[i+1]*6+d[i+2])/10|0)}return o};
const all=[];
for(const cls of CLS_LIST){
  const L=[];const seen=new Set();
  const add=(k,n,ic,col)=>{L.push({k,n,ic,col})};
  for(const id in SK){const own=CLS[cls].sk.includes(id)||(LV_SK[cls]||[]).includes(id)||CLS[cls].buff===id||KH_BURST[cls].some(r=>r[0]===id)||Object.values(TAL).some(t=>t.cls===cls&&t.learn===id)||(cls==='warrior'&&(id==='w_tear'||id==='w_execute'))||(cls==='paladin'&&(id==='pl_blade'||id==='pl_storm'));if(!own)continue;add(id,SK[id].n,SK[id].ic,SK[id].col);
    for(const f of [{t_frostbolt:1},{t_firering:1},{t_grove:1},{t_hexflame:1},{t_prayershield:1},{t_sprout:1},{t_holyspring:1},{t_windblade:1},{t_thunderlock:1},{t_throwtaunt:1},{t_sweep:1}]){const a=khBarArt(id,SK[id],f);if(a!==SK[id])add(id+'*',khBarName(id,SK[id],f),a.ic,a.col)}}
  add('hammer','天罚之锤','sunhammer','#ff9e43');if(cls!=='paladin')L.pop();
  const T=[];for(const tr of TREE[cls])for(const t of tr.t)T.push({k:t.id,n:t.n,ic:talIc(t),col:t.col||talCol(t),tree:tr.n});
  const cols=14,cell=W/cols;const rows=Math.ceil(L.length/cols);const H=(rows+Math.ceil(T.length/11))*(cell+4)+70;
  const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.fillStyle='#1b1712';g.fillRect(0,0,W,H);g.font='700 17px sans-serif';g.textAlign='center';
  g.fillStyle='#ffd766';g.fillText(CLS[cls].n+' 技能',70,22);
  L.forEach((q,i)=>{const x=(i%cols+.5)*cell,y=Math.floor(i/cols)*(cell+4)+cell/2+24;drawSkillTile(g,q.ic,x,y-8,S,q.col);g.fillStyle='#fff';g.fillText(q.n,x,y+cell/2-6)});
  const y0=rows*(cell+4)+30;const c2=W/11;
  T.forEach((q,i)=>{const x=(i%11+.5)*c2,y=y0+Math.floor(i/11)*(cell+4)+cell/2+10;drawSkillTile(g,q.ic,x,y-8,S,q.col);g.fillStyle='#cde';g.fillText(q.n,x,y+cell/2-6)});
  pages.push([cls,c.toDataURL('image/jpeg',.86)]);
  for(const q of L.concat(T)){const d=c=>drawSkillTile(c,q.ic,0,0,1,q.col);all.push({cls,k:q.k,n:q.n,ic:q.ic,col:q.col,has:ICO.has(q.ic),sig:sig(d),lum:lum(d)})}
}
window.__pages=pages;
// 同职业两两比：亮度图差
const near=[];for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++){const a=all[i],b=all[j];if(a.cls!==b.cls)continue;let s=0;for(let k=0;k<a.lum.length;k++)s+=Math.abs(a.lum[k]-b.lum[k]);s/=a.lum.length;if(s<9)near.push([a.cls,a.k,a.n,b.k,b.n,a.ic,b.ic,+s.toFixed(1),a.col===b.col?1:0])}
const byIc={};for(const a of all){(byIc[a.ic]||(byIc[a.ic]=[])).push(a.cls+':'+a.k+a.n)}
return {n:all.length,noart:all.filter(a=>!a.has).map(a=>a.cls+a.k+a.n+a.ic),near,byIc:Object.entries(byIc).filter(e=>e[1].length>1)}
})()"""
JS2=r"""(()=>{const W=1500,cols=8,cell=W/cols;const L=[];
for(const cls of CLS_LIST)for(let t=0;t<3;t++){const id=khOrangeId(cls,t);L.push([ITEM[id],id,TREE[cls][t].n])}
for(const cls of CLS_LIST)L.push([ITEM[khOrangeComId(cls)],khOrangeComId(cls),'通用']);
const H=Math.ceil(L.length/cols)*170+10;const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.fillStyle='#1b1712';g.fillRect(0,0,W,H);g.textAlign='center';g.font='700 17px sans-serif';
let err='';L.forEach(([it,id,sp],i)=>{const x=(i%cols+.5)*cell,y=Math.floor(i/cols)*170+62;try{g.save();g.translate(x,y);g.scale(3.6,3.6);ICO.item(g,it);g.restore()}catch(e){g.restore();err=String(e)}g.fillStyle='#ffb04a';g.fillText(it.n,x,y+66);g.fillStyle='#bbb';g.fillText(clsN(it.khOrange.cls)+' '+sp,x,y+88)});
window.__or=c.toDataURL('image/jpeg',.86);
const B=[];const G0={player:{id:1,sk:[],flags:{}},byId:{}};for(const id in ST_BUFF){const D=ST_BUFF[id];let ic='',n='',d='';const b={by:1,n:2,dps:100,hps:100,pop:10,pct:.02,t:5,pool:100};const u={flags:{},team:0};try{ic=stV(D.ic,b,u,G0);n=stV(D.n,b,u,G0);d=stV(D.d,b,u,G0)}catch(e){n='!!'+e}B.push([id,n,ic,D.good?1:0,d])}
const H2=Math.ceil(B.length/11)*110+10;const c2=document.createElement('canvas');c2.width=W;c2.height=H2;const h=c2.getContext('2d');h.fillStyle='#1b1712';h.fillRect(0,0,W,H2);h.textAlign='center';h.font='700 16px sans-serif';B.forEach((q,i)=>{const x=(i%11+.5)*W/11,y=Math.floor(i/11)*110+42;try{drawIcon(h,q[2],x,y,2.4,q[3]?'#bfe3a8':'#ffb0a0')}catch(e){err+=String(e)}h.fillStyle=q[3]?'#bfe3a8':'#ffb0a0';h.fillText(q[1],x,y+52)});
window.__st=c2.toDataURL('image/jpeg',.86);return {err,B}})()"""
async def m():
  g=await boot('mage',0,'T3');r=await g.ev(JS)
  print(J({k:v for k,v in r.items()} if isinstance(r,dict) else r))
  for i in range(6):
    p=await g.pg.evaluate("i=>window.__pages[i]",i);open(os.path.join(OUT,'ic_'+p[0]+'.jpg'),'wb').write(base64.b64decode(p[1].split(',')[1]))
  r=await g.ev(JS2);print(J(r))
  for k in ('__or','__st'):
    p=await g.pg.evaluate("k=>window[k]",k)
    if p:open(os.path.join(OUT,'ic'+k+'.jpg'),'wb').write(base64.b64decode(p.split(',')[1]))
  print('errors',g.errors[:5]);await bye(g)
asyncio.run(m())
