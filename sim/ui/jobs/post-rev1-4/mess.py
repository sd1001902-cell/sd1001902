# 捣乱测试：python3 mess.py 组 宽 高
import sys,asyncio
from rv import *
GRP=sys.argv[1];W=int(sys.argv[2]) if len(sys.argv)>2 else 844;H=int(sys.argv[3]) if len(sys.argv)>3 else 390;ENG='webkit' if 'webkit' in sys.argv else 'chrome'
MK=r"""(()=>{window.__mk=(fac,cls,lv,chap,i,w,on,n,name)=>{const c=newChar(fac,FAC[fac].races[0],cls,name||'初行');
if(lv>1){c.lv=lv;c.gold=lv*20;c.pot=6;for(const s of SLOTS){const id=greenFor(cls,s,tierOf(lv));if(ITEM[id]&&mayEquip(c,ITEM[id]))c.eq[s]=id}
for(const j of botTrees(cls,0))for(const t of TREE[cls][j].t)for(let i=0;i<t.max;i++)if(!talAdd(c,t.id))break;if(lv>=6)khMainSet(c,0);eachSkillBar(c,lvLearn)}
addChar(c);CH=c;KhPosts.state(chap,c);c.posts[chap]={i,w,on,n:n||{}};saveGame();return c.name};
window.__at=(x,y)=>{const d=G.pine,q=DT.snap(d.zone,x,y);G.player.x=G.player.px=q.x*d.K;G.player.y=G.player.py=q.y*d.KY;d.p.x=q.x;d.p.y=q.y;CAM.x=G.player.x;CAM.y=G.player.y-40;d.quest.refresh();return [q.x,q.y]};
window.__npc=()=>{const v=KhPosts.view(KhPosts.here().chap,CH);if(G.pine){const n=G.pine.quest.sites().find(n=>n.post===v.post.id)||G.pine.quest.sites().find(n=>n.mark);const q=W2S(n.x*G.pine.K,n.y*G.pine.KY);return [q[0],q[1]-30]}const n=G.npcs.find(n=>n.post===v.post.id),q=W2S(n.x,n.y);return [q[0],q[1]-30]};
window.__job=(c,i,w,on,n)=>{CH.posts[c]={i,w,on,n:n||{}};if(G.pine){G.pine.quest.refresh();G.pine.fresh=0}if(G.ql)QL.status?.();return HUD.track.map(r=>r.txt)};return 1})()"""
READY="SCREEN==='play'&&!!G&&(!G.pine||PineView.percent()>=100)?1:0"
async def main():
    g=await boot(char=False,w=W,h=H,dpr=1.5 if W<1000 else 1,engine=ENG);p=P(g,'m-'+GRP+('' if W==844 else str(W))+('wk' if ENG=='webkit' else ''));await p.init();await g.ev(MK)
    async def mk(*a):p.say('造角色',await g.ev('__mk(%s)'%','.join(J(x) for x in a)))
    async def south(z,x=None,y=None):
        await g.ev(E("South.enter('%s');uiShow('');return 1"%z));await wait(g,READY,60);await asyncio.sleep(1)
        if x is not None:await g.ev('__at(%f,%f)'%(x,y));await asyncio.sleep(.8)
    async def look(name,*ks):
        s=await p.st();p.say(name,{k:s.get(k) for k in (ks or ('scr','ph','w','n','lv','xp','hp','alive','mode','ctx','trk','title','btns'))});await p.shot(name);return s
    async def big():
        await asyncio.sleep(.5);r=await p.css('#pbtns .big');await asyncio.sleep(.8);return r
    async def menu(tab):
        b=await g.ev('[HUD.menu.x,HUD.menu.y]');await p.tapL(*b);await asyncio.sleep(.7);await p.css('#mtabs [data-k="%s"]'%tab);await asyncio.sleep(.8)
    async def mobat(kind='mobs'):      # 眼前最近那只活怪在屏幕哪里
        return await g.ev("(()=>{const e=G.units.filter(u=>u.team===1&&u.alive&&!(u.reset)).sort((a,b)=>Math.hypot(a.x-G.player.x,a.y-G.player.y)-Math.hypot(b.x-G.player.x,b.y-G.player.y))[0];const q=W2S(e.x,e.y);return [q[0],q[1]-18,e.name||MOB[e.mob].n,Math.round(Math.hypot(e.x-G.player.x,e.y-G.player.y)),e.id]})()")
    toast="(document.querySelector('#toast')||{}).textContent||''"
    try:
        if GRP=='fight':      # 带着怪去找人；任务窗、任务页开着被打
            await mk('seal','warrior',5,'south',1,0,1,{});await south('waste',640,1090);await look('狼堆里');m=await mobat();p.say('怪',m);await p.tapL(m[0],m[1]);await asyncio.sleep(3)
            await menu('quest');a=await p.st();await p.shot('打着架开任务页');await asyncio.sleep(5);b=await p.st();p.say('任务页开着 5 秒，血',a['hp'],b['hp'],'游戏钟',a['gt'],b['gt']);await p.shot('任务页开着挨打')
            await p.css('#mx');await asyncio.sleep(.6);await look('关任务页')
            # 正在打架时点任务栏另一项
            r=await p.row('camp3');await asyncio.sleep(1.2);await look('打架时点捡货箱');r=await p.row('camp3');await asyncio.sleep(3);await look('再点一次')
            # 拖着怪到人跟前
            await g.ev("__job('south',1,0,1,{camp1:10,camp2:10,camp3:4})");await g.ev('__at(1080,1340)');await asyncio.sleep(1.5);await look('带着怪到人跟前');q=await g.ev('__npc()');await p.tapL(*q);await asyncio.sleep(2);await look('打架时点人')
            await wait(g,"SCREEN==='pop'?1:0",12);await look('过一会儿')
        if GRP=='walk':      # 自动寻路：摇杆打断、点别处、连点、半路开菜单
            await mk('seal','hunter',5,'south',1,0,1,{});await south('waste',1098,1395);await p.row('camp1');await asyncio.sleep(1.5);await look('寻路中')
            await p.joy(1,0,1.0);await asyncio.sleep(.4);s=await look('摇杆推开后');p.say('还在赶路吗',s['trk'][0]);await asyncio.sleep(4);await look('松手四秒后')
            await p.row('camp1');await asyncio.sleep(1);await p.tapL(420,250);await asyncio.sleep(1.2);await look('寻路中点了地面');
            await p.row('camp2');await asyncio.sleep(1);await look('改点另一项');await p.row('camp2');await asyncio.sleep(.5);await look('再点一次停下');p.say('飘字',await g.ev(toast))
            for i in range(14):await p.row('camp1');await asyncio.sleep(.12)
            await asyncio.sleep(1.5);await look('连点十四下');await p.row('head');await asyncio.sleep(1);await look('点据点名');
            await p.row('camp3');await asyncio.sleep(1);await menu('quest');await look('寻路中开任务页');await p.css('[data-kp="go"]');await asyncio.sleep(1.5);await look('点带我去')
            b=await g.ev('[HUD.map.x+HUD.map.w/2,HUD.map.y+HUD.map.h/2]');await p.tapL(*b);await asyncio.sleep(1.5);await look('点小地图')
        if GRP=='city':      # 半路回城再回来，刷新，换角色
            await mk('seal','mage',5,'south',2,0,1,{'river1':4});await south('waste',900,1000);await look('干活中');await menu('set');await p.shot('设置页');await p.css('#sback');await wait(g,"G&&khTownField(G)?1:0",30);await asyncio.sleep(2);await look('回到主城')
            await p.shot('主城任务栏');r=await p.row('river1');await asyncio.sleep(1.5);await look('主城里点任务');r=await wait(g,"G&&G.pine&&G.pine.zone==='waste'?1:0",100,.5);await asyncio.sleep(2);await look('走回荒原了吗');p.say('回来',r,await g.ev("G.pine.zone"));await asyncio.sleep(25);await look('又过二十五秒')
            await g.pg.reload();await g.pg.wait_for_function('!!window.__ev',timeout=60000);await asyncio.sleep(1.5);await p.shot('刷新后首页');await p.css('#khGo');await asyncio.sleep(3);await wait(g,"SCREEN!=='home'?1:0",10);await look('刷新后进来');
            for i in range(4):
                s=await p.st()
                if s['scr']=='pop':await big()
            await asyncio.sleep(1);s=await look('刷新后');await p.row(s['at'] or 'npc');await asyncio.sleep(2);await look('刷新后点任务')
        if GRP=='elite':      # 精英打一半死掉
            await mk('seal','warrior',5,'south',1,1,1,{});await south('waste',440,1090);await look('灰鬃跟前');await p.row('camp4');await asyncio.sleep(2.5);await p.btn(0);await asyncio.sleep(6);e="(()=>{const u=G.units.find(u=>u.pineActor?.job==='camp4');return u?[Math.round(u.hp/u.hpMax*100),u.alive,Math.round(u.pineActor.x),Math.round(u.pineActor.y)]:null})()";p.say('灰鬃',await g.ev(e))
            await g.ev("(G.player.hp=1,1)");await wait(g,"!G.player.alive?1:0",25);await p.shot('倒下');p.say('灰鬃',await g.ev(e));t=time.time();await wait(g,"G.player.alive?1:0",60);p.say('多久活过来',round(time.time()-t,1));await asyncio.sleep(1.5);await look('活过来');p.say('灰鬃',await g.ev(e));await p.row('camp4');await asyncio.sleep(1);await look('再去打');await wait(g,"G.player.combat?1:0",40);await asyncio.sleep(1.5);await look('又打上了');p.say('灰鬃',await g.ev(e))
        if GRP=='bag':      # 背包满了交任务
            await mk('seal','rogue',5,'south',1,0,1,{'camp1':10,'camp2':10,'camp3':4});await g.ev("(()=>{const id=greenFor('mage','chest',tierOf(8))||Object.keys(ITEM)[0];while(CH.bag.length<khBagCap(CH))CH.bag.push(id);saveGame();return CH.bag.length})()");p.say('背包',await g.ev('[CH.bag.length,khBagCap(CH),CH.khStash?.length||0,CH.eq.legs]'))
            await south('waste',1098,1395);await p.row('npc');await wait(g,"SCREEN==='pop'?1:0",10);await look('背包满时交任务');await big();await look('交完');p.say('背包',await g.ev('[CH.bag.length,khBagCap(CH),CH.khStash||0,CH.eq.legs]'),'飘字',await g.ev(toast));await p.css('#pbtns .btn');await asyncio.sleep(.8);await look('点稍后')
            for i in range(4):await asyncio.sleep(.8);await p.shot('交完后%d'%i)
        if GRP=='swap':      # 做到一半换角色
            await mk('star','mage',3,'south',0,1,1,{'peach3':3},'甲');await mk('seal','warrior',5,'south',1,0,1,{'camp1':2},'乙');await south('waste',900,1200);await look('乙在干活');await menu('set');await p.css('#sswitch');await asyncio.sleep(1.5);await look('换角色页');p.say(await g.pg.evaluate("[...document.querySelectorAll('#s-title button,#slots>*')].map(e=>e.id+e.className+':'+e.textContent.trim().slice(0,30))"))
            await p.css('#slots>*',0);await asyncio.sleep(.5);await p.shot('选甲');await p.css('#tgo');await wait(g,READY,40);await asyncio.sleep(2);s=await look('甲进来')
            if s['scr']=='pop':await big();await look('甲进来2')
            p.say('甲',await g.ev("[CH.name,CH.posts,G.pine?.zone]"));await menu('set');await p.css('#sswitch');await asyncio.sleep(1.2);await p.css('#slots>*',1);await asyncio.sleep(.5);await p.css('#tgo');await wait(g,READY,40);await asyncio.sleep(2);await look('乙回来');p.say('乙',await g.ev("[CH.name,CH.posts,G.pine?.zone]"))
        if GRP=='back10':      # 十级以后回第一章；九级走完；满级
            await mk('seal','warrior',11,'south',2,0,0,{});await south('waste',1190,960);await look('十一级回枯河床');await p.row('end');await asyncio.sleep(1.5);await look('点那一行');await menu('quest');await look('任务页');await p.css('[data-kp="go"]');await asyncio.sleep(1.5);await look('任务页点按钮')
            await g.ev("uiShow('');PAUSED=false")
            await g.ev(E("CH.lv=11;CH.posts.south={i:2,w:0,on:1,n:{river1:5}};saveGame();return 1"));await south('waste',1190,960);await look('十一级但接着一半');await menu('quest');await p.shot('任务页接着一半');await p.css('#mx')
            await mk('star','hunter',9,'south',5,0,0,{},'九级');await south('waste',1200,460);await look('九级但据点走完');await p.row('end');await asyncio.sleep(3);await look('点了以后');await asyncio.sleep(12);await look('走到哪');p.say('飘字',await g.ev(toast));await menu('quest');await look('九级任务页')
        if GRP=='steal':      # 敌方抢怪、敌方冒险者在旁边
            await mk('seal','warrior',7,'south',2,0,1,{});await south('waste',650,890);await look('盗墓坑');r=await g.ev("(()=>{const L=G.units.filter(u=>u.team===1&&u.alive&&u.pineActor?.mob);const e=L.sort((a,b)=>Math.hypot(a.x-G.player.x,a.y-G.player.y)-Math.hypot(b.x-G.player.x,b.y-G.player.y))[0];e.pineActor.claim='star';return [e.name||e.mob,e.id]})()");p.say('标成对面的',r);await asyncio.sleep(1);await look('被抢的怪长什么样');m=await mobat();await p.tapL(m[0],m[1]);await asyncio.sleep(2);await look('点被抢的怪');p.say('目标',await g.ev('G.player.target'))
            for i in range(20):
                await p.btn(0);await asyncio.sleep(.9)
                if not await g.ev("G.byId[%d]?.alive"%r[1]):break
            await asyncio.sleep(.5);await look('打死被抢的怪')
            p.say('附近的人',await g.ev("G.units.filter(u=>u.pineActor&&!u.pineActor.mob).map(u=>[u.name,u.alive]).slice(0,12)"))
        if GRP=='maps':      # 各处地图、任务页、教程、帮助、主城提示
            await mk('seal','warrior',12,'south',3,0,0,{});await g.ev(E("enterCity();return 1"));await wait(g,READY,40);await asyncio.sleep(1.5);await look('十二级在主城');await p.row('')
            await menu('quest');await look('主城任务页');await p.css('[data-pine="map"]');await asyncio.sleep(1.5);await look('主城点地图');await g.ev("uiShow('');PAUSED=false")
            await g.ev("WorldAtlas.open()");await asyncio.sleep(1.5);await look('世界地图')
            for id in ('waste','marsh','youshan','zhuolu'):
                r=await g.ev("(()=>{const b=[...document.querySelectorAll('#s-world [data-warp],#s-world button')].map(b=>[b.dataset.warp||b.id||b.className,b.textContent.trim().slice(0,30),b.disabled]);return b})()")
                if id=='waste':p.say('世界地图按钮',r)
                await g.ev("(()=>{const b=document.querySelector('#s-world [data-zone=\"%s\"],#s-world [data-world=\"%s\"]');b&&b.click()})()"%(id,id));await asyncio.sleep(.5);await p.shot('世界地图-'+id)
            await g.ev("uiShow('');PAUSED=false");await menu('set');await p.css('#stut');await asyncio.sleep(1);await look('操作说明')
            for i in range(8):
                s=await p.st()
                if s['scr']!='pop':break
                b=await g.pg.evaluate("[...document.querySelectorAll('#pbtns button')].map(b=>b.textContent)");await p.css('#pbtns .big') if any(1 for _ in b) else None;await asyncio.sleep(.6);await p.shot('操作说明%d'%i)
        if GRP=='maps2':
            for z,lv,chap in (('marsh',13,'qing'),('youshan',23,'youshan'),('zhuolu',33,'zhuolu')):
                await mk('seal','hunter',lv,chap,1,1,1,{},z[:4]);await g.ev(E("enterCity();return 1"));await wait(g,READY,40);await asyncio.sleep(1);await p.shot(z+'主城');await g.ev(E("window.__w=0;Promise.resolve(Journey.warp('%s')).then(()=>window.__w=1);return 1"%z));await wait(g,"window.__w&&SCREEN==='play'&&KhPosts.here()?.chap==='%s'?1:0"%chap,60);await asyncio.sleep(2);await look(z+'落地')
                await menu('quest');await look(z+'任务页');await g.pg.evaluate("document.querySelector('#mbody .scroll')&&(document.querySelector('#mbody .scroll').scrollTop=9999)");await asyncio.sleep(.4);await p.shot(z+'任务页底');p.say('任务页按钮',await g.pg.evaluate("[...document.querySelectorAll('#mbody button')].map(b=>b.textContent.trim().slice(0,24))"));await p.css('#mx');await asyncio.sleep(.6)
                b=await g.ev('[HUD.map.x+HUD.map.w/2,HUD.map.y+HUD.map.h/2]');await p.tapL(*b);await asyncio.sleep(1.8);await look(z+'区域地图');p.say(await g.pg.evaluate("[...document.querySelectorAll('.scr.on button,#s-region button')].filter(b=>b.getBoundingClientRect().width).map(b=>b.textContent.trim().slice(0,20)).slice(0,60)"))
                await g.ev("(()=>{try{RegionAtlas.close()}catch(e){}uiShow('');PAUSED=false;HUD.mapBig=false})()");await asyncio.sleep(.5);s=await p.st();await p.row(s['at']);await asyncio.sleep(2.5);await look(z+'点任务栏');await asyncio.sleep(8);await look(z+'十秒后')
        if GRP=='ui':      # 三种尺寸看窗口、任务栏、任务页、采集圈、飘字、下一站、去副本
            await mk('seal','warrior',4,'south',1,0,0,{});await south('waste',1098,1395);await look('头顶叹号');await p.row('npc');await wait(g,"SCREEN==='pop'?1:0",10);await asyncio.sleep(1);await look('任务窗三项');await big();await look('接下后')
            await g.ev('__at(883,1205)');await asyncio.sleep(.75);await p.shot('采集圈');await asyncio.sleep(.5);await p.shot('采集飘字');await g.ev("__job('south',1,0,1,{camp1:10,camp2:10,camp3:4})");await g.ev('__at(1098,1410)');await asyncio.sleep(1);await look('问号')
            q=await g.ev('__npc()');await p.tapL(*q);await wait(g,"SCREEN==='pop'?1:0",10);await asyncio.sleep(.8);await look('交任务窗');await big();await look('下一轮窗');await p.css('#pbtns .btn:not(.big)');await asyncio.sleep(.8);await look('稍后')
            await g.ev("__job('south',1,1,1,{camp4:1})");await asyncio.sleep(.6);await p.row('npc');await wait(g,"SCREEN==='pop'?1:0",10);await asyncio.sleep(.8);await look('交最后一轮');await big();await look('下一站窗');await p.css('#pbtns .btn:not(.big)');await asyncio.sleep(.6)
            await menu('quest');await look('任务页');await p.css('#mx')
            await g.ev(E("CH.lv=9;return 1"));await g.ev("__job('south',4,0,0,{})");await g.ev('__at(1150,475)');await asyncio.sleep(1);await p.row('npc');await wait(g,"SCREEN==='pop'?1:0",10);await asyncio.sleep(.8);await look('副本任务窗');await big();await asyncio.sleep(2);await look('接了副本');await p.row('ruins1');await asyncio.sleep(3);s=await look('到门口')
            if s['ctx']:await p.ctx();await asyncio.sleep(1.5);await look('点进入')
            await g.ev("G=null");await g.ev(E("uiShow('');CH.posts.south={i:4,w:0,on:1,n:{ruins1:2}};saveGame();return 1"));await south('waste',1150,475);await p.row('npc');await wait(g,"SCREEN==='pop'?1:0",10);await big();await asyncio.sleep(.6);await look('第一章走完窗');await big();await asyncio.sleep(1);await look('走完后')
        if GRP=='reload':
            await mk('seal','mage',5,'south',2,0,1,{'river1':4});await g.ev("(CH.sex='male',saveGame(),1)");await south('waste',900,1000);await look('干活中');await g.pg.reload();await g.pg.wait_for_function('!!window.__ev',timeout=60000);await asyncio.sleep(1.5);await p.css('#khGo');await asyncio.sleep(3);p.say(await g.ev('[SCREEN,!!G]'));await p.shot('刷新后进来')
            await wait(g,READY,30);s=await look('刷新后');await p.row(s['at'] or 'npc');await asyncio.sleep(2);await look('刷新后点任务');p.say(await g.ev('[G.pine?.zone,CH.posts]'))
        if GRP=='swap2':
            await mk('star','mage',3,'south',0,1,1,{'peach3':3},'甲');await g.ev("(CH.sex='male',saveGame(),1)");await south('peach',290,330);await asyncio.sleep(1);await menu('set');await p.css('#sback');await wait(g,"G&&khTownField(G)?1:0",30);await asyncio.sleep(1.5);await look('甲在主城');await menu('quest');await look('甲主城任务页');await p.css('#mx');await asyncio.sleep(.5)
            await g.ev("South.leave();G=null");await mk('seal','warrior',5,'south',1,0,1,{'camp1':2},'乙');await g.ev("(CH.sex='male',saveGame(),1)");await g.ev(E("enterCity();return 1"));await wait(g,READY,40);await asyncio.sleep(1.5);await look('乙在主城');await menu('set');r=await p.css('#sswitch');await asyncio.sleep(1.5);await p.shot('换角色页')
            for who,i in (('甲',0),('乙',1)):
                b=await g.pg.evaluate("i=>{const e=document.querySelectorAll('#slots .card')[i],r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2,e.textContent.trim().slice(0,30)]}",i);p.say('点卡片',b);await g.tap(b[0],b[1]);await asyncio.sleep(.5);await p.css('#tgo');await wait(g,READY,30);await asyncio.sleep(2);s=await look(who+'进来');p.say(await g.ev("[CH.name,CH.posts,G?.pine?.zone]"))
                r=s['at'] or 'npc'
                if s['scr']=='pop':await big()
                await p.row(r);t=time.time();z='peach' if i==0 else 'waste';ok=await wait(g,"G&&G.pine&&G.pine.zone==='%s'?1:0"%z,90,.5);p.say('从主城点任务走到',z,ok,'用了',round(time.time()-t));await asyncio.sleep(1);await look(who+'回野外')
                if i==0:await menu('set');await p.css('#sback');await wait(g,"G&&khTownField(G)?1:0",30);await asyncio.sleep(1.5);await menu('set');await p.css('#sswitch');await asyncio.sleep(1.5)
        if GRP=='ui2':
            await mk('seal','warrior',5,'south',2,0,1,{'river1':3});await south('waste',1412,1078);await asyncio.sleep(.3);await p.shot('采矿圈');await asyncio.sleep(.55);await p.shot('采矿飘字');await menu('quest');await look('任务页');await p.shot('任务页清楚');await p.css('[data-pine="wander"]');await asyncio.sleep(.8);await look('路边小事');await g.ev("(uiShow(''),PAUSED=false,1)")
            await asyncio.sleep(.5);b=await g.ev('[HUD.map.x+HUD.map.w/2,HUD.map.y+HUD.map.h/2]');await p.tapL(*b);await asyncio.sleep(1.8);await look('荒原区域地图');p.say(await g.pg.evaluate("[...document.querySelectorAll('#s-region button')].filter(b=>b.getBoundingClientRect().width).map(b=>b.textContent.trim().slice(0,20)).slice(0,60)"));await g.ev("(()=>{try{RegionAtlas.close()}catch(e){}uiShow('');PAUSED=false;return 1})()")
            await g.ev(E("CH.lv=9;equipBest(CH);return 1"));await g.ev("__job('south',4,0,0,{})");await g.ev('__at(1150,475)');await asyncio.sleep(1.2);await p.shot('遗迹门前');await p.row('npc');await wait(g,"SCREEN==='pop'?1:0",10);await asyncio.sleep(.8);await look('副本任务窗');await big();await asyncio.sleep(3);s=await look('接了副本');await p.row('ruins1');await asyncio.sleep(3);s=await look('点打通遗迹')
            if s['ctx']:await p.ctx();await asyncio.sleep(1.5);await look('点进入')
            await g.ev("(G&&South.leave(),G=null,1)");await g.ev(E("uiShow('');CH.posts.south={i:4,w:0,on:1,n:{ruins1:2}};saveGame();return 1"));await south('waste',1150,475);await p.row('npc');await wait(g,"SCREEN==='pop'?1:0",10);await big();await asyncio.sleep(.6);await look('第一章走完窗');await big();await asyncio.sleep(1.5);await look('九级走完后');await p.row('end');await asyncio.sleep(16);await look('点了走到哪');await menu('quest');await look('九级走完任务页');await p.css('[data-kp="go"]');await asyncio.sleep(1.5);await look('点那个按钮')
        if GRP=='citylv':
            for lv,chap,i,z in ((13,'qing',1,'marsh'),(23,'youshan',1,'youshan'),(33,'zhuolu',1,'zhuolu'),(40,'zhuolu',5,'zhuolu')):
                await g.ev("(G&&G.pine&&South.leave(),G=null,1)");await mk('seal','hunter',lv,chap,i,0,1 if lv<40 else 0,{},'Lv%d'%lv);await g.ev(E("enterCity();return 1"));await wait(g,READY,40);await asyncio.sleep(1);await g.ev(E("window.__w=0;Promise.resolve(Journey.warp('%s')).then(()=>window.__w=1);return 1"%z));await wait(g,"window.__w&&SCREEN==='play'?1:0",60);await asyncio.sleep(1.5);await look(str(lv)+'野外')
                if lv==40:await menu('quest');await look('40野外任务页');await p.css('#mx');await asyncio.sleep(.5)
                await g.ev(E("enterCity();return 1"));await wait(g,READY,40);await asyncio.sleep(1.2);await look(str(lv)+'主城');await menu('quest');await look(str(lv)+'主城任务页');await p.css('[data-kp="go"]');await asyncio.sleep(1.5);await look(str(lv)+'点按钮');await g.ev("(uiShow(''),PAUSED=false,1)");await asyncio.sleep(.5);await p.tapL(*(await g.ev("[HUD.map.x+HUD.map.w/2,HUD.map.y+HUD.map.h+16]")));await asyncio.sleep(3);await look(str(lv)+'点继续探索')
                await g.ev("(uiShow(''),PAUSED=false,1)")
        s=await p.st();p.say('最后',s)
    except Exception:
        import traceback;traceback.print_exc();await p.shot('脚本出错')
    finally:
        print('errors',g.errors[:8],'故障',await g.ev('khFaults().map(r=>[r.where,r.text.slice(0,300)])'));L=p.names
        for i in range(0,len(L),12):sheet(L[i:i+12],p.tag+'_拼%02d'%(i//12),3,600,q=76)
        await bye(g)
asyncio.run(main())
