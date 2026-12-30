# 关键时刻有没有声音。参数 story | crawl | fight
from l1a import *
import traceback
SH=r"""(()=>{if(window.__sl)return 1;const S=window.__sl=[];const now=()=>window.L?L.t/30:performance.now()/1000;
const a=sfx;sfx=function(n,v){S.push([+now().toFixed(2),n,v===undefined?1:v]);return a(n,v)};const b=khOne;khOne=function(i,v,r,q){S.push([+now().toFixed(2),'采样'+i,+v.toFixed(2)]);return b(i,v,r,q)};const c=khChime;khChime=function(i,q){S.push([+now().toFixed(2),'信号'+i,1]);return c(i,q)};const d=tone;let inside=0;return 1})()"""
async def story():
    g=await boot(char=False,quiet=False)
    try:
        await g.ev("SAVE.set.snd=0,SND_ON=false,1");s=Play(g,'A',2,0,False,'x');print('建',await newchar(g,'seal','male','mage','阿试'));await wait(g,"!!G&&!!G.pine",30);await asyncio.sleep(1);await s.start(5019);await g.ev(SH)
        r=await s.run("CH.southV1.story.i>=5",maxsec=2400,wall=420);print('第一章',r,await g.ev("[CH.lv,CH.southV1.story.i]"))
        L=await g.ev("L.log");S=await g.ev("window.__sl")
        for e in L:
            if e[1] in('toast','banner','bubble','feed') and (re.search('经验|完成|升至|获得|金币|药水|发现|交付',str(e[2]))):
                near=[x[1]+'@%.2f'%(x[0]-e[0]) for x in S if abs(x[0]-e[0])<.55];print('刻 '+J([e[0],e[1],e[2][:60],near]))
        from collections import Counter
        print('全程声音 '+J(Counter(x[1] for x in S).most_common(40)))
    except Exception:traceback.print_exc()
    print('报错',J(g.errors[:5]));await bye(g)
CR=r"""(()=>{const S=window.__sl,sl=ms=>new Promise(r=>setTimeout(r,ms));const vis=()=>[...document.querySelectorAll('#ui button,#ui .btn,#ui [data-tab],#ui input[type=range]')].filter(b=>{const r=b.getBoundingClientRect();return r.width>4&&r.height>4&&getComputedStyle(b).visibility!=='hidden'&&!b.disabled&&!b.hidden});
const SKIP=/删|清掉|清空|重置|洗点|退出|下载|绑定|云存档|兑换|导出|导入|换机|生成|恢复|覆盖|上传|分解|卖|去首页|回首页/;
window.__crawl=async(label,open)=>{const out=[];open();await sl(420);const n=vis().length;for(let i=0;i<n&&i<60;i++){if(!khTownField(G)){enterCity();await sl(900)}uiShow('');await sl(30);open();await sl(230);const L=vis(),b=L[i];if(!b)continue;const nm=(b.textContent.trim().replace(/\s+/g,' ').slice(0,16)||b.getAttribute('aria-label')||b.id||b.className||b.tagName);if(SKIP.test(nm)){out.push([nm,'跳过']);continue}S.length=0;const h0=document.querySelector('#ui').innerHTML.length,s0=SCREEN;try{b.click()}catch(e){out.push([nm,'点了报错 '+String(e).slice(0,80)]);continue}await sl(150);out.push([nm,S.map(x=>x[1]).join('+'),SCREEN!==s0||Math.abs(document.querySelector('#ui').innerHTML.length-h0)>3?'变了':'没变'])}return [label,n,out]};return 1})()"""
async def crawl():
    g=await boot('mage',0,'T3',quiet=False)
    try:
        await g.ev(E("for(const [k,v] of [['raid','3'],['night',NT_HERO_GUIDE],['dg','1'],['field','1']])localStorage.setItem('kh_party05_tut_'+k,v);SAVE.set.snd=0;SND_ON=false;CH.qd.q11=1;return 1"));await g.ev(SH);await city(g);await asyncio.sleep(1.5);await g.ev(CR)
        P=[('背包','()=>openMenu("bag")'),('角色','()=>openMenu("char")'),('技能','()=>openMenu("skill")'),('天赋','()=>openMenu("tal")'),('任务','()=>openMenu("quest")'),('设置','()=>openMenu("set")'),('配乐','()=>khMixPanel()'),('乐谱','()=>khLibrary(()=>{})'),('世界地图','()=>WorldAtlas.open()'),('区域地图','()=>Journey.localMap()'),('竞技场','()=>openArena()'),('战场','()=>openBg()'),('副本','()=>openDgPick()'),('坐骑','()=>khMountPage(()=>{uiShow("")})')]
        P+=[('底栏%d'%i,'()=>{uiShow("");const b=[...document.querySelectorAll("#ui button")].filter(b=>b.closest("[class*=dock],[class*=bar],[id*=capital],[id*=cbar],nav"))[%d];b&&b.click()}'%i) for i in range(12)]
        for n,f in P:
            try:
                await g.ev("window.__p=window.__crawl(%s,%s),1"%(J(n),f));r=await asyncio.wait_for(g.pg.evaluate("()=>window.__p"),60)
                print('页 '+J([r[0],'按钮',r[1],'没声音的',[x[0]+('('+x[2]+')' if len(x)>2 else '') for x in r[2] if x[1]==''],'有声音的',[x[0]+':'+x[1] for x in r[2] if x[1] and x[1]!='跳过']]),flush=True)
            except Exception as e:print('页 '+J([n,'出错',str(e)[:200]]),flush=True)
    except Exception:traceback.print_exc()
    print('报错',J(g.errors[:5]),J(await g.ev("khFaults().map(r=>[r.where,r.n,r.text.slice(0,200)])")));await bye(g)
async def fight():
    g=await boot('warrior',0,'T3',quiet=False)
    try:
        await g.ev(E("for(const [k,v] of [['raid','3'],['night',NT_HERO_GUIDE],['dg','1'],['field','1']])localStorage.setItem('kh_party05_tut_'+k,v);SAVE.set.snd=0;SND_ON=false;CH.qd.q11=1;return 1"));await g.ev(SH)
        async def cap(label,js,sec=.7,ck=False):
            await g.ev("window.__sl.length=0,1");r=await g.ev(E(js+";return 1"));await asyncio.sleep(sec);print('刻 '+J([label,await g.ev("window.__sl.map(x=>x[1]+'/'+x[2])"),r if isinstance(r,dict) else '']),flush=True)
        await south(g,'waste');await asyncio.sleep(1)
        await cap('升级',"CH.lv=12;CH.xp=0;const u=gainXp(CH,xpNeed(12)+5);if(u.up)onLevelUp()")
        await cap('上坐骑',"CH.lv=40;khMountToggle(G)",1.2);await cap('下坐骑',"khMountToggle(G)",1.2);await cap('喝药',"G.player.hp=G.player.hpMax*.4;G.player.potCd=0;G.player.pot=5;G.input.pot=1");await cap('没目标按攻击',"G.player.target=0;G.input.press.push(0)");await cap('换目标',"G.input.cycle=1");await cap('点小地图',"Journey.localMap()",1);await g.ev(E("RegionAtlas.close();return 1"))
        await five(g,'xiong');await asyncio.sleep(1.2);await cap('开怪',"khSetMode(2);G.input.pull=1",2.2);await cap('点怪选目标',"const e=G.units.find(u=>u.team===1&&u.alive);if(e)G.input.target=e.id")
        await g.ev(TOUCH);b=await g.ev("[HUD.btn[0].x,HUD.btn[0].y]")
        await cap('按住技能键拖着选怪',"__pt('down',5,%f,%f)"%(b[0],b[1]),.3)
        for k in range(12):await g.ev(E("__pt('move',5,%f,%f);return 1"%(b[0]-20*k,b[1]-9*k)));await asyncio.sleep(.06)
        print('刻 '+J(['拖着扫过怪',await g.ev("window.__sl.map(x=>x[1]+'/'+x[2])")]));await cap('松手',"__pt('up',5,%f,%f)"%(b[0]-240,b[1]-108))
        await cap('杀掉一只怪',"const e=G.units.find(u=>u.team===1&&u.alive);if(e)kill(G,e,G.player)",1.2);await cap('自己倒下',"kill(G,G.player,G.units.find(u=>u.team===1)||null)",1.2)
        await cap('得到装备（掉落结算）',"khChime('gear',3)",.4);await cap('打断成功事件',"G.ev.push({k:'intr',t:(G.units.find(u=>u.team===1)||G.player).id,by:G.player.id})",.6)
        # 第二、三章交任务
        print('青岚',await marsh(g,'bridge'));await asyncio.sleep(1);m0=await g.ev("QL.state.main")
        for k in range(14):
            await g.ev("window.__sl.length=0,1");r=await g.ev(E("const t=QStory.target();if(!t)return '没目标';if(SCREEN==='ql'){const b=[...document.querySelectorAll('#s-ql [data-choice]')].filter(b=>b.dataset.choice!=='-1')[0]||document.querySelector('#s-ql button');if(b){b.click();return '点 '+b.textContent.slice(0,12)}}const p=QGeo.snap(t.pt.x+20,t.pt.y+20);G.player.x=G.player.px=p.x;G.player.y=G.player.py=p.y;try{t.fn&&t.fn()}catch(e){return String(e)}return '办 '+t.label"));await asyncio.sleep(.5);q=await g.ev("[QL.state.main,QL.state.part,FX.toast&&FX.toast.s,SCREEN,window.__sl.map(x=>x[1])]");print('青岚步 '+J([r,q]))
            if isinstance(q,list) and q[0]>m0:break
        await ridge(g,'youshan');await asyncio.sleep(1);await cap('第三章交任务',"Ridge.QL.done({key:'m02',title:'试'})");await cap('第三章起飞',"Ridge.QL.setup('s03');Ridge.QL.launch('s03')",2);await cap('降落或在飞',"1",1)
        await g.ev(E("if(Ridge.Flight.active)Ridge.Flight.cancel();return 1"));await ridge(g,'zhuolu','g08');await asyncio.sleep(1);await cap('化身',"Ridge.Beast.enter('tiger')",1.2);await cap('化身招式',"Ridge.Beast.press(1)",1.4);await cap('还原',"Ridge.Beast.leave()",.8)
        await city(g);await asyncio.sleep(1);await cap('首领倒下首杀提示',"khChime('first')",.3)
    except Exception:traceback.print_exc()
    print('报错',J(g.errors[:5]),J(await g.ev("khFaults().map(r=>[r.where,r.n,r.text.slice(0,200)])")));await bye(g)
asyncio.run({'story':story,'crawl':crawl,'fight':fight}[sys.argv[1]]())
