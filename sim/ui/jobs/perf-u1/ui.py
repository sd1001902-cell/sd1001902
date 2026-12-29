# 打开每个页面要多久（首次、再次；1 倍和 4 倍降速），以及存盘一次多久、空闲时一秒画几次。python ui.py
from scn import *
PAGES=[('角色',"openMenu('char')"),('背包',"openMenu('bag')"),('技能',"openMenu('skill')"),('天赋',"openMenu('tal')"),('任务',"openMenu('quest')"),('设置',"openMenu('set')"),
 ('坐骑',"khMountPage(()=>enterCity())"),('收藏 首领掉落',"khCollectionPage(()=>enterCity(),'boss')"),('收藏 其他页签',"(()=>{const b=[...document.querySelectorAll('.scr.on button')].filter(b=>b.offsetParent&&/坐骑|成就|时装|图鉴|相册|山海志/.test(b.textContent))[0];if(b)b.click()})()"),('幻化时装',"khVanityPage(()=>enterCity())"),
 ('好友',"khBondsOpen()"),('世界频道',"openSoc('w')"),('公会',"openSoc('g')"),('集合石 五人',"MEET.open('ruins',()=>enterCity(),null,false,'')"),('集合石 十人',"MEET.open('youdu',()=>enterCity(),null,false,'')"),('秘境面板',"ksPanel()"),('竞技场页',"openArena()"),('战场页',"openBg()"),('副本选择',"openDgPick()"),('开荒册',"khBook(()=>enterCity(),'youdu',false)"),('军需官',"openNpc({id:'vendor',n:'军需官'})"),('世界地图',"WorldAtlas.open()"),('区域地图',"Journey.localMap()")]
T=r"""window.__open=async(src)=>{const t=performance.now();let e='';try{window.__ev(src)}catch(x){e=String(x).slice(0,160)}const a=performance.now();document.body.offsetHeight;const b=performance.now();await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));const c=performance.now();
 return {js:+(a-t).toFixed(1),layout:+(b-a).toFixed(1),paint:+(c-b).toFixed(1),scr:window.__ev('SCREEN'),dom:document.querySelectorAll('.scr.on *').length,cv:document.querySelectorAll('.scr.on canvas').length,e}};1"""
RICH=E("""CH.gold=99999;for(const k in KH_MOUNTS){(CH.mounts||={});}try{let n=0;for(const id in ITEM){if(CH.bag.length>=BAG_MAX)break;if(ITEM[id].lv>=36&&mayEquip(CH,ITEM[id])&&n++%7===0)CH.bag.push(id)}}catch(e){}return [CH.bag.length,typeof BAG_MAX!=='undefined'?BAG_MAX:0]""")
async def main():
    for thr in (1,4):
        g=await pboot(cls='mage',gear='T3',lv=40,init=MEM);print('背包',await g.ev(RICH));await city(g);await loaded(g,8);r=await g.ev(T)
        if g.cdp and thr>1:await g.cdp.send('Emulation.setCPUThrottlingRate',{'rate':thr})
        for n,src in PAGES:
            if n!='收藏 其他页签':
                await g.ev(E("PAUSED=false;if(!G||!khTownField(G)){G=null;enterCity()}uiShow('');return 1"));await wait(g,"SCREEN==='play'&&!!G&&khTownField(G)?1:0",15,.1);await asyncio.sleep(.4)
            n0=len(g.srv.log);a=await g.pg.evaluate("s=>window.__open(s)",src);await loaded(g,5);reqs=[x[2] for x in g.srv.log[n0:]]
            if thr==1:await g.shot('ui_'+str(PAGES.index((n,src))).zfill(2),62)
            print('UI',J(dict(n=n,thr=thr,**a,reqs=len(reqs),kb=round(sum(x[3] for x in g.srv.log[n0:])/1024),files=reqs[:4])),flush=True)
        if thr==1:
            P=[os.path.join(OUT,'ui_%02d.jpg'%i) for i in range(len(PAGES))];P=[p for p in P if os.path.exists(p)];sheet(P,'UI_all',5,380,labels=[PAGES[int(os.path.basename(p)[3:5])][0] for p in P],q=70)
            for p in P:os.remove(p)
        fl=await g.ev("khFaults().map(r=>[r.where,r.n,r.text.slice(0,300)])")
        if fl or g.errors:print('报错',fl,g.errors[:4])
        # 存盘一次多久
        await g.ev(E("PAUSED=false;G=null;enterCity();return 1"));await asyncio.sleep(1)
        print('SAVE',thr,J(await g.ev(E("const a=[];for(let i=0;i<20;i++){CH.gold++;const t=performance.now();saveGame();a.push(performance.now()-t)}a.sort((x,y)=>x-y);return {med:+a[10].toFixed(2),max:+a[19].toFixed(2),len:JSON.stringify(SAVE).length,total:Object.keys(localStorage).reduce((s,k)=>s+localStorage[k].length+k.length,0)}"))),flush=True)
        await bye(g)
    # 空闲耗电：每种停着不动的画面 10 秒里真正画了几次、主循环跑了几次、存了几次盘
    g=await pboot(cls='mage',gear='T3',lv=40,char=True)
    CNT=r"""(()=>{if(window.__idle)return 1;window.__idle={paint:0,raf:0,save:0,ms:0,dom:0};const I=window.__idle;const f=CanvasRenderingContext2D.prototype.setTransform;const kf=khFrame;khFrame=function(n){const t=performance.now(),p=khPaintAt;kf.apply(this,arguments);I.raf++;I.ms+=performance.now()-t;if(khPaintAt!==p)I.paint++};const s=localStorage.__proto__.setItem;localStorage.__proto__.setItem=function(k,v){I.save++;return s.apply(this,arguments)};new MutationObserver(m=>I.dom+=m.length).observe(document.body,{subtree:true,childList:true,attributes:true,characterData:true});return 1})()"""
    print('CNT',await g.ev(CNT))
    async def idle(n,sec=12):
        await asyncio.sleep(4.5);await g.pg.evaluate("()=>{const I=window.__idle;for(const k in I)I[k]=0}");t=time.time();await asyncio.sleep(sec);r=await g.pg.evaluate("()=>window.__idle");d=time.time()-t
        an=await g.pg.evaluate("()=>document.getAnimations().filter(a=>a.playState==='running').length")
        print('IDLE',J(dict(n=n,fps=round(r['paint']/d,1),raf=round(r['raf']/d,1),cpu=round(r['ms']/d/10,1),saves=round(r['save']/d*60,1),dom=round(r['dom']/d,1),anims=an,scr=await g.ev('SCREEN'))),flush=True)
    await g.ev("SAVE.set.quality=0;khApplyQuality();1")
    await g.ev(E("G=null;CH=null;uiShow('home');return 1"));await idle('首页')
    await g.ev(E("buildTitle();uiShow('title');return 1"));await idle('选角色页')
    await g.ev(E("CH=SAVE.chars[SAVE.cur];return 1"));await city(g);await idle('主城站着不动',40)
    await g.ev("openMenu('bag')");await idle('主城开着背包')
    await south(g,'waste');await idle('荒原站着不动',40)
    await g.ev("khSetMode(2)");await idle('荒原全自动挂机',40)
    await g.ev("openMenu('char')");await idle('荒原开着角色页')
    await g.ev(E("PAUSED=false;uiShow('');SAVE.set.quality=2;khApplyQuality();return 1"));await idle('荒原省电模式挂机',20)
    await g.ev(E("SAVE.set.quality=0;khApplyQuality();return 1"));await marsh(g,'bridge');await idle('青岚泽站着不动',20)
    await ridge(g,'zhuolu','g08');await idle('涿鹿站着不动',20)
    await five(g,'xiong');await idle('五人本站着不动',20)
    await bye(g)
asyncio.run(main())
