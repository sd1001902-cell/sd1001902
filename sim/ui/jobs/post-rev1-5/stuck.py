# 近身职业卡住不动：python3 stuck.py 阵营 职业 等级 据点 轮 宽 高 分钟
import sys,asyncio
from rv import *
FAC,CLS,LV,I,WV,W,H,MIN=sys.argv[1:9];LV,I,WV,W,H=int(LV),int(I),int(WV),int(W),int(H);MIN=float(MIN);MODE=int(sys.argv[9]) if len(sys.argv)>9 else 1
MK=r"""(()=>{const fac='%s',cls='%s',lv=%d,c=newChar(fac,FAC[fac].races[0],cls,'初行');if(lv>1){c.lv=lv;c.pot=3;for(const s of SLOTS){const id=greenFor(cls,s,tierOf(lv));if(ITEM[id]&&mayEquip(c,ITEM[id])&&lv>2)c.eq[s]=id}
if(lv>2)for(const j of botTrees(cls,0))for(const t of TREE[cls][j].t)for(let i=0;i<t.max;i++)if(!talAdd(c,t.id))break;eachSkillBar(c,lvLearn)}
addChar(c);CH=c;KhPosts.state('south',c);c.posts.south={i:%d,w:%d,on:1,n:{}};South.enter(KhPosts.chain('south',c)[%d].zone);uiShow('');return 1})()"""
DUMP=r"""(()=>{const p=G.player,K=G.pine.K,d=u=>Math.round(Math.hypot(u.x-p.x,u.y-p.y));const t=G.byId[p.target];return {t:Math.round(G.t*10)/10,me:[Math.round(p.x/K),Math.round(p.y/G.pine.KY),Math.round(p.hp/p.hpMax*100)],mode:khMode(G),combat:p.combat,tgt:t&&{id:t.id,mob:t.mob,d:d(t),hp:Math.round(t.hp/t.hpMax*100),combat:t.combat,reset:!!t.reset,alive:t.alive,tg:t.target,see:DT.clear(G.pine.zone,{x:p.x/K,y:p.y/G.pine.KY},{x:t.x/K,y:t.y/G.pine.KY}),range:[p.range,t.range,p.r,t.r]},near:G.units.filter(u=>u.team===1&&u.alive&&(u.combat||d(u)<90)).map(u=>[u.id,u.mob,d(u),u.combat?1:0,u.reset?1:0,u.target,Math.round(u.hp/u.hpMax*100),u.root||0,!!u.fieldBlocked]).slice(0,8),trip:!!G.pine.trip,chase:p.chase||null,khB:G.khBasic}})()"""
async def main():
    tag='k-%s%d-%d%d-%d'%(CLS,LV,I,WV,W);g=await boot(char=False,quiet=True,w=W,h=H,dpr=1);p=P(g,tag);await p.init();stuck=0;tot=0
    try:
        await g.ev(MK%(FAC,CLS,LV,I,WV,I));await wait(g,"SCREEN==='play'&&!!G&&!!G.pine&&PineView.percent()>=100?1:0",60);await asyncio.sleep(1)
        t0=time.time();last=None;since=time.time();rep=0;tapt=0
        while time.time()-t0<MIN*60:
            await asyncio.sleep(.4);s=await p.st();now=time.time()
            if s['scr']=='pop':await asyncio.sleep(.5);await p.css('#pbtns .big');continue
            if s['mode']!=MODE:await p.tapL(*(await g.ev('[HUD.basic.x+HUD.basic.w/2,HUD.basic.y+HUD.basic.h/2]')));await asyncio.sleep(.3);continue
            i=await g.ev("[!!G.byId[G.player.target]?.alive,G.byId[G.player.target]?.hp|0,G.player.target|0,!!G.pine.trip,Math.round(G.player.hp),G.player.x|0,G.player.y|0]")
            key=[i[1],i[2],i[5],i[6],s['n'],s['ph']]
            if key!=last or i[3]:
                if rep:p.say('缓过来了，卡了 %.0f 秒'%(now-since));tot+=now-since;rep=0
                last=key;since=now
            if s['ph']!='work':break
            if not s['alive']:continue
            if i[0] and now-since>8 and not rep:
                rep=1;stuck+=1;p.say('!!卡住第',stuck,'次',J(await g.ev(DUMP)));await p.shot('卡住%d'%stuck);await asyncio.sleep(3);p.say('3秒后',J(await g.ev(DUMP)));await p.btn(0);await asyncio.sleep(.8);p.say('按技能后',J(await g.ev(DUMP)),await g.ev("(document.querySelector('#toast')||{}).textContent||''"));await p.shot('卡住%d按技能后'%stuck)
            if rep==1 and now-since>20:rep=2;p.say('20秒了，再点任务栏');await p.row(s['at']);await asyncio.sleep(2);p.say('点后',J(await g.ev(DUMP)));await p.shot('卡住%d点任务栏后'%stuck);continue
            if rep==2 and now-since>30:rep=3;m=await g.ev("(()=>{const t=G.byId[G.player.target];if(!t)return null;const q=W2S(t.x,t.y);return [q[0],q[1]-14]})()");p.say('点怪本身',m);m and await p.tapL(*m);await asyncio.sleep(2);p.say('点怪后',J(await g.ev(DUMP)));continue
            if rep==3 and now-since>45:rep=4;p.say('推摇杆离开');await p.joy(-.8,.5,1.2);continue
            if not i[0] and not i[3] and now-tapt>1.4:
                if s['hp']<45:continue
                await p.row(s['at'] or 'npc');tapt=now
        p.say('结果 %s 卡住 %d 次，共 %.0f 秒，一共 %.0f 秒，计数 %s'%(tag,stuck,tot,time.time()-t0,(await p.st())['n']))
    finally:
        print('errors',g.errors[:4]);sheet(p.names,tag+'_拼',3,600) if p.names else None;await bye(g)
asyncio.run(main())
