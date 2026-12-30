# 删除角色松手后会不会点穿：不同人数、不同位置各来几次
from u import *
async def main():
    for eng in (sys.argv[1:] or ['chrome']):
        for n,sel,hold in ((3,1,2.2),(3,1,3.0),(8,2,2.2),(8,0,2.6),(2,0,1.9)):
            g=await boot('mage',0,'T0',20,char=False,engine=eng)
            await g.ev(E("SAVE.chars=[];for(let i=0;i<%d;i++){const c=newChar('seal','human',CLS_LIST[i%%6],'号'+i);c.sex='male';SAVE.chars.push(c)}CH=null;G=null;SEL=%d;toTitle();saveGame&&khWriteDisk();return 1"%(n,sel)));await asyncio.sleep(.8)
            await click(g,'#tdel',wait=.5);b=await g.pg.evaluate("()=>{const r=document.querySelectorAll('#pbtns button')[1].getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}")
            if eng=='chrome':
                await touch(g,'touchStart',[tuple(b)]);await asyncio.sleep(hold);s0=[await g.ev('SCREEN'),await g.ev('SEL'),await g.ev('SAVE.chars.map(c=>c.name)')];await touch(g,'touchEnd',[])
            else:
                await g.pg.mouse.move(*b);await g.pg.mouse.down();await asyncio.sleep(hold);s0=[await g.ev('SCREEN'),await g.ev('SEL'),await g.ev('SAVE.chars.map(c=>c.name)')];await g.pg.mouse.up()
            await asyncio.sleep(.6);s1=[await g.ev('SCREEN'),await g.ev('SEL')]
            print(eng,n,'人删第',sel+1,'个，按',hold,'秒：松手前',s0,'→ 松手后',s1);await g.shot('d_%s_%d_%d'%(eng,n,sel));
            # 找回
            if s1[0]=='create':await click(g,'#cback',wait=.8)
            r=await click(g,'#khRecoverChar',wait=.5,quiet=True)
            if r:
                await g.shot('rec_%s_%d_%d'%(eng,n,sel));print('   找回弹窗',await g.pg.evaluate("()=>document.querySelector('#pbody').innerText.replace(/\\n/g,' ')"));await click(g,'#pbtns button','找回',wait=1.2);print('   找回后',await g.ev('SAVE.chars.map(c=>c.name)'),await g.pg.evaluate("()=>document.querySelector('#khToast').textContent"))
            else:print('   没有找回键')
            await bye(g)
asyncio.run(main())
