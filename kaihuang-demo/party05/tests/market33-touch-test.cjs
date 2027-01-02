'use strict';
// node tests/market33-touch-test.cjs index.html [截图目录]。Playwright + Edge，空存档，拦截全部网络。
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const file=path.resolve(process.argv[2]||'index.html'),dir=process.argv[3],base='http://127.0.0.1:18653/';
const source=fs.readFileSync(path.join(__dirname,'eco-market-test.cjs'),'utf8');
const start=source.indexOf('function fixture(){'),end=source.indexOf('async function browserCheck(');
assert(start>0&&end>start);
const marker='/* party05-end */',html=fs.readFileSync(file,'utf8');
assert(html.includes(marker));
// 一轮随机行情有时只有三张图纸，补足临时角色的图纸库存，从出售页验证长列表。
const fixture=source.slice(start,end).replace('enterCity();',`
      const plans=khEco.get('plans');
      if(!khEco.tx(CH,d=>Object.keys(plans.catalog).slice(0,18).every(k=>plans.change(d,k,1))))throw Error('图纸准备失败');
      enterCity();`);
const entry=html.replace(marker,()=>';('+fixture+')();'+marker);
async function exercise(browser,width,height){
  const rotated=height>width,scale=Math.min(Math.min(width,height)/400,Math.max(width,height)/640);
  const ctx=await browser.newContext({viewport:{width,height},hasTouch:true,serviceWorkers:'block'});
  try{
    await ctx.route('**/*',r=>{
      const url=r.request().url();
      if(!url.startsWith(base))return r.abort();
      if(url===base)return r.fulfill({contentType:'text/html;charset=utf-8',body:entry});
      const root=path.dirname(file),asset=path.resolve(root,'.'+decodeURIComponent(new URL(url).pathname));
      return asset.startsWith(root+path.sep)&&fs.statSync(asset,{throwIfNoEntry:false})?.isFile()?r.fulfill({path:asset}):r.abort()
    });
    const page=await ctx.newPage(),errors=[];
    page.setDefaultTimeout(6000);
    page.on('pageerror',e=>errors.push(e.message));
    const tap=q=>page.locator(q).tap(),act=k=>tap('[data-act="'+k+'"]');
    const shot=async k=>{if(dir)await page.screenshot({path:path.join(dir,width+'-'+k+'.png')})};
    await page.goto(base);
    await page.evaluate(()=>testMarket.create('seal'));await page.waitForFunction(()=>testMarket.ready());
    await page.evaluate(()=>{testMarket.arrive();testMarket.counter()});
    await page.waitForTimeout(190);await tap('[data-kheco="market"]');
    await page.waitForTimeout(200);
    const list=page.locator('#mkRows'),market=page.locator('#khMarket'),mask=page.locator('.mkShade');
    assert.equal(await market.locator('select').count(),0);
    const session=await ctx.newCDPSession(page);
    const trace=async(type,x,y)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y,id:1}]});
    // 同一种货合成一行后，没点开的行记货名，单独一单的行记行号。
    const state=()=>list.evaluate(a=>{
      const b=a.querySelector('[aria-pressed=true]');
      return {top:a.scrollTop,lot:b?.dataset.lot??b?.dataset.pile,goods:b?.closest('.mkPile')?.dataset.goods,
        same:a===window.marketList&&a.firstChild===window.marketFirst}
    });
    const touch=async(n,delta)=>{
      const el=page.locator('.mkLot').nth(n);
      const pt=await el.boundingBox(),x=pt.x+pt.width*.5,y=pt.y+pt.height*.5;
      await trace('touchStart',x,y);
      for(let i=1;i<=8;i++){
        await trace('touchMove',x+(rotated?1:0)*delta*i/8,y-(rotated?0:1)*delta*i/8);
        await page.waitForTimeout(18)
      }
      await trace('touchEnd');await page.waitForTimeout(380)
    };
    // 首次进入可能仍在分帧核账。等第一行行情可见，再比对筛选和滚动前后的只读状态。
    await list.locator('.mkLot').first().waitFor({timeout:30000});
    await shot('browse');
    const disk=await page.evaluate(()=>JSON.stringify(testMarket.state().eco));
    for(const k of ['','raw','gear','plan']){
      if(k==='plan')await tap('[data-tab=sell]');
      await tap('[data-kind="'+k+'"]');
      if(k==='gear')await act('wear');
      await list.evaluate(a=>{window.marketList=a;window.marketFirst=a.firstChild});
      const before=await state();
      assert(await list.evaluate(a=>a.scrollHeight>a.clientHeight+24),'商品太少 '+k);
      await touch(2,78*scale);
      const moved=await state();
      assert(moved.same&&moved.lot===before.lot&&moved.top>20,'上滑失败 '+k+JSON.stringify(moved));
      const pick=await list.evaluate(a=>{
        const r=a.getBoundingClientRect();
        const row=[...a.querySelectorAll('.mkLot')].find(b=>{const p=b.getBoundingClientRect();return p.top>=r.top-1&&p.left>=r.left-1&&p.bottom<=r.bottom+1&&p.right<=r.right+1&&b.getAttribute('aria-pressed')!=='true'});
        return row.dataset.lot??row.dataset.pile
      });
      const pile=!/^\d+$/.test(pick),head=page.locator('[data-pile="'+pick+'"]');
      await tap(pile?'[data-pile="'+pick+'"]':'[data-lot="'+pick+'"]');
      let picked=await state();
      if(pile){
        // 点开后右边换成这种货最便宜的一单。再点一下收起，仍停在这种货上。
        assert(picked.same&&picked.goods===pick,'点开没选中 '+k+JSON.stringify(picked));
        assert.equal(await head.getAttribute('aria-expanded'),'true');
        assert(await page.locator('.mkPile[data-goods="'+pick+'"] .mkSub').count()>1);
        await head.tap();assert.equal(await head.getAttribute('aria-expanded'),'false');
        picked=await state();assert.equal(picked.lot,pick)
      }else assert(picked.same&&picked.lot===pick&&Math.abs(picked.top-moved.top)<2,'点选重绘或跳动 '+k);
      await list.evaluate(a=>{a.scrollTop=0});await touch(1,8);
      assert.equal((await state()).lot,pick,'短拖误选');
      const first=page.locator('#mkRows .mkLot').first();
      await first.tap();
      assert(await first.evaluate(b=>b.getAttribute('aria-pressed')==='true'||b.getAttribute('aria-expanded')==='true'),'拖后首次轻点无效');
      if(await first.getAttribute('aria-expanded')==='true')await first.tap()
    }
    await tap('[data-tab=browse]');await tap('[data-kind=""]');await act('filter');
    assert(await mask.isVisible());
    const fit=()=>mask.evaluate(a=>[...a.querySelectorAll('.mkFields,.mkPicker,.mkGroup button')].every(el=>
      el.scrollHeight<=el.clientHeight+1&&el.scrollWidth<=el.clientWidth+1));
    assert(await fit(),'筛选裁切');await shot('filter');
    const pick=(key,v)=>tap('[data-pick="'+key+'"][data-value="'+v+'"]');
    await pick('job','forge');await pick('tier','2');await act('dismiss');
    assert.equal(await market.locator('.mkSummary').count(),0);
    await act('filter');await pick('job','mine');await pick('sort','unit');
    const n=Number((await mask.locator('[data-act=apply]').innerText()).split('·')[1]);
    await shot('chosen');await act('apply');
    assert.equal(+await list.getAttribute('data-total'),n);
    assert((await list.locator('.mkLot b').allTextContents()).every(t=>t.includes('矿')));
    await act('filter');await act('resetPicker');await act('apply');
    assert.equal(await market.locator('.mkSummary').count(),0);
    await tap('[data-kind=gear]');await act('filter');assert(await fit(),'装备筛选裁切');
    await pick('grade','1');await shot('gear');await act('apply');
    assert.match(await market.locator('.mkSummary').innerText(),/优秀/);
    await act('clear');await tap('[data-tab=sell]');await act('filter');
    assert.equal(await mask.locator('[data-pick=sort]').count(),0);await act('dismiss');
    assert.equal(await page.evaluate(()=>JSON.stringify(testMarket.state().eco)),disk);
    assert.deepEqual(errors,[]);
    console.log(width+'×'+height+' · 四类起滑、短拖防误选、单点保位、筛选布局、取消、计数、重置和只读通过')
  }finally{await ctx.close()}
}
(async()=>{
  if(dir)fs.mkdirSync(dir,{recursive:true});
  const browser=await chromium.launch({channel:process.env.KH_BROWSER_CHANNEL||'msedge',headless:true,args:['--mute-audio','--disable-background-networking']});
  try{for(const [w,h] of [[844,390],[390,844],[568,320],[320,568]])await exercise(browser,w,h)}
  finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
