# 巡游：tour.py 宽 高 段 [webkit]。每页截图加体检，结果写成 JSON
from u import *
W,H,SEG=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3];ENG=sys.argv[4] if len(sys.argv)>4 else 'chrome'
RES=[];T0=time.time()
async def P(g,name,full=False):
    await asyncio.sleep(.25);A=await aud(g,name);pa(A,full);RES.append(A);return A
async def seg_home(g):
    await P(g,'home_new')
    await g.ev("$('#khMigrate').onclick()");await asyncio.sleep(.6);await P(g,'vault_new')
    await click(g,'#kcTempTab');await P(g,'vault_temp_new');await click(g,'#khExit');await P(g,'home_back')
    await click(g,'#khGo');print('开始游戏后',await scr(g));await P(g,'create_seal')
    for i,b in enumerate(['#cfac .opt','#csex .opt']):
        await click(g,b,i=1)
    await P(g,'create_star_female')
    for k in range(6):
        await click(g,'#ccls .opt',i=k,wait=.35);await P(g,'create_cls%d'%k)
    await click(g,'#cback');print('返回后',await scr(g));await P(g,'title_empty')
    await click(g,'#khMain');print('返回首页',await scr(g))
async def seg_title(g):
    # 1 个、4 个、8 个、9 个角色
    await g.char('mage',0,'T3',40);await g.ev("CH=null;toTitle()");await asyncio.sleep(.8);await P(g,'title_1')
    for i,(c,l,f,s) in enumerate([('warrior',1,'star','female'),('priest',12,'seal','male'),('hunter',33,'star','male')]):await g.char(c,0,'T0' if l<40 else 'T1',l,f,s,['长名字六个','阿烈','Mg_99'][i])
    await g.ev("CH=null;SEL=1;toTitle()");await asyncio.sleep(.8);await P(g,'title_4')
    for i,(c,l,f,s) in enumerate([('rogue',40,'seal','female'),('paladin',22,'star','male'),('mage',8,'star','female'),('warrior',40,'seal','male')]):await g.char(c,1,'T2' if l==40 else 'T0',l,f,s,['夜雨','星野','荒牙','孤山'][i])
    await g.ev("CH=null;SEL=0;toTitle()");await asyncio.sleep(.9);await P(g,'title_8')
    await click(g,'#tdel');await P(g,'pop_delete');await click(g,'#pbtns button',i=0)
    await g.ev("(()=>{const c=JSON.parse(JSON.stringify(SAVE.chars[1]));c.id='x9';c.name='第九人';SAVE.chars.push(c);const d=JSON.parse(JSON.stringify(SAVE.chars[2]));d.id='x10';d.name='第十人';SAVE.chars.push(d);buildTitle();return 1})()");await asyncio.sleep(.9);await P(g,'title_10')
    await g.ev("(()=>{SAVE.chars.length=8;delete SAVE.chars[3].sex;SEL=3;buildTitle();return 1})()");await asyncio.sleep(.6);await P(g,'title_nosex');await click(g,'#tgo');await P(g,'pop_sex')
    await click(g,'#pbtns button',i=0);print('返回',await scr(g))
    await click(g,'#khVaultTab');await asyncio.sleep(.6);await P(g,'vault_cloud');await click(g,'#kcTempTab');await P(g,'vault_temp')
    await click(g,'#khExit');await P(g,'home_char')
    await g.ev("(()=>{$('#khUpdate').hidden=false;return 1})()");await P(g,'home_update')
    await g.ev("(()=>{$('#khUpdate').hidden=true;$('#khPackTip').hidden=false;$('#khPackTip').textContent='离线下载停在 37%';return 1})()");await P(g,'home_packtip')
    await g.ev("(()=>{$('#khAddHome').hidden=false;return 1})()");await P(g,'home_addhome')
async def seg_city(g):
    print('进城',await city(g));await asyncio.sleep(1.5);await P(g,'city',True)
    m=await g.ev("[HUD.menu.x,HUD.menu.y,HUD.menu.r,HUD.map.x,HUD.map.y,HUD.map.w,HUD.map.h,CSSH/LH,LW,LH,SAFE.l,SAFE.r,SAFE.b]");print('主城画布键位',m)
    for t in ['角色','背包','技能','天赋','任务','设置']:
        await city(g);await click(g,'#cbar .btn',t);await asyncio.sleep(.35);await P(g,'m_'+{'角色':'char','背包':'bag','技能':'skill','天赋':'tal','任务':'quest','设置':'set'}[t],True)
        await click(g,'#mx');print('  关后',await scr(g))
async def seg_char(g):
    await city(g);await g.ev("openMenu('char')");await asyncio.sleep(.5)
    for s in ['head','ring2','weapon','trinket']:
        await g.ev("(()=>{ITEM_SEL=null;buildMenu();return 1})()");await click(g,'[data-khslot=%s]'%s);await P(g,'char_'+s)
    await g.ev("(()=>{ITEM_SEL=null;buildMenu();return 1})()")
    await click(g,'[data-khf=stats]');await P(g,'pop_stats');await click(g,'#pbtns button')
    await click(g,'[data-khf=fits]');await P(g,'pop_fits');await click(g,'[data-khedit]',i=0);await P(g,'pop_fitsave');await click(g,'#pbtns button','保存');await P(g,'pop_fits2');await click(g,'[data-khedit]',i=0);await P(g,'pop_fitedit');await click(g,'#pbtns button','移除');await P(g,'pop_fitdel');await click(g,'#pbtns button',i=0);await click(g,'#pbtns button','取消');await click(g,'#pbtns button','返回')
    for k in ['sets','orange','book','mount','vanity','dress']:
        await g.ev("(()=>{MENU_TAB='char';ITEM_SEL=null;buildMenu();uiShow('menu');return 1})()");await asyncio.sleep(.2);await click(g,'[data-khf=%s]'%k,wait=.9);await P(g,'from_char_'+k)
    await g.ev("(()=>{MENU_TAB='char';ITEM_SEL=null;buildMenu();uiShow('menu');return 1})()")
async def seg_bag(g):
    await g.ev(E("const ch=CH;"+RICH+"saveGame();return ch.bag.length"));await city(g);await g.ev("openMenu('bag')");await asyncio.sleep(.6);await P(g,'bag_full',True)
    for i in range(0,14,2):
        r=await click(g,'[data-khbag="%d"]'%i,wait=.3)
        if r:await P(g,'bag_i%d'%i)
    await click(g,'[data-khf=try]');await P(g,'pop_try');await click(g,'#pbtns button','返回')
    await click(g,'[data-khf=tidy]',wait=.8);await P(g,'pop_tidy');await g.ev("(()=>{MENU_TAB='bag';ITEM_SEL=null;buildMenu();uiShow('menu');return 1})()")
    i=await g.ev("CH.bag.findIndex(x=>ITEM[x].q>=3&&!khFitProtected(CH,x))")
    if i>=0:
        await click(g,'[data-khbag="%d"]'%i);await click(g,'[data-khf=sell]');await P(g,'pop_sell');await click(g,'#pbtns button',i=0)
    i=await g.ev("CH.bag.findIndex(x=>mayEquip(CH,ITEM[x])&&khSetLoss(CH,ITEM[x]))")
    if i>=0:
        await g.ev("(()=>{ITEM_SEL=null;buildMenu();return 1})()");await click(g,'[data-khbag="%d"]'%i);await click(g,'[data-khf=wear]');await P(g,'pop_wear');await click(g,'#pbtns button',i=0)
    await g.ev("(()=>{CH.khStash=[{id:CH.bag[0]},{id:CH.bag[1]}];buildMenu();return 1})()");await click(g,'[data-khf=stash]',wait=.8);await P(g,'pop_stash')
    await g.ev("(()=>{CH.bag=[];CH.khStash=[];MENU_TAB='bag';ITEM_SEL=null;buildMenu();uiShow('menu');return 1})()");await P(g,'bag_empty')
async def seg_skill(g):
    await city(g)
    for c in ['mage','warrior','hunter','rogue','paladin','priest']:
        await g.char(c,CT0[c],'T2',40);await city(g);await g.ev("openMenu('skill')");await asyncio.sleep(.5);await P(g,'skill_'+c)
    await click(g,'.whc[data-slot="2"]');await P(g,'skill_slotsel');await click(g,'.whc[data-slot="2"]')
    await click(g,'.skt.spare',i=0);await P(g,'skill_listsel')
    await click(g,'.whc[data-slot="4"]');await P(g,'skill_put')
    await click(g,'.whc[data-buff]');await P(g,'skill_burst')
    await click(g,'[data-preset="1"]');await P(g,'skill_preset1')
    r=await click(g,'[data-sortbar]',quiet=True)
    if r:await P(g,'skill_sorted')
    r=await click(g,'.skt.no',i=0,quiet=True)
    if r:await P(g,'skill_locked')
CT0={'mage':1,'warrior':2,'hunter':0,'rogue':1,'paladin':2,'priest':0}
async def seg_tal(g):
    for c in ['mage','warrior','hunter','rogue','paladin','priest']:
        await g.char(c,CT0[c],'T2',40);await city(g);await g.ev("openMenu('tal')");await asyncio.sleep(.5);await P(g,'tal_'+c)
        await click(g,'[data-khread="1"]');await P(g,'talread_'+c);await click(g,'[data-khread="0"]')
    await click(g,'.tcard',i=1);await P(g,'tal_other');await click(g,'.tn',i=0);await P(g,'tal_node')
    await click(g,'#treset');await P(g,'pop_reset');await click(g,'#pbtns button','洗点');await P(g,'tal_after_reset')
    await click(g,'.tcard',i=2);r=await click(g,'#tfill',quiet=True);await P(g,'tal_filled')
    if r:await click(g,'#tback',quiet=True);await P(g,'tal_undone')
    await click(g,'.tn',i=1);await P(g,'tal_node2');await click(g,'#tadd');await P(g,'tal_added')
async def seg_set(g):
    await city(g);await g.ev("openMenu('set')");await asyncio.sleep(.5);await P(g,'set_city',True)
    await click(g,'#khmix');await P(g,'pop_mix',True);await click(g,'.khTools button','试听',wait=.6);await P(g,'pop_library',True)
    await g.ev("(()=>{const b=$('#pbody');b.scrollTop=9999;return b.scrollHeight})()");await P(g,'pop_library_end');await click(g,'#pbtns button',i=0);await click(g,'#pbtns button',i=0)
    await click(g,'#stut');await P(g,'tut_field')
    for i in range(1,6):
        r=await click(g,'#pbody .tg',i=i,quiet=True,wait=.25)
        if r:await P(g,'tut_field_%d'%i)
    await click(g,'#pbtns button',i=0)
    await click(g,'#khGiftMenu');await P(g,'pop_gift');await click(g,'#pbtns button','返回')
    await city(g);await g.ev("openMenu('set')");await asyncio.sleep(.4)
    for t in ['#khFaultCopy','#khrec','#sswitch']:
        await click(g,t,wait=.8);print(t,'→',await scr(g));await P(g,'set_to_'+t[1:])
        await g.char('mage',0,'T2',40);await city(g);await g.ev("openMenu('set')");await asyncio.sleep(.4)
    await click(g,'#khSaveMenu',wait=.9);print('存档与换机 →',await scr(g));await P(g,'set_to_vault')
async def seg_dgset(g):
    await five(g,'ruins');await asyncio.sleep(1);await P(g,'five_hud');await g.ev("openMenu('set')");await asyncio.sleep(.5);await P(g,'set_five',True)
    await click(g,'#sback');await P(g,'pop_exit');await click(g,'#pbtns button',i=0);print('接着打',await scr(g))
    await g.ev("showTut('dg',()=>{uiShow('');PAUSED=false})");await P(g,'tut_dg')
    await g.ev("(()=>{uiShow('');PAUSED=false;khSuspendGame();khResumeGame();return 1})()");await asyncio.sleep(.8);await P(g,'pop_pause');await click(g,'#pbtns button',i=0,wait=.3);await P(g,'pop_count')
    await asyncio.sleep(4);print('倒数完',await scr(g))
    await g.ev("(()=>{khFault('测试',Error('测试用的假错误'));khFaultStop();return 1})()");await P(g,'pop_fault')
    await raid(g,'youdu');await asyncio.sleep(1);await g.ev("openMenu('set')");await asyncio.sleep(.5);await P(g,'set_raid',True);await click(g,'#marchPace');await P(g,'pop_march');await click(g,'#pbtns button','返回')
    await g.ev("showTut('raid',()=>{uiShow('');PAUSED=false})");await P(g,'tut_raid')
    await raid(g,'night');await asyncio.sleep(1);await g.ev("openMenu('set')");await asyncio.sleep(.5);await P(g,'set_night',True);await click(g,'#courtPace');await P(g,'pop_court');await click(g,'#pbtns button','返回')
    await g.ev("showTut('night',()=>{uiShow('');PAUSED=false})");await P(g,'tut_night')
async def seg_pops(g):
    await city(g)
    await g.ev("showIdle({h:9.4,added:12345,total:23456,cap:23456},()=>uiShow(''))");await P(g,'pop_idle');await click(g,'#pbtns button')
    await g.ev("(()=>{const c=kcCover('kh-cloud-conflict','<b>云存档需要核对</b><p>同步已暂停。云端可能保留了旧进度，请核对角色和装备后再选。</p><button class=\"btn\">比较进度</button> <button class=\"btn\">先接着玩</button>');return 1})()");await P(g,'cover_conflict');await g.ev("(()=>{$('#kh-cloud-conflict').remove();return 1})()")
    await g.ev("(()=>{kcCover('kh-cloud-check','正在看另一台有没有新进度…');return 1})()");await P(g,'cover_check');await g.ev("(()=>{$('#kh-cloud-check').remove();return 1})()")
    await g.ev("(()=>{khDiskStatus(true);return 1})()");await P(g,'disk_issue_city');await g.ev("openMenu('char')");await P(g,'disk_issue_menu');await g.ev("(()=>{khDiskStatus(false);closeMenu();return 1})()")
    await g.ev("(()=>{toast('背包满了，先腾一格再换上核心橙装「示例」');return 1})()");await P(g,'toast_city')
    await g.ev("openMenu('char')");await g.ev("(()=>{toast('核心橙装换成「示例」');return 1})()");await asyncio.sleep(.3);await P(g,'toast_menu')
    await g.ev("closeMenu()")
    await g.ev("(()=>{ChapterArt.begin('正在前往 · 幽都山');return 1})()");await P(g,'cover_loading');await click(g,'#qloading button');print('返回原地后',await scr(g))
    await g.ev("(()=>{localStorage.setItem(SAVE_KEY,JSON.stringify({...SAVE,khRev:(SAVE.khRev||0)+9}));khOtherSave();return 1})()");await P(g,'cover_othertab')
async def seg_maps(g):
    await city(g);await g.ev("Journey.localMap()");await asyncio.sleep(1);await P(g,'region_city',True);await click(g,'.ra-world',wait=1);await P(g,'world',True)
    await click(g,'.wa-local',wait=.8);await click(g,'.ra-close');print('关后',await scr(g))
    await g.ev("khBondsOpen(null,'saga')");await asyncio.sleep(1);print('见闻',await scr(g));await P(g,'saga')
async def seg_new(g):      # 新号：1 级刚建好
    await click(g,'#khGo');await click(g,'#cok',wait=3);print('创建后',await scr(g),await g.ev("[CH.lv,G&&G.pine&&G.pine.zone]"));await asyncio.sleep(3);await P(g,'new_first')
    for k in range(3):
        await asyncio.sleep(1);s=await scr(g);print('现在',s)
        if s!='play':await click(g,'.scr.on button',i=-1 if False else 0,quiet=True)
    await city(g);await asyncio.sleep(1.2);await P(g,'new_city',True)
    for t in ['char','bag','skill','tal','quest','set']:
        await g.ev("openMenu('%s')"%t);await asyncio.sleep(.4);await P(g,'new_m_'+t)
    await g.ev("closeMenu()")
    for k in ['stone','mount','collection']:
        await city(g);await click(g,'#cbar [data-k=%s]'%k,wait=1);print(k,await scr(g));await P(g,'new_'+k)
    await city(g)
    for s,n in [('#cbar .socb','chat'),('#cbar .socb2','guild'),('#kh-friends','friends')]:
        await city(g);await click(g,s,wait=1);print(n,await scr(g));await P(g,'new_'+n)
async def main():
    ch=SEG not in ('home','new','title')
    g=await boot('mage',0,'T3',40,w=W,h=H,engine=ENG,char=ch,safe=W in (844,932));print('开好',round(time.time()-T0,1),'秒',W,H,ENG,SEG)
    try:await globals()['seg_'+SEG](g)
    except Exception as e:
        import traceback;traceback.print_exc();await g.shot('zz_err')
    await errs(g,SEG);json.dump(RES,open(os.path.join(OUT,'res_%s_%d_%s.json'%(SEG,W,ENG)),'w'),ensure_ascii=False);print('用时',round(time.time()-T0));await bye(g)
asyncio.run(main())
