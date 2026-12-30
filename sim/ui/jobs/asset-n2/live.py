# 真声音设备时钟：首次触摸解锁、滑块、静音、切后台、快速换场叠播、缺文件、乐谱页 53 首。参数 unlock|panel|switch|lib|night|missing
from kh import *
import base64,traceback
TRK=r"""(()=>{const A=window.AudioContext||window.webkitAudioContext;if(!A)return;const L=window.__src=[];const o=A.prototype.createBufferSource||BaseAudioContext.prototype.createBufferSource;
 const f=function(){const s=o.call(this),r={at:0,stop:0,end:0,s};const st=s.start.bind(s),sp=s.stop.bind(s);s.start=(...a)=>{r.at=performance.now();r.dur=s.buffer?+s.buffer.duration.toFixed(1):0;r.loop=s.loop;L.push(r);return st(...a)};s.stop=(...a)=>{r.stop=performance.now()+Math.max(0,((a[0]||0)-this.currentTime)*1000);return sp(...a)};s.addEventListener('ended',()=>{r.end=performance.now()});return s};
 BaseAudioContext.prototype.createBufferSource=f;window.__loops=()=>{const n=performance.now();return L.filter(r=>r.loop&&r.dur>10&&!r.end&&!(r.stop&&r.stop<n)).map(r=>r.dur)};
})()"""
A="[khSceneKey(),KHS.desired,KHS.key,!!KHS.voice,KHS.ambKey,AC?AC.state:'无',KHS.err,window.__loops?__loops():0,SCREEN]"
async def go(quiet=False,**kw):
    if WK:kw.pop('args',None);kw['engine']='webkit'
    g=await boot('mage',0,'T3',init=TRK,quiet=False,**kw);await g.ev(E("for(const [k,v] of [['raid','3'],['night',NT_HERO_GUIDE],['dg','1'],['field','1']])localStorage.setItem('kh_party05_tut_'+k,v);SAVE.set.quality=1;return 1"));return g
WK=sys.argv[-1]=='webkit'
AP=['--autoplay-policy=no-user-gesture-required']
async def arm(g):
    if WK:await g.tap(400,60);await asyncio.sleep(.4)
    await g.ev('sndInit(),1')
async def unlock():
    g=await boot(char=False,init=TRK,quiet=False,**({'engine':'webkit'} if WK else {}));t=time.time()
    print('打开后没碰',await g.ev(A));await asyncio.sleep(2);print('两秒后',await g.ev(A));await g.tap(420,60)
    for k in range(20):
        await asyncio.sleep(.3);r=await g.ev(A)
        if r[3]:break
    print('点一下空白处以后 %.1f 秒'%((k+1)*.3),r,'要的音乐',[x[0] for x in g.reqs if 'audio' in x[0]]);await g.shot('unlock')
    await asyncio.sleep(3);print('稳定后',await g.ev(A),await g.ev("[KHS.music.gain.value,KHS.wind.gain.value,KHS.fx.gain.value,KHS.cue.gain.value]"))
    print('报错',g.errors[:4]);await bye(g)
async def panel():
    g=await go(args=AP);await city(g);await arm(g);await asyncio.sleep(3);print('主城',await g.ev(A))
    G4="[KHS.music.gain.value,KHS.wind.gain.value,KHS.fx.gain.value,KHS.cue.gain.value].map(v=>+v.toFixed(4))"
    await g.ev(E("khMixPanel();return 1"));await asyncio.sleep(.6);await g.shot('panel');print('面板',await g.ev(G4),await g.ev("$('#trackName').textContent+' / '+$('#khState').textContent"))
    for k in ['music','wind','fx','cue']:
        for v in [0,1,50,100]:
            await g.ev(E("const e=$('#mix-%s');e.value=%d;e.dispatchEvent(new Event('input'));e.dispatchEvent(new Event('change'));return 1"%(k,v)));await asyncio.sleep(1.1);print(k,v,await g.ev(G4),await g.ev("SAVE.set['%s']"%k),(await g.ev(A))[1:5])
    for k,v in [('music',66),('wind',48),('fx',84),('cue',90)]:await g.ev(E("const e=$('#mix-%s');e.value=%d;e.dispatchEvent(new Event('input'));e.dispatchEvent(new Event('change'));return 1"%(k,v)))
    await asyncio.sleep(2);print('还原',await g.ev(A));await g.ev(E("$('#master5').click();return 1"));await asyncio.sleep(1);print('关声音',await g.ev(A),await g.ev("SAVE.set.snd"),await g.ev("$('#khState').textContent"));await g.shot('panel_off')
    await g.ev(E("$('#master5').click();return 1"))
    for k in range(20):
        await asyncio.sleep(.25);r=await g.ev(A)
        if r[3]:break
    print('再打开 %.2f 秒后有音乐'%((k+1)*.25),r)
    # 切后台
    await g.ev(E("Object.defineProperty(document,'hidden',{get:()=>window.__hid||false,configurable:true});Object.defineProperty(document,'visibilityState',{get:()=>window.__hid?'hidden':'visible',configurable:true});window.__hid=true;document.dispatchEvent(new Event('visibilitychange'));return 1"));await asyncio.sleep(1);print('切后台',await g.ev(A))
    await g.ev(E("window.__hid=false;document.dispatchEvent(new Event('visibilitychange'));return 1"));await asyncio.sleep(1.5);print('回来',await g.ev(A))
    print('报错',g.errors[:4]);await bye(g)
async def switch():
    g=await go(args=AP);await arm(g);mx=0;S=[('主城',"enterCity()"),('遗迹',"enterDungeon('ruins')"),('竞技场',"enterArena()"),('战场',"enterBg()"),('凶水泽',"enterDungeon('xiong')")]
    for rnd,gap in [(0,3.0),(1,.7),(2,.25)]:
        for n,js in S:
            await g.ev(E("G=null;uiShow('');%s;return 1"%js));await asyncio.sleep(gap);r=await g.ev(A);mx=max(mx,len(r[7]) if isinstance(r[7],list) else 0);print('换场隔 %.2f 秒'%gap,n,r)
        await asyncio.sleep(3);print('停下 3 秒后',await g.ev(A))
    print('同时在放的长循环最多',mx,'报错',g.errors[:4]);await bye(g)
async def lib():
    g=await go(args=AP);await city(g);await arm(g);await g.ev(E("khLibrary(()=>{});return 1"));await asyncio.sleep(.6);await g.shot('lib');ids=await g.ev("[...$$('#pbody [data-cue]')].map(b=>[b.dataset.cue,b.textContent])");print('按钮',len(ids),'曲目表',await g.ev('Object.keys(KH_TRACKS).length'))
    print('漏列的',await g.ev("Object.keys(KH_TRACKS).filter(k=>![...$$('#pbody [data-cue]')].some(b=>b.dataset.cue===k))"))
    for i,(id,n) in enumerate(ids):
        t=time.time();await g.ev(E("$$('#pbody [data-cue]')[%d].click();return 1"%i));ok=False
        for k in range(160):
            await asyncio.sleep(.12)
            if await g.ev("KHS.key==='%s'&&!!KHS.voice"%id):ok=True;break
        print('曲 '+J([id,n,ok,round(time.time()-t,2),await g.ev("KHS.voice&&KHS.voice.parts[0].src.buffer.duration"),await g.ev("KHS.voice&&[KHS.voice.parts[0].src.loopEnd,KHS.voice.parts[0].src.buffer.sampleRate,KHS.voice.parts[0].src.buffer.numberOfChannels]"),await g.ev("$('#khListen').textContent")]))
    print('报错',g.errors[:4]);await bye(g)
async def night():
    thr=int(sys.argv[2]) if len(sys.argv)>2 else 0
    g=await go(args=AP,throttle=thr);await arm(g);res={}
    for id in ['night','nt_hall','nt_dragon','nt_king','nt_siren','nt_wolf']:
        await g.ev(E("window.__n=0;window.__t0=performance.now();khNightScore('%s',()=>true,b=>{window.__n=b?performance.now()-window.__t0:-1;window.__nb=b});return 1"%id));t=time.time();ms=await wait(g,'window.__n',120,.1)
        b=await g.pg.evaluate("()=>{const a=window.__nb.getChannelData(0),u=new Uint8Array(a.buffer);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return [btoa(s),window.__nb.sampleRate,a.length]}")
        print('合成 '+J([id,'毫秒',round(ms),'秒长',round(b[2]/b[1],2),b[1]]),flush=True)
        if not thr:open(OUT+'/%s.f32'%id,'wb').write(base64.b64decode(b[0]))
    print('报错',g.errors[:4]);await bye(g)
async def missing():
    g=await go(args=AP,missing=[r'audio/youshan',r'audio/ruins',r'audio/foley']);await city(g);await arm(g);await asyncio.sleep(3);print('主城',await g.ev(A));await g.ev("CH.qd.q11=1,1");await five(g,'ruins');await asyncio.sleep(4);print('缺曲子的副本',await g.ev(A));await g.ev(E("khMixPanel();return 1"));await asyncio.sleep(.5);print('面板写',await g.ev("$('#khState').textContent"));await g.shot('missing');await asyncio.sleep(13);print('12 秒后重试',await g.ev(A),[x for x in g.reqs if 'audio' in x[0]][-6:]);print('报错',g.errors[:4]);await bye(g)
asyncio.run({'unlock':unlock,'panel':panel,'switch':switch,'lib':lib,'night':night,'missing':missing}[sys.argv[1]]())
