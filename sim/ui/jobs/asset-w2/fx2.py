# 接着量：glide 滑翔风声受不受滑块管；alarm <团本> <序号> 1 真实团战里隔一阵插一声警报、技能亮起，看盖不盖得住
from kh import *
import base64,numpy as np,traceback
INIT=r"""(()=>{const O=window.OfflineAudioContext;window.__at=0;window.__dur=4;
class FA extends O{constructor(){super(2,Math.round(48000*window.__dur),48000);Object.defineProperty(this,'state',{get:()=>'running'});Object.defineProperty(this,'currentTime',{get:()=>window.__at});this.resume=()=>Promise.resolve();this.suspend=()=>Promise.resolve()}}
window.AudioContext=window.webkitAudioContext=FA;
window.__render=async ac=>{const b=await O.prototype.startRendering.call(ac),L=b.getChannelData(0),R=b.getChannelData(1),n=L.length,m=new Int16Array(n>>1);let pk=0,over=0,run=0,best=0;for(let i=0;i<n;i++){const v=Math.max(Math.abs(L[i]),Math.abs(R[i]));if(v>pk)pk=v;if(v>=1){over++;run++;if(run>best)best=run}else run=0}
 for(let i=0;i<m.length;i++)m[i]=Math.max(-32768,Math.min(32767,(L[2*i]+R[2*i]+L[2*i+1]+R[2*i+1])/4*20000));let s='';const u=new Uint8Array(m.buffer);for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return {pk,over,best,pcm:btoa(s)}};
})()"""
SR=24000
def kw(x):
    n=len(x);f=np.fft.rfftfreq(n,1/SR);X=np.fft.rfft(x);s=2j*np.pi*np.maximum(f,1e-3)
    # BS.1770：高搁架 + 高通（按模拟原型近似，误差 0.1 dB 内）
    w0=2*np.pi*1681.97;Q=.7071752;Vh=10**(3.99984/20);Vb=Vh**.4996667;H1=(Vh*s*s+Vb*w0/Q*s+w0*w0)/(s*s+w0/Q*s+w0*w0);w1=2*np.pi*38.13547;Q1=.5003270;H2=s*s/(s*s+w1/Q1*s+w1*w1);return np.fft.irfft(X*H1*H2,n)
def mom(x,win=.4,hop=.05):
    y=kw(x)**2;c=np.r_[0,np.cumsum(y)];w=int(win*SR);h=int(hop*SR);i=np.arange(0,max(1,len(y)-w),h);p=(c[np.minimum(i+w,len(y))]-c[i])/w;return -0.691+10*np.log10(np.maximum(p*1,1e-10))+3.01   # 双声道同内容，加 3 dB
def pcm(r):return np.frombuffer(base64.b64decode(r['pcm']),np.int16).astype(np.float64)/20000
async def ctx(g,dur):
    await g.ev(E("window.__dur=%f;window.__at=0;window.__sp=window.__sp||KHS.sprite;AC=null;for(const k in SND_LAST)delete SND_LAST[k];Object.assign(KHS,{lim:0,cost:0,calls:0,duck:0,foot:0,t:0,seq:0,voice:null,key:'',desired:'',ambKey:'',bed:null,air:null,quiet:null,live:null,token:KHS.token+1,err:0});for(const x of KHS.requests.values())x.abort();KHS.requests.clear();SND_ON=true;sndInit();KHS.sprite=window.__sp;return 1"%dur))
async def out(g):
    await g.ev("window.__p=window.__render(AC),1");return await g.pg.evaluate("()=>window.__p")
async def one(g,js,dur=4.5):
    await ctx(g,dur);r=await g.ev(E("window.__at=1.4;khUpdateGain();window.__at=1.5;%s;return 1"%js))
    if isinstance(r,dict):return r
    o=await out(g);x=pcm(o);M=mom(x);sil=x[:int(1.4*SR)];y=x[int(1.5*SR):];e=np.abs(y);d=np.flatnonzero(e>10**(-50/20));return dict(pk=round(20*math.log10(o['pk']+1e-9),1),over=o['over'],M=round(float(M.max()),1),len=round(float(d[-1]/SR),2) if len(d) else 0)
async def solo(g):
    print('脚步样本',await g.ev(E("window.__fo=0;khRead('foley',()=>true,b=>{KHS.sprite=window.__sp=b;window.__fo=b?1:2});return 1")),await wait(g,'window.__fo',30))
    print('城',await city(g));await asyncio.sleep(1);await g.ev(CLOCK);await asyncio.sleep(.5)
    T={}
    names="swing hit clang bow cast fire fireHit ice heal holy shield blink quake taunt warn alarm boom star smash intr shock die fail click pull win lose roar coin loot levelup quest dice growl rush poison open".split()
    for n in names:T['sfx:'+n]=await one(g,"sfx('%s',1)"%n)
    for n in ['first','clear','miss','wipe','duty','held','gear','talent','relic']:T['sig:'+n]=await one(g,"khChime('%s',4)"%n,6)
    V={**{i:.205 for i in range(0,14)},**{i:.49 for i in range(14,22)},0:.49,22:.125,23:.125,24:.125,25:.125,11:.125}
    for i in range(26):T['foley:%d'%i]=await one(g,"khOne(%d,%f,1)"%(i,V[i]),5)
    T['foley:断招']=await one(g,"khOne(3,.3)");T['foley:暴击近战']=await one(g,"khOne(8,.17,1.22)");T['foley:暴击猎人']=await one(g,"khOne(12,.17,1.22)")
    for c,hz in dict(mage=660,hunter=494,warrior=220,priest=784,paladin=587,rogue=370).items():T['proc:'+c]=await one(g,"const f=%d*1.125;tone(f*.75,f,.13,'triangle',.045);tone(f*1.5,f*1.5,.19,'sine',.032,.05)"%hz)
    for m in await g.ev("Object.keys(KH_MOUNTS)"):T['hoof:'+m]=await one(g,"CH.khRideTest=1;G.khRide='%s';const s0=khRideSpeed;khRideSpeed=()=>1.6;try{khRideHooves(G,'%s','wastes',window.__at)}finally{khRideSpeed=s0}"%(m,m))
    for b in await g.ev("Object.keys(KH_BEDS)"):T['bed:'+b]=await one(g,"khAmbience('%s')"%b,9)
    for t in ['title','seal','youdu','t_taotie','golem']:
        await ctx(g,12);await g.ev(E("window.__mb=0;window.__at=.5;khRead('%s',()=>true,b=>{window.__mb=b||2});return 1"%t));await wait(g,"window.__mb?1:0",30)
        await g.ev(E("khUpdateGain();const v={id:'%s',parts:[],layers:{},speed:1,start:0,stage:0};khLoop(v,window.__mb,1,'');return 1"%t));o=await out(g);x=pcm(o);M=mom(x[int(2*SR):]);T['music:'+t]=dict(pk=round(20*math.log10(o['pk']+1e-9),1),over=o['over'],M=round(float(M.max()),1),avg=round(float(10*np.log10(np.mean(10**(M/10)))),1))
    for k,v in T.items():print('响 '+J([k,v]))
    json.dump(T,open(OUT+'/solo.json','w'),ensure_ascii=False)
async def stress(g):
    await g.ev(E("window.__fo=0;khRead('foley',()=>true,b=>{KHS.sprite=window.__sp=b;window.__fo=b?1:2});return 1"));await wait(g,'window.__fo',30)
    await city(g);await g.ev(CLOCK);await asyncio.sleep(.5)
    for nm,vol in [('默认音量',None),('四条滑块全 100',100)]:
        await g.ev(E("for(const k of ['music','wind','fx','cue'])SAVE.set[k]=%s;return 1"%('undefined' if vol is None else vol)))
        for lab,js in [('八个重音一起',"for(const n of ['boom','quake','shock','smash','roar','fireHit','rush','swing'])sfx(n,1)"),('八重音+警报+首领吼',"for(const n of ['boom','quake','shock','smash','roar','fireHit','rush'])sfx(n,1);sfx('alarm',1);sfx('warn',1);khOne(15,.49,1,KHS.cue)"),('每 0.1 秒八个连续两秒',"const L=['boom','quake','shock','smash','roar','fireHit','rush','swing','clang','ice','star','hit','fire','blink','holy','heal'];for(let i=0;i<20;i++){window.__at=1.5+i*.1;for(let j=0;j<8;j++)sfx(L[(i*8+j)%16],1)}"),('暴击连打',"for(let i=0;i<20;i++){window.__at=1.5+i*.1;for(let j=0;j<8;j++)khOne(8,.17,1.22)}")]:
            print('压 '+J([nm,lab,await one(g,js,6)]))
CNT=r"""(()=>{if(window.__cnt)return 1;const C=window.__cnt={n:0,L:[],bud:0,one:0};let deny=0;const a0=khFxAllowed;khFxAllowed=function(){const r=a0();if(!r)deny=1;return r};
 const s0=sfx;sfx=function(n,v){const before=SND_LAST[n];deny=0;s0(n,v);const same=SND_LAST[n]===before,why=deny?'满':same?'撞':'';C.L.push([+window.__at.toFixed(3),n,v===undefined?1:v,why])};
 const o0=khOne;khOne=function(i,vol,r,b){deny=0;o0(i,vol,r,b);C.L.push([+window.__at.toFixed(3),'采样'+i,vol,deny?'满':''])};
 const c0=khChime;khChime=function(i,q){deny=0;c0(i,q);C.L.push([+window.__at.toFixed(3),'信号'+i,1,deny?'满':''])};return 1})()"""
async def mix(g,probe=False):
    dg,bi,h=sys.argv[2],int(sys.argv[3]),sys.argv[4]=='1';SEC=float(sys.argv[5]) if len(sys.argv)>5 else 45
    await g.ev(E("window.__fo=0;khRead('foley',()=>true,b=>{KHS.sprite=window.__sp=b;window.__fo=b?1:2});return 1"));await wait(g,'window.__fo',30)
    if dg in('five',):print('进',await five(g,'xiong'))
    else:print('进',await raid(g,dg,h))
    await g.ev(CLOCK);await asyncio.sleep(.3);await g.ev(CNT)
    b=await g.ev(E("const b=G.bossU?G.bossU.filter(u=>u.alive)[%d]:G.units.find(u=>u.kind==='boss')||G.units.find(u=>u.team===1);for(const u of G.units)if(u.team===1&&u.kind!=='boss'&&u!==b)u.alive=false;G.party.forEach((u,i)=>{u.x=u.px=b.x+(i%%5-2)*60;u.y=u.py=b.y+120+Math.floor(i/5)*45;u.hpMax=Math.round(u.hpMax*4);u.hp=u.hpMax});if(G.map&&b.arena)G.region=G.map.regions.find(r=>r.id===b.arena.reg)||G.region;for(const k of [1,2,3])if(G.gates&&b.arena&&k<b.arena.reg)G.gates[k]=true;khSetMode(2);G.player.target=b.id;return [b.mob,b.n||b.name]"%bi));print('首领',b)
    await g.ev(E("if(G.raid&&!window.__bot){window.__bot=1;const t0=tickG;tickG=function(q){if(q===G&&q.player.alive&&q.state==='play'){botAI(q,q.player,TICK);if(q.tick%30===0&&q.khDuty)khRaidActive(q);q.input.mx=q.player.mx;q.input.my=q.player.my}return t0.apply(this,arguments)}}return 1"))
    await ctx(g,SEC+3)
    async def fr(n):return await g.ev(E("for(let i=0;i<%d;i++){window.__at+=1/60;__fr(1)}return [G.t,!!(G.boss&&G.boss.combat),G.boss&&G.boss.hp/G.boss.hpMax,KHS.key,G.state]"%n))
    print('静场',await fr(60));await asyncio.sleep(1.5);await fr(30)
    await g.ev(E("const b=G.bossU?G.bossU.find(u=>u.mob==='%s'):G.units.find(u=>u.mob==='%s');G.input.pull=1;G.input.ntPullId=b.id;return 1"%(b[0],b[0])));await fr(20)
    print('开',await g.ev(E("const b=G.bossU?G.bossU.find(u=>u.mob==='%s'):G.units.find(u=>u.mob==='%s');if(!b.combat){engage(G,b,G.tank||G.party[0]);addThreat(b,G.tank||G.party[0],500)}return [b.combat,G.auto]"%(b[0],b[0]))))
    k=0;MK=[]
    while True:
        if probe and k>=24 and k%5==0:
            w=['alarm','proc','warn'][(k//5)%3];MK.append([await g.ev('window.__at'),w]);await g.ev(E("delete SND_LAST.alarm;delete SND_LAST.warn;"+{'alarm':"sfx('alarm',1)",'warn':"sfx('warn',1)",'proc':"const f=660*1.125;tone(f*.75,f,.13,'triangle',.045);tone(f*1.5,f*1.5,.19,'sine',.032,.05)"}[w]+";return 1"))
        r=await fr(30);k+=1
        if k in(3,6):await asyncio.sleep(1.2)
        if isinstance(r,dict) or await g.ev('window.__at')>SEC:print('末',r);break
    keys=await g.ev("[KHS.key,KHS.desired,KHS.voice?KHS.voice.parts.length:0]");C=await g.ev("window.__cnt.L");o=await out(g);x=pcm(o);M=mom(x);I=10*np.log10(np.mean(10**(M[M>-60]/10)))
    if probe:
        R={}
        for t,w in MK:
            a=int(t*SR);L={'alarm':.68,'warn':.31,'proc':.24}[w];n=int(L*SR);cur=x[a:a+n]
            if len(cur)<n:continue
            near=[bandp(x[a+d:a+d+n]) for d in (-3*n,-2*n,int(-1.2*n),int(1.6*n),int(2.6*n),int(3.6*n)) if a+d>0 and a+d+n<len(x)]
            if near:R.setdefault(w,[]).append((10*np.log10(bandp(cur)+1e-12),10*np.log10(np.median(near,0)+1e-12)))
        for w,L in R.items():
            A=np.median([p[0] for p in L],0);B=np.median([p[1] for p in L],0);print('盖 '+J([w,len(L),'频段',BANDS,'响时',[round(float(v),1) for v in A],'前后',[round(float(v),1) for v in B],'差',[round(float(v),1) for v in np.median([p[0]-p[1] for p in L],0)]]))
    print('混 '+J(dict(dg=dg,boss=b,keys=keys,peak_db=round(20*math.log10(o['pk']),2),over=o['over'],run=o['best'],avg=round(float(I),1),max=round(float(M.max()),1),p10=round(float(np.percentile(M,10)),1),p90=round(float(np.percentile(M,90)),1))))
    json.dump(dict(C=C,M=[round(float(v),1) for v in M]),open(OUT+'/mix.json','w'),ensure_ascii=False)
    from collections import Counter
    fight=[c for c in C if c[0]>3];T=max(1,(max(c[0] for c in fight)-3)) if fight else 1
    for lab,F in [('全部',fight),('大声的(音量≥0.5 或采样)',[c for c in fight if c[2]>=.5 or c[1].startswith(('采样','信号'))])]:
        print('数 '+J([lab,'共',len(F),'每秒',round(len(F)/T,1),'被同名 0.05 秒挡掉',sum(c[3]=='撞' for c in F),'被每 0.1 秒 8 个挡掉',sum(c[3]=='满' for c in F),'响了',sum(c[3]=='' for c in F)]))
    print('名 '+J(Counter(c[1] for c in fight).most_common(40)));print('大声却没响 '+J(Counter((c[1],c[3]) for c in fight if c[3] and (c[2]>=.5 or c[1].startswith(('采样','信号')))).most_common(20)))
    print('报错',J(g.errors[:6]),J(await g.ev("typeof khFaults==='function'?khFaults().map(r=>[r.where,r.n,r.text.slice(0,200)]):0")))
BANDS=[(200,800),(800,1600),(1600,3200),(3200,6400),(6400,11500)]
def bandp(x):
    n=len(x);P=np.abs(np.fft.rfft(x*np.hanning(n)))**2/(n*n*.375/2);F=np.fft.rfftfreq(n,1/SR);return np.array([P[(F>=a)&(F<b)].sum() for a,b in BANDS])
async def glide(g):
    await g.ev(E("window.__fo=0;khRead('foley',()=>true,b=>{KHS.sprite=window.__sp=b;window.__fo=1});return 1"));await wait(g,'window.__fo',30)
    print('山',await ridge(g,'youshan','s03'));await asyncio.sleep(1)
    for nm,vol in [('四条滑块全 0',0),('默认音量',None)]:
        await g.ev(E("for(const k of ['music','wind','fx','cue'])SAVE.set[k]=%s;return 1"%('undefined' if vol is None else vol)))
        for lab,js in [('自己放技能',"khOne(4,.205)"),('起飞滑翔',"window.__lr=Ridge.QL.launch('s03')")]:
            r=await one(g,js,8);print('滑 '+J([nm,lab,r,await g.ev("!!Ridge.Flight.active")]),flush=True);await g.ev(E("if(Ridge.Flight.active)Ridge.Flight.cancel();return 1"));await ridge(g,'youshan','s03');await asyncio.sleep(.6)
    print('报错',J(g.errors[:4]))
async def alarm(g):
    global mixjs
    await mix(g,probe=True)
async def main():
    g=await boot('mage' if len(sys.argv)<3 or sys.argv[2]!='five' else 'warrior',0,'T3',init=INIT,quiet=False)
    try:
        await g.ev(E("for(const [k,v] of [['raid','3'],['night',NT_HERO_GUIDE],['dg','1'],['field','1']])localStorage.setItem('kh_party05_tut_'+k,v);SAVE.set.snd=1;SND_ON=true;SAVE.set.quality=1;AC=null;sndInit();return AC.state"))
        await {'solo':solo,'mix':mix,'stress':stress,'glide':glide,'alarm':alarm}[sys.argv[1]](g)
    except Exception:traceback.print_exc()
    await bye(g)
asyncio.run(main())
