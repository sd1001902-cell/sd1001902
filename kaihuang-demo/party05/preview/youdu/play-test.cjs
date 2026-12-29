'use strict';
// node preview/youdu/play-test.cjs [--quick | --touch] [--shots 目录] [--file 文件]
// 默认按桌面、触屏分别走完往返。只读 state()，不改坐标、时钟、游戏脚本或任务进度。
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const {pathToFileURL} = require('node:url');
const {setTimeout: delay} = require('node:timers/promises');
const {values: args} = require('node:util').parseArgs({options:{
  quick:{type:'boolean'}, touch:{type:'boolean'}, shots:{type:'string'}, file:{type:'string'}
}});
const file = path.resolve(args.file || path.join(__dirname, 'dist/youdu.html'));
assert.ok(fs.existsSync(file), '请先构建独立试玩 dist/youdu.html');
const {chromium} = require('playwright');
const url = pathToFileURL(file).href+'#cloud';
const shots = args.shots || (!args.quick && fs.mkdtempSync(path.join(os.tmpdir(), 'kh-youdu-')));
if (shots) fs.mkdirSync(shots, {recursive:true});

// 在游戏加载前拦截真实存储。即使游戏自行捕获了异常，事后也能检测到访问尝试。
function guardStorage() {
  const hits = [];
  Object.defineProperty(window, '__storageHits', {get:()=>hits.slice()});
  for (const [target, keys] of [[window, ['localStorage','sessionStorage','indexedDB','caches']],
                              [document, ['cookie']], [navigator, ['storage']]]) {
    for (const key of keys) {
      const block = () => { hits.push(key); throw Error('试玩访问了 ' + key); };
      Object.defineProperty(target, key, {get:block, set:block});
    }
  }
}

async function play(browser, touch) {
  const [width,height] = touch ? [812,375] : [1280,600];
  const scale = Math.min(width/640, height/400);
  const context = await browser.newContext({viewport:{width,height}, hasTouch:touch, isMobile:touch,
    serviceWorkers:'block', offline:true, acceptDownloads:false});
  const errors = [], requests = [];
  await context.route('**/*', route=>{
    const r = route.request();
    if (r.url() === url.split('#')[0] && r.isNavigationRequest()) return route.continue();
    requests.push(r.resourceType());
    return route.abort();
  });
  await context.routeWebSocket('**/*', ws=>{ requests.push('websocket'); return ws.close(); });
  await context.addInitScript(guardStorage);
  const page = await context.newPage();
  page.setDefaultTimeout(6000);
  page.on('pageerror', error=>errors.push(error.message));
  page.on('console', msg=>{ if (msg.type()==='error') errors.push(msg.text().slice(0,200)); });
  const cdp = touch && await context.newCDPSession(page);
  const shot = name=>shots && page.screenshot({path:path.join(shots, width+'-'+name+'.png')});
  const read = ()=>page.evaluate(()=>window.youdu?.state?.());
  let last, phase = '打开独立试玩';
  async function until(label, ok, timeout=6000) {
    phase = label;
    const end = Date.now()+timeout;
    do {
      last = await read();
      assert.deepEqual(errors, []);
      assert.ok(!last?.fault, String(last?.fault));
      if (last && ok(last)) return last;
      await delay(40);
    } while (Date.now()<end);
    assert.fail(label+' 超时');
  }
  // 沿用原版逻辑画布坐标。触摸拖动经 Chrome 输入分发，不向游戏伪造事件。
  const controls = {
    fly:[52*scale,144*scale], guide:[width-166*scale,height-65*scale],
    land:[width-71*scale,height-65*scale], map:[width-90*scale,43*scale]
  };
  const tap = key=>touch ? page.touchscreen.tap(...controls[key]) : page.mouse.click(...controls[key]);
  const fly = ()=>touch ? tap('fly') : page.keyboard.press('f');
  const land = ()=>touch ? tap('land') : page.keyboard.press('Space');
  async function move(dir, joystick=false) {
    const a = await read(), x = 97*scale, y = height-92*scale;
    const finger = (type,dx=0)=>cdp.send('Input.dispatchTouchEvent',{type,
      touchPoints:type==='touchEnd' ? [] : [{x:x+dx*scale,y,id:1}]});
    const key = dir<0 ? 'a' : 'd';
    if (touch) {
      await finger('touchStart'); await finger('touchMove',dir*44);
    } else if (joystick) {
      await page.mouse.move(x,y); await page.mouse.down(); await page.mouse.move(x+dir*44*scale,y);
    } else await page.keyboard.down(key);
    try {
      await until(a.flying?'摇杆接管':'步行', s=>s.flying===a.flying && (s.u-a.u)*dir>8 && (!s.flying || !s.auto));
    } finally {
      if (touch) await finger('touchEnd');
      else if (joystick) await page.mouse.up();
      else await page.keyboard.up(key);
    }
  }
  try {
    await page.goto(url, {waitUntil:'domcontentloaded'});
    const start = await until('湖面就绪', s=>s.zone==='s10' && !s.flying, 20000);
    const near = (s,u,v,r=55)=>Math.hypot(s.u-u,s.v-v)<r;
    assert.equal(start.visits, 0);
    assert.ok(near(start,0,42));
    await shot('01-lake');
    await move(-1);
    await move(1,true);
    await fly();
    await until('跟风起飞', s=>s.flying && s.auto && s.u < -140);
    await move(1,true);
    await until('松手保持手动', s=>s.flying && !s.auto);
    await (touch ? tap('guide') : page.keyboard.press('f'));
    await until('恢复跟风', s=>s.flying && s.auto);
    await until('经过山口', s=>s.flying && s.zone==='s04', 18000);
    await shot('02-pass');
    await until('升流上方', s=>s.flying && s.up && !s.canLand && s.u < -1700, 18000);
    await tap('guide');
    await until('停在云中', s=>s.flying && !s.auto && !s.canLand);
    await land();
    await delay(800); // 原版收翼到落地需 0.52 秒，等待足以暴露误降的时间。
    const blocked = await read();
    assert.ok(blocked.flying && !blocked.canLand, '云中误降');
    assert.equal(blocked.visits,0);
    await shot('03-cloud');
    await tap('guide');
    await until('抵达接篮台', s=>s.flying && s.canLand && near(s,-3180,-430,22), 22000);
    assert.equal(last.visits,0, '未落地就记为到访');
    await shot('04-approach');
    await land();
    await until('收翼落地', s=>!s.flying && s.zone==='s13' && s.visits===1);
    await shot('05-deck');
    await move(-1);
    await move(1,true);
    await fly();
    await until('起飞返程', s=>s.flying && s.auto && s.u > -3000);
    await until('重返湖面', s=>s.canLand && near(s,0,42,22), 40000);
    await land();
    await until('回到冰镜湖', s=>!s.flying && s.zone==='s10' && near(s,0,42));
    assert.equal(last.visits,1);
    await shot('06-return');
    assert.deepEqual(await page.evaluate(()=>window.__storageHits), []);
    assert.deepEqual(requests, []);
    assert.deepEqual(errors, []);
    console.log(width+'×'+height, touch?'模拟触屏':'键鼠', '湖面往返通过，云上到访 1 次，持久存储和联网尝试均为 0');
  } catch (error) {
    console.error(phase, await read().catch(()=>last), {errors,requests});
    if (shots) await shot('failure').catch(()=>{});
    throw error;
  } finally {
    await context.close();
  }
}

(async()=>{
  const browser = await chromium.launch({headless:true,
    ...(process.env.CHROMIUM ? {executablePath:process.env.CHROMIUM} : {channel:'chrome'})});
  try {
    if (shots) console.log('截图目录', path.resolve(shots));
    if (!args.touch) await play(browser,false);
    if (args.touch || !args.quick) await play(browser,true);
  } finally { await browser.close(); }
})().catch(error=>{ console.error(error); process.exitCode=1; });
