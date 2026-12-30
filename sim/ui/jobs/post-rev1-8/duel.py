# 单挑精英：python3 duel.py 章 任务号 等级 职业 模式 次数
import sys,asyncio
from rv import *
CHAP,JOB,LV,CLS,MODE=sys.argv[1],sys.argv[2],int(sys.argv[3]),sys.argv[4],int(sys.argv[5])
async def main():
    g=await boot(char=False,quiet=True,w=844,h=390,dpr=1);p=P(g,'du-%s-%s-%d'%(JOB,CLS,MODE));await p.init()
    try:
        await g.ev(r"""(()=>{const cls='%s',lv=%d,c=newChar('seal','human',cls,'初行');c.lv=lv;c.pot=8;for(const s of SLOTS){const id=greenFor(cls,s,tierOf(lv));if(ITEM[id]&&mayEquip(c,ITEM[id]))c.eq[s]=id}
for(const j of botTrees(cls,0))for(const t of TREE[cls][j].t)for(let i=0;i<t.max;i++)if(!talAdd(c,t.id))break;khMainSet(c,0);eachSkillBar(c,lvLearn);addChar(c);CH=c;KhPosts.state('%s',c);const ch=KhPosts.chain('%s',c);for(let i=0;i<ch.length;i++)ch[i].waves.forEach((w,k)=>{if(w.jobs.some(j=>j.id==='%s')){const n={};for(const j of w.jobs)if(j.id!=='%s')n[j.id]=j.n||1;c.posts['%s']={i,w:k,on:1,n}}});enterCity();return charStats(c).il})()"""%(CLS,LV,CHAP,CHAP,JOB,JOB,CHAP))
        await wait(g,"SCREEN==='play'&&!!G?1:0",40);await asyncio.sleep(1)
        await g.ev(E("window.__w=0;Promise.resolve(Journey.warp('%s')).then(()=>window.__w=1);return 1"%{'south':'waste','qing':'marsh'}.get(CHAP,CHAP)));await wait(g,"window.__w&&SCREEN==='play'&&KhPosts.here()?.chap==='%s'?1:0"%CHAP,60);await asyncio.sleep(1)
        for i in range(3):
            if await g.ev('khMode(G)')==MODE:break
            await p.tapL(*(await g.ev('[HUD.basic.x+HUD.basic.w/2,HUD.basic.y+HUD.basic.h/2]')));await asyncio.sleep(.4)
        U="G.units.find(u=>(u.postJob||u.kpJob||u.pineActor?.job)==='%s'&&u.alive)"%JOB;t0=time.time();dead=0;dw=False;fight=0;lt=0;last=100;pots=0
        while time.time()-t0<170 and dead<4:
            await asyncio.sleep(.4);s=await p.st()
            if s['ph']=='turnin':p.say('打赢了，倒下',dead,'次，喝药',pots,'剩血',s['hp']);break
            r=await g.ev("(()=>{const u=%s;return [u?Math.round(u.hp/u.hpMax*100):-1,u?Math.round(Math.hypot(u.x-G.player.x,u.y-G.player.y)):-1,u?u.hpMax:0,G.player.hpMax,!!u?.combat,G.player.sk.map((id,i)=>id&&SK[id]&&!(G.player.cds[id]>0)?1:0),G.player.pot>0&&!(G.player.potCd>0),!!G.player.cast]})()"%U)
            if not s['alive']:
                if not dw:dw=True;dead+=1;p.say('倒下，精英还剩',last,'%血','数值',r[2:4] if r else '');await p.shot('倒下')
                continue
            dw=False
            if r and r[0]>=0:last=r[0]
            if r and s['hp']<45 and r[6]:
                b=await g.ev('[HUD.pot.x,HUD.pot.y]');await p.tapL(*b);await asyncio.sleep(.25);q=await g.ev("khQuickUse.isOpen()?khQuickUse.layout().rows[0]:null")
                if q:await p.tapL(q['x']+q['w']/2,q['y']+q['h']/2);pots+=1
            if r and r[4] and MODE<2:
                if time.time()-fight>.8 and not r[7]:
                    for i,ok in enumerate(r[5][:7]):
                        if ok:await p.btn(i);break
                    fight=time.time()
                continue
            if time.time()-lt>2 and not s['trk'][0].startswith('赶路') and s['hp']>85:await p.row(JOB);lt=time.time()
        else:p.say('没打赢，倒下',dead,'次，喝药',pots)
    finally:print('errors',g.errors[:3]);await bye(g)
asyncio.run(main())
