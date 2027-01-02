import sys
from kh import *
async def main():
    cls,tree,gear=sys.argv[1],int(sys.argv[2]),sys.argv[3]
    g=await boot(cls,tree,gear,char=False)
    ex="ch.gold=60000;ch.khEssence=85;ch.khShards=14;delete ch.khGear;ch.qd.q11=1;for(const b of ['yd_fei','t_fei'])ch.dg[b]=3;"
    print(await g.char(cls,tree,gear,extra=ex))
    await city(g)
    print(await g.ev(E("""const own=Object.values(ITEM).filter(it=>mayEquip(CH,it)&&!khSealed(it)&&!it.legend);const s=[];
      const near=(a,b,f)=>own.filter(it=>it.il>=a&&it.il<=b&&f(it)).slice(0,6);
      const il=charStats(CH).il;for(const it of [...near(il-6,il-2,i=>!i.setTier&&!i.khOrange&&!i.khRare),...near(il,il+6,i=>!i.setTier&&!i.khOrange&&!i.khRare&&i.q>=2),...near(il-4,il+9,i=>i.setTier),...near(40,60,i=>i.khRare).slice(0,3)])addItem2(CH,it.id,{source:'试'});
      addItem2(CH,khOrangeId(CH.cls,khSpec(CH).ti),{source:'试'});khOrangeGrant(CH);saveGame();return [il,CH.bag.length,CH.bag.filter((id,i)=>isUp(CH,id,i)).length]""")))
    N=[]
    async def pg(name,code):
        r=await g.ev(E("try{"+code+"}catch(e){return String(e)}return 1"));await asyncio.sleep(.7)
        N.append(await g.shot('%s_%s'%(cls+str(tree),name)))
        if r!=1:print(name,r)
        t=await g.ev(E("const a=document.querySelector('#s-pop');const b=document.querySelector('#s-menu');const v=e=>e&&e.getBoundingClientRect().height>0;const e=v(a)?a:v(b)?b:document.body;return e.innerText.replace(/\\n+/g,' | ').slice(0,1500)"))
        print('##',name,t)
    P=(sys.argv[4] if len(sys.argv)>4 else 'char,bag,item,tal,sets1,sets3,col,wish,quarter,hero,reforge,mount,quest,set').split(',')
    C=dict(char="openMenu('char')",bag="openMenu('bag')",item="openMenu('bag');const i=CH.bag.findIndex((id,i)=>isUp(CH,id,i));document.querySelectorAll('#s-menu [data-bi],#s-menu [data-bag]')[i]?.click()",
      tal="openMenu('tal')",quest="openMenu('quest')",set="openMenu('set')",sets1="closeMenu();khSetsPage(()=>{},1)",sets3="khSetsPage(()=>{},3)",col="khCollectionPage(()=>{})",wish="khCollectionPage(()=>{},'orange')",
      quarter="khCityWorkshop('quarter',()=>{})",hero="khCityWorkshop('quarter',()=>{});document.querySelector('[data-work-tier=hero]')?.click()",reforge="khReforgeOpen(CH,null,()=>{})",mount="khMountPage(()=>{})")
    for p in P:await pg(p,C[p])
    sheet(N,'%s%d_ui'%(cls,tree),2,700);print(g.errors[:5])
    for n in N:os.remove(n)
    await bye(g)
asyncio.run(main())
