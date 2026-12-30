# 差网进不去的地方，多点几次能不能进：python retry.py 网 入口,…  。记每次等了多久、失败后屏幕上写了什么、镇石还在不在
from ent import *
NET['mid']=(500,80);NET['s300']=(300,120)
TX="[document.querySelector('#khToast')?.textContent||'',document.querySelector('#qloading')?.textContent||'',SCREEN,!!(typeof khAtlas==='function'&&khAtlas(G)?.loading)]"
async def main():
    net=sys.argv[1]
    for k in sys.argv[2].split(','):
        e=ENT[k];g=await pboot(**e['char'],w=844,h=390)
        try:
            await e['prep'](g);await g.ev("SAVE.set.snd=1;SND_ON=true;sndInit();1");await asyncio.sleep(1)
            for i in range(60):
                if g.srv.active==0:break
                await asyncio.sleep(.25)
            s=g.srv;s.kb,s.lat=NET[net][0],NET[net][1]/1000;s.vt=0;tries=[]
            for n in range(4):
                if n:
                    await wait(g,"!!(G&&khTownField(G))&&SCREEN==='play'?1:0",20)
                stone=await g.ev("CH.keystone&&[CH.keystone.dg,CH.keystone.lv]");t=time.time();n0=len(s.log);await g.ev(e['act']);mv=None;toast=[];shown=set();left=False
                while time.time()-t<75:
                    r=await g.ev(e['ok']);x=await g.ev(TX)
                    if x and not isinstance(x,dict):
                        for v in x[:2]:
                            if v and v not in shown:shown.add(v);toast.append([round(time.time()-t,1),v[:60]])
                    if r and not isinstance(r,dict):mv=round(time.time()-t,1);break
                    busy=await g.ev("!!(typeof ChapterArt!=='undefined'&&ChapterArt.loading)||!!(typeof khAtlas==='function'&&khAtlas(G)?.loading)")
                    if busy is True:left=True
                    elif left and busy is False:
                        if n==0:await g.shot('retry_%s_%s_fail'%(k,net),72)
                        break
                    await asyncio.sleep(.2)
                L=s.log[n0:];tries.append(dict(n=n+1,ok=mv is not None,sec=mv if mv is not None else round(time.time()-t,1),kb=round(sum(x[3] for x in L)/1024),cut=sum(1 for x in L if x[4]==200 and x[3]==0 or x[4]<0),texts=toast[-4:],stone=[stone,await g.ev("CH.keystone&&[CH.keystone.dg,CH.keystone.lv]")]))
                if mv is not None:break
                await asyncio.sleep(1)
            print('RETRY',J(dict(k=k,cn=e['n'],net=net,tries=tries,errors=g.errors[:2])),flush=True)
        except Exception as x:print('ERR',k,repr(x)[:300],flush=True)
        await bye(g)
    P=sorted(glob.glob(OUT+'/retry_*.jpg'))
    if P:
        sheet(P,'RETRY_%s_%s'%(net,sys.argv[2].split(',')[0]),2,560,q=74)
        for p in P:os.remove(p)
asyncio.run(main())
