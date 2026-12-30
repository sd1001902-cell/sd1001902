# 补测巡游：tour2.py 宽 高 段 [内核]
from u import *
W,H,SEG=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3];ENG=sys.argv[4] if len(sys.argv)>4 else 'chrome'
RES=[];T0=time.time()
async def P(g,name,full=False):
    await asyncio.sleep(.3);A=await aud(g,name);pa(A,full);RES.append(A);return A
async def pop(g):return await g.pg.evaluate("()=>{const e=document.querySelector('#s-pop.on');return e?[(document.querySelector('#ptitle')||{}).innerText,(document.querySelector('#pbody')||{}).innerText.slice(0,200),[...document.querySelectorAll('#pbtns button')].map(b=>b.innerText+(b.className=='big'?'★':''))]:null}")
Q11="(()=>{CH.qd=CH.qd||{};CH.qd.q11=1;saveGame();return 1})()"
async def seg_city(g):      # 老号带周进度、公会、三城两阵营
    for f in ('seal','star'):
        await g.char('mage',0,'T3',40,f);await g.ev(Q11);await g.ev("(()=>{CH.gold=1234567;CH.pot=20;CH.khShards=12;return 1})()");await city(g);await asyncio.sleep(5);await P(g,'city_'+f,True)
        for i in range(3):
            await city(g);r=await click(g,'#khWeek button',i=i,wait=1,quiet=True);print('周进度',i,r,await scr(g),await pop(g));await P(g,'week%d_%s'%(i,f))
    await g.char('mage',0,'T3',24,'star','female','丨长名字六丨');await g.ev("(()=>{CH.xp=1234;CH.gold=98765;CH.khRest=999;return 1})()");await city(g);await asyncio.sleep(1);await P(g,'city_lv24')
    # 聊天条、小地图、菜单键、任务字
    await click(g,'#soc-strip',wait=1);print('聊天条 →',await scr(g))
    for nm,ex in (('小地图','[HUD.map.x+40,HUD.map.y+30]'),('菜单键','[HUD.menu.x,HUD.menu.y]'),('任务字','[HUD.map.x+60,HUD.map.y+HUD.map.h+16]'),('坐骑键','[HUD.mount.x,HUD.mount.y]')):
        await city(g);await asyncio.sleep(.4);p=await g.ev(ex);k=await g.ev('CSSH/LH');await g.tap(p[0]*k,p[1]*k);await asyncio.sleep(1);print(nm,'→',await scr(g),await pop(g));await P(g,'tap_'+{'小地图':'map','菜单键':'menu','任务字':'task','坐骑键':'mount'}[nm])
async def seg_five(g):
    await g.ev(Q11);print('进五人本',await five(g,'ruins'));await asyncio.sleep(1.2);print('先弹说明',await pop(g));await P(g,'five_hud')
    for tab in ['char','bag','skill','tal','quest','set']:
        await g.ev("openMenu('%s')"%tab);await P(g,'five_m_'+tab)
    await click(g,'#sback',wait=.5);print(await pop(g));await P(g,'pop_exit');await click(g,'#pbtns button',i=0);print('接着打 →',await scr(g))
    await g.ev("(()=>{khSuspendGame();return 1})()");await asyncio.sleep(.4);await g.ev("(()=>{khResumeGame();return 1})()");await asyncio.sleep(.6);print('切后台回来',await scr(g),await pop(g));await P(g,'pop_pause');await click(g,'#pbtns button','设置',wait=.5);print('暂停→设置',await scr(g),await g.ev('MENU_TAB'));await click(g,'#mx',wait=.5);print('关设置',await scr(g),await g.ev('PAUSED'))
    await g.ev("(()=>{khSuspendGame();return 1})()");await asyncio.sleep(.3);await g.ev("(()=>{khResumeGame();return 1})()");await asyncio.sleep(.5);await click(g,'#pbtns button','继续',wait=.4);await P(g,'pop_count');await asyncio.sleep(3.6);print('数完三秒',await scr(g),await g.ev('PAUSED'))
    await g.ev("(()=>{khFault('测试',Error('测试用的假错误'));khFaultStop();return 1})()");print('出错兜底',await pop(g));await P(g,'pop_fault');await click(g,'#pbtns button','回主城',wait=2);print(' →',await scr(g))
    await g.ev(Q11);await five(g,'ruins');await asyncio.sleep(1);await g.ev("showWipe()");await asyncio.sleep(.5);print('团灭',await pop(g));await P(g,'pop_wipe')
async def seg_world(g):
    for z,op in (('pine',"south"),('waste','south'),('marsh','marsh'),('youshan','ridge'),('zhuolu','ridge'),('sun','south')):
        try:
            if op=='south':await south(g,z)
            elif op=='marsh':await marsh(g,'bridge')
            else:await ridge(g,z)
            await asyncio.sleep(1);await g.ev("WorldAtlas.open()");await asyncio.sleep(.9);await P(g,'world_'+z);await g.ev("WorldAtlas.close()");await g.ev("Journey.localMap()");await asyncio.sleep(1);await P(g,'region_'+z);await g.ev("RegionAtlas.close()")
            await g.ev("openMenu('quest')");await P(g,'quest_'+z);await g.ev("(()=>{MENU_TAB='set';buildMenu();return 1})()");await P(g,'set_'+z);await g.ev("closeMenu()")
        except Exception as e:print('出错',z,repr(e)[:200])
    # 世界地图上画着的副本名点了有没有反应
    await city(g);await g.ev("WorldAtlas.open()");await asyncio.sleep(.8);r=await g.pg.evaluate("()=>{const b=document.querySelector('.wa-land').getBoundingClientRect();return [b.x,b.y,b.width,b.height]}")
    for nm,x,y in (('天倾墟',.49,.095),('永夜王庭',.905,.125),('幽都狱',.13,.335),('北极天柜',.70,.125),('凶水泽',.505,.305),('流波海墟',.945,.335),('星陨遗迹',.51,.555)):
        a=await g.pg.evaluate("()=>document.querySelector('#s-world').innerHTML.length+document.querySelector('.wa-hint').innerText");await g.tap(r[0]+r[2]*x,r[1]+r[3]*y);await asyncio.sleep(.4);b=await g.pg.evaluate("()=>document.querySelector('.wa-hint')?document.querySelector('#s-world').innerHTML.length+document.querySelector('.wa-hint').innerText:'关了'");print('点地图上的',nm,'→',await scr(g),'没反应' if a==b else b)
    # 低等级锁着的图
    await g.char('mage',0,'T0',5);await city(g);await g.ev("WorldAtlas.open()");await asyncio.sleep(.8);await P(g,'world_lv5');await click(g,'.wa-pin.wa-locked',wait=.4);print('点锁着的',await g.pg.evaluate("()=>document.querySelector('.wa-hint').innerText"));await P(g,'world_locked')
async def seg_npc(g):
    await g.ev(Q11);await g.ev("(()=>{CH.gold=5000;CH.pot=3;return 1})()");await city(g);await asyncio.sleep(.6)
    for k in ('market','dungeon','arena','battle'):
        await city(g);await asyncio.sleep(.5);p=await g.ev("(()=>{const n=Capital.locals().find(a=>a.kind==='%s'),d=G.pine;return W2S(n.x*d.K,(n.y-20)*d.KY)})()"%k);s=await g.ev('CSSH/LH');await g.tap(p[0]*s,p[1]*s);await asyncio.sleep(1);print('点城里的',k,'→',await scr(g),await pop(g));await P(g,'npc_'+k)
    await city(g);await g.ev("Capital.service('market')");await asyncio.sleep(.4)
    for t in ('买 1','买 5','卖掉'):
        r=await click(g,'#nbody button',t,wait=.3,quiet=True);print('  军需官',t,r and r[2],await g.ev('[CH.gold,CH.pot,CH.bag.length]'))
    await P(g,'npc_after');await click(g,'#nclose');print('离开',await scr(g))
    # 新号没开放时
    await g.char('mage',0,'T0',3,extra="ch.gold=0;ch.bag=[]");await city(g)
    for k in ('market','dungeon','arena','battle'):
        await city(g);await g.ev("Capital.service('%s')"%k);await asyncio.sleep(.6);print('3 级点',k,'→',await scr(g),await pop(g),await g.ev("FX.toast&&FX.toast.s"));await P(g,'low_'+k)
async def seg_sheets(g):      # 行记四个页签、附近事件、同伴
    await south(g,'waste');await asyncio.sleep(1)
    for k in ('log','map','progress','wander','invite'):
        await g.ev("openMenu('quest')");await asyncio.sleep(.4);r=await click(g,'[data-pine=%s]'%k,wait=.8,quiet=True);print(k,r and r[2],await scr(g),await pop(g));await P(g,'pine_'+k)
        if k=='log':
            n=await g.pg.evaluate("()=>document.querySelectorAll('.ssTabs button').length")
            for i in range(n):
                await click(g,'.ssTabs button',i=i,wait=.4);await P(g,'pine_log%d'%i)
        await g.ev("(()=>{try{G.pine.ui.close()}catch(e){};uiShow('');PAUSED=false;if(typeof RegionAtlas!=='undefined'&&SCREEN==='region')RegionAtlas.close();return 1})()");await asyncio.sleep(.2)
async def seg_legend(g):
    await g.ev("khLegendBook(()=>uiShow(''))") if False else None
    await city(g);await g.ev("openMenu('char')");await g.ev("khLegendBook(khFitBack)");await asyncio.sleep(1);await P(g,'legend')
    await g.ev("(()=>{G=null;return 1})()");
    # 首领攻略手册：五人本、团本从大地图点开
    await g.char('mage',0,'T3',40);await g.ev(Q11);await five(g,'ruins');await asyncio.sleep(1);await g.ev("(()=>{uiShow('');PAUSED=false;HUD.mapBig=true;return khMapGuideOpen(G,DUNGEON[G.dgId].stages.filter(s=>s.boss)[0].boss)})()");await asyncio.sleep(.6);print('攻略',await scr(g));await P(g,'guide_five0')
    for i in (1,2):
        await click(g,'.kmg-page [data-tab="%d"]'%i,wait=.4);await P(g,'guide_five%d'%i)
    await click(g,'[data-turn="1"]',wait=.4);await P(g,'guide_next');await click(g,'[data-back]',wait=.4);print('返回地图',await scr(g),await g.ev('HUD.mapBig'))
    await raid(g,'youdu');await asyncio.sleep(1);await g.ev("(()=>{uiShow('');PAUSED=false;HUD.mapBig=true;return khMapGuideOpen(G,DUNGEON[G.dgId].stages.filter(s=>s.boss)[0].boss)})()");await asyncio.sleep(.6);print('团本攻略',await scr(g))
    for i in (0,1,2):
        await click(g,'.kmg-page [data-tab="%d"]'%i,wait=.4);await P(g,'guide_raid%d'%i)
async def seg_missing(g):pass
async def main():
    kw={}
    g=await boot('mage',0,'T3',40,w=W,h=H,engine=ENG,safe=W in (844,932),**kw);print('开好',round(time.time()-T0,1),'秒',W,H,ENG,SEG)
    try:await globals()['seg_'+SEG](g)
    except Exception:
        import traceback;traceback.print_exc();await g.shot('zz_err')
    await errs(g,SEG);json.dump(RES,open(os.path.join(OUT,'res_%s_%d_%s.json'%(SEG,W,ENG)),'w'),ensure_ascii=False);print('用时',round(time.time()-T0));await bye(g)
asyncio.run(main())
