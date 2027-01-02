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
    # 二、一件散件挡住整套 T3：王庭和英雄天倾真掉的散件
    r=await js(setup+"""clear();const ch=CH,out=[];
      const from=new Set([...DUNGEON.night.stages,...DUNGEON.tianqing.stages].map(x=>x.boss).filter(Boolean));
      const L=Object.values(ITEM).filter(x=>P.includes(x.slot)&&!x.setTier&&!x.khOrange&&!x.legend&&!khSealed(x)&&!x.khRare&&!x.legacyWeave&&from.has(x.from)&&x.il<=60&&mayEquip(ch,x)).map(x=>[itemScore(x,ch)-itemScore(ITEM['set3_'+ch.cls+'_'+x.slot],ch),x]).filter(x=>x[0]>0).sort((a,b)=>b[0]-a[0]);
      const x=L[0][1];addItem2(ch,x.id,{source:'试'});const pc=ch.khGear.bag[ch.bag.indexOf(x.id)];pc.roll=[80,80];khGearSwap(ch,ch.bag.indexOf(x.id),x.slot);
      clear();T(3).forEach(i=>addItem2(ch,i,{source:'试'}));for(const p of ch.khGear.bag)p.roll=[80,80];saveGame();openMenu('bag');
      return x.n+x.il+'（'+(x.source||x.from)+'，能挡的共'+L.length+'件） '+say()""")
    await shot('b1','五件 T1 加 '+str(r)[:16]+'，包里六件 T3 齐了')
    await js("[...document.querySelectorAll('button')].find(b=>b.textContent.includes('换上更好的')&&b.getBoundingClientRect().height>0)?.click();return 1")
    r2=await js(setup+"return say()");await shot('b2','点「换上更好的」以后：'+str(r2))
    await js("openMenu('char');return 1");await shot('b3','人物页：'+str(r2))
    await js("closeMenu();CH.ksDress={title:'peak'};CH.ksHonor='lord';return [ksScore(CH),ksHonorTitle(CH)].join()")
    sheet([a for a,b in N],cls+str(tree)+'_换装',2,760,labels=[b for a,b in N]);print(g.errors[:5])
    for a,b in N:os.remove(a)
    await bye(g)
asyncio.run(main())
