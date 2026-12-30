# 自己点的爬虫：crawl.py 入口 状态(old|new) 宽 高 最深 [每组最多点几个]
from u import *
import hashlib
ENT,ST,W,H=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]);DEEP=int(sys.argv[5]);NG=int(sys.argv[6]) if len(sys.argv)>6 else 3
# 别人那一半的页面：只记入口和回得来，不往里钻
STOP=r'^(meet|bonds|soc|guild|arena|bg|chest|trail|collection|friends|dress|wear|vanity)'
JSLIB=r"""(()=>{const C=window.__C={};
C.base=()=>{const cov=[...document.querySelectorAll('.kc-cover,#kh-tab-conflict')];if(cov.length)return cov[cov.length-1];const l=$('#qloading');if(l&&l.classList.contains('on'))return l;const p=document.querySelector('.pineAtlas:not([hidden])');if(p&&p.offsetParent)return p;const s=[...document.querySelectorAll('.scr.on')];const card=document.querySelector('#soc-card');if(card&&card.getBoundingClientRect().width>5)return card;return s.length?s[s.length-1]:$('#s-city')};
C.vis=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>2&&r.height>2&&s.visibility!=='hidden'&&s.display!=='none'&&s.pointerEvents!=='none'};
C.els=()=>{const b=C.base();return [...b.querySelectorAll('button,summary,input,select,[data-k],[role=button],[onclick]')].filter(e=>C.vis(e)&&!(e.parentElement&&e.parentElement.closest('button')))};
C.lab=e=>((e.innerText||'').replace(/\s+/g,' ').trim()||e.getAttribute('aria-label')||e.title||e.id||(e.className||'')+'').slice(0,26);
C.grp=e=>e.tagName+'.'+((e.className||'')+'').split(' ')[0]+'['+Object.keys(e.dataset).sort().join(',')+']'+(e.id?'#'+e.id:'');
C.list=()=>C.els().map((e,i)=>({i,t:C.lab(e),g:C.grp(e),d:!!e.disabled,ds:JSON.stringify(e.dataset).slice(0,80),tag:e.tagName}));
C.sig=()=>{const b=C.base(),t=document.querySelector('#s-pop.on #ptitle');const on=[...b.querySelectorAll('.tab.on,[aria-pressed=true],.tcard.on,.on')].filter(C.vis).slice(0,5).map(e=>(e.innerText||'').replace(/\s+/g,'').replace(/[\d.,%/]+/g,'#').slice(0,10)).join('|');
 const gs=[...new Set(C.els().map(C.grp))].sort().join(';');return SCREEN+'§'+(b.id||b.className)+'§'+(t?t.innerText:'')+'§'+on+'§'+gs};
C.key=()=>{const b=C.base(),t=document.querySelector('#s-pop.on #ptitle');const gs=[...new Set(C.els().map(C.grp))].sort().join(';');const tab=[...b.querySelectorAll('.tab.on,header [aria-pressed=true],#mtabs .on')].filter(C.vis).map(e=>(e.innerText||'').replace(/\s+/g,'')).join('|');return SCREEN+'§'+(b.id||b.className)+'§'+(t?t.innerText:'')+'§'+tab+'§'+gs};
C.fp=()=>{let h=0;const s=SCREEN+$('#ui').innerHTML+document.body.children.length+JSON.stringify(SAVE).length+($('#khToast').classList.contains('visible')?$('#khToast').textContent:'')+SND_ON+JSON.stringify(SAVE.set)+(G?JSON.stringify([G.pine&&!!G.pine.trip,PAUSED]):'');for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return h};
C.snap=JSON.stringify(SAVE);C.cur=SAVE.cur;
C.go=i=>{UI_T=-1e9;const e=C.els()[i];if(!e)return null;const t=C.lab(e);if(e.tagName==='INPUT'&&e.type==='range')return t;e.click();return t};
C.rect=i=>{UI_T=-1e9;const e=C.els()[i];if(!e)return null;const a=e.getBoundingClientRect();if(a.y<0||a.bottom>innerHeight||a.x<0||a.right>innerWidth||e.closest('.scroll,.skr,[style*=overflow]'))e.scrollIntoView({block:'nearest',inline:'nearest'});const r=e.getBoundingClientRect();const x=r.x+r.width/2,y=r.y+r.height/2,t=document.elementFromPoint(x,y);return [x,y,C.lab(e),!!(t&&(t===e||e.contains(t)||t.contains(e))),t?(t.id||t.className||t.tagName)+'':'',Math.round(r.width),Math.round(r.height)]};
return 1})()"""
BACK=r"/^(×|✕|‹|返回|关闭|离开|取消|知道了|继续冒险|继续|不洗了|保留角色|结束试听|稍后|回到)/"
async def restore(g):
    r=await g.ev(E("const C=__C;for(const e of document.querySelectorAll('.kc-cover,#kh-tab-conflict'))e.remove();khLostFocus=false;const S=JSON.parse(C.snap);S.khRev=(SAVE.khRev||0)+1;SAVE=S;CH=SAVE.chars[C.cur]||null;localStorage.setItem(SAVE_KEY,JSON.stringify(SAVE));localStorage.setItem(KH_GUARD_KEY,JSON.stringify(SAVE));khDiskRaw=JSON.stringify(SAVE);SND_ON=false;ITEM_SEL=null;TAL_SEL='';TAL_TREE=-1;KH_TAL_BACK=null;SKP.sel=null;SKP.undo=null;SKP.last=-1;KH_PATH_UI.read=false;MENU_TAB='char';KHS.demo='';UI_T=-1e9;const card=$('#soc-card');if(card)card.classList.remove('on');if(ENTRY0!=='city')return 'x';if(G&&khTownField(G)&&!G.pine.trip){PAUSED=false;ACC=0;syncHero();uiShow('');Capital.refresh();return 1}return 0".replace('ENTRY0',J('city' if ENT not in ('home','title','create','transfer') else ENT))))
    if ENT in ('home','title','create','transfer'):
        await g.ev(E("G=null;CH=null;"+{'home':"khPortalHome()",'title':"SEL=0;toTitle()",'create':"SEL=99;openCreate()",'transfer':"khPortalOpen()"}[ENT]+";return SCREEN"));await asyncio.sleep(.05);return
    if r!=1:await city(g);await asyncio.sleep(.3)
OPEN={'city':"1",'char':"openMenu('char')",'bag':"openMenu('bag')",'skill':"openMenu('skill')",'tal':"openMenu('tal')",'quest':"openMenu('quest')",'set':"openMenu('set')",'home':"1",'title':"1",'create':"1",'transfer':"1",'world':"WorldAtlas.open()",'region':"Journey.localMap()",'saga':"khBondsOpen(null,'saga')",'npc':"Capital.service('market')"}
async def enter(g,path):
    await restore(g);await g.ev(OPEN[ENT]);await asyncio.sleep(.12)
    for (i,t) in path:
        r=await g.ev("__C.go(%d)"%i);await asyncio.sleep(.16)
        if r is None:return False
    return True
async def main():
    t0=time.time();home=ENT in ('home','title','create','transfer')
    g=await boot('mage',0,'T3',40,w=W,h=H,dpr=1.5,safe=W in (844,932),char=ST=='old' or not home)
    if ST=='old':
        await g.ev(E("const ch=CH;"+RICH+"ch.khStash=[{id:ch.bag[0]}];ch.keystone=ch.keystone||null;saveGame();return 1"))
        if home:await g.char('warrior',1,'T1',33,'star','female','阿烈');await g.ev("(()=>{SAVE.cur=0;CH=SAVE.chars[0];saveGame();return 1})()")
    elif not home:
        await g.ev(E("SAVE.chars=[];const c=newChar('seal','human','mage','新人');c.sex='female';addChar(c);CH=c;saveGame();return 1"))
    dlg=[];g.pg.on('dialog',lambda d:(dlg.append([d.type,d.message[:40]]),asyncio.ensure_future(d.dismiss())))
    await g.ev(JSLIB)
    if not home:await city(g);await asyncio.sleep(1)
    await g.ev("(()=>{__C.snap=JSON.stringify(SAVE);return 1})()")
    seen={};Q=[[]];pages=[];edges=[];LIM=float(os.environ.get('KH_LIM','840'))
    while Q and time.time()-t0<LIM:
        path=Q.pop(0)
        if not await enter(g,path):print('重放失败',path);continue
        key=await g.ev("__C.key()")
        if key in seen:continue
        name='%s_p%02d'%(ENT,len(pages));seen[key]=name;s=await scr(g);await asyncio.sleep(.25)
        A=await aud(g,name,q=72);A['path']=[t for _,t in path];A['key']=key;pages.append(A);print('\n# 页',name,'←',' › '.join(t for _,t in path) or '入口');pa(A)
        if re.match(STOP,s or '') or len(path)>=DEEP:
            print('   不再往里点');
            # 只看回不回得来
            continue
        L=await g.ev("__C.list()");cnt=collections.Counter();todo=[]
        for e in L:
            cnt[e['g']]+=1
            if cnt[e['g']]>NG and not e['g'].startswith('BUTTON.btn') and not e['g'].startswith('BUTTON.big'):continue
            if re.search(r'换上新版|#khUpdate',e['t']+e['g']):continue
            todo.append(e)
        for e in todo:
            if time.time()-t0>LIM:print('   时间到，剩下没点',len(todo)-todo.index(e));break
            if e['d']:edges.append([name,e['t'],e['g'],'灰的','',e['ds']]);continue
            if e['tag'] in ('INPUT','SELECT'):edges.append([name,e['t'],e['g'],'输入框','',e['ds']]);continue
            if not await enter(g,path):break
            r=await g.ev("__C.rect(%d)"%e['i'])
            if not r:edges.append([name,e['t'],e['g'],'元素没了','','']);continue
            if not r[3]:edges.append([name,e['t'],e['g'],'被盖住 '+r[4],'','']);continue
            await asyncio.sleep(.15);f0=await g.ev("__C.fp()");n0=len(g.errors)
            await g.tap(r[0],r[1]);await asyncio.sleep(.33)
            f1=await g.ev("__C.fp()");k1=await g.ev("__C.key()");s1=await scr(g);tst=await g.ev("$('#khToast').classList.contains('visible')?$('#khToast').textContent:''")
            eff='换页' if k1!=key else '有反应' if f1!=f0 else '没反应'
            if len(g.errors)>n0:eff+=' 报错'
            to=seen.get(k1,'')
            back=''
            if k1!=key:
                if k1 not in seen:Q.append(path+[(e['i'],e['t'])])
                # 返回键能不能回到原页
                b=await g.ev("(()=>{const L=__C.els();const i=L.findIndex(e=>!e.disabled&&(%s.test(__C.lab(e))||e.id==='mx'||e.id==='nclose'));if(i<0)return null;return __C.rect(i)})()"%BACK)
                if b:
                    await g.ev("(()=>{UI_T=-1e9;return 1})()");await g.tap(b[0],b[1]);await asyncio.sleep(.3);k2=await g.ev("__C.key()");back='「%s」'%b[2]+('回原页' if k2==key else '到 '+(await scr(g))+' '+(await g.ev("(document.querySelector('#s-pop.on #ptitle')||document.querySelector('#mtabs .on')||{}).innerText||''")))
                else:back='没有返回键'
            edges.append([name,e['t'],e['g'],eff,s1+(' '+tst if tst else ''),back])
        print('  点了',len(todo),'个，用时',round(time.time()-t0),'秒，排队',len(Q))
    print('\n=== 边');
    for e in edges:print('  ',' | '.join(str(x) for x in e[:6]))
    print('页',len(pages),'边',len(edges),'没点完的页',len(Q),'弹系统窗',dlg[:8]);await errs(g,'crawl')
    json.dump({'pages':pages,'edges':edges,'left':len(Q),'dlg':dlg},open(os.path.join(OUT,'crawl_%s_%s_%d.json'%(ENT,ST,W)),'w'),ensure_ascii=False);await bye(g)
asyncio.run(main())
