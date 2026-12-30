# 收屏幕上的字：画布上写的（fillText）和页面里的，去重存下来，顺手查坏字、断行、跑出屏幕
import sys,os
for d in ('/work/sim/ui','..','../..'):
    if os.path.exists(os.path.join(d,'kh.py')):sys.path.insert(0,os.path.abspath(d))
from kh import *
LIB=r"""(()=>{if(window.__X)return 1;const X=window.__X={C:new Map(),D:new Map(),tag:'',on:1};
const P=CanvasRenderingContext2D.prototype;
for(const fn of ['fillText']){const f=P[fn];P[fn]=function(s,x,y,mw){try{if(X.on&&this.canvas===CV){const t=String(s);if(t.trim()){const k=t.replace(/\d+(\.\d+)?/g,'#');let o=X.C.get(k);if(!o&&X.C.size<6000){const DPR=CV.width/innerWidth,m=this.getTransform(),wd=this.measureText(t).width,a=this.textAlign,x0=a==='center'?x-wd/2:a==='right'||a==='end'?x-wd:x;
 o={t,tag:X.tag,n:0,off:0,at:Math.round((G&&G.t||0)*10)/10,px:Math.round(parseFloat((this.font.match(/([\d.]+)px/)||[])[1]||0)*Math.abs(m.d)/DPR*10)/10,p:[Math.round((m.a*x0+m.c*y+m.e)/DPR),Math.round((m.a*(x0+wd)+m.c*y+m.e)/DPR),Math.round((m.d*y+m.b*x0+m.f)/DPR)]};X.C.set(k,o)}
 if(o){o.n++;}}}}catch(e){}return f.apply(this,arguments)}}
const vis=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);if(!(r.width>1&&r.height>1)||s.visibility==='hidden'||s.display==='none'||+s.opacity<.05)return 0;return r.right>0&&r.bottom>0&&r.left<innerWidth&&r.top<innerHeight};
const CL='，。、；：！？）」』”’…%';
X.scan=(root,store=1)=>{const out=[],w=document.createTreeWalker(root||document.body,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){const s=n.data;if(!s.trim())continue;const e=n.parentElement;if(!e||/SCRIPT|STYLE|NOSCRIPT/.test(e.tagName)||!vis(e))continue;
 let h=e,dead=0;for(let i=0;i<9&&h&&h!==document.body;i++,h=h.parentElement){const c=getComputedStyle(h);if(c.display==='none'||c.visibility==='hidden'||+c.opacity<.05){dead=1;break}}if(dead)continue;
 const t=s.trim(),k=t.replace(/\d+(\.\d+)?/g,'#');if(store&&X.D.has(k)){X.D.get(k).n++;continue}
 const cs=getComputedStyle(e),r0=e.getBoundingClientRect(),o={t,tag:X.tag,n:1,at:Math.round((G&&G.t||0)*10)/10,px:parseFloat(cs.fontSize),el:(e.id?'#'+e.id:'')+'.'+String(e.className).split(' ').slice(0,2).join('.')+(e.parentElement&&e.parentElement.id?'<#'+e.parentElement.id:''),p:[Math.round(r0.left),Math.round(r0.right),Math.round(r0.top)],bad:[]};
 if(cs.textOverflow==='ellipsis'&&e.scrollWidth>e.clientWidth+1)o.bad.push('省略号截断 '+e.clientWidth+'/'+e.scrollWidth);else if(cs.overflowX==='hidden'&&cs.whiteSpace==='nowrap'&&e.scrollWidth>e.clientWidth+2)o.bad.push('截掉 '+e.clientWidth+'/'+e.scrollWidth);
 if(e.scrollHeight>e.clientHeight+3&&cs.overflowY==='hidden'&&e.clientHeight>0)o.bad.push('下半截被切 '+e.clientHeight+'/'+e.scrollHeight);
 if(t.length>=7){const g=document.createRange(),L=[];let last=null;for(let i=0;i<s.length;i++){if(/\s/.test(s[i]))continue;g.setStart(n,i);g.setEnd(n,i+1);const r=g.getClientRects()[0];if(!r)continue;if(last===null||Math.abs(r.top-last)>r.height*.6){L.push('');last=r.top}L[L.length-1]+=s[i]}
  if(L.length>1){o.L=L;const z=L[L.length-1];if(z.replace(/[，。、；：！？）」”…]/g,'').length<=1&&!n.nextSibling)o.bad.push('末行只剩一个字');for(const l of L.slice(1))if(CL.includes(l[0]))o.bad.push('标点跑到行首')}}
 out.push(o);if(store&&X.D.size<9000)X.D.set(k,o)}return out};
return 1})()"""
DUMP="({C:[...__X.C.values()],D:[...__X.D.values()]})"
BAD=re.compile(r'undefined|NaN|\[object|\bnull\b|Infinity')
KEY=re.compile(r'按 ?[A-Z]\b|[A-Z] ?键|空格|方向键|WASD|(^|[^A-Za-z])[EFMTG] (查看|海图|切换|飞|上|下)|键盘|Esc')
AI=re.compile(r'·\s*AI|（AI）|\bAI\b')
def report(name,d):
    print('@@'+J({'name':name,'C':d['C'],'D':d['D']}))
    for k in 'CD':
        for o in d[k]:
            for tag,rx in (('坏字',BAD),('键盘',KEY),('AI',AI)):
                if rx.search(o['t']):print('!!',tag,k,name,o['tag'],J(o['t'][:120]),o.get('el',''),'次',o['n'])
            for b in o.get('bad',[]):print('??',b,name,o['tag'],J(o['t'][:80]),o.get('el',''),J(o.get('L',[])[-2:]))
            if k=='C' and (o['p'][0]<-4 or o['p'][1]>W0+4) and o['n']>8:print('>>出屏',name,o['tag'],J(o['t'][:60]),o['p'],o['n'])
W0=844
async def faults(g):
    r=await g.ev("typeof khFaults==='function'?khFaults().map(r=>[r.where,r.n,r.at,r.boss,String(r.text).slice(0,240)]):[]");print('吞掉的报错',J(r),'报错',J(g.errors[:8]))
