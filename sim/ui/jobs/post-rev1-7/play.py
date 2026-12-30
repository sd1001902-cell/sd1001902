# 自动玩家：只用真触摸玩。python3 play.py 编号 章 据点序号 等级 阵营 职业 模式(0手动1基础2全自动) 分钟 宽 高 [new]
import sys,asyncio
from rv import *
TAG,CHAP,IDX,LV,FAC,CLS,MODE,MIN,W,H=sys.argv[1:11];IDX,LV,MODE,W,H=int(IDX),int(LV),int(MODE),int(W),int(H);MIN=float(MIN);NEW='new' in sys.argv;ENG='webkit' if 'webkit' in sys.argv else 'chrome'
ONE='one' in sys.argv     # 只做一个据点，换到下一站就停
MAKE=r"""(()=>{const fac='%s',cls='%s',lv=%d;const c=newChar(fac,FAC[fac].races[0],cls,'初行');
if(lv>1){c.lv=lv;c.gold=lv*20;c.pot=6;for(const s of SLOTS){const id=greenFor(cls,s,tierOf(lv));if(ITEM[id]&&mayEquip(c,ITEM[id]))c.eq[s]=id}
for(const j of botTrees(cls,0))for(const t of TREE[cls][j].t)for(let i=0;i<t.max;i++)if(!talAdd(c,t.id))break;if(lv>=6)khMainSet(c,0);eachSkillBar(c,lvLearn)}
addChar(c);CH=c;KhPosts.state('%s',c);c.posts['%s']={i:%d,w:0,on:0,n:{}};saveGame();return [c.name,charStats(c).il]})()"""
async def main():
    g=await boot(char=False,quiet=False,w=W,h=H,dpr=1.5 if W<1000 else 1,engine=ENG);p=P(g,TAG);await p.init()
    taps={'row':0,'mob':0,'skill':0,'ctx':0,'pop':0,'chip':0,'other':0}
    try:
        if NEW:
            await p.css('#khGo');await asyncio.sleep(1)
            if FAC=='star':await p.css('#cfac .opt',1);await asyncio.sleep(.3)
            i=await g.ev("[...document.querySelectorAll('#ccls .opt')].findIndex(e=>e.textContent.startsWith(CLS['%s'].n))"%CLS)
            b=await p.css('#ccls .opt',i);await asyncio.sleep(.4);await p.shot('建角色');await p.css('#cok')
        else:
            await g.ev(QUIET);print(await g.ev(MAKE%(FAC,CLS,LV,CHAP,CHAP,IDX)))
            await g.ev(E("enterCity();return 1"));await wait(g,"SCREEN==='play'&&!!G?1:0",40);await asyncio.sleep(1)
            await g.ev(E("window.__w=0;Promise.resolve(Journey.warp('%s')).then(()=>window.__w=1);return 1"%{'south':'waste' if IDX else ('pine' if FAC=='seal' else 'peach'),'qing':'marsh'}.get(CHAP,CHAP)));await wait(g,"window.__w&&SCREEN==='play'&&KhPosts.here()?.chap==='%s'?1:0"%CHAP,60)
        await wait(g,"SCREEN==='play'&&!!G&&(!G.pine||PineView.percent()>=100)?1:0",60);await asyncio.sleep(1);await p.shot('开头')
        t0=time.time();last='';lastn=None;pops=set();ctxs=set();lv=0;idle=time.time();dead=False;scrs={};since=time.time();tapsAt=dict(taps);nshot=0;start=None;lasttap=0;fight=0;dgn=0;incity=0;hints=set();periodic=0;stall=0;gt0=await g.ev('G.t');firstpost=None
        while time.time()-t0<MIN*60:
            await asyncio.sleep(.35);s=await p.st();now=time.time()
            if not s or '__err' in s:p.say('状态读不出',s);await asyncio.sleep(1);continue
            if s['err']:p.say('!!游戏报错窗');await p.shot('报错');print(await g.ev('khFaultText()'));break
            if firstpost is None and s['post']:firstpost=s['post']
            key=s['post']+str(s['w'])+s['ph'] if s['ch'] else ''
            if key:incity=0
            if key and key!=last:
                p.say('== 阶段',key,'等级 %d+%d%%'%(s['lv'],s['xp']),'上一段用 %.0f 秒'%(now-since),'点击',{k:taps[k]-tapsAt.get(k,0) for k in taps if taps[k]!=tapsAt.get(k,0)},s['trk']);last=key;since=now;tapsAt=dict(taps);await p.shot('阶段-'+key)
                if ONE and s['post'] and s['post']!=firstpost or s['ph']=='end' and ONE:await asyncio.sleep(4);await p.shot('到下一站路上');break
            if s['lv']!=lv:
                if lv:p.say('升到',s['lv']);await p.shot('升级%d'%s['lv'])
                lv=s['lv']
            sc=s['scr']
            if sc=='pop':
                sig=s['title']+'|'+'/'.join(s['btns'])
                if sig not in pops:pops.add(sig);await asyncio.sleep(.6);p.say('窗口',sig);await p.shot('窗-'+s['title'][:8].replace('/','').replace(' ',''))
                else:await asyncio.sleep(.5)
                if any(x in s['title'] for x in ('集合石',)):pass
                r=await p.css('#pbtns .big') if await g.pg.evaluate("!!document.querySelector('#pbtns .big')") else await p.css('#pbtns button');taps['pop']+=1;await asyncio.sleep(.6);idle=now;continue
            if sc!='play':
                k=scrs.get(sc,0);scrs[sc]=k+1
                if k<3:
                    p.say('页面',sc,await g.pg.evaluate("[...document.querySelectorAll('#s-'+%s+' button')].filter(e=>e.getBoundingClientRect().width>0).map(e=>(e.id||e.className)+':'+e.textContent.trim().slice(0,14)).slice(0,24)"%J(sc)));await p.shot('页-'+sc)
                if sc=='meet':
                    f=await g.pg.evaluate("document.querySelectorAll('#s-meet .ms-free').length")
                    if f:
                        await p.css('#s-meet .ms-free');await asyncio.sleep(.5);await p.css('#s-meet [data-ms-act="pick"]');await asyncio.sleep(.4)
                        if k<2:await p.shot('页-meet挑人')
                        await p.css('#s-meet [data-ms-act="invite"]');await asyncio.sleep(.5)
                    else:await p.css('#s-meet [data-ms-act="go"]');await asyncio.sleep(2)
                elif k>4:
                    r=await p.css('#s-%s .close'%sc) or await p.css('#mx') or await p.css('#s-%s button'%sc);await asyncio.sleep(.8)
                    if k>30:p.say('卡在页面',sc);break
                taps['other']+=1;await asyncio.sleep(.5);continue
            if s['ctx'] and s['ctx'] not in ctxs:ctxs.add(s['ctx']);p.say('按键出现',s['ctx']);await p.shot('键-'+s['ctx'][:10].replace('/',''))
            hint=await g.ev("G&&G.pine?G.pine.quest.info().hint:''")
            if hint and isinstance(hint,str) and hint not in hints:hints.add(hint);p.say('提示语',hint);await p.shot('提示')
            if not s['alive']:
                if not dead:dead=True;p.say('倒下了',s['trk']);await p.shot('倒下')
                await asyncio.sleep(1);continue
            if dead:dead=False;p.say('又活了');await p.shot('复活')
            if now-periodic>25:periodic=now;await p.shot('过程')
            dg=await g.ev("G.kind==='dungeon'?[G.dgId,G.state,G.stage?.n||'',!!G.pull,G.party.map(u=>u.alive?1:0).join('')]:null")
            info=await g.ev("[!!(G.player.combat||G.byId[G.player.target]?.alive),G.player.target||0,Math.hypot(G.player.mx||0,G.player.my||0)>.05,!!(G.pine?.trip||G.ql?.road||G.ridge?.road||/^(赶路|前往)/.test(HUD.track[0]?.txt||'')),G.player.sk.map((id,i)=>id&&SK[id]&&!(G.player.cds[id]>0)?1:0),!!G.player.cast,!!(G.pine&&khTownField(G)),(()=>{const t=G.byId[G.player.target];return !!t?.combat||!G.units.some(u=>u.team===1&&u.alive&&u.combat&&Math.hypot(u.x-G.player.x,u.y-G.player.y)<260)})(),G.player.pot>0&&!(G.player.potCd>0),Math.round(G.player.target&&G.byId[G.player.target]?Math.hypot(G.byId[G.player.target].x-G.player.x,G.byId[G.player.target].y-G.player.y):0)]")
            if s['mode']!=MODE and not info[6] and not (dg and s['mode']==2):
                b=await g.ev('[HUD.basic.x+HUD.basic.w/2,HUD.basic.y+HUD.basic.h/2]');await p.tapL(*b);taps['chip']+=1;await asyncio.sleep(.3)
                if taps['chip']<4:p.say('切模式，现在',await g.ev('KH_MODES[khMode(G)]'))
                if taps['chip']>40:p.say('模式切不过去');break
                continue
            async def skills():
                for i,ok in enumerate(info[4][:7]):
                    if ok and i<len(info[4]):await p.btn(i) if i<7 else None;taps['skill']+=1;return True
            if dg:
                if dgn==0:dgn=1;p.say('进副本',dg);await p.shot('副本里');await asyncio.sleep(1)
                if s['ctx'] in ('坦克开怪','自动寻路'):await p.ctx();taps['ctx']+=1;await asyncio.sleep(.5)
                if s['mode']!=2 and now-t0>10:
                    b=await g.ev('[HUD.basic.x+HUD.basic.w/2,HUD.basic.y+HUD.basic.h/2]');await p.tapL(*b)
                elif not info[0]:pass
                since2=now;idle=now;continue
            if dgn:p.say('出副本',s['trk'],s['lv'],s['xp']);await p.shot('出副本');dgn=0
            n=','.join(s['n'])
            if n!=lastn:
                p.say('计数',n,'%d+%d%%'%(s['lv'],s['xp']),'血%d'%s['hp']);lastn=n;idle=now;nshot+=1
                if nshot<4 or s['k'] in('pick','boss','look') and nshot%2:await p.shot('计数')
            trip=info[3]
            if trip or info[2]:idle=now
            if s['ph']=='end':p.say('本章走完',s['trk']);await p.shot('走完');await p.row('end');await asyncio.sleep(3);await p.shot('点走完那行');p.say(await p.st());break
            if s['ph'] in ('offer','turnin'):
                if not trip and now-lasttap>1.6:
                    if s['ctx'].endswith('说话'):await p.ctx();taps['ctx']+=1
                    else:
                        if not await p.row('npc'):p.say('没有 npc 这一行',s['trk'])
                        taps['row']+=1
                    lasttap=now
                    if now-since>90:p.say('接交卡住',s,info);await p.shot('卡住');stall+=1;since=now
                    if stall>3:break
                continue
            # 干活
            if s['hp']<50 and info[8] and not s['scr']!='play':
                b=await g.ev('[HUD.pot.x,HUD.pot.y]');await p.tapL(*b);taps['pot']=taps.get('pot',0)+1;p.say('喝药','血%d'%s['hp'])
            if info[6] and not trip and now-lasttap>4:
                if not incity:incity=1;p.say('在主城',s['trk'],s['lv'],s['xp']);await p.shot('主城')
                await p.tapL(*(await g.ev("[HUD.map.x+HUD.map.w/2,HUD.map.y+HUD.map.h+16]")));taps['row']+=1;lasttap=now;continue
            if info[0] and MODE<2 and not info[7]:      # 目标不是打我的那只，点换目标
                b=await g.ev('[HUD.cyc.x,HUD.cyc.y]');await p.tapL(*b);taps['cyc']=taps.get('cyc',0)+1;await asyncio.sleep(.25)
            if info[0] and MODE<2 and (info[9]<70 or MODE==1 and info[9]<240 and CLS in('mage','hunter','priest','warlock')) or info[0] and MODE<2 and now-lasttap<1.5:
                if now-fight>.9:await skills();fight=now
                idle=now;continue
            wait_=.8 if MODE<2 else 6
            if s['k']=='dungeon':
                if s['ctx'].startswith('进入') :await p.ctx();taps['ctx']+=1;await asyncio.sleep(1.2);continue
                wait_=1.5
            if not trip and (now-idle>wait_ or info[0] and MODE<2) and now-lasttap>1.6:
                if s['hp']<50 and MODE<2 and s['k'] in('kill','boss'):
                    if now-idle<8:continue
                r=await p.row(s['at']);taps['row']+=1;lasttap=now
                if not r:p.say('没有这行',s['at'],s['trk'])
                if MODE<2 and s['k'] in('kill','boss') and info[1]:await skills()
            if now-idle>45:
                p.say('!!停了 45 秒没进展',s,info,await g.ev("[Math.round(G.player.x),Math.round(G.player.y)]"));await p.shot('没进展');idle=now;stall+=1
                if stall>4:break
        s=await p.st();p.say('收工',s['ch'],s['post'],s['w'],s['ph'],'等级 %d+%d%%'%(s['lv'],s['xp']),'总点击',taps,'游戏时间',s['gt'],'真实 %.0f'%(time.time()-t0));await p.shot('收工')
    except Exception as e:
        import traceback;traceback.print_exc();await p.shot('脚本出错')
    finally:
        print('errors',g.errors[:8]);print('外站',[r for r in g.reqs if r[2]==404 or r[2]==0][:8])
        L=p.names
        for i in range(0,len(L),12):sheet(L[i:i+12],TAG+'_拼%02d'%(i//12),3,600,q=74)
        for n in L:
            f=os.path.join(OUT,n+'.jpg')
            if len(L)>60 and os.path.exists(f):Image.open(f).save(f,quality=62)
        await bye(g)
asyncio.run(main())
