# 按下到出招、出招到伤害数字各要几帧；打不出去时说了什么。假时钟，一帧 1/60 秒。参数：职业 主修
import sys
from fk import *
cls,tree=sys.argv[1],int(sys.argv[2])
async def main():
    g=await boot(cls,tree,'T3')
    try:
        await kit(g);await g.ev(DUMMY);await go(g,'waste');await fr(g,30);await g.ev(E("setAuto(false);G.khBasic=false;__fr(2);return 1"))
        bar=await g.ev("G.bar.map((id,i)=>id&&SK[id]?[i,id,khBarName(id,SK[id],G.player.flags),khAimSkill(G,i)?1:0,SK[id].cast||0,SK[id].range||'',SK[id].gcd||0,G.player.sk[i]?1:0]:[i,'','空',0,0,'',0,0])")
        P('==',cls,tree,bar)
        near={'warrior':60,'paladin':60,'rogue':60}.get(cls,200)
        async def one(i,n,frames,label):
            pos=[(near,0),(near+30,60),(near,-60)][:n]
            await g.ev(E("khReleaseControls();__dummy(%s);const P=G.player;P.face=0;%sP.combat=true;P.pow=P.pow;if(P.cp!==undefined)P.cp=5;__fr(3);window.__rec.length=0;return 1"%(json.dumps(pos),FULL)))
            t0=await g.ev("(()=>{%sconst t=Math.round(NOW*1000);window.__t0=t;const [x,y]=__kp(%d);__pt('down',5,x,y);return [t,khAim?1:0,HUD.down[%d]>=NOW-.001?1:0]})()"%(FULL,i,max(0,i)))
            await fr(g,frames);await g.ev("(()=>{const [x,y]=__kp(%d);__pt('up',5,x,y);window.__t1=Math.round(NOW*1000);return 1})()"%i);await fr(g,170);r=await recs(g)
            def first(f):
                for e in r:
                    if f(e):return e[0]-t0[0]
                return None
            cast=first(lambda e:e[1]=='ev' and e[2] in('cast','sk','khBurst','pbuff'));sk=first(lambda e:e[1]=='ev' and e[2] in('sk','khBurst'));dmg=first(lambda e:e[1]=='ev' and e[2]=='dmg');num=None
            for e in r:
                if e[1]=='num' and e[4] in('hit','crit','heal'):num=max(e[0],e[5] or 0)-t0[0];break
            snd=first(lambda e:e[1]=='sfx' and e[2] not in('click',));say=[e[2] for e in r if e[1] in('toast','banner')][:3];fail=[e[3] for e in r if e[1]=='ev' and e[2]=='fail'][:3]
            return dict(aim=t0[1],lit=t0[2],cast=cast,sk=sk,dmg=dmg,num=num,snd=snd,say=say,fail=fail)
        f=lambda v:'—' if v is None else '%d毫秒(%d帧)'%(v,round(v*60/1000))
        for i,id_,name,aim,ct,rg,gcd,known in bar:
            if not id_ or not known:continue
            a=await one(i,1,5,'单');b=await one(i,3,5,'三')
            P('  键%d %-6s 读条%.1f | 只有一只：起手 %s 声音 %s 出招 %s 掉血数字 %s | 三只(轻点83毫秒)：进拖选%d 起手 %s 掉血数字 %s | %s %s'%(i+1,name,ct,f(a['cast']),f(a['snd']),f(a['sk']),f(a['num']),b['aim'],f(b['cast']),f(b['num']),a['say'] or '',a['fail'] or ''))
        b=await g.ev(E("const id=G.player.sk[SK_SLOTS];return [id,SK[id]&&SK[id].n]"));P('  爆发',b)
        # 打不出去的各种情形
        tgt=[x for x in bar if x[3] and x[7]];mel=[x for x in tgt if x[5]=='melee'] or tgt;ctd=[x for x in tgt if x[4]>0];cd=[x for x in bar if x[7] and x[1] and x[1] not in('m_bolt',)]
        async def fail(label,i,setup,n=1,frames=4,after='',pos=None):
            await g.ev(E("khReleaseControls();__dummy(%s);%s__fr(3);window.__rec.length=0;FX.toast=null;FX.hint={};FX.banner=null;return 1"%(json.dumps(pos or [(near,0),(near+30,60)][:n]),FULL)))
            await g.ev(E("const P=G.player;%s;const [x,y]=__kp(%d);__pt('down',5,x,y);__fr(%d);__pt('up',5,x,y);__fr(3);window.__shk=HUD.shake&&NOW-HUD.shake.t<.3?1:0;__fr(5);return 1"%(setup,i,frames)))
            shp=await g.shot('fail_%s_%s'%(cls,label));await fr(g,20);r=await recs(g);s=await g.ev('window.__shk')
            P('  打不出去·%s → 说「%s」 键抖 %s 声音 %s 出招 %s 记 %s'%(label,'／'.join(e[2] for e in r if e[1] in('toast','banner','feed')) or '没说',s,[e[2] for e in r if e[1]=='sfx' and e[2]!='click'][:3],any(e[1]=='ev' and e[2] in('sk','cast') for e in r),[e[3] for e in r if e[1]=='ev' and e[2]=='fail'][:2]));await g.ev(after or '1')
        i0=(mel or tgt)[0][0]
        c=[x for x in bar if x[7] and x[1] and (await g.ev("khOrCd(G,G.player,'%s')||0"%x[1]) or 0)>2]
        if c:await fail('冷却中',c[0][0],"P.cds['%s']=6"%c[0][1])
        await fail('公共冷却还剩0.8秒',i0,"P.gcd=.8")
        await fail('公共冷却还剩0.3秒',i0,"P.gcd=.3")
        costy=[]
        for x in tgt:
            v=await g.ev("khSkillCost(G,G.player,'%s')"%x[1])
            if isinstance(v,(int,float)) and v>0:costy.append(x)
        if costy:await fail('资源不够',costy[0][0],"P.res=0;P.resRegen=0")
        await fail('够不着',i0,"",pos=[(1100,0),(1100,60)])
        await fail('附近没有怪',i0,"for(const u of G.units.slice())if(u.team===1){G.units.splice(G.units.indexOf(u),1);delete G.byId[u.id]}P.target=0")
        await fail('晕住',i0,"P.stun=2")
        if ctd:await fail('边走边读条',ctd[0][0],"G.input.mx=1;JOY.on=true;JOY.id=99","",frames=4,after="(()=>{JOY.on=false;G.input.mx=0;return 1})()") if False else None
        await fail('目标刚死',i0,"const t=G.byId[P.target];t.alive=false;t.hp=0")
        if ctd:
            await g.ev(E("khReleaseControls();__dummy([[%d,0]]);%s__fr(2);window.__rec.length=0;__pt('down',9,HUD.joy.x,HUD.joy.y);__pt('move',9,HUD.joy.x+40,HUD.joy.y);__fr(2);const [x,y]=__kp(%d);__pt('down',5,x,y);__fr(4);__pt('up',5,x,y);__fr(8);__pt('up',9,HUD.joy.x+40,HUD.joy.y);return 1"%(near,FULL,ctd[0][0])));r=await recs(g);P('  打不出去·边走边按读条技 → 说「%s」 出招 %s'%('／'.join(e[2] for e in r if e[1] in('toast','banner')) or '没说',any(e[1]=='ev' and e[2]=='cast' for e in r)))
            await g.ev(E("khReleaseControls();__dummy([[%d,0]]);%s__fr(2);window.__rec.length=0;const [x,y]=__kp(%d);__pt('down',5,x,y);__fr(4);__pt('up',5,x,y);__fr(20);__pt('down',9,HUD.joy.x,HUD.joy.y);__pt('move',9,HUD.joy.x+40,HUD.joy.y);__fr(10);__pt('up',9,HUD.joy.x+40,HUD.joy.y);return 1"%(near,FULL,ctd[0][0])));r=await recs(g);P('  读条到一半推摇杆 → 说「%s」 取消事件 %s 声音 %s'%('／'.join(e[2] for e in r if e[1] in('toast','banner')) or '没说',[e[2] for e in r if e[1]=='ev' and e[2]=='cancel'],[e[2] for e in r if e[1]=='sfx'][-3:]))
        # 倒下以后按
        await g.ev(E("khReleaseControls();__dummy([[%d,0]]);__fr(2);window.__rec.length=0;const P=G.player;P.alive=false;P.hp=0;__tapk(%d,4);__fr(3);P.alive=true;P.hp=P.hpMax;return 1"%(near,i0)));r=await recs(g);P('  倒下后按技能 →',[e[1:] for e in r][:4] or '没反应')
        # 药水
        for lab,st in [('满血','P.hp=P.hpMax;P.pot=5;P.potCd=0'),('没药水','P.hp=P.hpMax*.3;P.pot=0;P.potCd=0'),('冷却中','P.hp=P.hpMax*.3;P.pot=5;P.potCd=20'),('能喝','P.hp=P.hpMax*.3;P.pot=5;P.potCd=0')]:
            await g.ev(E("khReleaseControls();__dummy([[%d,0]]);__fr(2);FX.toast=null;FX.hint={};window.__rec.length=0;const P=G.player;P.combat=true;%s;__tapk(-2,4);__fr(8);return 1"%(near,st)));r=await recs(g);P('  药水·%s → 说「%s」 声音 %s 数字 %s'%(lab,'／'.join(e[2] for e in r if e[1] in('toast','banner')) or '没说',[e[2] for e in r if e[1]=='sfx'],[e[2] for e in r if e[1]=='num'][:2]))
        # 爆发键：能开、冷却中、生效中
        for lab,st in [('能开',''),('生效中再按',None),('冷却中','P.cds[P.sk[SK_SLOTS]]=30;')]:
            if st is not None:await g.ev(E("khReleaseControls();__dummy([[%d,0]]);%sconst P=G.player;%s__fr(2);return 1"%(near,FULL,st)))
            if lab=='冷却中':await g.ev(E("for(const u of G.units)if(u.buffs)u.buffs=u.buffs.filter(b=>!/burst|khBurst/.test(b.id||''));if(G.player.khBurst)G.player.khBurst=null;if(G.khBurst)G.khBurst=null;return 1"))
            await g.ev(E("FX.toast=null;FX.hint={};window.__rec.length=0;__tapk(-3,4);__fr(10);return 1"));r=await recs(g);P('  爆发键·%s → 说「%s」 声音 %s 字 %s 事件 %s'%(lab,'／'.join(e[2] for e in r if e[1] in('toast','banner')) or '没说',[e[2] for e in r if e[1]=='sfx'],[e[2] for e in r if e[1]=='num'][:2],[e[2] for e in r if e[1]=='ev'][:3]))
        # 连点五下、按住一秒、滑出去再松手（只有一只怪）
        await g.ev(E("khReleaseControls();__dummy([[%d,0]]);%s__fr(2);window.__rec.length=0;for(let n=0;n<5;n++){__tapk(%d,3);__fr(3)}__fr(60);return 1"%(near,FULL,i0)));r=await recs(g);P('  半秒连点五下 → 出招 %d 次 提示 %s'%(sum(1 for e in r if e[1]=='ev' and e[2] in('sk',) ),[e[2] for e in r if e[1]=='toast']))
        for n,lab in ((1,'只有一只'),(3,'三只')):
            await g.ev(E("khReleaseControls();__dummy(%s);%s__fr(2);window.__rec.length=0;const [x,y]=__kp(%d);__pt('down',5,x,y);__fr(60);return 1"%(json.dumps([(near,0),(near+30,60),(near,-60)][:n]),FULL,i0)));r=await recs(g);await g.shot('hold_%s_%d'%(cls,n));await g.ev("__pt('up',5,...__kp(%d))"%i0);await fr(g,30);r2=await recs(g);P('  按住一秒·%s → 按住时出招 %d 次，松手后 %d 次'%(lab,sum(1 for e in r if e[1]=='ev' and e[2] in('sk','cast')),sum(1 for e in r2 if e[1]=='ev' and e[2] in('sk','cast'))))
        await g.ev(E("khReleaseControls();__dummy([[%d,0]]);%s__fr(2);window.__rec.length=0;const [x,y]=__kp(%d);__pt('down',5,x,y);__fr(3);__pt('move',5,x-120,y-80);__fr(3);__pt('up',5,x-120,y-80);__fr(20);return 1"%(near,FULL,i0)));r=await recs(g);P('  只有一只，按下滑出去再松手 → 出招 %d 次（按下就放，滑出去取消不了）'%sum(1 for e in r if e[1]=='ev' and e[2] in('sk','cast')))
        P('报错',g.errors[:5])
    finally:await bye(g)
asyncio.run(main())
