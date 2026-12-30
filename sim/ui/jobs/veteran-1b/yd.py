# 十人团本从集合石打起。参数：职业 系 装备 本 英雄(0/1) 策略 打几个首领 方式(play 正常 / wipe 故意挑差的) 手动(hand)或全自动(full)打首领 从第几个首领开始
from vt import *
C,TI,GR,DG,HE,POL,NB,MODE,HOW=sys.argv[1],int(sys.argv[2]),sys.argv[3],sys.argv[4],int(sys.argv[5]),sys.argv[6],int(sys.argv[7]),sys.argv[8],sys.argv[9];FROM=int(sys.argv[10]) if len(sys.argv)>10 else 0
NAME={'youdu':'幽都狱','tianqing':'天倾墟','night':'永夜王庭'}[DG]
ORE="const o1=khOrangeId(ch.cls,%d),o2=khOrangeComId(ch.cls);for(const id of [o1,o2]){const s=ITEM[id].slot;ch.eq[s]=id;ch.khFinds=ch.khFinds||{};ch.khFinds[id]={at:Date.now(),source:'老号'}};%s"
async def center(e):return '(b=>b&&({x:b.x+(b.w||0)/2,y:b.y+(b.h||0)/2}))(%s)'%e
async def drag(a,i=0):
    """按住技能键往外拖，准星压到远处那只，停一下，松手"""
    r=await a.ev(E("""const p=G.player,S=W2S(p.x,p.y),L=H.foes().filter(u=>u.id!==p.target).map(u=>{const s=W2S(u.x,u.y);return {id:u.id,n:u.name,dx:s[0]-S[0],dy:s[1]-S[1]}}).filter(u=>Math.abs(u.dx)<LW*.45&&Math.abs(u.dy)<LH*.4).sort((a,b)=>Math.hypot(b.dx,b.dy)-Math.hypot(a.dx,a.dy));const f=L[0];if(!f)return null;const u=LH/CSSH,d=Math.hypot(f.dx,f.dy)/u;let t=0;while(2.1*t+.016*t*t<d&&t<110)t+=1;const b=HUD.btn[%d],n=Math.hypot(f.dx,f.dy)||1;return {id:f.id,n:f.n,from:p.target,x:b.x,y:b.y,vx:f.dx/n*t*u,vy:f.dy/n*t*u,all:L.length+1}"""%i))
    if not r:a.log('拖动：没有第二只怪');return None
    await a.pt('down',9,r['x'],r['y'])
    for k in range(1,9):await a.pt('move',9,r['x']+r['vx']*k/8,r['y']+r['vy']*k/8);await a.fr(.05)
    await a.fr(.2);await a.shot('拖动');pick=await a.ev("khAim&&khAim.pick");await a.pt('up',9,r['x']+r['vx'],r['y']+r['vy']);await a.fr(.15);a.taps+=1
    a.log('拖技能键选怪：想点',r['n'],r['id'],'亮的是',pick,'松手后目标',await a.ev("G.player.target"),'场上',r['all'],'只');return r
async def main():
    ex=ORE%(TI,"ch.khOrT={[o1]:3,[o2]:3};" if GR=='H3' else '')
    if FROM or HE:ex+="const bs=raidBosses('%s');for(const b of bs){ch.dg[b]=2;ch.khBook=ch.khBook||{}};"%DG
    g,a=await vet(C,TI,GR,extra=ex)
    try:
        await login(a)
        if FROM:await a.ev("(raidWeek(CH,%s).done=raidBosses('%s').slice(0,%d),saveGame(),1)"%('true' if HE else 'false',DG,FROM))
        await a.tt('集合石',root='#ui');await asyncio.sleep(.4);await a.fr(.4);await a.tt('团本',root='#s-meet',exact=True);await a.fr(.4)
        if NAME not in (await a.txt('#s-meet .ms-dg',60) or ''):
            await a.tt('▾',root='#s-meet',after=.4);await a.shot('选本');r=await a.tt(NAME,root='#ui',after=.4);a.log('选本',await a.txt('#s-meet .ms-dg',60))
        await a.tt('英雄' if HE else '普通',root='#s-meet',exact=True,after=.4);a.log('难度',await a.txt('#s-meet .ms-dg',60))
        a.log('挑人',*await pick10(a,MODE=='wipe'));await a.shot('team');a.log(await a.txt('#s-meet',600))
        if not await a.tt('出发',root='#s-meet',after=.2):return
        a.log('载入真秒',await loaded(a),await a.st());await a.fr(.6);await a.shot('in');await a.texts()
        t0=time.time();boss=None;done=0;lastshot=-99;tact=0;wipes=0;dragged=0;wheel=0;mode='full';log=[];LIM=float(os.environ.get('LIM','1050'))
        await auto_to(a,'full');await a.fr(.4);await a.shot('march')
        while time.time()-t0<LIM and done<NB:
            s=await a.st();scr=s.get('SCREEN')
            if scr!='play':
                pop=await a.txt('#s-pop',1600) or await a.txt('#ui>.on',1200) or '';b=[x[0] for x in await a.btns('#ui')]
                await a.shot('页_'+scr);a.log('弹出',scr,pop[:900],'| 键',b)
                if any(x.startswith(('需求','收下','贪婪','下一件','分配结果','换上','坐骑掷点','稍后领取')) for x in b):
                    await ui_walk(a,24,stop=lambda st:st.get('SCREEN')=='play',read=1.6,tag='loot');
                    if boss:done+=1;log.append(['赢',boss,round(s.get('t',0))]);boss=None;await a.shot('after_loot');lastshot=-99
                    continue
                if '团灭' in pop or '复盘' in pop or any('重' in x for x in b):
                    wipes+=1;log.append(['灭',boss]);await a.fr(6)
                    for x in b:
                        if any(k in x for k in ('重整','重来','重试')):
                            await a.tt(x[:6],root='#ui',after=1);break
                    await a.shot('重整后');a.log('重整后',await a.st());boss=None;await a.texts()
                    if wipes>=3:break
                    if HOW=='hand' and wipes>=2:a.log('手动灭两次，换全自动')
                    continue
                r=await ui_walk(a,6,stop=lambda st:st.get('SCREEN')=='play')
                if (await a.st()).get('SCREEN')!='play':break
                continue
            nb=s.get('boss')
            if nb and not boss:
                boss=nb[0];a.log('开打',boss,s);lastshot=-99
                if HOW=='hand' and wipes<2:await auto_to(a,'hand');mode='hand'
                await a.texts()
            if not nb and boss and s.get('state')=='play' and not await a.ev("H.foes().length"):
                a.log('首领没了',boss,s);T=await a.texts(1.0);print('这一战画面上的字',boss);[print('   ',x) for x in T if len(x[0])>=5][:60]
                await a.fr(1.5);await a.shot('倒了');
                if (await a.st()).get('SCREEN')=='play':
                    boss=None;done+=1;log.append(['赢',nb]);await auto_to(a,'full');mode='full'
                continue
            foes=await a.ev("H.foes().length")
            if not boss and foes>=2 and not dragged:
                dragged=1;await auto_to(a,'hand');await a.fr(.3);await drag(a,0);await a.fr(.6);await a.shot('拖后');await auto_to(a,'full')
            if boss and not wheel and await a.ev("khOrderReady(G)?1:0"):
                wheel=1;await a.hit("khWheelLayout(G).btn",after=.3);await a.shot('指挥轮盘');await a.hit("khWheelLayout(G).keys.find(k=>k.key==='focus')",after=.5);await a.shot('集火后')
            if boss:
                c=await a.ev("khTacticCells(G).map(c=>[c.x+c.w/2,c.y+c.h/2,c.pick?c.pick.label:(c.n||'晨光')])")
                if c:
                    tact+=1
                    if tact<=6:await a.shot('战术')
                    a.log('战术建议',[x[2] for x in c]);await a.pt('down',9,c[0][0],c[0][1]);await a.fr(.08);await a.pt('up',9,c[0][0],c[0][1]);a.taps+=1;await a.fr(.1)
            if mode=='hand' and boss:await a.ev("H.run(3,H.%s,12)"%POL)
            else:await a.ev("H.run(5,null,15)")
            s=await a.st();now=s.get('t',0)
            if boss and now-lastshot>(14 if done<3 else 25):lastshot=now;await a.shot('战%d'%now);a.log(s,'死',await a.ev("H.deaths"),'躲',await a.ev("H.dodge"),'按',await a.ev("H.press"))
            elif not boss and now-lastshot>45:lastshot=now;await a.shot('路%d'%now);a.log('路上',s)
        a.log('结束',log,'战术点了',tact,'灭',wipes,await a.st(),await a.errs());await a.shot('end')
        T=await a.texts(1.0);print('余下的字');[print('   ',x) for x in T if len(x[0])>=5][:40]
        print(await a.ev("[raidWeek(CH,%s).done,CH.khShards,CH.bag.map(i=>ITEM[i].n+ITEM[i].il),CH.gold,CH.pot]"%('true' if HE else 'false')))
    finally:await bye(g)
asyncio.run(main())
