# 苹果内核和 Chrome 并排走同一套页面：pair.py 宽 高 段 [dpr] [只用哪个内核 k/c/kc]
import kh
from lib2 import *
import u as U, segs_ui1 as S1, segs_ui1b as S2, traceback
from PIL import ImageChops
A=sys.argv[1:];W,H,SEG=int(A[0]),int(A[1]),A[2];DPR=float(A[3]) if len(A)>3 else 2;ENGS=A[4] if len(A)>4 else 'kc'
# 各机型安全边（横放）。单位是网页像素
SAFE={(1180,820):(0,0,20),(1180,796):(0,0,20),(1133,744):(0,0,20),(1366,1024):(0,0,20),(1024,768):(0,0,0),(852,393):(59,59,21),(956,440):(62,62,21),(844,390):(47,47,21),(667,375):(0,0,0)}
L,R,B=SAFE.get((W,H),(0,0,0));kh.SAFECSS='#probe{padding:0px %dpx %dpx %dpx !important}'%(R,B,L)
# 每个网页像素多少毫米：iPad 264ppi 两倍屏 = 132 像素一英寸；mini 和 SE 163；新 iPhone 153
MM={1180:25.4/132,1366:25.4/132,1024:25.4/132,1133:25.4/163,667:25.4/163,852:25.4/153.3,844:25.4/153.3,956:25.4/153.3}.get(W,.18)
IPADUA='Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15'
RES={};T0=time.time()
# 网页里每张图、每块小画布：画的时候有多少像素，摆出来要多少像素（按两倍屏、三倍屏算）。小于 1 就是放大了看，会糊
IMGS=r"""()=>{const out=[],seen={};const root=document;for(const e of root.querySelectorAll('.scr.on canvas,.scr.on img,.kc-cover img')){const r=e.getBoundingClientRect();if(r.width<8||r.height<8||e.id==='cv')continue;const s=getComputedStyle(e);if(s.visibility==='hidden')continue;if(r.right<0||r.bottom<0||r.x>innerWidth||r.y>innerHeight)continue;
 const nw=e.naturalWidth||e.width,nh=e.naturalHeight||e.height;let k=nw/r.width;if(s.objectFit==='contain')k=Math.max(nw/r.width,nh/r.height);else k=Math.min(nw/r.width,nh/r.height);
 const key=(e.id||e.className||e.parentElement.className||e.parentElement.tagName).toString().slice(0,26)+' '+nw+'×'+nh+' 摆成 '+Math.round(r.width)+'×'+Math.round(r.height);if(!seen[key]){seen[key]=1;out.push([key,+k.toFixed(2)])}}
 for(const e of root.querySelectorAll('.scr.on *')){const s=getComputedStyle(e),m=/url\(["']?([^"')]+)/.exec(s.backgroundImage||'');if(!m)continue;const r=e.getBoundingClientRect();if(r.width<8)continue;const key='背景 '+m[1].split('/').pop().slice(0,30)+' 摆成 '+Math.round(r.width)+'×'+Math.round(r.height)+' '+s.backgroundSize;if(!seen[key]){seen[key]=1;out.push([key,-1])}}
 return out.sort((a,b)=>a[1]-b[1]).slice(0,40)}"""
# 面板占屏幕多少、内容占面板多少
FILL=r"""()=>{const s=document.querySelector('.scr.on');if(!s)return null;const p=s.querySelector('.pop,.kh-vault,.ssBox')||s.firstElementChild||s;const r=p.getBoundingClientRect();let b=0,R=0;for(const e of s.querySelectorAll('button,canvas,img,p,span,b,small,input,li,td')){const q=e.getBoundingClientRect();if(q.width<2||q.height<2||q.bottom>innerHeight+2)continue;b=Math.max(b,q.bottom);R=Math.max(R,q.right)}return {面板:[Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)],占屏:+(r.width*r.height/innerWidth/innerHeight).toFixed(2),内容到底:Math.round(b),底下空:Math.round(r.bottom-b),scroll:[...s.querySelectorAll('*')].filter(e=>e.scrollHeight>e.clientHeight+6&&/auto|scroll/.test(getComputedStyle(e).overflowY)&&e.clientHeight>20).map(e=>[(e.id||e.className).toString().slice(0,20),e.clientHeight,e.scrollHeight]).slice(0,6)}}"""
async def P(g,name,full=False):
    await asyncio.sleep(.3)
    try:
        await g.shot(g.eng+'_'+name,90);a=await g.pg.evaluate(U.AUD,{'safe':[L,R,B] if (L or B) else None});a['sig']=await g.pg.evaluate(U.SIG);a['img']=await g.pg.evaluate(IMGS);a['fill']=await g.pg.evaluate(FILL)
    except Exception as e:print('体检失败',g.eng,name,str(e)[:160]);return {}
    a['name']=name;a['t']=round(time.time()-T0,1);RES.setdefault(name,{})[g.eng]=a;return a
S1.P=P;S2.P=P
TABS=".scr.on .tab,.scr.on [data-jtab],.scr.on [data-kj-tab],.scr.on .ms-kind button,.scr.on .ao-nav button,.scr.on .ssTabs button,.pineModal:not([hidden]) .ssTabs button,.scr.on [data-book],.scr.on .kmg-page [data-tab],.scr.on .jColumns nav button"
async def tabs(g,name,mx=8,sel=TABS):
    n=await g.pg.evaluate("s=>[...document.querySelectorAll(s)].filter(e=>{const r=e.getBoundingClientRect();return r.width>1&&r.height>1}).map(e=>(e.innerText||e.getAttribute('aria-label')||'').replace(/\\s+/g,'').slice(0,8))",sel)
    for i in range(1,min(mx,len(n))):
        await g.pg.evaluate("([s,i])=>{const L=[...document.querySelectorAll(s)].filter(e=>{const r=e.getBoundingClientRect();return r.width>1&&r.height>1});L[i]&&L[i].click()}",[sel,i]);await asyncio.sleep(.35);await P(g,'%s_%d'%(name,i))
    return n
async def root(g,k,op=None,mx=8,wait=.7):
    r=await g.ev(E("G=null;SOCU.gv='';UI_T=-1e9;eval(%s);UI_T=-1e9;return SCREEN"%J(op or ROOTS[k])));await asyncio.sleep(wait);await P(g,'r_'+k);t=await tabs(g,'r_'+k,mx);print(g.eng,k,r,t)
# —— 各段 ——
async def seg_home(g):
    # iPad 上的 Safari 自称 Macintosh，看它给不给「添加到主屏幕」的提示
    print(g.eng,'UA',await g.ev("[navigator.userAgent,navigator.maxTouchPoints,navigator.standalone,devicePixelRatio,!!window.wakeLock,!!navigator.wakeLock,!!navigator.serviceWorker,typeof CompressionStream,!!navigator.storage]"),'提示藏着',await g.ev("$('#khAddHome').hidden"))
    await S1.seg_home(g)
async def seg_title(g):await S1.seg_title(g)
async def seg_menu(g):
    await g.ev(E("const ch=CH;"+U.RICH+"saveGame();return ch.bag.length"));await city(g);await asyncio.sleep(1);await P(g,'city')
    for t in ['char','bag','skill','tal','quest','set']:
        await g.ev("openMenu('%s')"%t);await asyncio.sleep(.4);await P(g,'m_'+t)
    await g.ev("openMenu('char')");await U.click(g,'[data-khslot=weapon]');await P(g,'char_weapon');await U.click(g,'[data-khf=stats]');await P(g,'pop_stats');await U.click(g,'#pbtns button')
    await g.ev("openMenu('bag')");await U.click(g,'[data-khbag="3"]');await P(g,'bag_i3');await U.click(g,'[data-khf=try]');await P(g,'pop_try')
    await g.ev("openMenu('tal')");await U.click(g,'[data-khread="1"]');await P(g,'talread');await U.click(g,'[data-khread="0"]');await U.click(g,'.tcard',i=1);await P(g,'tal_other');await U.click(g,'.tn',i=2);await P(g,'tal_node')
    await g.ev("openMenu('skill')");await U.click(g,'.whc[data-slot="2"]');await P(g,'skill_slot')
    await g.ev("openMenu('set')");await U.click(g,'#khmix');await P(g,'pop_mix');await U.click(g,'.khTools button','试听',wait=.6);await P(g,'pop_library')
    await g.ev("openMenu('set')");await U.click(g,'#stut');await P(g,'tut');await g.ev("openMenu('set')");await U.click(g,'#khGiftMenu');await P(g,'pop_gift')
    await g.ev("(()=>{closeMenu();toast('背包满了，先腾一格再换上核心橙装「示例」');return 1})()");await P(g,'toast')
    await g.ev("showIdle({h:9.4,added:12345,total:23456,cap:23456},()=>uiShow(''))");await P(g,'pop_idle')
async def seg_gear(g):
    r=await rich(g,2);print(g.eng,'造号',J(r)[:160])
    for k in ('sets','coll','dress','vanity','mount','shop','kun','stash','diary','honor','chest'):
        try:await root(g,k,mx=7 if k in('coll','diary') else 5,wait=1)
        except Exception as e:print(g.eng,k,'出错',repr(e)[:200])
    await city(g);await g.ev("openMenu('char')");await g.ev("khLegendBook(khFitBack)");await asyncio.sleep(.8);await P(g,'legend')
async def seg_soc(g):
    r=await rich(g,4);print(g.eng,'造号',J(r)[:160])
    for k in ('chatw','guild','pals','arena','bg'):
        try:await root(g,k,mx=9)
        except Exception as e:print(g.eng,k,'出错',repr(e)[:200])
    await city(g);await g.ev("khBondsOpen(null,'saga')");await asyncio.sleep(.8);await P(g,'saga')
async def seg_stone(g):
    r=await rich(g,1)
    for k in ('five','raid','night','kskey','ksfind','dgpick'):
        try:await root(g,k,mx=5)
        except Exception as e:print(g.eng,k,'出错',repr(e)[:200])
    await g.ev(E("G=null;eval(%s);return 1"%J(ROOTS['raid'])));await asyncio.sleep(.5);await g.ev("document.querySelector('#s-meet .ms-free')&&document.querySelector('#s-meet .ms-free').click()");await P(g,'stone_pick');await g.ev("__hit&&1");await g.pg.evaluate("()=>{const r=document.querySelector('#s-meet .ms-list .ms-row');r&&r.click()}");await P(g,'stone_pick2')
async def seg_npc(g):await S2.seg_npc(g)
async def seg_world(g):await S2.seg_world(g)
async def seg_legend(g):await S2.seg_legend(g)
async def seg_five(g):await S2.seg_five(g)
async def seg_pops(g):await S1.seg_pops(g)
async def seg_new(g):await S1.seg_new(g)
async def seg_sheets(g):await S2.seg_sheets(g)
async def seg_dgset(g):await S1.seg_dgset(g)
async def run(eng):
    ch=SEG not in ('home','new','title');g=None
    try:
        g=await boot('mage',0,'T3',40,w=W,h=H,engine='webkit' if eng=='k' else 'chrome',char=ch,safe=bool(L or B),dpr=DPR);g.eng=eng;await g.ev(CRAWL);print(eng,'开好',round(time.time()-T0,1),flush=True)
        await globals()['seg_'+SEG](g)
    except Exception:
        traceback.print_exc()
        if g:
            try:await g.shot(eng+'_zz_err')
            except Exception:pass
    if g:
        try:
            f=await g.ev("khFaults().map(r=>[r.where,r.n,r.at,r.boss,r.text.slice(0,300)])")
            print('报错',eng,J(g.errors[:8])[:1500],J(f)[:1200])
        except Exception as e:print(eng,'取报错失败',e)
        await bye(g)
    print(eng,'完',round(time.time()-T0,1),flush=True)
def diff():      # 两张图并排，算差多少
    F=font(18);rows=[]
    for n,a in RES.items():
        pk,pc=[os.path.join(OUT,e+'_'+n+'.jpg') for e in 'kc'];ok=[p for p in (pk,pc) if os.path.exists(p)]
        if not ok:continue
        ims=[Image.open(p).convert('RGB') for p in ok];d=0;big=0
        if len(ims)==2 and ims[0].size==ims[1].size:
            s=[i.resize((W//2,H//2),Image.BOX) for i in ims];x=ImageChops.difference(*s).convert('L');h=x.histogram();tot=sum(h);d=round(sum(i*v for i,v in enumerate(h))/tot,2);big=round(100*sum(h[40:])/tot,2)
        mv=[]
        if 'k' in a and 'c' in a:
            c={}
            for t in a['c'].get('texts',[]):c.setdefault(t[0],[]).append(t)
            for t in a['k'].get('texts',[]):
                q=c.get(t[0])
                if q:
                    o=q.pop(0)
                    if abs(o[1]-t[1])>5 or abs(o[2]-t[2])>5 or abs(o[3]-t[3])>8:mv.append([t[0],t[1:5],o[1:5]])
        w=760;hh=int(H*w/W);S=Image.new('RGB',(w*len(ims)+4*(len(ims)-1),hh+24),'#111');D=ImageDraw.Draw(S)
        for i,im in enumerate(ims):S.paste(im.resize((w,hh),Image.LANCZOS),(i*(w+4),24))
        D.text((4,0),'%s %dx%d  左=苹果内核 右=Chrome  平均差%.2f 明显不同%.2f%%'%(n,W,H,d,big) if len(ims)==2 else '%s %dx%d %s'%(n,W,H,ENGS),font=F,fill='#ffe08a');S.save(os.path.join(OUT,'P_%s.jpg'%n),quality=78);rows.append([big,d,n,mv[:6]])
        for p in ok:os.remove(p)
    rows.sort(reverse=True,key=lambda r:r[0])
    for r in rows:print('差',r[0],r[1],r[2],J(r[3])[:500] if r[3] else '')
async def main():
    await asyncio.gather(*[run(e) for e in ENGS]);diff()
    for n,a in RES.items():
        z=a.get('k') or a.get('c');print('##',n,'|',z['sig']['scr'],'|',z['sig']['title'].replace('\n',' ')[:30],'| 按钮',z['btn'],'字',z['chars'],'| 面板',J(z.get('fill'))[:330])
        for e in ENGS:
            q=a.get(e)
            if not q:continue
            for k,t in (('over','叠'),('cov','盖'),('off','出屏'),('cut','截'),('notch','安全边')):
                if q.get(k):print('   ',e,t,J(q[k][:10])[:600])
        sm=[b for b in z['btns'] if not b[5] and min(b[3],b[4])*MM<6.5]
        if sm:print('    小于6.5毫米',J([[b[0],round(b[3]*MM,1),round(b[4]*MM,1)] for b in sm[:12]])[:500])
        im=[i for i in z.get('img',[]) if 0<i[1]<1.3]
        if im:print('    图不够清楚(一个网页像素配几个图像素，平板要2)',J(im[:9])[:700])
    json.dump(RES,open(os.path.join(OUT,'res_%s_%d.json'%(SEG,W)),'w'),ensure_ascii=False);print('用时',round(time.time()-T0))
asyncio.run(main())
