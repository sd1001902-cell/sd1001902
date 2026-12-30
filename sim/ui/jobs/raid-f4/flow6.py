# 流程六：团本大地图、二十四页首领攻略（普通英雄）、开荒册、团本挑战。拼成大图
from rh import *
from kh import sheet
DG,HERO,W,H=sys.argv[1],sys.argv[2]=='1',int(sys.argv[3]),int(sys.argv[4])
async def main():
    g=await boot(cls=sys.argv[5] if len(sys.argv)>5 else 'mage',tree=int(sys.argv[6]) if len(sys.argv)>6 else 2,gear=GEAR[DG],w=W,h=H)
    try:
        await raid(g,DG,HERO);await prep(g);await fr(g,3);tag='%s_%s_%d'%(DG,'H' if HERO else 'N',W)
        say('开地图',await g.ev("(()=>{ntAtlasOpen(G);return HUD.mapBig})()"));await fr(g,3);await g.shot('map_'+tag)
        order=await g.ev("raidBosses('%s')"%DG);L=[]
        for i,b in enumerate(order):
            r=await g.ev("(()=>{if(!HUD.mapBig)ntAtlasOpen(G);return khMapGuideOpen(G,'%s')})()"%b);await asyncio.sleep(.35)
            for t in (0,1,2):
                await g.ev("(()=>{const x=document.querySelector('#s-guide [data-tab=\"%d\"]');if(x)x.click();return 1})()"%t);await asyncio.sleep(.12)
                m=await g.ev("(()=>{const b=document.querySelector('#s-guide .kmg-body');if(!b)return null;const R=b.getBoundingClientRect();return {h:b.clientHeight,sh:b.scrollHeight,over:[...b.querySelectorAll('*')].filter(e=>e.getBoundingClientRect().right>R.right+2).length,name:document.querySelector('.kmg-name')?.innerText}})()")
                if t==0:nm='g_%s_%d_%d'%(tag,i,t);await g.shot(nm);L.append(nm)
                say('攻略',b,t,r,m)
            await g.ev("(()=>{const x=document.querySelector('#s-guide [data-back]');if(x)x.click();return 1})()");await asyncio.sleep(.15)
        for k in range(0,8,4):sheet(L[k:k+4],'gs_%s_%d'%(tag,k//4),2,840)
        for x in L:
            try:os.remove(os.path.join(os.environ.get('KH_OUT','.'),x+'.jpg'))
            except OSError:pass
        await g.ev("(()=>{HUD.mapBig=false;return 1})()")
        await g.ev(E("khBook(()=>uiShow(''),'%s',%s);return 1"%(DG,'true' if HERO else 'false')));await asyncio.sleep(.4);await g.shot('book_'+tag);say('开荒册',(await popx(g))[1][:300])
        await g.ev(E("for(const id of Object.keys(KH_PLANS))if(raidBosses('%s').includes(id))(CH.khBossHonors??={})[id]=1;bpHonorBook(()=>uiShow(''));return 1"%DG));await asyncio.sleep(.4);await g.shot('honor_'+tag);t=await popx(g);say('团本挑战',t[1][:500])
        ids=await g.ev("[...document.querySelectorAll('#pbody [data-honor]')].map(b=>b.dataset.honor)");say('卡片',ids)
        for b in order:
            r=await g.ev(E("const e=document.querySelector('#pbody [data-honor=\"%s\"]');if(!e)return 0;e.click();return [CH.khBossWear||'',CH.khBossTitle||'',bpTrim(CH)||'',bpLatestTitle(CH)||'']"%b));say('点荣誉',b,r)
        say('报错',g.errors[:6],await g.ev("khFaults().map(r=>[r.where,r.n,r.boss,r.text.slice(0,200)])"))
    finally:await bye(g)
asyncio.run(main())
