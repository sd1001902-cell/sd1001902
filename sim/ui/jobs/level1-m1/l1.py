# 第一、二章“像玩家一样走”的驱动器。假时钟推进，真触摸点任务文字、按钮和弹窗，每一步记下看到的字、花的时间和奖励。
from kh import *
INS=r"""(()=>{
if(window.L)return 1;
const L=window.L={dw:0,t:0,log:[],fast:0,bub:null,imp:0};
const T=L.T=()=>Math.round(L.t/3)/10;
const strip=L.strip=h=>String(h||'').replace(/<br\s*\/?>/g,'\n').replace(/<[^>]+>/g,'').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"');
L.rec=(k,s,x)=>{L.log.push(x?[T(),k,s,x]:[T(),k,s])};
const D0=Date.now.bind(Date),B0=D0();Date.now=()=>B0+Math.round(L.t*1000/30)+(L.skew||0);
{const f=tickG;tickG=function(g){L.t++;const r=f.apply(this,arguments);for(const e of g.ev){if(e.k==='die'&&e.u===g.player?.id)L.rec('死了',G.pine?G.pine.zone:G.ql?G.ql.id:G.kind);if(e.k==='kill'&&!e.sum)L.kills=(L.kills||0)+1}return r}}
{const f=toast;toast=function(s){L.rec('toast',String(s));return f.apply(this,arguments)}}
{const f=banner;banner=function(s){L.rec('banner',String(s));return f.apply(this,arguments)}}
{const f=feed;feed=function(s){L.rec('feed',String(s));return f.apply(this,arguments)}}
{const f=popup;popup=function(title,html,btns,cls){L.rec('popup',String(title),{body:strip(html),btns:btns.map(b=>b.t)});return f.apply(this,arguments)}}
{const R0=render,H0=drawHud,C0=drawChatHud;render=function(){if(L.fast)return;return R0.apply(this,arguments)};drawHud=function(){if(L.fast)return;return H0.apply(this,arguments)};drawChatHud=function(){if(L.fast)return;return C0.apply(this,arguments)}}
{const f=QStory.dialog;QStory.dialog=function(title,body,choices){L.rec('ql',String(title),{body:strip(body),btns:choices.map(c=>c[0])});return f.apply(this,arguments)}}
const age=dt=>{if(FX.toast&&(FX.toast.t+=dt)>FX.toast.life)FX.toast=null;if(FX.banner&&(FX.banner.t+=dt)>FX.banner.life)FX.banner=null;for(let i=FX.feed.length-1;i>=0;i--)if((FX.feed[i].t+=dt)>4.5)FX.feed.splice(i,1)};
L.adv=n=>{L.fast=1;for(let i=0;i<n;i++){window.__fr(1,100);age(.1)}L.fast=0;return 1};
L.key=()=>{if(!G)return SCREEN;const d=G.pine;if(d){const s=d.state.story,q=d.story.info();return [d.zone,s.i,s.part,s.track,q.id,q.title,q.label].join('|')}
 if(G.ql){const s=QL.state,t=QStory.target();return ['ql',G.ql.sub?1:0,s.main,s.part,s.track,t?t.label:''].join('|')}return G.kind};
L.want=()=>{const d=G?.pine;if(d){const q=d.story.info(),id=q.gate8?'gate8':['east','west'].includes(q.id)?'main':q.done&&q.id==='main'?'toMarsh':q.id;const C=d.controls();let a=null;if(d.zone==='hollow')a=q.action&&C.find(a=>a.id===q.action);else a=C.find(a=>a.id===id);
  if(!a&&d.zone==='waste'&&['fishLamp','starShell'].includes(q.id)&&!Hollow.proof(d,q.id))a=C.find(a=>a.id==='descend');
  return a?{id:a.id,label:a.label}:null}
 if(G?.ql){const t=QStory.target();return t&&HUD.ctxOn&&HUD.ctxOn.s===t.label?{id:'ql',label:t.label}:null}return null};
L.st=()=>{const c=CH,o={t:T(),scr:SCREEN};if(c)Object.assign(o,{lv:c.lv,xp:c.xp,gold:c.gold,pot:c.pot,bag:c.bag.length,kills:c.kills,stash:(c.khStash||[]).length});
 if(G?.pine){const d=G.pine,s=d.state.story,q=d.story.info(),a=q.at&&dFocus(q.zone||d.zone,q.at);Object.assign(o,{z:d.zone,i:s.i,p:s.part,tr:s.track,q:{id:q.id,title:q.title,desc:q.desc,label:q.label,zone:q.zone,trial:!!q.trial,practice:!!q.practice,done:!!q.done,gate8:!!q.gate8},hint:q.hint||'',at:a?[Math.round(a.x),Math.round(a.y)]:null,me:[Math.round(d.p.x),Math.round(d.p.y)],gap:a&&(q.zone||d.zone)===d.zone?Math.round(dDist(d.p,a)):null,trip:!!d.trip,bat:!!d.fight.info().battle,ctl:d.controls().map(a=>a.id+':'+a.label)})}
 if(G?.ql){const s=QL.state,t=QStory.target();Object.assign(o,{z:G.ql.sub?'水下'+G.ql.room:G.ql.id,i:s.main,p:s.part,tr:s.track,q:t?{title:t.name,label:t.label,where:t.where||'',level:!!t.level}:null,me:[Math.round(G.player.x),Math.round(G.player.y)],gap:t?Math.round(Math.hypot(t.pt.x-G.player.x,t.pt.y-G.player.y)):null,trip:!!G.ql.road,bat:QL.locked()})}
 if(G){o.track=HUD.track.map(t=>t.txt);o.ctx=HUD.ctxOn?.s||'';o.mark=HUD.mark?HUD.mark.map(Math.round):null;o.alive=!!G.player?.alive;o.hp=G.player?Math.round(100*G.player.hp/G.player.hpMax):0;o.mode=khMode(G);o.tgt=G.byId?.[G.player?.target]?.name||''}
 if(SCREEN==='pop')o.pop={title:$('#ptitle').textContent,body:$('#pbody').innerText,btns:[...$$('#pbtns button')].map(b=>b.textContent)};
 if(SCREEN==='ql')o.qd={title:$('#s-ql h2')?.textContent||'',body:$('#s-ql p')?.innerText||'',btns:[...$$('#s-ql [data-choice]')].filter(b=>b.dataset.choice!=='-1').map(b=>b.textContent)};
 return o};
L.mk=(o)=>{const {fac,sex='male',cls,ti=0,lv=10,i=21,name='阿试',extra}=o;const ch=newChar(fac,khBodyRace(fac),cls,name);ch.sex=sex;ch.lv=lv;
 for(const j of botTrees(cls,ti))for(const t of TREE[cls][j].t)for(let n=0;n<t.max;n++)if(!talAdd(ch,t.id))break;if(lv>=6)khMainSet(ch,ti);lvLearn(ch);while(ch.bar.length<SK_SLOTS)ch.bar.push('');if(lv>=6)khMainBarRefresh(ch);
 ch.eq={...khBotStarter({c:cls,n:name,r:'human'},lv).eq};ch.pot=12;ch.gold=500;
 ch.southV1={story:{i,part:0,book8:{main:0,side:0,wild:0,events:0,fieldKills:0},pineJournal:1,southernLeads:1},mode:2,seconds:0,visits:{},pins:{},notes:[],mapVersion:7};
 if(i>5)ch.southV1.visits={waste:true};if(i>0)for(let k=1;k<=11;k++)if(i>=[1,2,3,6,11,9,12,13,13,13,15,16][k])ch.qd['q'+k]=1;if(extra)extra(ch);
 if(!addChar(ch))return '没建成';CH=ch;saveGame();return [ch.name,charStats(ch).il,charStats(ch).hpMax,talSpent(ch)]};
L.improve=(ti)=>{const ch=CH;let n=0;for(const j of botTrees(ch.cls,ti))for(const t of TREE[ch.cls][j].t)for(let i=0;i<t.max;i++){if(!talAdd(ch,t.id))break;n++}
 if(ch.lv>=6&&!khSpec(ch))khMainSet(ch,ti);n+=equipBest(ch);if(ch.bag.length>30)sellJunk(ch);if(n){eachSkillBar(ch,lvLearn);if(G?.pine)G.pine.fight.stats();else syncHero()}return n};
L.fight=o=>{const P=G.player;if(!P?.alive)return;
 if(o.mode===2){if(khMode(G)!==2)khSetMode(2);if(P.hp<P.hpMax*.32&&P.pot>0&&!(P.potCd>0))G.input.pot=1;return}
 const near=G.units.filter(u=>u.team===1&&u.alive&&!u.reset&&(u.combat&&(!u.pineActor||G.pine?.fight.involved(u))||u.pineActor?.story||u.qt)&&dist(u,P)<460);
 if(near.length&&!(G.pine?.trip)){const cur=near.find(u=>u.id===P.target);if(!cur){near.sort((a,b)=>dist(a,P)-dist(b,P));G.input.target=near[0].id}
  else{const R=CLS[P.cls].auto?.melee?P.r+MELEE_R-8:CLS[P.cls].rng-30;if(dist(cur,P)-cur.r>R&&!P.cast){G.input.mx=(cur.x-P.x)/dist(cur,P);G.input.my=(cur.y-P.y)/dist(cur,P);JOY.on=true;JOY.id=77;L.push=1}else if(L.push){JOY.on=false;G.input.mx=G.input.my=0;L.push=0}
   for(let i=0;i<SK_SLOTS;i++){const id=G.bar[i];if(id&&P.sk[i]&&SK[id].tg==='enemy'&&!(P.cds[id]>0)&&!P.cast&&!(P.gcd>0)&&P.res>=khSkillCost(G,P,id)&&dist(cur,P)-cur.r<=(SK[id].range||90)){G.input.press.push(i);break}}}}
 else if(L.push){JOY.on=false;G.input.mx=G.input.my=0;L.push=0}
 if(P.hp<P.hpMax*.4&&P.pot>0&&!(P.potCd>0))G.input.pot=1};
L.tapTrack=()=>{const x=LW-SAFE.r-70,y=HUD.map.y+HUD.map.h+16;window.__pt('down',7,x,y);window.__pt('up',7,x,y);return 1};
L.tapCtx=()=>{const b=HUD.ctx;if(!HUD.ctxOn)return 0;const x=b.x+b.w/2,y=b.y+b.h/2;window.__pt('down',8,x,y);window.__pt('up',8,x,y);return 1};
// 一直往前推，直到：换了任务、弹窗、可以办事、死了、卡住、到时间
L.go=(sec,o={})=>{const end=L.t+sec*30,k0=L.key(),kill0=CH.kills;let idle=0,last=[0,0],still=0,prog=L.t,dead=0;
 while(L.t<end){if(SCREEN!=='play')return 'scr:'+SCREEN;if(!G)return 'nog';if(KH_FAULT.open)return 'fault';if(PAUSED)return 'paused';
  L.adv(1);if(SCREEN!=='play')return 'scr:'+SCREEN;const d=G.pine;
  if(d?.bubble&&d.bubble!==L.bub){L.bub=d.bubble;L.rec('bubble',d.bubble.body)}
  const hn=d?d.story.info().hint:'';if(hn&&hn!==L.hn){L.hn=hn;L.rec('hint',hn)}
  if(++idle%4)continue;
  L.fight(o);if(!G.player.alive){dead++;continue}
  if(o.die&&!(L.dk||(L.dk={}))[k0]&&(d?d.fight.info().battle&&d.story.info().trial|d.story.info().label==='':QTide.active(G))){const f=G.units.find(u=>u.team===1&&u.alive&&u.combat);if(f&&++L.dw>6){L.dw=0;L.dk[k0]=1;L.rec('故意死',k0);G.player.hp=1;kill(G,G.player,f)}}
  if(o.ti!=null&&idle%32===0&&!(d?d.fight.info().battle:QL.locked()))L.improve(o.ti);
  if(L.key()!==k0)return 'key';if(!o.noact&&L.want())return 'act';
  const me=[G.player.x,G.player.y],mv=Math.hypot(me[0]-last[0],me[1]-last[1]);last=me;
  if(mv>4||CH.kills!==kill0&&L.lk!==CH.kills||(d?d.fight.info().battle:QL.locked())){prog=L.t;L.lk=CH.kills}
  const trip=d?d.trip:G.ql?.road,bat=d?d.fight.info().battle:G.ql?QL.locked():false;
  if(!trip&&!bat&&mv<3){if(++still>=2){still=0;if(!o.notrack){L.tapTrack();L.rec('点任务',HUD.track[0]?.txt||'')}}}else still=0;
  if(L.t-prog>30*(o.stuck||45))return 'stuck'}
 return 'time'};
return 1})()"""
class Play:
    def __init__(s,g,pol='A',mode=2,ti=0,shots=True,tag='x'):
        s.g=g;s.pol=pol;s.mode=mode;s.ti=ti;s.shots=shots;s.tag=tag;s.tried={};s.n=0;s.imgs=[];s.rows=[];s.stuck=0;s.seenpop=set();s.later=set();s.t0=time.time();s.flags=set();s.died=set();s.bad=[]
    async def ev(s,x):return await s.g.ev(x)
    async def start(s,seed=5019):
        await s.ev(CLOCK);await s.ev(TOUCH);r=await s.ev(INS);await s.ev("Math.random=MRND=mkRng(%d),1"%seed);return r
    async def frames(s,n=6):await s.ev("L.fast=0,__fr(%d),1"%n)
    async def pic(s,name,n=5):
        if not s.shots:return
        await s.frames(n);s.n+=1;nm='%03d_%s'%(s.n,name);await s.g.shot(nm,q=80);s.imgs.append(nm);return nm
    async def tapdom(s,sel,idx=None,text=None):
        """真触摸点网页按钮：按文字或序号"""
        await asyncio.sleep(.17)
        r=await s.ev(E("const L0=[...document.querySelectorAll(%s)].filter(b=>b.offsetParent!==null||b.getClientRects().length);const b=%s;if(!b)return null;const r=b.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2,b.textContent,r.width,r.height]"%(J(sel),("L0.find(b=>b.textContent.trim()===%s)||L0.find(b=>b.textContent.includes(%s))"%(J(text),J(text))) if text is not None else "L0[%d]"%idx)))
        if not r or isinstance(r,dict):return None
        await s.g.tap(r[0],r[1]);await asyncio.sleep(.06);return r
    def choose(s,key,btns,body):
        """选哪个：A 从左往右试，B 从右往左试（先试错的那个）。星盘按纹路点，B 先故意点错一次"""
        opts=[b for b in btns if b not in('稍后','×')]
        if not opts:return btns[0]
        n=s.tried.get(key,0);s.tried[key]=n+1
        m=re.search(r'灯纹\s*([麦舟日月 ›]+)\s*已对\s*(\d+)',body)
        if m:
            seq=re.findall('[麦舟日月]',m.group(1));w=seq[int(m.group(2))]
            if s.pol=='B' and key not in s.later:s.later.add(key);return next(x for x in '麦舟日月' if x!=w)
            return w
        if s.pol=='B' and '稍后' in btns and len(btns)>1 and key not in s.later and len(s.later)<6:s.later.add(key);s.tried[key]=n;return '稍后'
        o=opts if s.pol=='A' else opts[::-1];return o[n%len(o)]
    async def popup(s,st):
        p=st.get('pop') or st.get('qd');dom='#pbtns button' if 'pop' in st else '#s-ql [data-choice]'
        key=p['title']+'/'+re.sub(r'\d','',p['body'])[:60]
        if key not in s.seenpop:s.seenpop.add(key);await s.pic('弹窗_'+p['title'][:10])
        b=s.choose(p['title']+'/'+'/'.join(p['btns']),p['btns'],p['body'])
        if 'hide' in s.flags:
            q0=await s.ev("[SCREEN,PAUSED,L.key()]");await s.hide(4);q1=await s.ev("[SCREEN,PAUSED,L.key()]")
            if q0!=q1:s.bad.append(['切后台4秒后弹窗变了',p['title'],q0,q1])
        r=await s.tapdom(dom,text=b)
        if 'dbl' in s.flags and r:await s.g.tap(r[0],r[1])
        await s.ev("L.rec('选',%s)"%J(b));s.rows.append(dict(k='选',t=st['t'],title=p['title'],body=p['body'],btns=p['btns'],b=b,ok=bool(r)))
        await s.settle();return b
    async def hide(s,sec):
        await s.ev(E("if(!window.__hidset){window.__hidset=1;Object.defineProperty(document,'hidden',{configurable:true,get:()=>!!window.__hid});Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>window.__hid?'hidden':'visible'})}window.__hid=1;document.dispatchEvent(new Event('visibilitychange'));L.skew=(L.skew||0)+%d;return 1"%int(sec*1000)))
        await asyncio.sleep(.1);await s.ev(E("window.__hid=0;document.dispatchEvent(new Event('visibilitychange'));return 1"));await asyncio.sleep(.15);await s.ev("window.__fr(3),1")
    async def reload(s):
        """存档、刷新网页、从首页点“继续游戏”进来，再点“继续探索”回到刚才的地方，比对任务和家当有没有变"""
        A="[CH.lv,CH.xp,CH.gold,CH.pot,CH.bag.length,(CH.khStash||[]).length,JSON.stringify([CH.southV1.story.i,CH.southV1.story.part||0,CH.southV1.story.steps,CH.southV1.story.basin8,CH.southV1.story.gate8,CH.qlV1?[CH.qlV1.main,CH.qlV1.part,CH.qlV1.wild,CH.qlV1.extras]:0]).length]"
        a=await s.ev(A);k=(await s.ev("L.key()"));title=(await s.ev("L.st()")).get('q');log=await s.ev("L.log");T0=await s.ev("L.t");s.oldlog=getattr(s,'oldlog',[])+log
        await s.ev("(saveGame(),1)");await s.g.pg.reload();await s.g.pg.wait_for_function('!!window.__ev',timeout=120000);await asyncio.sleep(1)
        await s.ev("SND_ON=false,1");await s.start(int(time.time())%9999);await s.ev("L.t=%d,1"%T0)
        r=await s.ev(E("const b=document.querySelector('#khGo').getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2]"));await s.g.tap(*r);await asyncio.sleep(.3);await wait(s.g,"!!G&&!!G.pine&&SCREEN==='play'||SCREEN==='pop'",30);await s.settle()
        st=await s.ev("L.st()");s.home=st
        if st['scr']=='pop':s.bad.append(['重进弹窗',st['pop']]);await s.tapdom('#pbtns button',idx=0);await s.settle()
        w=await s.ev("[Journey.previous(),Journey.canWarp('resume')]");await s.ev("(window.__w=0,Promise.resolve(Journey.warp('resume')).then(()=>window.__w=1),1)");await wait(s.g,"!!window.__w",40);await s.settle(40)
        b=await s.ev(A);k2=await s.ev("L.key()")
        if a!=b or k!=k2:s.bad.append(['重进后不一样',title,k,k2,a,b,w])
        return a==b and k==k2
    async def settle(s,sec=25):
        """等过图、加载"""
        t=time.time()
        while time.time()-t<sec:
            r=await s.ev("[SCREEN,!!document.querySelector('#qloading')?.classList.contains('on'),!!G]")
            if isinstance(r,list) and not r[1] and (r[2] or r[0]!='play'):return
            await s.ev("window.__fr(1),1");await asyncio.sleep(.1)
    async def act(s,st):
        """走到了：先拍，再点屏幕下方的按钮；按钮合并了几件事就在弹窗里挑"""
        w=await s.ev("L.want()")
        if not w or 'label' not in w:return
        a=await s.pic('到_'+(st['q'] or {}).get('title','')[:12]);b0=st
        n0=await s.ev("L.log.length");await s.ev("L.tapCtx()");await asyncio.sleep(.03);await s.settle()
        st2=await s.ev("L.st()")
        if st2.get('pop') and st2['pop']['body'].startswith('选择现在要做的事'):
            await s.pic('多项_'+w['label'][:8]);await s.tapdom('#pbtns button',text=w['label']);await s.settle();st2=await s.ev("L.st()")
        await s.ev("L.adv(1)");b=None
        if st2['scr']=='play':b=await s.pic('后_'+(st['q'] or {}).get('title','')[:12],10)
        s.rows.append(dict(k='办',t=st['t'],z=st.get('z'),i=st.get('i'),p=st.get('p') or 0,title=(st['q'] or {}).get('title'),desc=(st['q'] or {}).get('desc'),track=st.get('track'),ctx=st.get('ctx'),label=w['label'],img=[a,b]))
    async def run(s,until,maxsec=3600,wall=900,step=60):
        """until: JS 表达式，成立就停"""
        last=None;bad=0;t_key=0
        while time.time()-s.t0<wall:
            if await s.ev(until) is True:return 'ok'
            st=await s.ev("L.st()")
            if isinstance(st,dict) and '__err' in st:print('!!',st);return 'err'
            if st['t']>maxsec:return 'maxsec'
            if st['scr'] in('pop','ql'):
                if st.get('pop') or (st.get('qd') and st['qd']['btns']):await s.popup(st);continue
            if st['scr'] not in('play',):
                print('?? 停在页面',st['scr'],st.get('t'));await s.pic('页_'+st['scr']);r=await s.other(st)
                if not r:return 'screen:'+st['scr']
                continue
            k=await s.ev("L.key()")
            if k!=last:
                last=k;bad=0;t_key=st['t'];await s.ev("L.rec('任务',%s,%s)"%(J((st['q'] or {}).get('title','')),J(dict(d=(st['q'] or {}).get('desc') or (st['q'] or {}).get('label'),z=st.get('z'),i=st.get('i'),p=st.get('p') or 0,lv=st.get('lv')))))
                s.rows.append(dict(k='任务',**{x:st.get(x) for x in('t','z','i','p','tr','lv','xp','gold','pot','bag','gap','mark','track','hint')},**{'q':st['q']}))
                if 'rl' in s.flags and not st.get('bat') and st['scr']=='play':
                    s.nrl=getattr(s,'nrl',0)+1;await s.reload();last=await s.ev("L.key()")
            r=await s.ev("L.go(%d,{mode:%d,ti:%s,die:%d})"%(step,s.mode,'null' if s.ti is None else s.ti,'die' in s.flags))
            if isinstance(r,dict):print('!!go',r);return 'err'
            if r=='act':await s.act(await s.ev("L.st()"));continue
            if r=='fault':print('!!fault',await s.ev("khFaults().slice(0,3)"));return 'fault'
            if r=='stuck' or r=='time' and (await s.ev("L.T()"))-t_key>240 and not (st['q'] or {}).get('practice') and not (st['q'] or {}).get('level'):
                bad+=1;s.stuck+=1;st=await s.ev("L.st()");print('!! 卡住',r,J({x:st.get(x) for x in('t','z','i','p','tr','q','me','at','gap','trip','bat','ctx','ctl','mode','hp','tgt')}));await s.pic('卡住%d'%bad)
                if bad>=4:return 'stuck'
                await s.unstick(bad,st)
        return 'wall'
    async def other(s,st):
        if st['scr']=='menu':await s.ev("closeMenu(),1");return 1
        if st['scr'] in('world','region'):await s.ev(st['scr']=='world' and "WorldAtlas.close(),1" or "RegionAtlas.close(),1");return 1
        return 0
    async def unstick(s,n,st):
        if n==1:await s.ev("L.tapTrack()")
        elif n==2:await s.ev(E("if(G.pine){const d=G.pine,q=d.story.info(),a=dFocus(q.zone,q.at);if(q.zone===d.zone&&a){const p=DT.snap(d.zone,a.x+8,a.y+6);G.player.x=G.player.px=p.x*d.K;G.player.y=G.player.py=p.y*d.KY;d.stop()}}else if(G.ql){const t=QStory.target();if(t){const p=QGeo.snap(t.pt.x+30,t.pt.y+20,G.ql.sub);G.player.x=G.player.px=p.x;G.player.y=G.player.py=p.y;QL.cancel()}}return 1"));print('   挪过去了')
        else:await s.ev("G.pine?(G.pine.stop(),1):(QL.cancel(),1)")
    async def out(s,name,cols=3,w=600,per=12):
        for k in range(0,len(s.imgs),per):sheet(s.imgs[k:k+per],'%s_%s_%02d'%(s.tag,name,k//per+1),cols,w,q=74)
        for i in s.imgs:
            try:os.remove(os.path.join(OUT,i+'.jpg'))
            except OSError:pass
        s.imgs=[]
        print('##BAD',J(s.bad));print('##LOG',J(getattr(s,'oldlog',[])+(await s.ev("L.log"))));print('##ROWS',J(s.rows));print('##ERR',J(s.g.errors[:20]),J(await s.ev("khFaults().slice(0,5)")))
async def newchar(g,fac='seal',sex='male',cls='mage',name='阿试',pics=None):
    """首页一路真点：开始游戏 → 建角色 → 选阵营、性别、职业、起名 → 创建"""
    async def tap(sel):
        await asyncio.sleep(.2);r=await g.ev(E("const b=document.querySelector(%s);if(!b)return null;const r=b.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2,r.width,r.height]"%J(sel)))
        if not r or isinstance(r,dict):print('没找到',sel,r);return
        await g.tap(r[0],r[1]);await asyncio.sleep(.25);return r
    P=pics or (lambda n:asyncio.sleep(0))
    await P('首页');await tap('#khGo');await P('点开始游戏')
    if await g.ev("SCREEN")=='title':await tap('#tgo')
    await P('建角色页')
    await tap('#cfac [data-k="%s"]'%fac);await tap('#csex [data-k="%s"]'%sex);await tap('#ccls [data-k="%s"]'%cls)
    await g.ev(E("document.querySelector('#cname').value=%s;return 1"%J(name)));await P('选好_%s_%s_%s'%(fac,sex,cls))
    await tap('#cok');return await g.ev("[SCREEN,CH&&CH.name,G&&G.pine&&G.pine.zone]")
