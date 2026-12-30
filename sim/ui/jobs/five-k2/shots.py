# 普通五人本看图：shots.py <副本> <宽> <高> [ks]。正式入口进本，自动战斗，按关键时刻截图。
from kh import *
SKIP=r"""window.__skip=(sec,stop)=>{const g=G;let n=0;const until=stop?new Function('g','G','return '+stop):()=>false;const ev=window.__ev;
 for(let i=0;i<sec/TICK;i++){if(G!==g||SCREEN!=='play'||PAUSED)break;NOW+=TICK;tickG(g);metaEvents();if(G===g)drainEvents(g);g.ev.length=0;if(!(g.tick%6))slowTick();if(PEND&&(PEND.t-=TICK)<=0){const f=PEND.fn;PEND=null;f()}if(g.state==='done'&&!PEND)break;n++;if(ev('(g=>'+(stop||'false')+')(G)'))return [1,Math.round(g.t)]}return [0,G&&Math.round(G.t),SCREEN,G&&G.state]};return 1"""
HERO="""const [cls,tree,lv]=%s;const ch=newChar('seal',FAC.seal.races[0],cls,'初行');Object.assign(ch,{lv,gold:500,pot:12});
for(const s of SLOTS){const x=greenFor(cls,s,tierOf(lv));if(ITEM[x]&&mayEquip(ch,ITEM[x]))ch.eq[s]=x}
for(const j of botTrees(cls,tree))for(const t of TREE[cls][j].t)for(let i=0;i<t.max;i++)if(!talAdd(ch,t.id))break;
if(!khSpec(ch))khMainSet(ch,tree);eachSkillBar(ch,lvLearn);ch.qd.q11=1;addChar(ch);CH=ch;saveGame();return 1"""
async def go():
    dg,w,h=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);tag='%s_%d_'%(dg,w)
    lv={'ruins':8,'xiong':18,'xuangong':24,'liubo':32,'tiangui':38}[dg];cls={'ruins':['mage',0],'xiong':['hunter',0],'xuangong':['priest',0],'liubo':['warrior',0],'tiangui':['rogue',0]}[dg]
    g=await boot(char=False,quiet=False,w=w,h=h,dpr=2 if w<1100 else 1);out=[]
    try:
        await g.ev(E("SAVE.set.snd=0;SND_ON=false;SAVE.set.quality=1;localStorage.setItem('kh_party05_tut_field','1');return 1"))
        print('造角色',await g.ev(E(HERO%J(cls+[lv]))));await g.ev(E(SKIP))
        async def s(n):
            await asyncio.sleep(.5);out.append(await g.shot(tag+n));print(n,await g.ev("G?[Math.round(G.t),SCREEN,G.state,G.stage.n,HUD.ctxOn&&HUD.ctxOn.s,VIEW.z.toFixed(2),LW+'x'+LH]:SCREEN"),flush=True)
        print('进本',await five(g,dg));n0=len(g.reqs);await wait(g,"khAtlas(G)&&!khAtlas(G).loading?1:0",60)
        await asyncio.sleep(1.2);await s('01_enter')
        await g.ev(E("HUD.mapBig=true;return 1"));await s('02_map')
        await g.ev(E("khAtlasGuide();return 1"));await s('03_way');await g.ev(E("uiShow('');PAUSED=false;ACC=0;return 1"))
        # 点一次「自动寻路」
        print('寻路',await g.ev(E("slowTick();const c=HUD.ctxOn;if(!c)return 'no';c.fn();return [c.s,G.tw.aim,G.tw.destination]")),await g.ev("__skip(4)"));await s('04_walk')
        await g.ev(E("khSetMode(2);return 1"));print(await g.ev("__skip(90,'g.pull&&g.boss==null&&g.units.filter(u=>u.team===1&&u.combat&&u.hp<u.hpMax*.8).length>1')"));await s('05_mobs')
        for i in (1,2,3):
            print('找首领',await g.ev("__skip(240,'g.tw.activeBoss!=null&&g.boss&&g.boss.combat')"))
            print(await g.ev("__skip(7)"));await s('1%d_boss_a'%i);print(await g.ev("__skip(12,'g.tw.activeBoss==null')"));await s('1%d_boss_b'%i)
            if i==1:
                # 团灭
                print('团灭',await g.ev(E("window.__hp=G.party.map(u=>u.hp);for(const u of G.party)kill(G,u,null);return G.state")),await g.ev("__skip(6)"));await s('20_wipe')
                r=await g.ev(E("const b=[...document.querySelectorAll('button')].find(b=>/重试|重整|重来/.test(b.textContent)&&b.offsetParent);if(b)b.click();return [b&&b.textContent,SCREEN,G.state]"));print('点重来',r);print(await g.ev("__skip(4)"));await s('21_retry')
                await g.ev(E("khSetMode(2);return 1"));print('再找',await g.ev("__skip(240,'g.tw.activeBoss!=null&&g.boss&&g.boss.combat')"))
            print('打完',await g.ev("__skip(20,'g.tw.activeBoss!=null&&g.boss.hp<g.boss.hpMax*.5')"));await g.ev(E("khSetMode(1);return 1"))
            for k in range(6):
                r=await g.ev("__skip(80)");print(r)
                if r and r[2]!='play':break
            if i<3:
                await s('2%d_roll'%(i+1))
                for k in range(8):
                    r=await g.ev(E("if(SCREEN==='play'&&!PAUSED)return 0;const b=[...document.querySelectorAll('button')].filter(b=>b.offsetParent&&!b.disabled);const x=b.find(b=>/需求|贪婪/.test(b.textContent))||b.find(b=>/^\s*(继续|下一件|换上|收进背包|知道了)\s*$/.test(b.textContent))||b[0];if(x)x.click();return x&&x.textContent"));await asyncio.sleep(1.1);print('点',r)
                    if r==0:break
                await s('2%d_after'%(i+1));await g.ev(E("khSetMode(2);return 1"))
        await s('30_roll')
        for k in range(8):
            r=await g.ev(E("if(document.querySelector('.pbWin'))return 0;const b=[...document.querySelectorAll('button')].filter(b=>b.offsetParent&&!b.disabled);const x=b.find(b=>/需求|贪婪/.test(b.textContent))||b.find(b=>/^\s*(继续|下一件|换上|收进背包|知道了)\s*$/.test(b.textContent))||b[0];if(x)x.click();return x&&x.textContent"));await asyncio.sleep(1.1);print('点',r)
            if r==0:break
        await s('31_result')
        print('镇石',await g.ev("[CH.keystone,CH.ksBest,CH.ksWeekBest,CH.dg]"));print('错误',g.errors)
        a=[r for r in g.reqs if 'atlas/' in r[0] or 'preview/' in r[0]];print('地图请求',len(a),round(sum(r[1] for r in a)/1048576,2),'MB')
        print('首领',await g.ev('CH.dg'));sheet(out,tag+'all',cols=4,w=620)
    finally:await bye(g)
asyncio.run(go())
