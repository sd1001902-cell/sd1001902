// 用法：node tests/jan01-meet-screen.cjs index.html [截图目录] [--before]
// 独立浏览器临时档，拦截全部请求，不读真人角色，不连接游戏服务。
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const file=path.resolve(process.argv[2]||'index.html'),root=path.dirname(file);
const before=process.argv.includes('--before'),out=process.argv[3]&&!process.argv[3].startsWith('--')?path.resolve(process.argv[3],before?'before':'after'):null;
if(out)fs.mkdirSync(out,{recursive:true});
const base='http://127.0.0.1:18759/';
function fixture(){
  const t=Date.UTC(2026,11,29);
  window.openParty=kind=>{
    if(!window.tempParty){
      Date.now=()=>t;Math.random=MRND=mkRng(50136);SND_ON=false;SAVE.set.snd=0;
      const ch=newChar('seal','human','warlock','毒死你');ch.lv=40;ch.qd={q1:1,q11:1};ch.gold=500;
      ch.keystone={dg:'xuangong',lv:19,wk:weekKey(t)};
      if(SAVE.chars.length||!addChar(ch))throw Error('需要空白临时档');
      CH=ch;G=null;
      const w=socWorld();
      const member=(n,c,job='dps',orange=false)=>{
        const sp=TREE[c].findIndex(x=>x.n===job||(x.role||'dps')===job);
        if(sp<0)throw Error(c+job);
        const m={n,c,r:'human',sp,x:.8,o:0,src:'gen',rep:'靠谱'};
        if(orange){
          const pool=w.P.filter(p=>p.f===ch.fac&&p.c===c);
          const p=pool.find(socGuildOf)||pool[0];
          p.n=n;p.kit={...khBotStarter(p,40),lv:40,path:{runs:30,best:20,core:3,common:3}};
          Object.assign(m,{id:p.i,r:p.r,src:'world'});
        }
        return m;
      };
      const tank=member('老吴哥','warrior','tank',true),pal=member('一刀','paladin','tank',true),
        heal=member('团子队长','priest','heal'),mage=member('夜川','mage','雷'),dps=member('云灯','paladin');
      ch.crewMem={'老吴哥':{n:2},'夜川':{n:14}};
      ch.meetStone={'5_0':[tank,heal,null,dps,mage],ks_0:[pal,heal,null,dps,mage],
        '10_0':[tank,pal,heal,member('弓手','paladin','heal'),null,member('Lucky','mage'),member('不加班的包子','rogue'),mage,dps,member('兔子本尊','hunter')]};
      window.tempParty=true;
    }
    CH.khHeroWeek={wk:weekKey(t),done:kind==='raid'?raidBosses('night'):[]};
    const key=kind==='key'||kind==='chest';
    if(kind==='chest'){
      CH.keystone={dg:'ruins',lv:20,wk:weekKey(t)};
      CH.ksChest={lv:20,wk:weekKey(t)-7};CH.ksWeekBest={lv:20,wk:weekKey(t)};
      const p=SAVE.soc.P[CH.meetStone.ks_0[0].id];
      p.n=CH.meetStone.ks_0[0].n='不加班的包子';
      CH.crewMem[p.n]={n:99,ksm:Object.fromEntries(ksAffixes(20).map(id=>['ruins_'+id,12]))};
    }
    const map=kind==='five'?'tiangui':key?'ruins':kind==='spire'?'tianqing':kind==='prison'?'youdu':'night';
    if(kind==='spire')CH.raid={wk:weekKey(t),done:raidBosses(map).slice(0,1)};
    MEET.open(map,()=>{},null,kind==='raid'||kind==='early',key?'ks':'');
  };
}
const html=fs.readFileSync(file,'utf8').replace('/* party05-end */',()=>';('+fixture.toString()+')();/* party05-end */');
async function run(browser,width,height){
  const ctx=await browser.newContext({viewport:{width,height},hasTouch:true,isMobile:true,timezoneId:'UTC',serviceWorkers:'block'});
  try{
    await ctx.route('**/*',route=>{
      const url=route.request().url();
      if(!url.startsWith(base))return route.abort();
      if(url===base)return route.fulfill({contentType:'text/html;charset=utf-8',body:html});
      const asset=path.resolve(root,'.'+decodeURIComponent(new URL(url).pathname));
      return asset.startsWith(root+path.sep)&&fs.statSync(asset,{throwIfNoEntry:false})?.isFile()?route.fulfill({path:asset}):route.abort();
    });
    const page=await ctx.newPage(),errors=[];
    page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
    page.setDefaultTimeout(4000);
    await page.goto(base,{waitUntil:'domcontentloaded'});
    const act=(a,v)=>page.locator('#s-meet [data-ms-act="'+a+'"][data-v="'+v+'"]');
    for(const kind of ['five','raid','key','early','spire','prison','chest']){
      const key=kind==='key'||kind==='chest';
      await page.evaluate(k=>window.openParty(k),kind);
      await act(key?'kssel':'row',key?'m0':kind==='five'?'4':'0').tap();
      await page.waitForTimeout(150);
      const label=width+'-'+kind;
      const info=await page.locator('.ms-info').evaluate(el=>{
        const issues=[];
        for(const s of ['.ms-info','.ms-about','.ks-read','.ms-kshead>div>*','.ms-trait','.ms-oranges','.ms-record','.ms-spec','.ms-note','.ms-action','.ms-gear','.ks-xp','.ms-bar','.ms-dg','.ms-kskey>b','.ms-ksstat','.ks-record-btn small','.ms-foot','.ms-info button','.ms-foot small','.ms-row>span>small','.ms-gear button span','.ms-bar button','.ms-filter button']){
          for(const e of document.querySelectorAll('#s-meet '+s)){
            if(e.clientHeight&&(e.scrollWidth>e.clientWidth+1||e.scrollHeight>e.clientHeight+1))
              issues.push([s,e.scrollWidth-e.clientWidth,e.scrollHeight-e.clientHeight,e.textContent.slice(0,25)]);
          }
        }
        const gear=Array.from(el.querySelectorAll('.ms-gear button'));
        for(const e of gear){
          const r=e.getBoundingClientRect();
          for(const y of [.1,.5,.9])if(!e.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height*y))){
            issues.push(['挡装备',e.title]);break;
          }
        }
        const slots=Array.from(el.querySelectorAll('.ms-gear>*'));
        for(const row of [slots.slice(0,7),slots.slice(7)]){
          if(row.length!==7||new Set(row.map(s=>s.offsetTop)).size!==1)issues.push(['装备行错位']);
        }
        if(slots.length!==14||slots[7].offsetTop<=slots[0].offsetTop)issues.push(['装备栏未分两排']);
        return {text:el.innerText.replaceAll('\n',' '),gear:gear.length,issues};
      });
      console.log(label,info.gear,JSON.stringify(info.issues),width===844?info.text:'');
      if(out&&[568,844].includes(width))await page.screenshot({path:path.join(out,label+'.png')});
      if(!before){
        assert.equal(info.gear,14);
        assert.deepEqual(info.issues,[],label);
        assert.ok(info.text.includes(kind==='chest'?'不加班的包子':key?'一刀':kind==='five'?'夜川':'老吴哥'));
        if(kind!=='five')assert.equal(info.text.match(/3阶/g)?.length,2);
        if(key)assert.match(info.text,/拉怪 · (稳健|均衡|激进)型/);
        if(key)assert.equal(await page.locator('.ks-xp').evaluate(e=>e.offsetHeight<=32),true,'熟练度应在同一行');
        if(kind==='chest')assert.equal(await page.locator('.ms-kskey>b').innerText(),'星陨遗迹 20 层');
        if([568,844,390].includes(width)&&['five','raid','key','spire'].includes(kind)){
          const gear=page.locator('.ms-gear button');
          for(let i=0;i<info.gear;i++){
            const b=gear.nth(i),title=await b.getAttribute('title');
            await b.tap();
            assert.equal(await page.locator(key?'.ks-bio .ksq':'.ms-desc').textContent(),title);
          }
        }
        const screen=page.locator('#s-meet');
        if([568,844,390].includes(width)){
          await screen.locator('.ms-tale').tap();
          await screen.locator('.ms-story header button').tap();
          assert.equal(await screen.locator('.ms-mask').count(),0);
          if(kind==='five'||kind==='raid'){
            await act('replace','').tap();
            await screen.locator('.ms-list .ms-row').first().tap();
            assert.equal(await screen.locator('.ms-info .ms-spec button').count(),3);
            assert.equal(await screen.locator('.ms-gear>*').count(),14);
            await act('modal','class').tap();
            await screen.locator('.ms-mask header button').last().tap();
          }
        }
        if(kind==='key'){
          await act('kstab','visitors').tap();
          await screen.locator('.ms-list .ms-row').first().tap();
          assert.equal(await screen.locator('.ms-gear button').count(),14);
          await act('kstab','find').tap();
          const col=()=>page.locator('.ms-body').evaluate(el=>Array.from(el.children,e=>e.offsetLeft));
          const x=await col();
          assert.ok(x[0]<x[1]&&x[1]<x[2]);
          const first=page.locator('.ms-list .ms-row').first();
          if(await first.count()){await first.tap();assert.deepEqual(await col(),x)}
        }
      }
    }
    assert.deepEqual(errors,[]);
  }finally{await ctx.close()}
}
(async()=>{
  const browser=await chromium.launch({channel:process.env.KH_BROWSER||'msedge',headless:true,args:['--mute-audio','--disable-background-networking']});
  try{
    for(const size of [[844,390],[568,320],[390,770],[1024,768],[594,320],[681,320],[390,844],[667,375]])await run(browser,...size);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
