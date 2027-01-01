'use strict';
// node tests/jan01-social-ui-test.cjs index.html。两城内存角色，只检验本机正式入口的渲染输出。
const sandbox=require('./world-sandbox.cjs');
function inspect(){
  Date.now=()=>new Date(2027,0,6,20,30).getTime();
  Math.random=mkRng(31301);
  boot();SND_ON=false;SAVE.set.snd=0;
  const has=(html,...keys)=>{for(const s of keys)assert(html.includes(s),'未找到 '+s)};
  for(const [fac,race] of [['star','zhong'],['seal','human']]){
    const ch=newChar(fac,race,'mage','山客');
    ch.lv=LV_CAP;eachSkillBar(ch,lvLearn);assert(addChar(ch));CH=ch;
    const W=socWorld(),t=socNow(),p=W.P.find(x=>x.f===ch.fac&&socOnline(W,x,t));
    assert(p);
    const front=socNewHtml(),key='pl-hall-'+fac;
    has(front,key,'id="gpv"','id="gmk"','id="gpn"');
    assert((front.match(/data-e="/g)||[]).length===EMB_N.length);
    assert((front.match(/data-c="/g)||[]).length===EMB_COL.length);
    has(khSocHall.log(false),'pl-arch-'+fac,'id="slog"');
    const it=Object.values(ITEM).find(x=>x.q===3&&x.n&&x.id&&!x.n.includes(ch.name));
    const m={s:p.i,t,x:'<b>【'+it.n+'】'+ch.name};
    const msg=socRow(m,false);
    has(msg,'data-who="'+p.i+'"','data-sf="'+p.i+'|','data-it="','sit q3','&lt;b&gt;','class="at"');
    assert(!socLastLine(m,false).includes('<canvas'),'主城短行不画图标');
    assert(!socRow({...m,s:-2},true).includes('data-who'),'系统消息不可当作居民');
    const g=guildNew(ch,'长风与明月',2,3);
    const saved=g.app;
    g.app={d:socDayN(t),list:[{i:p.i,m:'<招募>一起去'}]};
    const before=JSON.stringify(g);
    has(socAppHtml(),'data-look="','data-acc="'+p.i+'"','data-rej="'+p.i+'"','&lt;招募&gt;');
    assert(JSON.stringify(g)===before,'打开申请不自动批准');
    g.app={d:socDayN(t),list:[]};
    has(socAppHtml(),key,'data-emb="2|3|','申请都处理完了','id="gback"');
    has(khSocHall.empty(g,true),'公会已满','空出位置');
    g.app=saved;
    g.mem.push({i:p.i,j:socDayN(t),t,trust:62});
    has(socGuildHtml(),key,'id="gauto"','id="gapp"','data-who="'+p.i+'"','id="sin"','id="ssend"');
    SOCU.ao={page:'staff'};
    has(khAutoHtml(W,g),'data-look="','data-ao="office"','data-v="vice"','data-ao="card"');
    const markup=khSocHall.wardrobe(p,40,52,'变化','套装','成长','当前','近期');
    has(markup,'pl-wear','data-goback','变化','套装','成长','当前','近期');
    has(khSocHall.kitIcon(it.id),'data-it="'+it.id+'"',QCOL[it.q]);
    const prev=G;
    G={dgId:'ruins',dg:DUNGEON.ruins};
    has(crewPicture({name:p.n},'实战'),'pl-dg-ruins','data-crew-portrait','实战');
    has(crewPicture({name:p.n},'换装',true),'pl-wear','data-crew-portrait','换装');
    G=prev;
  }
  console.log('通过 · 两阵营频道及物品、申请和满员、日报任命、资料装备、队员实景，内存临时角色');
}
sandbox(inspect).catch(e=>{console.error(e.stack);process.exitCode=1});
