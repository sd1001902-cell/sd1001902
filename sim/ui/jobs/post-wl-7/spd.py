# 真时间测跑图速度：python3 spd.py 职业 天赋 地图 降速 花样 秒数
from kh import *
cls,tree,dg,thr,var,sec=sys.argv[1],int(sys.argv[2]),sys.argv[3],int(sys.argv[4]),sys.argv[5],float(sys.argv[6])
HOOK=E(r"""
if(window.__S)return 1;const S=window.__S={frames:0,ticks:0,maxPer:0,rows:[],over:[],overN:0,fr:{},segs:[],near:[]};
const T0=tickG;let real0=0;
tickG=function(g){const p=g.player,x=p.x,y=p.y,mt=(g.party||[]).map(u=>[u,u.x,u.y]),bs=(p.wl?.beasts||[]).map(b=>[b,b.x,b.y]);const r=T0(g);S.ticks++;S.fr.n=(S.fr.n||0)+1;
 if(G===g&&g.player===p){const d=Math.hypot(p.x-x,p.y-y),ride=khRideSpeed(g,p),cap=p.spd*1.35*1.09/30+.6;S.dist=(S.dist||0)+d;
  if(g.calm>4){S.cd=(S.cd||0)+d;if(d>.5)S.ct=(S.ct||0)+1;}else{S.fd=(S.fd||0)+d;if(d>.5)S.ft=(S.ft||0)+1}
  if(d>cap){S.overN++;if(S.over.length<60)S.over.push([+g.t.toFixed(2),+d.toFixed(1),p.dash?'dash':'',p.kb?'kb':'',p.cast?.id||'',p.actId||'',+g.calm.toFixed(1),+(p.mx||0).toFixed(2),+(p.my||0).toFixed(2),!!g.pull,g.stage?.n||'',Math.round(p.x),Math.round(p.y)])}
  for(const [u,a,b] of mt)if(u!==p){const e=Math.hypot(u.x-a,u.y-b);if(e>u.spd*1.35*1.09/30+.6)S.mate=(S.mate||0)+1}
  for(const [q,a,b] of bs){const e=Math.hypot(q.x-a,q.y-b);S.bmax=Math.max(S.bmax||0,e);if(e>12)S.bover=(S.bover||0)+1}
 }return r};
const F0=khFrame;khFrame=function(n){S.frames++;S.fr.n=0;const v=F0(n);S.maxPer=Math.max(S.maxPer,S.fr.n);return v};
const R0=render;let rx=null,ry=0,cx=0,cy=0,rt=0;S.rseg=0;S.jump=[];
render=function(g,al){R0(g,al);const p=g.player,x=lerp(p.px,p.x,al),y=lerp(p.py,p.y,al),n=performance.now();if(rx!==null&&n>rt){const d=Math.hypot(x-rx,y-ry),v=d/((n-rt)/1000);if(d>16&&v>330&&S.jump.length<40)S.jump.push([+g.t.toFixed(2),Math.round(d),Math.round(v),Math.round(n-rt),+al.toFixed(2)]);S.rd=(S.rd||0)+d;S.camd=(S.camd||0)+Math.hypot(CAM.x-cx,CAM.y-cy)}rx=x;ry=y;cx=CAM.x;cy=CAM.y;rt=n};
return 2""")
SNAP="(()=>{const S=window.__S,p=G?G.player:{};return {now:performance.now(),t:G?G.t:0,frames:S.frames,ticks:S.ticks,max:S.maxPer,dist:S.dist||0,cd:S.cd||0,ct:S.ct||0,fd:S.fd||0,ft:S.ft||0,rd:S.rd||0,camd:S.camd||0,overN:S.overN,mate:S.mate||0,bover:S.bover||0,bmax:S.bmax||0,x:p.x|0,y:p.y|0,spd:p.spd,ride:G?G.khRide:'',calm:G?+G.calm.toFixed(1):0,pull:G?!!G.pull:0,alive:p.alive,scr:SCREEN,paused:PAUSED,st:G?G.state:'',stage:G&&G.stage?G.stage.n:'',cast:p.cast?p.cast.id:'',mode:G?khMode(G):0,walk:p.walk|0}})()"
async def main():
    g=await boot(cls,tree,'T3',40,throttle=max(0,thr),engine='webkit' if thr<0 else 'chrome')
    try:
        ex=[]
        if var.startswith('mount'):
            ex=await g.ev(E("for(const id of ['horse','%s'])if(!khMountOwned(CH,id))khMountGrant(CH,id,{});CH.khSaddle='%s';CH.khMounted=1;saveGame();return [khRideOf(CH)]"%(var[6:],var[6:])));print('坐骑',ex)
        else:print('坐骑',await g.ev(E("if(!khMountOwned(CH,'horse'))khMountGrant(CH,'horse',{});CH.khSaddle='horse';CH.khMounted=1;return [khRideOf(CH)]")))
        await g.ev(HOOK)
        if var=='again':
            for i in range(4):
                await keystone(g,dg,8);await g.ev(E("khSetMode(2);return 1"));await asyncio.sleep(5);await city(g);await asyncio.sleep(1)
        if var=='field':
            await g.ev(E("G=null;enterField();return 1"));await asyncio.sleep(3);await g.ev(E("setAuto(true);return 1"));await asyncio.sleep(4)
            print('窗口',await g.ev(E("try{openMenu('quest')}catch(e){return String(e)}return [SCREEN,PAUSED]")));await asyncio.sleep(3);print('续转',await g.ev("[!!khRollWindow(),KH_FLOWING]"))
        if var=='five':await five(g,dg);await asyncio.sleep(2);await g.ev(E("khSetMode(2);return 1"));await asyncio.sleep(8)
        if var=='normal5':await g.ev(E('CH.qd.q11=1;return 1'));await five(g,dg)
        else:await keystone(g,dg,8)
        lv=int(var[2:]) if var.startswith('lv') else 8
        if var.startswith('lv'):await keystone(g,dg,lv)
        if var=='re':      # 不回主城，直接再开
            for i in range(5):
                await g.ev(E("khSetMode(2);return 1"));await asyncio.sleep(4);await g.ev(E("ksLaunch('%s',8,{aff:[],own:true,pre:true},null,true);return 1"%dg));await asyncio.sleep(1)
        if var in('raise','raisewl'):      # 真从低级一路升上来的角色，不走造角色
            await g.ev(E("const c=newChar('star','human',CH.cls,'升级');for(let l=2;l<=40;l++){c.lv=l;khTalTop(c,%d)}addChar(c);CH=c;CH.qd.q11=1;khMountGrant(CH,'horse',{});CH.khSaddle='horse';CH.khMounted=1;saveGame();return 1"%tree));await keystone(g,dg,8)
        if var=='map':
            for i in range(3):
                await g.ev(E("HUD.mapBig=true;return 1"));await asyncio.sleep(.6);await g.ev(E("HUD.mapBig=false;openMenu('bag');return 1"));await asyncio.sleep(.6);await g.ev(E("closeMenu();return 1"));await asyncio.sleep(.4)
        await asyncio.sleep(1);await g.ev(E("khSetMode(2);return 1"))
        if var!='base':await g.ev(E("for(const u of G.party){u.pow*=10;u.hp=u.hpMax=u.hpMax*30}return 1"))      # 打得快，多跑几段路
        if var=='king':await g.ev(E("khPressBurst();return 1"))
        a=await g.ev(SNAP);z=a;t0=time.time();print('起',J(a))
        while time.time()-t0<sec:
            await asyncio.sleep(5);b=await g.ev(SNAP)
            if not isinstance(b,dict) or '__err' in b:print(b);continue
            if var=='toggle':await g.ev(E("for(const m of [0,1,2,0,2])khSetMode(m);return 1"))
            if var=='joy':await g.ev(E("KEYS.w=window.__j=!window.__j;return 1"))
            if var=='king' and b['calm']>4:await g.ev(E("G.player.cds.wl_king=0;khPressBurst();return 1"))
            w=(b['now']-a['now'])/1000;ct=b['ct']-a['ct'];ft=b['ft']-a['ft']
            print('%5.0fs 游戏%.2f倍 %dfps 每帧最多%d拍 走%.0f/秒 脱战均速%s 交战均速%s 镜头%.0f/秒 超速拍%d 队友超%d 兽超%d(最大%.1f) spd%.1f %s %s calm%s %s %s %s %s'%((b['now']-z['now'])/1000,(b['t']-a['t'])/w,(b['frames']-a['frames'])/w,b['max'],(b['dist']-a['dist'])/w,round((b['cd']-a['cd'])/ct*30) if ct else '-',round((b['fd']-a['fd'])/ft*30) if ft else '-',(b['camd']-a['camd'])/w,b['overN']-a['overN'],b['mate']-a['mate'],b['bover']-a['bover'],b['bmax'],b['spd'] or 0,b['ride'],b['scr'],b['calm'],b['stage'],b['st'],b['x'],b['y']),'死' if not b['alive'] else '',b['cast']);a=b
            if b['st']!='play' or b['scr'] not in('play',):
                print('停',b['scr'],b['st']);
                if b['scr']!='play':break
        r=await g.ev("({over:window.__S.over,jump:window.__S.jump})");print('超速',J(r['over'][:40]));print('画面跳',J(r['jump']));await g.shot('end');print('错',g.errors[:5])
    finally:await bye(g)
asyncio.run(main())
