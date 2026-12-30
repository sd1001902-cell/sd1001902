# 荒原主线做完以后的样子，和「北河复航」五段每一步的现场器物
from f1 import *
SET=r"""(()=>{const s=G.pine.state,t=s.story;t.i=%d;t.part=0;t.track='';t.muted=1;t.steps={};t.pineLeads={};for(const k of ['grain','chime','sealPatrol','stars','foxlight','day','roots','oath','herbs','millSong','pineRope','paw','tea','paper','fox','boatSong','tools','teeth','boatBed','lastWater','tithe','bones','shards','other','penitent','rope','pillar','northBoat','raid','contest','lamp','letter','beacon','firstSail','fishLamp','starShell']){t.pineLeads[k]=1;t.steps[k]=9}Object.assign(t.steps,%s);if(%s)t.convoy=1;saveGame();return t.i})()"""
async def main():
    g=await start('waste');cells=[]
    async def st(i,steps,conv=0):
        await g.ev(SET%(i,json.dumps(steps),conv));await g.ev("(()=>{South.enter('waste');return 1})()");await hud(g,False);await g.ev('__fr(5)')
    async def pic(x,y,t,dx=20,dy=12,hw=88,hh=57,n=26):
        await at(g,x+dx,y+dy,n=n);c=await cam(g);k=844/(c[2]-c[0]);ky=390/(c[3]-c[1]);w,h=hw*2*k,hh*2*ky;x0=max(0,min(844-w,(x-c[0])*k-w/2));y0=max(0,min(390-h,(y-12-c[1])*ky-h/2));f=await g.shot('af_%d'%len(cells),q=90,clip={'x':x0,'y':y0,'width':w,'height':h});cells.append((f,t))
    await st(21,{})
    P=await g.ev("DT.maps.waste.points")
    for k,t in [('river','枯河床复流'),('camp','落星驿·归来的商队'),('arch','断拱索道'),('north','北桥索道'),('cult','信徒营地'),('ruins','星陨遗迹'),('pit','盗墓坑'),('westPier','旧河碑'),('toMarsh','往青岚泽')]:await pic(P[k]['x'],P[k]['y'],'做完·'+t)
    for x,y,t in [(1117,972,'路边石碑'),(922,238,'归舟渡'),(1300,271,'来往渡船'),(1240,905,'复流的河道东段'),(1075,1130,'复流的河道西段')]:await pic(x,y,'做完·'+t,dy=26)
    for id,ns,base in [('rope',(0,1,2,3),{}),('pillar',(0,1,2,3),{}),('northBoat',(0,1,2,3),{}),('beacon',(0,1),{}),('firstSail',(0,1),{})]:
        for n in ns:
            late={'beacon':9,'firstSail':9} if id not in('beacon','firstSail') else ({'firstSail':9} if id=='beacon' else {})
            S=dict(base);S.update(late);S[id]=n;await st(21,S,1);a=await g.ev("(()=>{const r=G.pine.story.log().find(r=>r.id==='%s');const p=r&&r.at?dFocus('waste',r.at):null;return p?[p.x,p.y,r.title,r.done?1:0]:null})()"%id)
            print(id,n,a)
            if a and not a[3]:await pic(a[0],a[1],'复航 %s·%d'%(a[2],n),dy=22)
    CW,CH=390,253;F=font(14)
    for a in range(0,len(cells),20):
        cs=cells[a:a+20];s=Image.new('RGB',(4*(CW+3),-(-len(cs)//4)*(CH+3)),'#222');d=ImageDraw.Draw(s)
        for j,c in enumerate(cs):
            X=(j%4)*(CW+3);Y=(j//4)*(CH+3);s.paste(Image.open(c[0]).convert('RGB').resize((CW,CH),Image.LANCZOS),(X,Y));d.rectangle((X,Y+CH-19,X+d.textlength(c[1],font=F)+6,Y+CH),fill='#000');d.text((X+3,Y+CH-19),c[1],font=F,fill='#ffe08a')
        s.save(os.path.join(OUT,'AF_%d.jpg'%(a//20)),quality=84)
    print('faults',await g.ev("khFaults().map(r=>[r.where,r.n,r.at,r.text.slice(0,300)])"));print('errors',g.errors[:5]);await bye(g)
asyncio.run(main())
