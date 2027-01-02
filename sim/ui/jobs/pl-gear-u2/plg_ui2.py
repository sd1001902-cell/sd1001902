import sys
from kh import *
async def main():
    cls,tree=sys.argv[1],int(sys.argv[2]);N=[]
    g=await boot(cls,tree,'T1',char=False)
    print(await g.char(cls,tree,'T1',extra="ch.gold=60000;ch.khEssence=900;ch.khShards=60;delete ch.khGear;ch.qd.q11=1;"))
    await city(g)
    async def shot(name,lab,clip=None):
        await asyncio.sleep(.8);N.append((await g.shot(name,clip=clip),lab))
    async def js(code):
        r=await g.ev(E("try{"+code+"}catch(e){return 'ERR '+String(e.stack||e).slice(0,300)}"));print(r);return r
    setup="""const P=KH_WEAVE_PARTS.filter(Boolean),T=t=>P.map(s=>'set'+t+'_'+CH.cls+'_'+s);
      const clear=()=>{CH.bag.length=0;if(CH.khGear)CH.khGear.bag.length=0};const say=()=>'装等'+charStats(CH).il+' 套装'+khSuitCounts(CH).slice(1).join('/')+' 亮'+CH.bag.filter((id,i)=>isUp(CH,id,i)).length+' 包'+CH.bag.length;"""
    # 一、六件 T2 里缺一件：五件高一阶
    await js(setup+"clear();T(2).slice(0,5).forEach(i=>addItem2(CH,i,{source:'试'}));saveGame();openMenu('bag');return say()")
    await shot('a1','身上六件 T1，包里五件 T2：一个绿箭头都没有')
    await js("[...document.querySelectorAll('button')].find(b=>b.textContent.includes('换上更好的')&&b.getBoundingClientRect().height>0)?.click();return 1")
    await shot('a2','点了「换上更好的」以后')
    print(await js(setup+"return say()"))
    await js("closeMenu();return 1")
    # 二、一件散件挡住整套 T3
    await js(setup+"""clear();const ch=CH,x3=s=>ITEM['set3_'+ch.cls+'_'+s];let done='';
      for(const s of P){const L=Object.values(ITEM).filter(x=>x.slot===s&&!x.setTier&&!x.khOrange&&!x.legend&&!khSealed(x)&&!x.khRare&&x.il<=60&&mayEquip(ch,x)&&!x.legacyWeave&&itemScore(x,ch)>=itemScore(x3(s),ch)).sort((a,b)=>itemScore(a,ch)-itemScore(b,ch));
        if(L.length){addItem2(ch,L[0].id,{source:'试'});khGearSwap(ch,ch.bag.indexOf(L[0].id),s);done=L[0].n+L[0].il;break}}
      clear();T(3).forEach(i=>addItem2(ch,i,{source:'试'}));saveGame();openMenu('bag');return done+' '+say()""")
    await shot('b1','五件 T1 加一件好散件，包里六件 T3 齐了')
    await js("[...document.querySelectorAll('button')].find(b=>b.textContent.includes('换上更好的')&&b.getBoundingClientRect().height>0)?.click();return 1")
    await shot('b2','点了「换上更好的」以后')
    print(await js(setup+"return say()"))
    await js("openMenu('char');return 1");await shot('b3','结果：只换上一件 T3，另外五件留在包里')
    await js("closeMenu();CH.ksDress={title:'peak'};CH.ksHonor='lord';return [ksScore(CH),ksHonorTitle(CH)].join()")
    sheet([a for a,b in N],cls+str(tree)+'_换装',2,760,labels=[b for a,b in N]);print(g.errors[:5])
    for a,b in N:os.remove(a)
    await bye(g)
asyncio.run(main())
