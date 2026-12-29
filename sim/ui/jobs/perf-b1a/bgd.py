# 切后台再回来：python bgd.py 场景,… 。每个场景试 1 分钟、1 小时、1 天；再试音频被打断
from scn import *
INIT=MEM+r""";(()=>{const D=Date,dn=D.now.bind(D);window.__off=0;const N=class extends D{constructor(...a){if(a.length)super(...a);else super(dn()+window.__off)}static now(){return dn()+window.__off}};window.Date=N;
let hid=false;Object.defineProperty(document,'hidden',{configurable:true,get:()=>hid});Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>hid?'hidden':'visible'});
window.__hide=()=>{hid=true;document.dispatchEvent(new Event('visibilitychange'));window.dispatchEvent(new Event('blur'))};window.__show=()=>{hid=false;document.dispatchEvent(new Event('visibilitychange'));window.dispatchEvent(new Event('focus'))}})()"""
ST=E("return {scr:SCREEN,paused:PAUSED,sus:khSuspended,t:G?+G.t.toFixed(1):-1,where:G?(G.dgId||G.zone&&G.zone.id||G.kind):'',state:G?G.state:'',hp:G&&G.player?Math.round(100*G.player.hp/G.player.hpMax):-1,boss:G&&G.boss?+(100*G.boss.hp/G.boss.hpMax).toFixed(1):-1,title:document.querySelector('#s-pop.on #ptitle')?.textContent||'',btns:[...document.querySelectorAll('.scr.on button')].filter(b=>b.offsetParent).slice(0,6).map(b=>b.textContent.trim().slice(0,10)),ac:AC?AC.state:'none',toast:document.querySelector('#khToast')?.textContent||'',left:G&&G.ks?+(G.ks.limit-ksTime(G)).toFixed(1):0}")
async def main():
    for k in sys.argv[1].split(','):
        menu=k.endswith('+m');kk=k[:-2] if menu else k;s=SC[kk]
        for nm,ms in (('1分钟',60e3),('1小时',3600e3),('1天',86400e3)):
            g=await pboot(**s['char'],init=INIT)
            try:
                await g.ev("SAVE.set.snd=1;SND_ON=true;sndInit();1")
                await s['f'](g,*s['a'],**s['kw']);await loaded(g,12)
                if kk[:5] in('youdu','tianq','night'):await g.ev(DRIVE);await wait(g,"G.byId[window.__pullid]?.combat?1:0",10)
                await asyncio.sleep(3)
                if menu:await g.ev("openMenu('bag')");await asyncio.sleep(.5)
                a=await g.ev(ST);await g.pg.evaluate("()=>window.__hide()");await asyncio.sleep(1.2);h=await g.ev(ST);await g.pg.evaluate("ms=>{window.__off+=ms}",ms);await asyncio.sleep(.3);await g.pg.evaluate("()=>window.__show()");await asyncio.sleep(1.5)
                b=await g.ev(ST);await g.shot('bg_%s_%s'%(k.replace('+','_'),{'1分钟':'1m','1小时':'1h','1天':'1d'}[nm]),66);path=[]
                for i in range(8):
                    c=await g.ev(ST)
                    if c['scr']=='play' and not c['paused']:break
                    path.append([c['scr'],c['title'],c['btns'][:4]])
                    await g.ev(E("const b=document.querySelector('#s-pop.on #pbtns .big')||document.querySelector('#s-pop.on #pbtns button')||document.querySelector('#mx');if(b&&b.offsetParent)b.click();return 1"));await asyncio.sleep(1.3)
                await asyncio.sleep(4);z=await g.ev(ST);fl=await g.ev("khFaults().map(r=>[r.where,r.n,r.text.slice(0,300)])")
                print('BGD',J(dict(k=k,cn=s['n'],away=nm,before=a,hidden=h,back=b,path=path,after=z,runs=z['t']>b['t'],faults=fl,errors=g.errors[:3])),flush=True)
                if nm=='1分钟':      # 来电打断声音
                    await g.ev("AC&&AC.suspend().then(()=>1);1");await asyncio.sleep(.6);p=await g.ev("AC?AC.state:0");await g.ev("__pt('down',5,LW*.5,LH*.3);__pt('up',5,LW*.5,LH*.3);1");await g.pg.touchscreen.tap(420,60);await asyncio.sleep(.8);print('AUDIO',k,p,'→',await g.ev("AC?[AC.state,KHS.key,!!KHS.voice]:0"),flush=True)
            except Exception as e:print('ERR',k,nm,repr(e)[:300],flush=True)
            await bye(g)
    P=sorted(glob.glob(OUT+'/bg_*.jpg'))
    if P:
        sheet(P,'BGD_'+sys.argv[1].split(',')[0].replace('+','_'),3,480,q=72)
        for p in P:os.remove(p)
asyncio.run(main())
