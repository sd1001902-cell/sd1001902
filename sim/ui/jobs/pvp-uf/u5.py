# 打到一半：切后台→设置→各页签→能不能换装洗点；关页面再进记不记输；声音；从主城到开打要几下
from pv import *
async def hide(g):await g.pg.evaluate("()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'))}")
async def show(g):await g.pg.evaluate("()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))}")
async def main():
    kind=sys.argv[1]
    g=await boot(cls='mage',tree=0,gear='T3',lv=40);await g.ev(FEED);await city(g);await asyncio.sleep(1)
    await g.ev(E("CH.bag=['set2_mage_head','set2_mage_chest'];CH.gold=5000;CH.arena={w:9,l:2,s:4,b:6};CH.bg={n:3,w:2,l:1,d:0,h:120,k:50,c:4};saveGame();return 1"))
    await ready(g);await g.ev("enterArena()" if kind=='arena' else "enterBg()");await until(g,120,"(G.arena?G.arena.cd:G.bg.cd)<=0");await g.ev("G.auto=true");await until(g,60,"0")
    before=await g.ev("[JSON.stringify(CH.arena),JSON.stringify(CH.bg),G.player.hp,G.player.pow]")
    await hide(g);await asyncio.sleep(.6);await show(g);await asyncio.sleep(.8);say('回来',await pop(g));say('点设置',await popbtn(g,'设置'));await asyncio.sleep(.6);say('页',await g.ev("[SCREEN,MENU_TAB]"));await g.shot(kind+'_menu_set')
    say('设置页按钮',await g.ev("[...document.querySelectorAll('#s-menu button')].filter(b=>b.offsetParent).map(b=>(b.id||'')+':'+b.textContent.trim().slice(0,16)+(b.disabled?'(灰)':''))"))
    for t in('char','bag','skill','tal','quest'):
        await g.ev(E("MENU_TAB='%s';buildMenu();return 1"%t));await asyncio.sleep(.4);await g.shot(kind+'_menu_'+t);say(t,await g.ev("(document.querySelector('#mbody')?.innerText||'').replace(/\\s+/g,' ').slice(0,220)"))
    r=await g.ev(E("const was=JSON.stringify([CH.eq,CH.tal,CH.bar]);MENU_TAB='tal';buildMenu();const b=[...document.querySelectorAll('#mbody button')].filter(b=>/重置|洗点/.test(b.textContent));b.forEach(x=>x.click());const p=SCREEN;return [b.map(x=>x.textContent+(x.disabled?'(灰)':'')),p,was===JSON.stringify([CH.eq,CH.tal,CH.bar])]"));say('试着洗点',r)
    r=await g.ev(E("const was=JSON.stringify([CH.eq,CH.tal,CH.bar]);uiShow('menu');MENU_TAB='bag';buildMenu();const c=[...document.querySelectorAll('#mbody .it,#mbody [data-id],#mbody .tile')];if(c[0])c[0].click();const b=[...document.querySelectorAll('#mbody button')].filter(b=>/装备|穿上|换上/.test(b.textContent));b.slice(0,1).forEach(x=>x.click());return [b.map(x=>x.textContent+(x.disabled?'(灰)':'')).slice(0,4),was===JSON.stringify([CH.eq,CH.tal,CH.bar]),__banner.splice(0)]"));say('试着换装',r);await g.shot(kind+'_menu_equip')
    await g.ev("closeMenu()");await until(g,10,"0");say('回到场上',await g.ev("[SCREEN,PAUSED,G.kind,G.player.hp,G.player.pow]"),before[2:])
    await g.shot(kind+'_menu_after')
    # 从设置里走
    await hide(g);await asyncio.sleep(.4);await show(g);await asyncio.sleep(.6);await popbtn(g,'设置');await asyncio.sleep(.5);say('设置里的离开键',await g.ev(E("const b=$('#sback');if(!b)return 0;b.click();return b.textContent")));await asyncio.sleep(.6);say('离开确认',await pop(g))
    b=await popbtn(g,'接着打');await until(g,5,"0");say('接着打',b,await g.ev("[SCREEN,PAUSED]"))
    # 声音
    say('曲子',await g.ev("[khSceneKey(),KH_TRACKS[khSceneKey()]]"))
    # 打到一半关页面
    await g.ev("saveGame()");a=await g.ev("[JSON.stringify(CH.arena),JSON.stringify(CH.bg)]");await g.pg.reload();await g.pg.wait_for_function('!!window.__ev');await asyncio.sleep(1.5);say('关掉再开',a,await g.ev("[JSON.stringify(SAVE.chars[SAVE.cur].arena),JSON.stringify(SAVE.chars[SAVE.cur].bg)]"),await g.ev("SCREEN"));await g.shot(kind+'_reload')
    say('报错',g.errors[:6]);await faults(g);await bye(g)
asyncio.run(main())
