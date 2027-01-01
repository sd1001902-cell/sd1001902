'use strict';
// node tests/warlock-formation-browser.cjs [截图目录] [index.html]。指定旧入口可按同一流程对照。
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const base='http://127.0.0.1:18740/',out=process.argv[2],here=path.resolve(__dirname,'..');
const entry=path.resolve(process.argv[3]||path.join(here,'index.html'));
function fixture(){
  let wolf,painted={},frame;
  // 只观察实际送去绘制的脚点，战斗判定坐标不反映散开的站位。
  const actor=khWlCanvas.actor;
  khWlCanvas.actor=function(c,g,row,al,z,t){
    if(row.u===g.player&&row.b){
      if(frame!==t){frame=t;painted={}}
      painted[row.b.k]=[row.x-wolf.x,row.y-wolf.y];
    }
    return actor(c,g,row,al,z,t);
  };
  window.wlPack={
    start(low){
      if(SAVE.chars.length)throw Error('需空档');
      SND_ON=false;SAVE.set.snd=0;
      const ch=newChar('seal','human','warlock','试围攻');ch.lv=40;khTalTop(ch,1);
      if(!addChar(ch))throw Error('建角失败');
      enterCity();resetPlay();G=newDungeon(charStats(CH),'ruins',37,{});
      G.bar=CH.bar;khMountSync(G,CH);afterStage();G.ev.length=0;
      const p=G.player;
      G.units=[p];G.party=[p];G.byId={[p.id]:p};G.zones.length=0;
      wolf=mkMob(G,'wolf',40,p.x+150,p.y-100,{});
      Object.assign(wolf,{hp:1e9,hpMax:1e9,pow:0,spd:0,aggro:0,stun:300,combat:true,abil:[],pack:-1});
      p.target=wolf.id;
      hudLayout();hudMeta();HUD.joyTip=0;khBeginControls();khSetMode(0);uiShow('');PAUSED=false;
      SAVE.set.quality=low?2:1;khApplyQuality();
    },
    key(id){
      const b=HUD.btn[G.bar.indexOf(id)];
      if(id==='wl_order')G.player.res=7;
      return [b.x*CSSW/LW,b.y*CSSH/LH];
    },
    read(){
      const p=G.player,s=p.wl,bar=khFoeLast.get(wolf.id);
      return {fault:KH_FAULT.open?khFaultText():'',live:live(),low:FX.low,t:G.t,cd:p.cds,gcd:p.gcd,combo:s.combo[0]?.t,
        locked:s.beasts.length===3&&s.beasts.every(b=>b.tid===wolf.id&&!b.leap),
        bar:bar&&[bar.x*CSSW/LW,bar.top*CSSH/LH],painted};
    }
  };
}
async function main(){
  if(out)fs.mkdirSync(out,{recursive:true});
  const end='/* party05-end */',html=fs.readFileSync(entry,'utf8').replace(end,()=>';('+fixture.toString()+')();\n'+end);
  const browser=await chromium.launch({channel:process.env.KH_BROWSER_CHANNEL||'msedge',headless:true,chromiumSandbox:true,args:['--mute-audio','--disable-gpu']});
  const errors=[];
  try{
    for(const [width,height,low] of [[568,320,true],[844,390,false]]){
      const ctx=await browser.newContext({viewport:{width,height},hasTouch:true,serviceWorkers:'block'});
      await ctx.route('**/*',r=>{
        const url=r.request().url();if(!url.startsWith(base))return r.abort();
        const name=decodeURIComponent(new URL(url).pathname);
        if(name==='/')return r.fulfill({contentType:'text/html;charset=utf-8',body:html});
        // 旧版优先使用同目录资源。仅复制过入口时，地图分片仍可按内容指纹从当前目录取。
        for(const root of new Set([path.dirname(entry),here])){
          const f=path.resolve(root,'.'+name);
          if(f.startsWith(root+path.sep)&&fs.statSync(f,{throwIfNoEntry:false})?.isFile())return r.fulfill({path:f});
        }
        if(name.startsWith('/maps/'))errors.push('缺少地图 '+name);
        return r.abort();
      });
      const page=await ctx.newPage();
      page.on('pageerror',e=>errors.push(e.message));
      const read=()=>page.evaluate(()=>wlPack.read());
      const wait=(fn,arg)=>page.waitForFunction(fn,arg,{timeout:12000});
      const tap=async id=>page.touchscreen.tap(...await page.evaluate(k=>wlPack.key(k),id));
      const save=async tag=>{if(out)await page.screenshot({path:path.join(out,'formation-'+width+'-'+tag+'.png')})};
      const settled=async tag=>{
        await wait(at=>{const s=wlPack.read();return s.t>=at&&s.locked&&s.bar&&s.combo==null},(await read()).t+1.8);
        const s=await read();assert(!s.fault,s.fault);assert.equal(s.low,low);
        assert.equal(Object.keys(s.painted).sort().join(),'bi,qi,zheng');
        assert(s.bar[0]>20&&s.bar[0]<width-20&&s.bar[1]>4&&s.bar[1]<height-10);
        await save(tag);return s.painted;
      };
      try{
        await page.goto(base);await wait(()=>window.wlPack&&!document.getElementById('load'));
        await page.evaluate(v=>wlPack.start(v),low);await wait(()=>wlPack.read().live&&wlPack.read().t>.3);
        for(const id of ['wl_zheng','wl_bifang']){
          await tap(id);await wait(k=>{const s=wlPack.read();return s.cd[k]>0&&s.gcd<=0},id);
        }
        const before=await settled('beasts');
        await tap('wl_order');await wait(()=>wlPack.read().combo>=.38);await save('order');
        await wait(()=>wlPack.read().combo==null);
        const after=await settled('return');
        const drift=Math.max(...Object.keys(after).map(k=>Math.hypot(after[k][0]-before[k][0],after[k][1]-before[k][1])));
        assert(drift<5,'回位偏差 '+drift);
        console.log(width,height,low?'省电':'正常','三兽围攻、号令、回位通过，偏差',drift.toFixed(1),'脚点',JSON.stringify(after,(_,v)=>typeof v==='number'?Math.round(v):v));
      }catch(e){await save('error');console.error(errors,await read().catch(()=>null));throw e}
      finally{await ctx.close()}
    }
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
