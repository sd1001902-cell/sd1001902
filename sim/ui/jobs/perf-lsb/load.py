# 加载：python load.py 网 入口,入口…  每个入口单独开干净浏览器，全速准备好再调慢网，记「能动」和「画面齐」
from ent import *
async def main():
    net=sys.argv[1];ks=sys.argv[2].split(',');eng=sys.argv[3] if len(sys.argv)>3 else 'chrome'
    shots={'4g':(.6,2,4,7),'slow':(1,5,12,25,45),'wifi':(.5,1.5)}[net]
    for k in ks:
        try:
            r,g=await entry(k,net,shots=shots,cap=170 if net=='slow' else 70,engine=eng)
            try:
                await g.shot('%s_%s_end'%(k,net),72);print('LOAD',J(dict(r,k=k,net=net,eng=eng,cn=ENT[k]['n'])),flush=True)
                names=['%s_%s_%05.1fs'%(k,net,x) for x in shots]+['%s_%s_end'%(k,net)];sheet(names,'S_%s_%s'%(k,net),3,520,q=72)
                for x in names:
                    try:os.remove(os.path.join(OUT,x+'.jpg'))
                    except OSError:pass
            finally:await bye(g)
        except Exception as e:print('ERR',k,net,repr(e)[:400],flush=True)
asyncio.run(main())
