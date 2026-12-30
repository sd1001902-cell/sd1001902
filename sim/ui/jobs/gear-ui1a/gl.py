# 本路公用：造号、塞东西、界面体检、点按钮
from kh import *
AUD=r"""
((sel)=>{const root=document.querySelector(sel);if(!root)return {none:sel};const W=innerWidth,H=innerHeight,o={over:[],off:[],small:[],btn:0};
const vis=e=>{const r=e.getBoundingClientRect();return r.width>1&&r.height>1&&e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden'};
const scrolls=e=>{for(let p=e.parentElement;p&&p!==document.body;p=p.parentElement){const c=getComputedStyle(p);if(/auto|scroll/.test(c.overflowY+c.overflowX)&&(p.scrollHeight>p.clientHeight+1||p.scrollWidth>p.clientWidth+1))return p}return null};
for(const e of root.querySelectorAll('*')){if(!vis(e))continue;const r=e.getBoundingClientRect(),cs=getComputedStyle(e);
 const txt=[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim());
 if(txt&&e.clientWidth>0&&cs.overflowX!=='visible'&&e.scrollWidth>e.clientWidth+1)o.over.push([e.textContent.trim().slice(0,40),e.scrollWidth-e.clientWidth]);
 if(txt&&e.clientHeight>0&&cs.overflowY==='hidden'&&e.scrollHeight>e.clientHeight+3)o.over.push(['高 '+e.textContent.trim().slice(0,40),e.scrollHeight-e.clientHeight]);
 if(/^(BUTTON|SELECT|INPUT)$/.test(e.tagName)){o.btn++;if((r.right>W+1||r.left<-1||r.bottom>H+1||r.top<-1)&&!scrolls(e))o.off.push([(e.getAttribute('aria-label')||e.textContent).trim().slice(0,24),Math.round(r.left),Math.round(r.top),Math.round(r.right),Math.round(r.bottom)]);
  if(Math.min(r.width,r.height)<27)o.small.push([(e.getAttribute('aria-label')||e.textContent).trim().slice(0,18),Math.round(r.width),Math.round(r.height)])}}
 const pop=document.querySelector('#s-pop .pop');if(pop&&vis(pop)){const r=pop.getBoundingClientRect();o.pop=[Math.round(r.left),Math.round(r.top),Math.round(r.right),Math.round(r.bottom),W,H]}
 const pb=document.querySelector('#pbody');if(pb&&vis(pb))o.pb=[pb.clientHeight,pb.scrollHeight,getComputedStyle(pb).overflowY];
 o.over=o.over.slice(0,14);o.small=o.small.slice(0,14);return o})
"""
async def aud(g,sel='#s-pop'):return await g.ev("(%s)(%s)"%(AUD.strip(),J(sel)))
CLICK=r"""((sel,txt,n)=>{const L=[...document.querySelectorAll(sel)].filter(b=>b.getClientRects().length&&(!txt||b.textContent.includes(txt)||(b.getAttribute('aria-label')||'').includes(txt)));const b=L[n||0];if(!b)return null;const d=!!b.disabled;b.click();return [b.textContent.trim().slice(0,30),d]})"""
async def click(g,sel,txt='',n=0,wait_=.25):
    r=await g.ev("(%s)(%s,%s,%d)"%(CLICK,J(sel),J(txt),n));await asyncio.sleep(wait_);return r
async def text(g,sel='#s-pop'):return await g.ev("(()=>{const e=document.querySelector(%s);return e?e.innerText.replace(/\\n+/g,' ｜ ').slice(0,1500):null})()"%J(sel))
# 塞满各类装备的背包：绿、蓝、紫散件、别职业套装、自己旧套装、镇石、英雄、橙装、封存橙武
FILL=r"""(()=>{const ch=CH,c=ch.cls;const own=id=>ITEM[id]&&canUse(c,ITEM[id]);const all=Object.keys(ITEM);
const pick=(f,n)=>all.filter(id=>f(ITEM[id])).slice(0,n);const L=[
 ...pick(i=>i.q===1&&own(i.id)&&i.il===40,5),...pick(i=>i.q===2&&own(i.id)&&i.il>=42&&!i.ks,4),...pick(i=>i.ks&&own(i.id)&&i.il===59,5),
 ...pick(i=>i.setTier===3&&i.setCls===c&&i.heroic,6),...pick(i=>i.setTier===2&&i.setCls!==c&&!i.heroic,3),...pick(i=>i.setTier===1&&i.setCls===c&&!i.heroic,2),
 ...pick(i=>i.khRare&&i.il>=54&&i.slot==='trinket',3),khOrangeId(c,1),khOrangeId(c,2),khOrangeComId(c),KH_LEGEND[c],...pick(i=>i.legacyWeave===3&&i.setCls!==c&&!i.heroic,2),...pick(i=>i.q===1&&!own(i.id)&&i.il===20,3)];
 ch.bag=L.filter(Boolean).slice(0,46);ch.gold=1234567;ch.khEssence=500;ch.khShards=40;ch.pot=7;return ch.bag.length})()"""
STASH="(()=>{CH.khStash=[];for(const id of Object.keys(ITEM).filter(i=>ITEM[i].q>=3&&canUse(CH.cls,ITEM[i])).slice(0,%d))khStashPut(CH,{id,boss:'t_fei',kills:3});return CH.khStash.length})()"
async def shots(g,name,sel='#s-pop',log=None):
    p=await g.shot(name);a=await aud(g,sel);print(name,J(a));return p
async def fin(g):
    try:print('吞掉的报错',J(await g.ev("khFaults().map(r=>[r.where,r.n,r.at,r.boss,String(r.text).slice(0,300)])")))
    except Exception as e:print('取报错失败',e)
    print('报错',J(g.errors[:8]));await bye(g)
