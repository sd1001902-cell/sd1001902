# 证据图：te.py 模式
from tlib import *
try:
    from rh import *
except Exception as e:print('没有 rh',e)
try:
    from f3 import *
except Exception as e:print('没有 f3',e)
from tlib import *
A=sys.argv[1:];M=A[0]
KEYRX=re.compile(r'(按|[ ·])\s*[A-Z](\s|$|·|跟|查|海|切|飞|回|·)|空格|方向键|键盘')
async def body(g,n=900):return await g.ev("(()=>{const s=[...document.querySelectorAll('.scr.on,.pineAtlas:not([hidden])')].filter(e=>e.offsetParent||e.classList.contains('on')).pop();return s?(s.id||s.className)+' '+s.innerText.replace(/\\s+/g,' ').slice(0,%d):null})()"%n)
async def click(g,txt,n=0,sel='.scr.on button,.pineAtlas button'):
    r=await g.ev("(()=>{const L=[...document.querySelectorAll(%s)].filter(e=>e.offsetParent&&(e.innerText||'').replace(/\\s+/g,' ').trim().includes(%s));const e=L[%d];if(!e)return 0;e.click();return L.length})()"%(J(sel),J(txt),n));await asyncio.sleep(.5);return r
async def keys(g,tag):
    d=await g.ev(DUMP);L=[o['t'] for k in 'CD' for o in d[k] if KEYRX.search(o['t'])];print('键盘字',tag,J(sorted(set(L))));return L
async def main():
    kw=dict(w=844,h=390,dpr=2)
    if M=='tal':
        for cls,tr in (('paladin',2),('rogue',0),('warrior',2),('priest',0)):
            g=await boot(cls,tr,'T3',40,**kw);await city(g);await asyncio.sleep(.5);await g.ev(E("openMenu('tal');return 1"));await asyncio.sleep(.7);await g.shot('tal_'+cls,86)
            t=await body(g,3000);print(cls,[w for w in ('神圣风暴','背刺','影袭','冷血','猝死','激怒','重伤','愈合','愈合祷言','审判','闪避','斩杀') if w in (t or '')]);await bye(g)
    if M=='skillkey':
        g=await boot('mage',0,'T3',40,**kw);await city(g);await asyncio.sleep(.5);await g.ev(E("openMenu('skill');return 1"));await asyncio.sleep(.7)
        r=await g.ev("(()=>{const b=document.querySelectorAll('.whc')[2];if(!b)return 0;b.click();return 1})()");await asyncio.sleep(.5);await g.shot('skillkey',86);t=await body(g,3000);i=(t or '').find('按键');print(r,t[i-60:i+120] if i>0 else '没有按键字');print('触屏',await g.ev("[navigator.maxTouchPoints,matchMedia('(pointer:coarse)').matches]"));await bye(g)
    if M=='ks':
        dg,lv=A[1],int(A[2]);g=await boot('hunter',0,'T3',40,**kw);await g.ev(LIB);await keystone(g,dg,lv);got=set()
        for i in range(12):
            await asyncio.sleep(2.2);await g.ev(E("__X.scan();return 1"));d=await g.ev(DUMP);L={o['t'] for k in 'CD' for o in d[k] if KEYRX.search(o['t'])}
            if L-got:got|=L;await g.shot('ks_%s_%02d'%(dg,i),86);print('在',i*2.2,'秒',J(sorted(L)))
        await g.shot('ks_%s_end'%dg,80);report('ks_'+dg,await g.ev(DUMP));await faults(g);await bye(g)
    if M=='cloud':
        g=await boot('warrior',1,'T3',40,**kw);await g.ev(LIB);await setrv(g,rv1(20,20,'s',sides=SIDES_S,idz='s10',cloud=None));await ridge(g,'youshan','s10');await g.ev(FORCE)
        await asyncio.sleep(1);await g.ev(E("window.__c=0;Ridge.cross().then(r=>window.__c=r?1:2);return 1"));print('上山',await wait(g,'window.__c',60));await asyncio.sleep(2);got=set()
        for i,(u,v) in enumerate(((0,42),(-308,60),(-830,164),(-1010,186),(-1928,1010),(-1520,1030),(-484,990),(80,1010),(1261,1070),(1002,1035))):
            try:await g.ev(E("const x=%f,y=%f;const q=Ridge.QGeo.snap?Ridge.QGeo.snap(x,y):{x,y};G.player.x=G.player.px=q.x;G.player.y=G.player.py=q.y;try{G.ridge.id=Ridge.QGeo.zone(q.x,q.y)}catch(e){}return 1"%(u/.85,v/.527)))
            except Exception as e:print(e)
            await asyncio.sleep(1.6);await g.ev(E("__X.scan();return 1"));d=await g.ev(DUMP);L={o['t'] for k in 'CD' for o in d[k] if KEYRX.search(o['t'])}
            await g.shot('cloud_%02d'%i,82)
            if L-got:got|=L;print(i,(u,v),await g.ev('G.ridge.id'),J(sorted(L)))
        await g.ev(E("openMenu('quest');return 1"));await asyncio.sleep(1);print(await body(g,900));await g.shot('cloud_quest',84)
        report('cloud',await g.ev(DUMP));await faults(g);await bye(g)
    if M=='fly':
        g=await boot('hunter',0,'T3',40,**kw);await g.ev(LIB);await ridge(g,'youshan','s08');await asyncio.sleep(1);await g.shot('fly_0',84)
        t=await g.ev(E("const F=Ridge.Flight;return Object.keys(F)"));print('飞行接口',J(t));print('起飞',await g.ev(E("return Ridge.Flight.start?Ridge.Flight.start():Ridge.Flight.open?Ridge.Flight.open():'?'")));await asyncio.sleep(4);await g.ev(E("__X.scan();return 1"));await g.shot('fly_1',86)
        d=await g.ev(DUMP);print('米',J([o['t'] for o in d['C'] if '米' in o['t']][:20]));await faults(g);await bye(g)
    if M=='book':
        g=await boot('warrior',0,'T3',40,**kw);await g.ev(E("CH.qd.q11=1;return 1"));await city(g)
        for dg,b,h in (('tianqing','共工',True),('tianqing','祝融',True),('tianqing','相柳',True),('night','猩红伯爵',True)):
            await g.ev(E("khBook(()=>uiShow(''),'%s',%s);return 1"%(dg,'true' if h else 'false')));await asyncio.sleep(.7);r=await click(g,b);await asyncio.sleep(.4);print(dg,b,r,(await body(g,1400)));await g.shot('book_%s'%{'共工':'gg','祝融':'zr','相柳':'xl','猩红伯爵':'bj'}[b],86)
        await bye(g)
    if M=='night':
        g=await boot('warrior',0,'T3',40,**kw);await g.ev(LIB);r=await raid(g,'night',False);print('进王庭',r);await asyncio.sleep(1.5);await g.shot('night_0',82)
        for pace in ('standard','careful','bold'):
            await g.ev(E("G.courtPace='%s';return 1"%pace))
            n=await g.ev(E("const e=G.units.find(u=>u.team===1&&u.alive&&u.courtKey&&!u.boss);if(!e)return 0;G.party.forEach((u,i)=>{u.x=u.px=e.x+60+i*14;u.y=u.py=e.y+40});return e.n||e.mob"));await asyncio.sleep(3.2);await g.ev(E("__X.scan();return 1"));d=await g.ev(DUMP)
            print(pace,n,J([o['t'] for o in d['C'] if '交战' in o['t'] or '具名' in o['t']]));await g.shot('night_'+pace,84)
        await faults(g);await bye(g)
    if M=='track':
        SIDE=["grain", "chime", "sealPatrol", "stars", "foxlight", "day", "roots", "oath", "herbs", "millSong", "pineRope", "paw", "tea", "paper", "fox", "boatSong", "tools", "teeth", "boatBed", "lastWater", "tithe", "bones", "shards", "other", "penitent", "rope", "pillar", "northBoat", "raid", "contest", "lamp", "letter", "sentinel"]
        for fac in ('seal','star'):
            g=await boot('hunter',0,'T0',9,fac,**kw);await south(g,'waste');await asyncio.sleep(1)
            r=await g.ev(E("""const d=G.pine,s=d.state.story,out=[];const keep=JSON.stringify(s);
const add=(tag)=>{try{const q=d.story.info();if(q&&q.desc)out.push([tag,q.title,q.desc,q.hint||''])}catch(e){out.push([tag,'错',String(e.message).slice(0,80),''])}};
for(let i=0;i<=21;i++)for(const road of ['','west','east'])for(let part=0;part<=2;part++){s.i=i;s.road=road;s.part=part;s.track='';add('主线'+i+'/'+part+road)}
s.i=21;for(const id of %s)for(let k=0;k<5;k++){s.steps[id]=k;s.track=id;add('支线 '+id+' '+k)}
Object.assign(s,JSON.parse(keep));return out"""%json.dumps(SIDE)))
            if isinstance(r,dict):print('错',r);continue
            seen=set();L=[]
            for tag,ti,de,h in r:
                if (ti,de) in seen:continue
                seen.add((ti,de));L.append((tag,ti,de,h))
            print(fac,'不同的任务行',len(L),'超过15字',sum(len(x[2])>15 for x in L),'超过30字',sum(len(x[2])>30 for x in L))
            for x in L:
                if len(x[2])>15:print('  ',x[0],'|',x[1],'|',' ⏎ '.join(x[2][i:i+15] for i in range(0,len(x[2]),15)))
            await bye(g)
    if M=='trackshot':
        for fac in ('seal',):
            g=await boot('hunter',0,'T0',9,fac,**kw);await south(g,'waste');await asyncio.sleep(1)
            for i,(sid,k) in enumerate((('lastWater',1),('tools',1),('bones',3),('grain',0))):
                await g.ev(E("const s=G.pine.state.story;s.i=21;s.steps['%s']=%d;s.track='%s';return 1"%(sid,k,sid)));await asyncio.sleep(1.2);print(sid,k,J(await g.ev("HUD.track.map(x=>x.txt)")));await g.shot('track_%d'%i,88)
            await bye(g)
    if M=='bubble':
        g=await boot('hunter',0,'T0',3,'seal',**kw);await south(g,'pine');await asyncio.sleep(1)
        for i,body in enumerate(["收集"]):pass
        r=await g.ev(E("""const d=G.pine;const o=d.dialog;window.__B=[];const out=[];const s=d.state.story;
const real=d.dialog;let rows=null;
for(let i=0;i<=21;i++){s.i=i;s.part=0;s.track='';try{d.story.interact('main')}catch(e){}if(d.bubble){out.push([i,d.bubble.body]);d.bubble=null}try{d.closeDialog&&d.closeDialog()}catch(e){}uiShow('')}
return out"""));print('气泡',J(r)[:3000]);await bye(g)
asyncio.run(main())
