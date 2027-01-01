'use strict';
// 可选移动布局回归，需要 playwright 和本机 Chromium。仅内存临时角色，全部 HTTP 由本测试拦截。
const fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright'),assert=require('node:assert/strict');
const file=path.resolve(process.argv[2]||'index.html'),dir=process.argv[3];
function setup(){
  Date.now=()=>new Date(2027,0,6,20,30).getTime();
  SND_ON=false;
  const ch=newChar('star','zhong','mage','云行');ch.lv=LV_CAP;ch.qd.q11=1;
  addChar(ch);CH=ch;const W=socWorld(),t=socNow();
  CH.keystone={dg:'xuangong',lv:5,wk:weekKey(t)};
  const picks=ksOnline(W,t).map(a=>a.p).slice(0,6);
  picks.push(...W.P.filter(p=>p.f===ch.fac&&!socOnline(W,p,t)).slice(0,6));
  for(const p of picks)khRelChange(ch,p,[20,0,0],'meet','一起打过本',t-864e5);
  const [p,q,r]=picks,id=ksLootPick(ch,'',15,()=>.4,'weapon');
  const m=khLetterSend(ch,p,'刚打出来的，帅不帅？','share','',t-3610e3);m.item=id;m.answer='可以啊，恭喜！';m.state='reply';m.read=true;
  const k=khLetterSend(ch,p,'带我打个 5 层黑水玄宫呗？','help','xuangong',t-1000);
  k.ks={dg:'xuangong',lv:5,own:true};
  khLetterSend(ch,q,'来一趟星陨遗迹？','invite','ruins',t-300e3);
  khLetterSend(ch,r,'昨晚 8 层限时过了！','share','',t-3000e3).read=true;
  khPals();saveGame();buildCity();uiShow('city');
  // 可走动主城有现场 G，走主城服务入口，沿用原好友页禁止在战斗中开启的限制。
  if(khTownField(G))Capital.service('friends');else khBondsOpen();
  window.checkFriends=()=>{
    const first=khRel().mail[0];return {i:first.i,read:first.read,unread:khRel().mail.filter(a=>!a.read).length,
      dg:G?.dgId,lv:G?.ks?.lv,team:G?.ks?.team};
  };
  window.checkPages=()=>{
    const list=[];
    const record=id=>list.push($(id).textContent);
    buildCity();record('#s-city');
    openSoc('w');record('#s-soc');socCard(p.i);record('#soc-card');$('#soc-card').classList.remove('on');
    guildNew(CH,'山海会',0,0);openSoc('g');record('#s-soc');
    SOCU.gv='auto';buildSoc();record('#s-soc');
    return list;
  };
}
(async()=>{
  const body=fs.readFileSync(file,'utf8').replace('/* party05-end */',()=> 'window.testPals=('+setup.toString()+');');
  const executablePath=process.env.CHROMIUM||['/usr/bin/chromium',...['ProgramFiles(x86)','ProgramFiles','LOCALAPPDATA']
    .flatMap(k=>process.env[k]?['Microsoft/Edge/Application/msedge.exe','Google/Chrome/Application/chrome.exe'].map(p=>path.join(process.env[k],p)):[])].find(p=>fs.existsSync(p));
  const browser=await chromium.launch({headless:true,executablePath,args:['--disable-background-networking']});
  try{
    if(dir)fs.mkdirSync(dir,{recursive:true});
    for(const [width,height] of [[568,320],[844,390],[667,375],[1180,820]]){
      const page=await browser.newPage({viewport:{width,height},hasTouch:true,serviceWorkers:'block'});
      const errors=[];page.on('pageerror',e=>errors.push(e.message));
      page.on('console',e=>{if(e.type()==='error'&&!e.text().includes('ERR_FAILED'))errors.push(e.text())});
      await page.route('**/*',async r=>{
        const u=new URL(r.request().url());
        if(u.href==='http://friends.test/')return r.fulfill({body,contentType:'text/html;charset=utf-8'});
        const local=path.resolve(path.dirname(file),'.'+u.pathname);
        if(u.hostname==='friends.test'&&local.startsWith(path.dirname(file)+path.sep)&&/\.(png|webp|jpg)$/.test(local)&&fs.existsSync(local))return r.fulfill({path:local});
        return r.abort();
      });
      await page.goto('http://friends.test/');await page.evaluate(()=>window.testPals());
      await page.waitForTimeout(320);
      const inspect=()=>page.evaluate(()=>{
        const $=s=>document.querySelector('#s-bonds '+s),issues=[];
        for(const el of document.querySelectorAll('#s-bonds button,#s-bonds .kp-body,#s-bonds main,#s-bonds .kp-head,#s-bonds footer,#s-bonds .kp-box,#s-bonds .kp-bubble')){
          const r=el.getBoundingClientRect();
          if(r.left<0||r.right>innerWidth+1||el.scrollWidth>el.clientWidth+1||el.tagName==='BUTTON'&&el.offsetHeight<34)issues.push(el.outerHTML.slice(0,92));
        }
        if($('.kp-log')&&$('.kp-log').getBoundingClientRect().bottom>$('footer').getBoundingClientRect().top+1)issues.push('底栏与对话重叠');
        return issues;
      });
      if(dir)await page.screenshot({path:path.join(dir,'friends-'+width+'.png')});
      assert.deepEqual(await inspect(),[]);
      const click=async s=>{await page.locator(s).first().click({timeout:3000});await page.waitForTimeout(185)};
      const initial=await page.evaluate(()=>window.checkFriends());
      await click('[data-pal="'+initial.i+'"]');
      const now=await page.evaluate(()=>window.checkFriends());assert.equal(now.unread,initial.unread-1);assert(now.read);
      await click('.kp-item');assert((await page.locator('#pbody').innerText()).includes('装等'));
      await click('#s-pop button:visible');
      await click('.kp-head .kp-look');assert.equal(await page.locator('.kp-gear button').count(),14);assert.deepEqual(await inspect(),[]);
      await page.locator('.kp-gear').evaluate(el=>el.scrollTop=el.scrollHeight);
      assert.match(await page.locator('.kp-head .kp-look').innerText(),/返回聊天/);
      await click('.kp-head .kp-look');await click('.kp-actions .kp-red');
      assert.match(await page.locator('#s-pop').innerText(),/黑水玄宫.*5 层/);
      await click('#s-pop button.big');
      const after=await page.evaluate(()=>window.checkFriends());
      assert.equal(after.dg,'xuangong');assert.equal(after.lv,5);assert(after.team.includes(initial.i));
      await page.reload();await page.evaluate(()=>window.testPals());
      for(const x of await page.evaluate(()=>window.checkPages()))assert.doesNotMatch(x,/故交录|见闻|生平|人脉|志趣|夙愿|研习|忠诚|默契|DKP/);
      assert.deepEqual(errors,[]);await page.close();console.log('好友界面通过',width,height);
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
