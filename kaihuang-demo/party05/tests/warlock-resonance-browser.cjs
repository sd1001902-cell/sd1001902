'use strict';
// node tests/warlock-resonance-browser.cjs [截图目录]。独立空档和本地请求，浏览器模拟触摸。
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),base='http://127.0.0.1:18738/',out=process.argv[2];
function fixture(){
  window.wlTest={
    start(){
      if(SAVE.chars.length)throw Error('需空档');
      SND_ON=false;SAVE.set.snd=0;
      const ch=newChar('seal','human','warlock','试召');ch.lv=40;khTalTop(ch,1);
      if(!addChar(ch))throw Error('建角失败');
      enterCity();resetPlay();G=newDungeon(charStats(CH),'ruins',37,{});
      G.bar=CH.bar;khMountSync(G,CH);hudLayout();G.ev.length=0;afterStage();hudMeta();
      HUD.joyTip=0;khBeginControls();khSetMode(0);uiShow('');PAUSED=false;
      const p=G.player;
      for(const u of G.party)if(u!==p){u.hp=0;u.alive=false}
      for(let i=0;i<2;i++){
        const t=mkMob(G,'wolf',40,p.x+50*i,p.y-145,{});
        t.hp=t.hpMax=1e9;t.pow=t.spd=t.aggro=0;t.combat=true;t.stun=300;t.abil=[];
        if(!i)p.target=t.id;
      }
    },
    read(){
      const p=G.player,lit=id=>khReady(G,id,p)?.info.name;
      const keys=Object.fromEntries(p.sk.map((id,i)=>{
        const b=i===SK_SLOTS?HUD.buff:HUD.btn[i];
        return [id,[b.x*CSSW/LW,b.y*CSSH/LH]];
      }));
      return {fault:KH_FAULT.open?khFaultText():'',keys,cd:p.cds,choice:lit('wl_zheng'),area:lit('wl_bifang'),
        rush:lit('wl_pounce'),beasts:p.wl.beasts.length,gcd:p.gcd,king:khBurstLeft(G),t:G.t,live:live()};
    }
  };
}
async function main(){
  const src=fs.readFileSync(path.join(root,'index.html'),'utf8'),end='/* party05-end */';
  const html=src.replace(end,()=>';('+fixture.toString()+')();\n'+end);
  const browser=await chromium.launch({channel:process.env.KH_BROWSER_CHANNEL||'msedge',headless:true,chromiumSandbox:true,args:['--mute-audio','--disable-gpu']});
  const errors=[];
  try{
    for(const [width,height,choice] of [[568,320,'wl_zheng'],[844,390,'wl_bifang']]){
      const ctx=await browser.newContext({viewport:{width,height},hasTouch:true,serviceWorkers:'block'});
      await ctx.route('**/*',r=>{
        const href=r.request().url();
        if(!href.startsWith(base))return r.abort();
        const name=new URL(href).pathname;
        if(name==='/')return r.fulfill({contentType:'text/html;charset=utf-8',body:html});
        const f=path.resolve(root,'.'+decodeURIComponent(name));
        return f.startsWith(root+path.sep)&&fs.statSync(f,{throwIfNoEntry:false})?.isFile()?r.fulfill({path:f}):r.abort();
      });
      const page=await ctx.newPage();
      page.on('pageerror',e=>errors.push(e.message));
      const save=async tag=>{if(out)await page.screenshot({path:path.join(out,'wl-'+width+'-'+tag+'.png')})};
      const read=()=>page.evaluate(()=>wlTest.read());
      const tap=async id=>page.touchscreen.tap(...(await read()).keys[id]);
      const wait=fn=>page.waitForFunction(fn,undefined,{timeout:9000});
      try{
        await page.goto(base);await wait(()=>window.wlTest&&!document.getElementById('load'));
        await page.evaluate(()=>wlTest.start());
        await wait(()=>wlTest.read().live&&wlTest.read().t>.3);
        await tap('wl_zheng');await wait(()=>wlTest.read().cd.wl_zheng>0&&wlTest.read().gcd<=0);
        await tap('wl_bifang');await wait(()=>wlTest.read().cd.wl_bifang>0&&wlTest.read().gcd<=0);
        await tap('wl_king');await wait(()=>wlTest.read().king>0);
        await tap('wl_order');await wait(()=>wlTest.read().choice&&wlTest.read().area);
        const before=await read();assert(before.cd[choice]>0);
        await save('choice');await tap(choice);await wait(()=>wlTest.read().rush&&wlTest.read().gcd<=0);
        const after=await read();assert(!after.choice&&!after.area&&after.cd[choice]<before.cd[choice]);
        await save('rush');await tap('wl_pounce');await wait(()=>wlTest.read().cd.wl_pounce>0&&!wlTest.read().rush);
        const final=await read();assert.equal(final.beasts,3);assert(!final.fault,final.fault);
        console.log(width,height,choice,'模拟触控通过');
      }catch(e){await save('error');console.error(errors,await read().catch(()=>null));throw e}
      finally{await ctx.close()}
    }
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
