# 手机玩家用的手：全部真触摸。读状态只读不改。
import os,sys,time,asyncio
from kh import *
class P:
    def __init__(s,g,tag):s.g=g;s.tag=tag;s.n=0;s.cdp=None;s.t0=time.time();s.names=[];s.log=[]
    async def init(s):
        if s.g.engine!='webkit':s.cdp=await s.g.ctx.new_cdp_session(s.g.pg)
        await s.g.ev(TOUCH)
    async def k(s):return await s.g.ev('CSSH/LH')
    def say(s,*a):
        t='%6.1f '%(time.time()-s.t0)+' '.join(str(x) for x in a);print(t,flush=True)
    async def shot(s,name):
        s.n+=1;nm='%s-%02d-%s'%(s.tag,s.n,name);s.names.append(nm);await s.g.shot(nm,q=80);return nm
    async def tapL(s,x,y):
        k=await s.k();await s.g.tap(x*k,y*k)
    async def css(s,sel,i=0):      # 点页面上的按钮，先看它中心是不是真的露着
        b=await s.g.pg.evaluate("([q,i])=>{const e=[...document.querySelectorAll(q)].filter(e=>e.getBoundingClientRect().width>0)[i];if(!e)return null;const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2,h=document.elementFromPoint(x,y);return [x,y,r.width,r.height,!!h&&(h===e||e.contains(h)||h.contains(e)),h?(h.id||h.className||h.tagName)+'':'屏幕外',e.textContent.trim().slice(0,30)]}",[sel,i])
        if not b:s.say('找不到按钮',sel);return None
        if not b[4]:s.say('按钮被挡或在屏幕外',sel,b)
        await s.g.tap(b[0],b[1]);return b
    async def row(s,id):
        b=await s.g.ev("(()=>{const b=(HUD.trackBox||[]).find(b=>b.row.id==='%s');return b?[(b.x+LW-SAFE.r)/2,(b.y0+b.y1)/2,b.x,b.y0,b.y1,b.row.txt]:null})()"%id)
        if not b:return None
        await s.tapL(b[0],b[1]);return b
    async def touch(s,kind,x,y,id=1):
        k=await s.k()
        if s.cdp:
            t={'down':'touchStart','move':'touchMove','up':'touchEnd'}[kind]
            await s.cdp.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[] if kind=='up' else [{'x':x*k,'y':y*k,'id':id}]})
        else:await s.g.ev("__pt('%s',%d,%f,%f)"%(kind,id,x,y))
    async def joy(s,dx,dy,sec):
        j=await s.g.ev('[HUD.joy.x,HUD.joy.y]');await s.touch('down',*j);await asyncio.sleep(.05)
        for i in range(1,4):await s.touch('move',j[0]+dx*34*i/3,j[1]+dy*34*i/3);await asyncio.sleep(.03)
        await asyncio.sleep(sec);await s.touch('up',j[0]+dx*34,j[1]+dy*34)
    async def ctx(s):
        b=await s.g.ev("HUD.ctxOn?[HUD.ctx.x+HUD.ctx.w/2,HUD.ctx.y+HUD.ctx.h/2,HUD.ctxOn.s]:null")
        if b:await s.tapL(b[0],b[1])
        return b
    async def btn(s,i):
        b=await s.g.ev('[HUD.btn[%d].x,HUD.btn[%d].y]'%(i,i));await s.tapL(*b)
    async def st(s):
        return await s.g.ev("""(()=>{const h=KhPosts.here(),c=h?.chap,v=c&&KhPosts.view(c,CH);return {scr:SCREEN,ch:c||'',ph:v?.phase||'',post:v?.post?.id||'',w:v&&v.post?KhPosts.state(c,CH).w:0,at:v?.at?.id||'',k:v?.at?.k||'',n:v?.jobs?.map(j=>j.have+'/'+j.need)||[],lv:CH.lv,xp:Math.round(CH.xp/xpNeed(CH.lv)*100),hp:G?.player?Math.round(G.player.hp/G.player.hpMax*100):0,alive:!!G?.player?.alive,mode:G?khMode(G):-1,ctx:HUD.ctxOn?.s||'',trk:HUD.track.map(r=>r.txt),gt:G?Math.round(G.t):0,title:SCREEN==='pop'?document.querySelector('#ptitle').textContent:'',btns:SCREEN==='pop'?[...document.querySelectorAll('#pbtns button')].map(b=>b.textContent):[],err:KH_FAULT.open}})()""")
