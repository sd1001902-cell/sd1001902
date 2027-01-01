'use strict';
// node tests/warlock-zheng-browser.cjs [截图目录]。独立空档和本地请求，浏览器模拟触摸。
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),base='http://127.0.0.1:18739/',out=process.argv[2];
function fixture(){
  window.wlTest={
    start(low){
      if(SAVE.chars.length)throw Error('需空档');
      SND_ON=false;SAVE.set.snd=0;
      const ch=newChar('seal','human','warlock','试狰');ch.lv=40;khTalTop(ch,1);
      if(!addChar(ch))throw Error('建角失败');
      enterCity();resetPlay();G=newDungeon(charStats(CH),'ruins',37,{});
      G.bar=CH.bar;khMountSync(G,CH);hudLayout();G.ev.length=0;afterStage();hudMeta();
      HUD.joyTip=0;khBeginControls();khSetMode(0);uiShow('');PAUSED=false;
      SAVE.set.quality=low?2:1;khApplyQuality();
      const p=G.player;
      for(const u of G.party)if(u!==p){u.hp=0;u.alive=false}
      for(let i=0;i<2;i++){
        const t=mkMob(G,'wolf',40,p.x+185,p.y-85+95*i,{});
        t.hp=t.hpMax=1e9;t.pow=t.spd=t.aggro=0;t.combat=true;t.stun=300;t.abil=[];
        if(!i)p.target=t.id;
      }
    },
    charge(){G.player.res=7},
    read(){
      const p=G.player;
      const keys=Object.fromEntries(p.sk.map((id,i)=>{
        const b=i===SK_SLOTS?HUD.buff:HUD.btn[i];
        return [id,[b.x*CSSW/LW,b.y*CSSH/LH]];
      }));
      return {fault:KH_FAULT.open?khFaultText():'',keys,cd:p.cds,gcd:p.gcd,low:FX.low,
        beasts:p.wl.beasts.map(b=>b.k).sort().join(),combo:p.wl.combo[0]?.t,t:G.t,live:live()};
    }
  };
}
async function main(){
  if(out)fs.mkdirSync(out,{recursive:true});
  const src=fs.readFileSync(path.join(root,'index.html'),'utf8'),end='/* party05-end */';
  const html=src.replace(end,()=>';('+fixture.toString()+')();\n'+end);
  const browser=await chromium.launch({channel:process.env.KH_BROWSER_CHANNEL||'msedge',headless:true,chromiumSandbox:true,args:['--mute-audio','--disable-gpu']});
  const errors=[];
  try{
    for(const [width,height,low] of [[568,320,true],[844,390,false]]){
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
      const save=async tag=>{if(out)await page.screenshot({path:path.join(out,'zheng-'+width+'-'+tag+'.png')})};
      const read=()=>page.evaluate(()=>wlTest.read());
      const tap=async id=>page.touchscreen.tap(...(await read()).keys[id]);
      const wait=fn=>page.waitForFunction(fn,undefined,{timeout:9000});
      try{
        await page.goto(base);await wait(()=>window.wlTest&&!document.getElementById('load'));
        await page.evaluate(saver=>wlTest.start(saver),low);
        await wait(()=>wlTest.read().live&&wlTest.read().t>.3);
        await tap('wl_zheng');await wait(()=>wlTest.read().cd.wl_zheng>0&&wlTest.read().gcd<=0);
        await tap('wl_bifang');await wait(()=>wlTest.read().cd.wl_bifang>0&&wlTest.read().gcd<=0);
        const state=await read();assert.equal(state.beasts,'bi,qi,zheng');assert.equal(state.low,low);
        await save('beasts');
        // 号令没有冷却。给临时术士补满魄，按合击时间看狰入场。
        await page.evaluate(()=>wlTest.charge());
        await tap('wl_order');await wait(()=>wlTest.read().combo>=.35);
        await save('order');
        await wait(()=>wlTest.read().gcd<=0);
        const final=await read();assert.equal(final.beasts,state.beasts);assert(!final.fault,final.fault);
        console.log(width,height,low?'省电':'正常','三兽同场、号令触控通过');
      }catch(e){await save('error');console.error(errors,await read().catch(()=>null));throw e}
      finally{await ctx.close()}
    }
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
