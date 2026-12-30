# 第二轮声音实测。参数：crawl 页面,页面 | taps | feet a|b | fix | story | alarm 团本 首领序号
import sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib2 import *
import traceback
SH=r"""(()=>{if(window.__sl)return 1;const S=window.__sl=[];const now=()=>performance.now();
const a=sfx;sfx=function(n,v){S.push([now(),n,v===undefined?1:+(+v).toFixed(2)]);return a(n,v)};const b=khOne;khOne=function(i,v,r,q){S.push([now(),'采样'+i,+v.toFixed(3)]);return b(i,v,r,q)};const c=khChime;khChime=function(i,q){S.push([now(),'信号'+i,1]);return c(i,q)};
const k=window.__ck=[];document.addEventListener('click',e=>{const t=e.target;if(!t||!t.closest)return;const b=t.closest('button,.btn,.tab,.card,select,input,label,summary,[data-k],[data-it],[data-ms-act],[data-act],[data-tab],[data-v]')||t;if(b===document.body||b.id==='cv')return;
 const pg=(document.querySelector('.scr.on h1,.scr.on h2,.scr.on h3,.scr.on .ptitle,#s-pop.on #ptitle,.scr.on b')||{}).innerText||'';k.push({t:now(),n:String(b.innerText||b.getAttribute('aria-label')||b.id||b.className||b.tagName).trim().replace(/\s+/g,' ').slice(0,20),s:SCREEN,p:pg.replace(/\s+/g,' ').slice(0,14),c:String(b.className||b.id||'').slice(0,24),dis:!!b.disabled})},true);return 1})()"""
SET=E("for(const [k,v] of [['raid','3'],['night',NT_HERO_GUIDE],['dg','1'],['field','1']])localStorage.setItem('kh_party05_tut_'+k,v);SAVE.set.snd=0;SND_ON=false;SAVE.set.quality=2;CH.qd.q11=1;return 1")
MORE={'char':"openMenu('char')",'bag':"openMenu('bag')",'skill':"openMenu('skill')",'tal':"openMenu('tal')",'quest':"openMenu('quest')",'set':"openMenu('set')",'mix':"khMixPanel()",'world':"WorldAtlas.open()",'region':"Journey.localMap()"}
async def crawlx():
    g=await boot2('rich',days=2);await g.ev(SET);await city(g);await g.ev(SH);T={}
    for r in sys.argv[2].split(','):
        op=ROOTS.get(r) or MORE[r];await g.ev("window.__ck.length=0;window.__sl.length=0;1")
        try:
            import io,contextlib
            with contextlib.redirect_stdout(io.StringIO()):await crawl(g,r,op,'k',maxpages=9,maxdepth=2,per=3,secs=55)
        except Exception as e:print('爬',r,'断了',str(e)[:160])
        R=await g.ev("(()=>{const o={},K=window.__ck;for(let i=0;i<K.length;i++){const c=K[i];if(c.dis)continue;const end=Math.min(c.t+220,i+1<K.length?K[i+1].t-.05:1e15);const s=window.__sl.filter(x=>x[0]>=c.t-.5&&x[0]<end).map(x=>x[1]);const k=c.s+'|'+c.p+'|'+c.n;(o[k]=o[k]||[0,0,''])[0]++;if(s.length){o[k][1]++;o[k][2]=s[0]}}return o})()")
        if not isinstance(R,dict) or '__err' in R:print('页 '+J([r,R]));continue
        no=[k for k,v in R.items() if v[1]==0];ye=[k+':'+v[2] for k,v in R.items() if v[1]];print('页 '+J([r,'点过',len(R),'有声',len(ye),'没声',len(no),'没声的',no[:60],'有声的',ye[:14]]),flush=True)
        for f in os.listdir(OUT):
            if f.startswith('k_'+r):os.remove(os.path.join(OUT,f))
    print('报错',J(g.errors[:4]),J(await g.ev("khFaults().map(r=>[r.where,r.n,r.text.slice(0,200)])")));await bye(g)
async def taps():
    g=await boot('warrior',0,'T3',quiet=False);await g.ev(SET);await g.ev(SH);k=None
    async def t(label,x,y,wait_=.45,back=None):
        k=await g.ev('CSSH/LH');await g.ev("window.__sl.length=0,1");await g.tap(x*k,y*k);await asyncio.sleep(wait_);print('点 '+J([label,await g.ev("window.__sl.map(x=>x[1]+'/'+x[2])"),await g.ev("[SCREEN,HUD.mapBig,FX.toast&&FX.toast.s]")]),flush=True)
        if back:await g.ev(E(back+";return 1"));await asyncio.sleep(.35)
    try:
        for name,go in [('陨星荒原','south'),('青岚泽','marsh'),('幽都山','ridge'),('五人本','five'),('竞技场','arena'),('战场','bg')]:
            if go=='south':await south(g,'waste')
            elif go=='marsh':await marsh(g,'bridge')
            elif go=='ridge':await ridge(g,'youshan')
            elif go=='five':await five(g,'xiong')
            elif go=='arena':await arena(g)
            else:await bg(g)
            await asyncio.sleep(1.4);H=await g.ev("({map:HUD.map,menu:HUD.menu,btn:HUD.btn,cyc:HUD.cyc,pot:HUD.pot,buff:HUD.buff,basic:HUD.basic,mount:HUD.mount,joy:HUD.joy,ctx:HUD.ctxOn?HUD.ctx:null,fr:HUD.frames[1],LW,LH})");print('场 '+J([name,await g.ev("[SCREEN,G.kind]")]))
            if isinstance(H,dict) and '__err' in H:print(H);continue
            if go in('south','marsh','ridge','five','bg') and H['map']:await t('小地图',H['map']['x']+30,H['map']['y']+30,.9,"HUD.mapBig=false;if(SCREEN==='region'||SCREEN==='atlas'){try{RegionAtlas.close()}catch(e){}}if(SCREEN!=='play')uiShow('');PAUSED=false")
            await t('药水',H['pot']['x'],H['pot']['y']);await t('换目标',H['cyc']['x'],H['cyc']['y']);await t('第一个技能（没目标）',H['btn'][0]['x'],H['btn'][0]['y'])
            if H['buff']:await t('爆发键',H['buff']['x'],H['buff']['y'])
            if H['basic'] and go not in('arena',):await t('手动/自动切换',H['basic']['x']+20,H['basic']['y']+12)
            if H.get('mount') and go!='arena':await t('坐骑键',H['mount']['x'],H['mount']['y'],1.2);await t('坐骑键再点',H['mount']['x'],H['mount']['y'],.9)
            if H.get('ctx'):await t('情景按钮',H['ctx']['x']+30,H['ctx']['y']+12,.8,"if(SCREEN!=='play')uiShow('');PAUSED=false")
            if H.get('fr') and go in('five','bg'):await t('点队友头像',H['fr']['x']+20,H['fr']['y']+8,.6,"if(SCREEN!=='play')uiShow('');PAUSED=false")
            await t('菜单键',H['menu']['x'],H['menu']['y'],.7,"if(SCREEN!=='play'){try{closeMenu()}catch(e){}uiShow('')}PAUSED=false")
        # 第三章起飞落地、第四章化身，各两次
        for n in range(2):
            await ridge(g,'youshan','s03');await asyncio.sleep(.8);await g.ev("window.__sl.length=0,1");await g.ev(E("Ridge.QL.launch('s03');return 1"));await asyncio.sleep(1.4);print('点 '+J(['起飞',await g.ev("window.__sl.map(x=>x[1])"),await g.ev("!!Ridge.Flight.active")]));await g.ev(E("window.__sl.length=0;if(Ridge.Flight.active)Ridge.Flight.cancel();return 1"));await asyncio.sleep(.8);print('点 '+J(['收伞落地',await g.ev("window.__sl.map(x=>x[1])")]))
            await ridge(g,'zhuolu','g08');await asyncio.sleep(.8)
            for b in ('tiger','ape','rhino'):
                await g.ev("window.__sl.length=0,1");r=await g.ev(E("return Ridge.Beast.enter('%s')"%b));await asyncio.sleep(.8);print('点 '+J(['化身 '+b,await g.ev("window.__sl.map(x=>x[1])"),r if isinstance(r,(bool,dict)) else '']));await g.ev(E("window.__sl.length=0;Ridge.Beast.leave();return 1"));await asyncio.sleep(.5);print('点 '+J(['还原',await g.ev("window.__sl.map(x=>x[1])")]))
    except Exception:traceback.print_exc()
    print('报错',J(g.errors[:4]),J(await g.ev("khFaults().map(r=>[r.where,r.n,r.text.slice(0,200)])")));await bye(g)
FT=r"""(()=>{if(window.__ft)return 1;window.__ft=[];const o0=khOne;khOne=function(i,v,r,b){window.__ft.push(i);return o0(i,v,r,b)};const h0=khRideHooves;khRideHooves=function(g,id,env,t){const r=h0(g,id,env,t);if(r)window.__ft.push('蹄');return r};
window.__dep=()=>{const u=G.player;try{if(G.ql)return G.ql.sub?3:QGeo.water(u.x,u.y);const a=typeof khAtlas==='function'&&khAtlas(G);if(a&&a.depth)return a.depth(G,u,u.x,u.y)||0}catch(e){return -1}return null};return 1})()"""
async def feet():
    g=await boot('warrior',0,'T3',quiet=False,args=['--autoplay-policy=no-user-gesture-required'])
    async def walk(label,n=5):
        H=await g.ev("[HUD.joy.x,HUD.joy.y]");C={};dry=wet=tot=0;mv=0
        for k in range(n):
            a=k*2.4+.4;await g.ev("window.__ft.length=0,1");await g.ev(E("__pt('down',7,%f,%f);return 1"%(H[0],H[1])));await asyncio.sleep(.05);await g.ev(E("__pt('move',7,%f,%f);return 1"%(H[0]+math.cos(a)*44,H[1]+math.sin(a)*44)));d=[]
            for j in range(5):await asyncio.sleep(.3);q=await g.ev("[__dep(),!!G.player.moving]");d.append(q[0]);mv+=bool(q[1])
            F=await g.ev("window.__ft.slice()");await g.ev(E("__pt('up',7,%f,%f);return 1"%(H[0],H[1])));await asyncio.sleep(.12)
            for f in F:C[str(f)]=C.get(str(f),0)+1
            tot+=1;w=[x for x in d if isinstance(x,(int,float))]
            if w and all(x==0 for x in w) and 25 in F:dry+=1
            if w and all(x>0 for x in w):wet+=1
        print('脚 '+J([label,'动了',mv,'/',n*5,'声音',C,'干地却踩水的段',dry,'全程在水里的段',wet,'共',tot]),flush=True)
    try:
        await g.ev(E("for(const [k,v] of [['raid','3'],['night',NT_HERO_GUIDE],['dg','1'],['field','1']])localStorage.setItem('kh_party05_tut_'+k,v);SAVE.set.snd=1;SND_ON=true;SAVE.set.quality=2;CH.qd.q11=1;sndInit();return 1"));await g.ev(FT);await g.ev(TOUCH)
        if sys.argv[2]=='a':
            for z in ['bell','pine','waste']:await south(g,z);await asyncio.sleep(1.5);await walk(z,3)
            for p in ['bridge','village','deer','bamboo','snake','shoal','bay']:await marsh(g,p);await asyncio.sleep(1);await walk('青岚泽·'+p,4)
            await marsh(g,'sub',0);await asyncio.sleep(1);await walk('青岚泽·水下',3)
            for z in ['youshan','zhuolu']:await ridge(g,z);await asyncio.sleep(1);await walk(z,3)
            await ridge(g,'youshan','s10');await asyncio.sleep(1);await walk('幽都山·冰镜湖',3)
        else:
            for dg in ['xuangong','xiong','liubo','tiangui','ruins']:
                await keystone(g,dg,8,['taotie']);await wait(g,"khAtlas(G)&&!khAtlas(G).loading?1:0",45);await g.ev(E("G.units=G.units.filter(u=>u.team===0);return 1"));L=await g.ev(E("return rooms.map(r=>[r.name,r.at[0]-SX,(r.at[1]-SY)/KY])"))
                for n,x,y in L[::3][:5]:await put(g,x,y);await asyncio.sleep(.3);await walk('秘境 '+dg+' '+n,2)
            for dg in ['xuangong','xiong','liubo','tiangui']:await five(g,dg);await asyncio.sleep(1);await g.ev(E("G.units=G.units.filter(u=>u.team===0);return 1"));await walk('五人本 '+dg,3)
            for dg in ['youdu','night']:await raid(g,dg,True);await asyncio.sleep(1);await walk('团本 '+dg,3)
            await arena(g);await asyncio.sleep(4);await walk('竞技场',2);await bg(g);await asyncio.sleep(4);await walk('战场',2)
            await south(g,'waste');await g.ev(E("khMountGrant(CH,'horse',{source:KH_MOUNTS.horse.source});return 1"));await g.ev(E("khMountToggle(G);return 1"));await asyncio.sleep(1.5);print('骑',await g.ev("[SCREEN,G.khRide]"));await walk('骑马 荒原',3)
    except Exception:traceback.print_exc()
    print('报错',J(g.errors[:4]),J(await g.ev("khFaults().map(r=>[r.where,r.n,r.text.slice(0,200)])")));await bye(g)
async def fix():
    g=await boot('mage',0,'T3',quiet=False,args=['--autoplay-policy=no-user-gesture-required'])
    A="[khSceneKey(),KHS.key,!!KHS.voice,KHS.ambKey,!!KH_BEDS[KHS.ambKey],G&&G.pine&&G.pine.zone]"
    try:
        await g.ev(E("for(const [k,v] of [['raid','3'],['night',NT_HERO_GUIDE],['dg','1'],['field','1']])localStorage.setItem('kh_party05_tut_'+k,v);SAVE.set.snd=1;SND_ON=true;CH.qd.q11=1;sndInit();return 1"))
        await g.ev(E("G=null;uiShow('home');return 1"));await asyncio.sleep(2.5);print('曲 '+J(['首页（已有角色）',await g.ev(A)]))
        for z in ['bell','sun','pine','peach','waste','hollow']:
            await south(g,z);await asyncio.sleep(7);print('曲 '+J(['现在 '+z+' 站 7 秒',await g.ev(A),'要过的 mp3',[r[0] for r in g.reqs if r[0].startswith('audio')][-3:]]),flush=True)
        await g.ev(E("const o=khSceneKey,m={bell:'seal',pine:'seal',sun:'star',peach:'star',waste:'wastes',hollow:'wastes'};khSceneKey=function(){const k=o();return KH_TRACKS[k]?k:(m[G?.pine?.zone||k]||k)};const a=khAmbience;khAmbience=function(id){return a(KH_BEDS[id]?id:(m[G?.pine?.zone||id]||id))};return 1"))
        for z in ['bell','sun','pine','peach','waste','hollow']:
            await south(g,z);await asyncio.sleep(3);print('曲 '+J(['改名对照以后 '+z,await g.ev(A)]),flush=True)
    except Exception:traceback.print_exc()
    print('报错',J(g.errors[:4]));await bye(g)
asyncio.run({'crawl':crawlx,'taps':taps,'feet':feet,'fix':fix}[sys.argv[1]]())
