# 苹果内核本机存多大
from kh import *
async def main():
    g=Game(engine=sys.argv[1]);await g.__aenter__();await g.open()
    r=await g.pg.evaluate("""()=>{localStorage.clear();const out={};for(const [nm,ch] of [['西文','a'],['中文','中']]){localStorage.clear();let n=0;const k=ch.repeat(100000);try{for(let i=0;i<200;i++){localStorage.setItem('x'+i,k);n+=k.length}}catch(e){out[nm+'错']=String(e).slice(0,60)}out[nm]=n}localStorage.clear();return out}""")
    print(sys.argv[1],J(r));await bye(g)
asyncio.run(main())
