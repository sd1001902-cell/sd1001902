# 第一章从首页开始一路玩到能过北桥。参数：阵营 性别 职业 天赋系 模式(1基础自动 2全自动) 选项策略A/B 拍照0/1 到第几步停
import sys
from l1 import *
async def main():
    fac,sex,cls,ti,mode,pol,shots,stop=sys.argv[1:9];ti=int(ti);mode=int(mode);stop=int(stop);seed=int(sys.argv[9]) if len(sys.argv)>9 else 5019;flags=set((sys.argv[10] if len(sys.argv)>10 else '').split(','))-{''}
    g=await boot(char=False,quiet=False)
    try:
        await g.ev("SND_ON=false,SAVE.set.snd=0,1")
        s=Play(g,pol,mode,ti,shots=='1','%s_%s'%(fac,cls))
        async def P(n):
            if shots=='1':s.n+=1;nm='%03d_%s'%(s.n,n);await g.shot(nm,q=80);s.imgs.append(nm)
        print('建角色',await newchar(g,fac,sex,cls,'阿试',P))
        await wait(g,"!!G&&!!G.pine",30);await asyncio.sleep(1.5);await P('进村第一眼')
        s.flags=flags
        if 'bag' in flags:s.ti=None
        await s.start(seed);await s.frames(30)
        if 'bag' in flags:print('塞满背包',await g.ev("(()=>{while(CH.bag.length<khBagCap(CH))CH.bag.push('g_'+['cloth','leather','mail','plate'].find(k=>ITEM['g_'+k+'_head_0'])+'_head_0');if(!ITEM[CH.bag[0]]){CH.bag.length=0;const id=Object.keys(ITEM).find(k=>ITEM[k].q===1&&ITEM[k].slot==='head');while(CH.bag.length<khBagCap(CH))CH.bag.push(id)}return [CH.bag.length,CH.bag[0],ITEM[CH.bag[0]].n]})()"));await s.pic('进村1秒')
        r=await s.run("CH.southV1.story.i>=%d&&(CH.southV1.story.i<21||CH.lv>=10)"%stop,maxsec=5400,wall=960)
        st=await s.ev("L.st()");print('结束',r,J(st));print('用时',round(time.time()-s.t0),'秒，卡住次数',s.stuck,'重进',getattr(s,'nrl',0),'次，待领取',await g.ev("(CH.khStash||[]).map(x=>ITEM[x.id]?.n)"),'死',await g.ev("L.log.filter(x=>x[1]==='死了').length"))
        await s.pic('结束',10);await s.out('c1')
        print('##SAVE',await g.pg.evaluate("window.__ev('JSON.stringify(SAVE)')"))
    finally:await bye(g)
asyncio.run(main())
