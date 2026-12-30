# 每个文字字段都塞一段网页代码，装进存档后把所有页面、所有按钮点一遍，看有没有一处被当成网页执行
from fk import *
async def main():
    g=await sboot(cls='mage',tree=0,gear='T2',cloud=Cloud(),name='甲')
    try:
        await g.ev(E("guildNew(CH,'会',1,1);const W=socWorld();let n=0;for(const p of W.P)if(p.f===CH.fac&&n<15){p.L=40;CH.guild.mem.push({i:p.i,j:W.d,t:socNow()});n++}khAutoState(CH.guild);CH.qd.q11=1;for(const b of ['tg_jiufeng','t_taotie','tq_gonggong'])CH.dg[b]=1;const wk=weekKey(Date.now());CH.raid={wk,done:raidBosses('youdu').slice(0,3)};khFitSave(CH,0,'方案');CH.southV1={story:{i:20},mode:1,seconds:0,visits:{waste:true},pins:{},notes:[],mapVersion:7};for(let i=0;i<6;i++)try{socSend('w','你好')}catch(e){}saveGame();return 1"))
        r=await g.eva(r"""(async()=>{const base=JSON.parse(khSerialize(SAVE)),kept=[];const PAY=['<video src=x onerror=window.__xss=2 ','"><b onmouseover=window.__xss=3 ','\' onclick=window.__xss=4 '];
          const uniq=new Map();(function w(v,p){if(typeof v==='string'){const k=p.map(x=>/^\d+$/.test(x)?'#':x).join('.');if(!uniq.has(k))uniq.set(k,[]);if(uniq.get(k).length<400)uniq.get(k).push(p)}else if(v&&typeof v==='object')for(const k in v)w(v[k],[...p,k])})(base,[]);
          const set=(o,p,v)=>{let q=o;for(const k of p.slice(0,-1))q=q[k];q[p.at(-1)]=v};const get=(o,p)=>p.reduce((a,k)=>a?.[k],o);const all=JSON.parse(JSON.stringify(base));
          for(const [k,ps] of uniq){for(const pay of PAY){const s=JSON.parse(JSON.stringify(base));set(s,ps[0],pay);try{const r=khCheckImport(s,true);const got=get(r,ps[0]);if(typeof got==='string'&&/[<"']/.test(got)){kept.push(k);const old=JSON.parse(JSON.stringify(all));for(const p of ps)set(all,p,pay);try{khCheckImport(JSON.parse(JSON.stringify(all)),true)}catch{for(const p of ps)set(all,p,get(old,p))}break}}catch(e){}}}
          let msg='';try{await khInstallSave(all);msg='装进去了'}catch(e){msg=e.message}return [kept,msg]})()""");print('能带进代码的字段',r)
        await g.open();await g.ev(E("for(const [k,v] of [['raid','3'],['night',NT_HERO_GUIDE],['dg','1'],['field','1']])localStorage.setItem('kh_party05_tut_'+k,v);return 1"))
        chk="[window.__xss||0,document.querySelectorAll('img[src=\"x\"],video[src=\"x\"],[onmouseover],b[onclick]').length]";hit=[];clicks=0;pages=0
        CL=r"""(skip)=>{const vis=e=>{const r=e.getBoundingClientRect();return r.width>4&&r.height>4&&!e.disabled&&!e.hidden};const L=[...document.querySelectorAll('.scr button,.scr [data-k],.pop button,.tab,.kc-cover button')].filter(vis);const out=[];for(const b of L){const t=(b.textContent||'').trim();if(/删除|退出|解散|换角色|离开|导入|导出|返回首页|下载|确认替换/.test(t))continue;const k=(b.id||'')+'|'+t.slice(0,12)+'|'+(b.dataset?.k||'')+(b.dataset?.i||'');if(skip.includes(k))continue;return b.click(),k}return null}"""
        for js in ["openMenu('char')","openMenu('bag')","openMenu('skill')","openMenu('tal')","openMenu('quest')","openMenu('set')"]+["Capital.service('%s')"%k for k in ('market','mount','collection','stone','dungeon','chat','guild','friends','arena','battle')]:
            await g.ev(E("document.querySelectorAll('.kc-cover').forEach(e=>e.remove());if(!CH){SEL=0;pickChar(0)}PAUSED=false;if(!(G&&khTownField(G))){G=null;enterCity()}return 1"));await wait(g,"SCREEN==='play'&&!!G&&khTownField(G)?1:0",25);await asyncio.sleep(.4)
            await g.ev(E("try{"+js+"}catch(e){return e.message}return 1"));await asyncio.sleep(.8);pages+=1;done=[]
            for k in range(45):
                x=await g.pg.evaluate(chk)
                if x!=[0,0]:hit.append((js,done[-1:],x));await g.shot('命中-%d'%len(hit));break
                c=await g.pg.evaluate(CL,done)
                if not c:break
                done.append(c);clicks+=1;await asyncio.sleep(.18)
                if await g.ev('SCREEN')in('play','home','title','transfer'):
                    await g.ev(E("if(!CH){SEL=0;pickChar(0)}if(!(G&&khTownField(G))){G=null;enterCity()}try{"+js+"}catch(e){}return 1"));await asyncio.sleep(.5)
            print('  ',js,'点了',len(done),'个',await g.pg.evaluate(chk))
        print('一共开',pages,'页，点',clicks,'下，被执行或插进网页的',hit or '没有');print('报错',g.errors[:6],'内部',await g.ev("khFaults().map(r=>[r.where,r.n,r.text.slice(0,200)])"))
    finally:await bye(g)
asyncio.run(main())
