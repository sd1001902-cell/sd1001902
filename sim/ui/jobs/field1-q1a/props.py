# 会动的、跟剧情走的、能点的小东西：每种状态进一次图，逐个走到旁边拍
from f1 import *
LIST=r"""(()=>{const d=G.pine,z=d.zone,out=[],add=(k,n,a)=>{if(!a||!Number.isFinite(a.x))return;if(out.some(o=>Math.hypot(o.x-a.x,o.y-a.y)<9)){const o=out.find(o=>Math.hypot(o.x-a.x,o.y-a.y)<9);if(!o.n.includes(n))o.n+='/'+n;return}out.push({k,n,x:a.x,y:a.y})};
 const q=d.story.info(),g=dGoal(d,q.zone,q.at);if(g)add('目标',q.title,g);
 if('%M%'==='goal')return out;
 for(const r of d.story.residents())add(r.station?'岗位':r.name?'居民':'路人',r.name||('路人'+r.cls),r);
 for(const r of d.story.log())if(r.zone===z&&r.at&&!r.done)add('任务',r.title,dFocus(z,r.at));
 for(const r of (d.story.relics?d.story.relics(z):[]))add('拾遗',r.title,r.at);
 if(d.events)for(const e of d.events.places())add('路边事',e.title,e.at);
 for(const a of (d.story.animals?d.story.animals():[]))add('动物',a.kind,a);
 if(d.wind)for(const w of d.wind.sites())add('荒原事',w.title||w.id,dFocus('waste',w.at));
 return out})()"""
SET=r"""(()=>{const s=G.pine.state,t=s.story,S=%S%;t.i=S.i;t.part=S.part||0;t.track='';t.muted=1;if(S.branch)t.branch=S.branch;if(S.road)t.road=S.road;t.steps=Object.assign({},S.steps||{});t.pineLeads={};
 const ids=['grain','chime','sealPatrol','stars','foxlight','day','roots','oath','herbs','millSong','pineRope','paw','tea','paper','fox','boatSong','tools','teeth','boatBed','lastWater','tithe','bones','shards','other','penitent','rope','pillar','northBoat','raid','contest','lamp','letter','beacon','firstSail','fishLamp','starShell'];
 for(const k of ids){t.pineLeads[k]=1;if(S.all!=null)t.steps[k]=S.all}Object.assign(t.steps,S.steps||{});t.found={};for(let n=0;n<12;n++)if(S.found)t.found['find'+n]=S.found;s.pineDays=S.days?Object.fromEntries(['fruit','harvest','catch','lights','petals','skiff','otter','escapement','mail','sail','drum','firefly','wish','stars','cinder','stoneBeat'].map(k=>[k,1])):{};t.props=S.props||{};t.kills=S.kills||{};
 if(S.hollow)s.hollow=S.hollow;G.pine.friends&&G.pine.friends.leave&&0;saveGame();return [t.i,t.part]})()"""
async def main():
    zone,mode,states=sys.argv[1],sys.argv[2],json.loads(sys.argv[3]);fac=sys.argv[4] if len(sys.argv)>4 else None
    g=await start(zone,fac=fac);cells=[];n0=0
    for si,S in enumerate(states):
        await g.ev(SET.replace('%S%',json.dumps(S,ensure_ascii=False)))
        await g.ev("window.__clkOff&&0;(()=>{South.enter('%s');return 1})()"%zone.rstrip('+'));await hud(g,False);await g.ev('__fr(5)')
        L=await g.ev(LIST.replace('%M%',mode))
        if not isinstance(L,list):print('列表出错',S,L);continue
        print(S.get('name',S['i']),len(L),[(o['k'],o['n'],round(o['x']),round(o['y'])) for o in L])
        for o in L:
            r=await at(g,o['x']+(16 if o['k']!='路人' else 22),o['y']+9,n=40 if o['k'] in('路边事','动物') else 20);c=await cam(g);k=844/(c[2]-c[0]);ky=390/(c[3]-c[1])
            cx=(o['x']-c[0])*k;cy=(o['y']-14-c[1])*ky;w,h=330,214;x0=max(0,min(844-w,cx-w/2));y0=max(0,min(390-h,cy-h/2))
            f=await g.shot('q_%d'%n0,q=90,clip={'x':x0,'y':y0,'width':w,'height':h});n0+=1;cells.append((f,'%s %s·%s(%d,%d)'%(S.get('name',S['i']),o['k'],o['n'],o['x'],o['y'])))
    CW,CH=390,253;F=font(14);n=20
    for a in range(0,len(cells),n):
        cs=cells[a:a+n];s=Image.new('RGB',(4*(CW+3),-(-len(cs)//4)*(CH+3)),'#222');d=ImageDraw.Draw(s)
        for j,c in enumerate(cs):
            X=(j%4)*(CW+3);Y=(j//4)*(CH+3);im=Image.open(c[0]).convert('RGB').resize((CW,CH),Image.LANCZOS);s.paste(im,(X,Y));t=c[1][:34];d.rectangle((X,Y+CH-19,X+d.textlength(t,font=F)+6,Y+CH),fill='#000');d.text((X+3,Y+CH-19),t,font=F,fill='#ffe08a')
        s.save(os.path.join(OUT,'Q_%s_%d.jpg'%(sys.argv[5] if len(sys.argv)>5 else zone.replace('+','o'),a//n)),quality=83)
    for c in cells:os.remove(c[0])
    print('faults',await g.ev("khFaults().map(r=>[r.where,r.n,r.at,r.text.slice(0,300)])"));print('errors',g.errors[:5]);await bye(g)
asyncio.run(main())
