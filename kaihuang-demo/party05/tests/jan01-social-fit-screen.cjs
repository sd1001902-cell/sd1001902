// 用法：node tests/jan01-social-fit-screen.cjs index.html [截图目录] [--before]
// 独立浏览器临时档，拦截全部请求，不读真人角色，不连接游戏服务。
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const file=path.resolve(process.argv[2]||'index.html'),root=path.dirname(file);
const before=process.argv.includes('--before'),out=process.argv[3]&&!process.argv[3].startsWith('--')?path.resolve(process.argv[3],before?'before':'after'):null;
if(out)fs.mkdirSync(out,{recursive:true});
const base='http://127.0.0.1:18770/';
function setup(){
 Date.now=()=>new Date(2027,0,6,20,30).getTime();Math.random=MRND=mkRng(31301);SND_ON=false;SAVE.set.snd=0;
 const ch=newChar('star','zhong','mage','下班后一起开荒');ch.lv=LV_CAP;ch.gold=300;ch.qd.q11=1;eachSkillBar(ch,lvLearn);addChar(ch);CH=ch;
 const W=socWorld(),t=socNow();CH.keystone={dg:'xuangong',lv:5,wk:weekKey(t)};
 const picks=ksOnline(W,t).map(a=>a.p).filter(p=>p.f===ch.fac).slice(0,10);
 picks.push(...W.P.filter(p=>p.f===ch.fac&&!socOnline(W,p,t)).slice(0,6));
 for(const p of picks)khRelChange(ch,p,[20,0,0],'meet','一起打过本',t-864e5);
 const [p,q,r]=picks,id=ksLootPick(ch,'',15,()=>.4,'weapon');
 ['不加班的包子','今晚只打一趟','隔壁治疗的猫','回家洗碗去啦'].forEach((n,i)=>picks[i].n=n);
 const m=khLetterSend(ch,p,'刚打出来的，帅不帅？','share','',t-3610e3);m.item=id;m.answer='可以啊，恭喜！';m.state='reply';m.read=true;
 const k=khLetterSend(ch,p,'带我打个 5 层黑水玄宫呗？','help','xuangong',t-1000);k.ks={dg:'xuangong',lv:5,own:true};
 khLetterSend(ch,q,'来一趟星陨遗迹？','invite','ruins',t-300e3);
 khPals();saveGame();G=null;

 window.scene=key=>{
  if(key==='friends'){openSoc('w');khBondsOpen(p.i);return}
  if(key==='chat'){socEnsure();socSay(W,ch.fac,p.i,'黑水玄宫还缺一个人，有想来的吗？',t-64000);socSay(W,ch.fac,q.i,'我可以，刚刚回城。',t-21000);socSay(W,ch.fac,r.i,'带我一个，刚换了【'+ITEM[id].n+'】',t-5000);openSoc('w');return}
  if(key==='guild'){
   const g=ch.guild;
   g.pts=999999;
   const people=[...new Set([...picks,...W.P])].filter(x=>x.f===ch.fac&&!g.app?.list?.some(a=>a.i===x.i));
   for(const x of people.slice(0,guildLimit(g)-1))g.mem.push({i:x.i,j:socDayN(t),t,trust:62});
   socGSay(g,p.i,'今晚一起去星陨遗迹？',t-2000);socGSay(g,q.i,'我来！');openSoc('g');return
  }
  if(key==='vacancy'){ch.guild.mem.pop();buildSoc();return}
  if(key==='worldParty'||key==='guildParty'){
   const chn=key==='worldParty'?'w':'g',g=ch.guild;
   const ids=picks.filter(x=>khChatAvailable(W,x,chn,'ruins',t)).slice(0,4).map(x=>x.i);
   if(ids.length!==4)throw Error('临时队员不足');
   SOC.lfg={owner:ch,chn,guild:chn==='g'?g:null,dg:'ruins',ix:0,ids,roles:['tank','heal','dps','dps'],until:t+100000};
   openSoc(chn);
  }
 };
}
const html=fs.readFileSync(file,'utf8').replace('/* party05-end */',()=>';window.setup=('+setup.toString()+');/* party05-end */');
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
    await page.waitForTimeout(1100);
    await page.evaluate(()=>window.setup());
    const tap=async s=>{await page.locator(s).first().tap();await page.waitForTimeout(140)};
    const named=async txt=>page.getByRole('button',{name:txt,exact:false}).first().tap();
    const issues=[];
    async function shot(id,selectors='',hit=''){
      await page.waitForTimeout(110);
      const flags=await page.evaluate(({selectors,hit})=>{
        const fail=[];
        for(const el of document.querySelectorAll(selectors||'never')){
          if(el.clientHeight&&(el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+1))
            fail.push([el.className||el.tagName,el.innerText.slice(0,18),el.scrollWidth-el.clientWidth,el.scrollHeight-el.clientHeight]);
        }
        if(hit){
          const b=document.querySelector(hit);
          if(!b)fail.push('缺少 '+hit);
          else{
            const r=b.getBoundingClientRect();
            for(const f of [.1,.5,.9])if(!b.contains(document.elementFromPoint(r.left+r.width*f,r.top+r.height*f))){
              fail.push('被盖住 '+hit);break;
            }
          }
        }
        return fail;
      },{selectors,hit});
      if(flags.length)issues.push([id,flags.slice(0,4)]);
      if(out&&([568,844].includes(width)||width===1024&&id==='apps'))
        await page.screenshot({path:path.join(out,width+'-'+id+'.png')});
    }
    const scene=key=>page.evaluate(k=>window.scene(k),key);
    await scene('friends');
    await shot('friends','.kp-name>b,.kp-head button,.kp-name>span,.kp-actions button');
    await tap('.kp-item');assert.match(await page.innerText('#pbody'),/装等/);await tap('#pbtns button');
    await tap('.kp-more');await shot('more','.kp-menu button');await tap('.kp-more');
    await tap('.kp-look');
    await page.locator('[data-kp-scroll=gear]').evaluate(el=>el.scrollTop=el.scrollHeight);
    await shot('friendGear','.kp-gear b,.kp-gear small','.kp-head .kp-look');
    if(!/返回聊天/.test(await page.locator('.kp-head .kp-look').innerText()))issues.push('好友装备页底部无固定返回');
    await named('返回聊天');await named('加好友');await page.fill('.kp-search input','未曾相逢的异乡人');
    await shot('search','.kp-search button');await tap('.kp-search button');await tap('.kp-close');
    await scene('chat');await page.waitForTimeout(320);
    assert(await page.locator('#slog .sit canvas[data-it]').count());
    await page.locator('#slog [data-who]>canvas').last().tap();
    await page.locator('#soc-card .kh-invite-actions').first().waitFor();
    await shot('person','#soc-card .kh-invite-actions button');
    await tap('#soc-card .kh-invite-actions button');
    await page.locator('.sc-list').evaluate(el=>el.scrollTop=el.scrollHeight);
    await shot('memberGear','#soc-card .sc-current>div','#soc-card [data-goback]');
    await tap('#soc-card [data-goback]');await named('@ 对话');
    assert.match(await page.inputValue('#sin'),/^@.+ /);
    await page.fill('#sin','沿河往北走');await tap('#stabs [data-k=g]');await tap('#stabs [data-k=w]');
    assert.equal(await page.inputValue('#sin'),'沿河往北走');await tap('#ssend');
    assert.match(await page.locator('#slog .me').last().innerText(),/沿河往北走/);
    await scene('worldParty');await shot('worldParty','#soc-ready span,#slgo,#ssend','#slgo');
    await tap('#stabs [data-k=g]');await page.fill('#gname','长风与明月');await shot('create','#gmk,.gembs button');await tap('#gmk');
    await scene('guild');await shot('guild','.ghead h3,.gmr b,.gmr .st,.gmr em,.gmr u');
    await scene('guildParty');await shot('guildParty','#soc-ready span,#slgo,#ssend','#slgo');
    await scene('vacancy');
    await tap('#gapp');await shot('apps','.gapp,.gapp .row2 button,.sc-app-desc');
    assert(await page.locator('[data-rej]').count());
    await tap('#gback');await tap('#gauto');await shot('report','.ao-mast button');
    await tap('[data-ao=page][data-v=staff]');await tap('[data-ao=post][data-v=vice]');
    await shot('vice','.ao-members b,.ao-people b,.ao-office button','[data-ao=office]');
    await tap('[data-ao=page][data-v=policy]');await shot('policy','.ao-select button');
    console.log(width+'x'+height,JSON.stringify(issues));
    if(!before)assert.deepEqual(issues,[]);
    assert.deepEqual(errors,[]);
  }finally{await ctx.close()}
}
(async()=>{
  const browser=await chromium.launch({channel:process.env.KH_BROWSER||'msedge',headless:true,args:['--mute-audio','--disable-background-networking']});
  try{
    for(const size of [[568,320],[844,390],[1024,768],[390,770],[390,844],[667,375],[1180,780]])await run(browser,...size);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
