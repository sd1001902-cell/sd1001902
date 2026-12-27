"""浏览器画面回归。用法 python3 tests/land-art.py ../shots [--browser /path/to/chromium]
需安装 Playwright Python 和 Chromium，先在本地构建游戏。只读 index.html 与 maps。
站位使用相同角色、房间和时间，直接保存游戏画布。测试不进入正式构建，不访问线上服务。
"""
import argparse
import base64
import hashlib
import json
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('out', type=Path)
parser.add_argument('--source', type=Path, default=Path(__file__).resolve().parents[1])
parser.add_argument('--browser')
parser.add_argument('--zones', type=int, nargs='+', choices=range(1,17), default=range(1,17))
args = parser.parse_args()
args.out.mkdir(parents=True,exist_ok=True)
html = (args.source/'index.html').read_bytes()
report = {'sha':hashlib.sha256(html).hexdigest(), 'zones':{}, 'errors':[], 'maps':[]}

fixture = """
window.raqa={
 init(){
   SND_ON=false;SAVE.set.snd=0;SAVE.set.quality=1;
   CH=newChar('star','zhong','hunter','听弦');CH.lv=40;CH.qd.q11=1;
   SAVE.chars=[CH];SAVE.cur=0;CH.eq=khGuildStarter({c:'hunter'},40);khTalTop(CH,0);
   khMountGrant(CH,'jukun');khMountChoose(CH,'jukun');
 },
 force(n){
   for(let i=0;i<n;i++){
     FDT=.08;NOW=6+G.t+i*.08;render(G,1);drawHud(CX,G);
     if(G.big&&(G.khNotice||G.khDuty?.warned||G.khDuty?.wave)&&SCREEN==='play')khObjective(CX,G);
     drawChatHud(CX,G);
   }
 },
 async area(id,iz){
   const n=iz-1,z=(id==='youdu'?ydRooms:RAID_MAP.tianqing.zones)[n];
   raqa.init();
   resetPlay();G=newDungeon(charStats(CH),id,517,{heroic:false,done:raidBosses(id).slice(0,n>>1)});
   G.bar=CH.bar;khMountSync(G,CH);hudLayout();G.ev.length=0;afterStage();hudMeta();HUD.joyTip=0;khBeginControls();uiShow('');
   PAUSED=true;ACC=0;fxReset();khApplyQuality();
   for (const [i,u]of G.party.entries()){
     u.x=u.px=z.x+(i%4-1.5)*70;
     u.y=u.py=z.y+77+Math.floor(i/4)*63;
     u.face=-1.58;clampMap(G,u);u.px=u.x;u.py=u.y;
     if(u.pet)Object.assign(u.pet,{x:u.x,px:u.x,y:u.y,py:u.y})
   }
   G.region=G.map.regions[z.reg-1];if(G.khLand)khLandDistrict(G,true);else G.stage.n=z.n;
   HUD.ctxOn=null;HUD.mapBig=false;raidCtx();raqa.force(5);
   let used,imgs;
   if(G.ydRaid){
    imgs=[...ydPending.values()]; await Promise.all(imgs.map(img=>img.decode()));
    used=ydArt;
   }else{
    used=khVistaBooks.get(G);
    imgs=Object.values(used).map(t=>t.img);await Promise.all(imgs.map(img=>img.decode()));
   }
   await document.fonts.ready;
   raqa.force(10);
   const img=G.ydRaid?ydArt[z.key]:used[z.reg]?.img;
   const boss=G.bossU.find(u=>u.alive&&u.mob===z.boss);
   const top=boss?W2S(boss.x,boss.y)[1]-khBossHeight(boss)*VIEW.z:null;
   return {top,zoom:VIEW.z,id:iz,map:id,title:z.n,key:SCENE.key,ver:document.querySelector('meta[name="kh-ver"]').content,cam:[CAM.x,CAM.y],units:G.party.length,cached: G.ydRaid?ydTiles.size:SCENE.tiles.vista.has(z.id),loaded:Object.keys(used),w:img?.naturalWidth,h:img?.naturalHeight,url:img?.getAttribute('src'),fault:KH_FAULT.open}
 },
 pic(){return CV.toDataURL('image/png').split(',')[1]}
}
"""
marker = b'/* party05-end */'
assert html.count(marker) == 1
page_data = html.replace(marker,fixture.encode())
origin = 'http://127.0.0.1/'

def local(route):
    path = urlsplit(route.request.url).path
    if not route.request.url.startswith(origin):
        route.abort()
    elif path == '/':
        route.fulfill(body=page_data, content_type='text/html; charset=utf-8')
    elif path.startswith('/maps/') and path.endswith('.webp'):
        image = args.source/'maps'/Path(path).name
        if image.exists():
            report['maps'].append(image.name)
            route.fulfill(path=image, content_type='image/webp')
        else:
            report['errors'].append(path)
            route.fulfill(status=404)
    else:
        route.fulfill(status=204)

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=args.browser, args=['--disable-gpu','--disable-dev-shm-usage'])
    page = browser.new_page(viewport={'width':870,'height':400},device_scale_factor=1,
                            is_mobile=True,has_touch=True,service_workers='block')
    page.on('pageerror',lambda error:report['errors'].append(str(error)))
    page.route('**/*',local)
    page.add_init_script("""
      Date.now=()=>1798359926000;
      let seed=921012;
      Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
      const raf=window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame=fn=>fn.name==='frame'?0:raf(fn);
    """)
    try:
        page.goto(origin)
        page.wait_for_function('!!window.raqa')
        for raid in ('tianqing','youdu'):
            for zone in args.zones:
                key = f'{raid}{zone:02}'
                data = page.evaluate('([name,z])=>raqa.area(name,z)',[raid,zone])
                report['zones'][key] = data
                pixels = base64.b64decode(page.evaluate('raqa.pic()'))
                (args.out/(key+'.png')).write_bytes(pixels)
                print(key,data['title'],data['w'],data['h'],data['top'],flush=True)
                if data['fault'] or not data['cached'] or not data.get('w') or data['units'] != 10:
                    report['errors'].append(key+' 加载或队伍异常')
                if data['top'] is not None and data['top'] < 0:
                    report['errors'].append(key+' 首领冠饰超出画幅')
    finally:
        (args.out/'report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
        browser.close()
if report['errors']:
    raise SystemExit(report['errors'])
