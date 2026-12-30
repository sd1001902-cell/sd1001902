# 团本指挥轮盘、六令、标点、一键战术、救场、晨光两选、嘲讽打断提示、撤退键、18 秒不操作。参数：宽 高 首领
import sys
from bossk import *
W,H,M=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]
TAP="__pt('down',%d,%f,%f);__T.frames(2);__pt('up',%d,%f,%f);__T.frames(3);"
async def main():
    g=await bossgame(M,W,H,'mage' if M!='nt_dragon' else 'warrior',0 if M!='nt_dragon' else 1,True)
    try:
        await g.ev(REC);await g.ev(TEXTS);await g.ev(TOUCH);await prep(g,M);ok=await pull(g,M);await g.ev('__T.imm=true;__T.cap=.9;__T.auto=true;1');await g.ev('__T.go(120,4)')
        P('==',CN.get(M),'%dx%d'%(W,H),'开打',ok);L=await g.ev("(()=>{const l=khWheelLayout(G),k=CSSH/LH;return [k,l.btn,l.keys.map(q=>[q.key,q.label,q.x,q.y])]})()")
        if not isinstance(L,list):P('没有指挥键',L);return
        k,b,keys=L;P('  指挥键 看得见 %d×%d 像素，能按 %d×%d；轮盘每格 看得见 %d×%d 能按 %d×%d'%(76*k,34*k,80*k,40*k,64*k,38*k,68*k,44*k))
        await g.ev(E("window.__rec.length=0;"+TAP%(3,b['x'],b['y'],3,b['x'],b['y'])+"return !!G.khWheel"));await g.shot('wheel_%s_%d'%(M,W));P('  点开轮盘',await g.ev('!!G.khWheel'))
        T=await g.ev("(()=>{const r=__T.texts();return r.ov})()");P('  轮盘开着时压字',T)
        await g.ev(E(TAP%(3,b['x'],b['y'],3,b['x'],b['y'])+"return 1"))
        for key,label,x,y in keys:
            await g.ev(E("G.khOrder=null;G.khWheel=null;for(const u of G.party){u.cds={};}__T.frames(1);const b=G.boss;if(b)G.player.target=b.id;return 1"))
            r=await g.ev(E(TAP%(3,b['x'],b['y'],3,b['x'],b['y'])+"if(!G.khWheel)return '轮盘没开';"+TAP%(3,x,y,3,x,y)+"return [G.khWheel&&G.khWheel.pick?'等标点':'',G.khOrder&&G.khOrder.note&&G.khOrder.note.msg,Object.keys(G.khOrder||{})]"))
            if key=='gather' and isinstance(r,list) and r[0]:
                await g.shot('gather_%s_%d'%(M,W));r=await g.ev(E("const [X,Y]=W2S(G.player.x+30,G.player.y+40);"+"__pt('down',4,X,Y);__T.frames(2);__pt('up',4,X,Y);__T.frames(3);"+"return [G.khOrder&&G.khOrder.note&&G.khOrder.note.msg,G.khOrder&&G.khOrder.move&&Object.keys(G.khOrder.move.slots).length+' 人有落点']"))
            await g.ev('__T.go(45,4)');s=await g.ev("(()=>{const a=G.khOrder;return a?Object.keys(a).map(k=>k+(a[k].key?':'+a[k].key:'')+(a[k].used!==undefined?' 已开'+a[k].used:'')):[]})()")
            P('  令·%s → %s，1.5 秒后 %s'%(label,r,s))
            if key in('focus','spread','guard'):await g.shot('ord_%s_%s_%d'%(key,M,W))
        # 按住划到格子松手
        q=[z for z in keys if z[0]=='spread'][0];r=await g.ev(E("G.khOrder=null;G.khWheel=null;__pt('down',3,%f,%f);__T.frames(3);for(let i=1;i<=8;i++){__pt('move',3,%f+(%f-%f)*i/8,%f+(%f-%f)*i/8);__T.frames(1)}__pt('up',3,%f,%f);__T.frames(2);return [G.khOrder&&G.khOrder.note&&G.khOrder.note.msg,!!G.khWheel]"%(b['x'],b['y'],b['x'],q[2],b['x'],b['y'],q[3],b['y'],q[2],q[3])));P('  按住指挥键划到「分散」松手 →',r)
        # 轮盘开着：推摇杆、按技能、拖选
        r=await g.ev(E("G.khOrder=null;G.khWheel=null;"+TAP%(3,b['x'],b['y'],3,b['x'],b['y'])+"const w0=!!G.khWheel;__pt('down',9,HUD.joy.x,HUD.joy.y);__pt('move',9,HUD.joy.x+40,HUD.joy.y);__T.frames(3);const w1=!!G.khWheel,j=JOY.on;const n0=G.input.press.length;__pt('down',5,HUD.btn[1].x,HUD.btn[1].y);const w2=!!G.khWheel,a=!!khAim,n1=G.input.press.length;__T.frames(1);__pt('up',5,HUD.btn[1].x,HUD.btn[1].y);__T.frames(2);__pt('up',9,HUD.joy.x+40,HUD.joy.y);__T.frames(2);return {开着:w0,推摇杆后还开着:w1,摇杆能推:j,按技能后还开着:w2,进拖选:a,直接按下:n1-n0,残留:[PT.size,JOY.on,!!khAim]}"));P('  轮盘开着时推摇杆再按技能 →',r)
        # 救场：把坦克和团队打残
        await g.ev(E("G.khOrder=null;G.khTips=null;__T.god=0;const t=G.tank;t.hp=t.hpMax*.18;let n=0;for(const u of G.party)if(u!==t&&u!==G.player&&n++<5)u.hp=u.hpMax*.35;return 1"));c=None
        for i in range(12):
            await g.ev(E("const t=G.tank;t.hp=Math.min(t.hp,t.hpMax*.2);for(const u of G.party)if(u!==t&&u!==G.player)u.hp=Math.min(u.hp,u.hpMax*.42);__T.go(3,1);return 1"));c=await g.ev("khTacticCells(G).map(c=>[c.pick?c.pick.label:c.label||c.k,c.pick?c.pick.hint:'',c.x,c.y,c.w,c.h])")
            if c:break
        P('  救场格子',c);await g.shot('rescue_%s_%d'%(M,W))
        if c:
            x,y=c[0][2]+c[0][4]/2,c[0][3]+c[0][5]/2;P('  格子大小 %d×%d 像素'%(c[0][4]*k,c[0][5]*k));r=await g.ev(E(TAP%(3,x,y,3,x,y)+"return [G.khOrder&&G.khOrder.rescue&&G.khOrder.rescue.key,G.khOrder&&G.khOrder.note&&G.khOrder.note.msg]"));P('  点了 →',r)
        await g.ev('__T.god=.5;1')
        # 一路打下去，记战术提示和嘲讽、打断提示
        seen=collections.Counter();duty=collections.Counter();n=0
        for i in range(60):
            r=await g.ev("__T.go(24,6)");s=await g.ev("(()=>[khTacticCells(G).map(c=>c.pick?c.pick.label+'|'+(c.pick.hint||''):'晨光|'+(c.label||c.k)),G.khNotice&&G.khNotice.until>G.t?G.khNotice.s:'',FX.banner&&FX.banner.s||'',FX.toast&&FX.toast.s||'',!!(G.r3&&G.r3.tauntMe)])()")
            if isinstance(s,list):
                for a in s[0]:
                    if not seen[a]:
                        n+=1
                        if n<=4:await g.shot('tac_%s_%d_%d'%(M,n,W))
                    seen[a]+=1
                for a in s[1:4]:
                    if a:duty[re.sub(r'[\d.]+','#',a)]+=1
            if isinstance(r,list) and r[0]=='停':break
        P('  出现过的一键战术',dict(seen));P('  出现过的提示',[a for a,_ in duty.most_common(30)])
        r=await g.ev("(()=>{const b=HUD.retreat,k=CSSH/LH;return [khCanRetreat(G),Math.round(b.w*k),Math.round(b.h*k),khRaidLost(G)]})()");P('  撤退键',r)
        P('  存下的报错',await g.ev(FAULT),g.errors[:3])
    finally:await bye(g)
asyncio.run(main())
