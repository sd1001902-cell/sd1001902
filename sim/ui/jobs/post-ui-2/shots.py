import sys,asyncio
from kh import *
W,H=[(844,390),(568,320),(1180,820)][int(sys.argv[1])];FACN=sys.argv[2];PART=sys.argv[3] if len(sys.argv)>3 else 'win'
P='%s_%d%s_'%(PART,W,'' if FACN=='seal' else '_star')
SETUP=r"""
CH.posts=undefined;window.__host={chap:'south',go(){},save(){},stop(){}};
G.pine.ui.tracker=()=>{HUD.track=window.__track||KhPosts.lines('south',CH,window.__walk||'');HUD.ctxOn=null;HUD.mark=null};
G.pine.ui.questHTML=()=>KhPosts.pageHTML(window.__chap||'south',CH);G.pine.ui.bindMenu=(B,t)=>t==='quest'&&KhPosts.bindPage(B,window.__host,closeMenu);
if(!window.__h){window.__h=1;const d0=drawHud;drawHud=(c,g)=>{try{window.__under&&window.__under(c,g)}catch(e){console.error('under '+e.stack)}d0(c,g)}}
return 1"""
STEP="const fill=()=>{for(const j of KhPosts.view('south',CH).jobs)KhPosts.hit('south',CH,j.id,99)},S=KhPosts.state('south',CH);uiShow('');PAUSED=false;"
CHECK=r"""(()=>{const vis=c=>{try{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;for(let i=3;i<d.length;i+=16)if(d[i]>40)return true;return false}catch(e){return true}};
 const b=$('#pbody'),l=$('#pbtns').getBoundingClientRect(),ov=[...document.querySelectorAll('#pbody b,#pbody small,#pbody i,#pbody p')].filter(e=>e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).display!=='inline').map(e=>e.textContent);
 return {scr:SCREEN,scroll:b.scrollHeight-b.clientHeight,btn:Math.round(l.bottom),h:innerHeight,blank:[...document.querySelectorAll('#pbody canvas')].filter(c=>!vis(c)).map(c=>c.outerHTML.slice(0,60)),over:ov}})()"""
async def win(g,name,js,t=.8):
    r=await g.ev(E(STEP+js+";return 1"));await asyncio.sleep(t);await g.shot(P+name);print(P+name,r if r!=1 else '',await g.ev(CHECK))
async def main():
    g=await boot('paladin',0,'T0',4,FACN,w=W,h=H,dpr=2)
    try:
        await south(g,'waste');await asyncio.sleep(1);print(await g.ev(E(SETUP)))
        if PART=='win':
            await win(g,'1接任务',"KhPosts.talk(window.__host)",1.8)
            await win(g,'2没做完',"KhPosts.accept('south',CH);KhPosts.hit('south',CH,KhPosts.view('south',CH).jobs[0].id,3);KhPosts.talk(window.__host)")
            await win(g,'3交任务',"fill();KhPosts.talk(window.__host)")
            await win(g,'4下一站',"S.w=1;S.on=1;S.n={};fill();KhPosts.talk(window.__host);document.querySelector('#pbtns button').onclick()",1.2)
            await win(g,'5走完本章',"CH.lv=9;S.i=4;S.w=0;S.on=1;S.n={};fill();KhPosts.talk(window.__host);document.querySelector('#pbtns button').onclick()",1.2)
            # 最长的字：三项任务、四十八字、长装备名
            await win(g,'6最长的字',"CH.lv=6;S.i=2;S.w=0;S.on=0;S.n={};const w=KhPosts.view('south',CH).wave,id=Object.keys(ITEM).filter(k=>ITEM[k].n&&ITEM[k].slot==='chest').sort((a,b)=>ITEM[b].n.length-ITEM[a].n.length)[0];w.say='盗墓贼抢了我们的井，河床里也爬满了水怪，晶簇地那边也不太平。你先打退他们，再替我敲几块星铁回来。';w.jobs[0].t='猎杀投石举父和披甲狌狌';w.jobs[1].t='清理浅滩上的浪头鮯鮯鱼';w.gift={gold:1300,gear:id,pot:2};window.__long=ITEM[id].n;KhPosts.talk(window.__host)")
            await win(g,'7最长交任务',"KhPosts.accept('south',CH);fill();KhPosts.talk(window.__host)")
            print(await g.ev("window.__long"))
        else:
            async def page(n,js):
                r=await g.ev(E(STEP+js+";openMenu('quest');return 1"));await asyncio.sleep(1.2);await g.shot(P+n)
                print(P+n,r if r!=1 else '',await g.ev("(()=>{const m=$('#mbody'),b=document.querySelector('.kpBook'),t=document.querySelector('.kpTodo'),q=document.querySelector('.kpNow');return {menu:m.scrollHeight-m.clientHeight,now:q.scrollHeight-q.clientHeight,todo:t?Math.round(q.getBoundingClientRect().bottom-t.getBoundingClientRect().bottom):0}})()"));await g.ev(E("closeMenu();return 1"))
            await page('1任务页',"CH.lv=6;S.i=2;S.w=0;S.on=1;S.n={};KhPosts.hit('south',CH,KhPosts.view('south',CH).jobs[0].id,4)")
            await page('2有事可接',"CH.lv=4;S.i=1;S.w=1;S.on=0;S.n={}")
            await page('3第一站',"CH.lv=1;S.i=0;S.w=0;S.on=1;S.n={}")
            await page('4走完',"CH.lv=10;S.i=5;S.w=0;S.on=0;S.n={}")
            await page('5空章',"CH.lv=22;window.__chap='youshan'")
            # 场上：三种地面，任务栏、记号、东西、采集圈、飘字
            U="window.__under=(c,g)=>{const [x,y]=W2S(g.player.x,g.player.y),t=NOW,z=VIEW.z;['herb','ore','crate','water','shell','feather','wood','paper','reed','sack','peach','bamboo'].forEach((k,i)=>KhPosts.thing(c,x-150+i%6*58,y+40+(i/6|0)*42,k,t,z));KhPosts.ring(c,x-80,y-20,.68,z);KhPosts.ring(c,x+90,y-20,.2,z);KhPosts.sign(c,x-150,y-60,'!',t,z);KhPosts.sign(c,x+150,y-60,'?',t,z);KhPosts.sign(c,x+190,y-60,'…',t,z);KhPosts.pin(c,HUD.map.x+30,HUD.map.y+34,'!');KhPosts.pin(c,HUD.map.x+62,HUD.map.y+34,'?')};"
            r=await g.ev(E(STEP+"CH.lv=6;S.i=2;S.w=0;S.on=1;S.n={river2:8};"+U+"KhPosts.tick(KhPosts.hit('south',CH,'river1',3));return HUD.track.map(q=>q.txt)"));await asyncio.sleep(.4);await g.shot(P+'6场上');print(r)
            await g.ev(E(STEP+"let r;for(const j of KhPosts.view('south',CH).jobs)r=KhPosts.hit('south',CH,j.id,99)||r;onLevelUp();KhPosts.tick(r);return 1"));await asyncio.sleep(.7);await g.shot(P+'7做完加升级')
            await south(g,'pine' if FACN=='seal' else 'peach');await g.ev(E(SETUP));await g.ev(E("const S=KhPosts.state('south',CH);S.i=2;S.w=0;S.on=1;S.n={river2:8,river1:3};return 1"));await asyncio.sleep(1.4);await g.shot(P+'8亮地面')
            print(await g.ev("({box:HUD.trackBox.map(b=>[Math.round(b.y0),Math.round(b.y1),Math.round(b.x),b.row.id]),hits:[92,110,130,150].map(y=>khTrackHit({x:LW-SAFE.r-90,y})?.id||null),map:khTrackHit({x:LW-SAFE.r-90,y:70}),buff:khTrackHit({x:HUD.buff.x,y:HUD.buff.y})})"))
            await g.ev(E("window.__under=null;window.__track=[{txt:'◇ 第一声异响'},{txt:'走近海因，领取随身药水',done:true},{txt:'推摇杆取消'}];return 1"));await asyncio.sleep(1.2);await g.shot(P+'9旧样子');print(await g.ev("[HUD.track.length,khTrackHit({x:LW-SAFE.r-60,y:115})?.txt]"))
    finally:await bye(g)
    print('报错',g.errors[:5])
asyncio.run(main())
