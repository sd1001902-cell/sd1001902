# 证据图（原尺寸）：裂石离动手点多远、撬橇时有没有人、溪边四个人、巨骨坡的牧人、阿岚分身、AI 名字、药水提示、云上键盘提示
from l2 import *
import subprocess
sec=sys.argv[1];W=int(os.environ.get('VW','844'));H=int(os.environ.get('VH','390'));ROW=[]
def rec(**k):ROW.append(k);print('行',J(k),flush=True)
HV="for(const k of ['m01','s01','s02','m05','m07','s04','m11','m13','m16','m17','g00','g01','m22','m23','g02','g03','m28','m30','m33','g07','g08','m38'])s.hunts[k]=99;"
async def zone(g,z,id_=None):
    await g.ev(E("window.__r=0;Ridge.QL.enter('%s').then(x=>window.__r=x?1:2);return 1"%z));await wait(g,"window.__r",90)
    if id_:await g.ev(E("Ridge.QL.setup('%s');return 1"%id_))
    await ff(g,30);await asyncio.sleep(.6)
async def setm(g,n,part=0,at=None):
    await g.ev(E("const s=Ridge.QL.state;Ridge.Journey.track('');s.main=%d;if(s.journey?.maps)s.journey.maps[s.journey.map].main=%d;s.journey??={};s.journey.parts=%s;s.hunts??={};%s;%s;return 1"%(n,n,J({'m%02d'%n:part} if part else {}),HV,"Ridge.QL.setup('%s')"%at if at else '')));await ff(g,12)
async def stand(g,x,y):
    await g.ev(E("const q=Ridge.QGeo.snap(%f,%f),p=G.player;Ridge.QL.cancel();p.x=p.px=q.x;p.y=p.py=q.y;CAM.x=p.x;CAM.y=p.y-16;return 1"%(x,y)));await ff(g,15)
async def near(g,dx=-50,dy=10):
    t=await g.ev("(()=>{const t=Ridge.Journey.target();return [t.x,t.y]})()");await stand(g,t[0]+dx,t[1]+dy)
async def full(g,name,label=None,wait_=.5):
    """原尺寸单张（1688×780），存成 name.jpg"""
    await g.ev('__fr(2)');await asyncio.sleep(wait_);await g.ev('__fr(2)');p=os.path.join(REALOUT,name+'.jpg');await g.pg.screenshot(path=p,type='jpeg',quality=80);g.shots.append((p,label or name));return p
async def clean(g):await g.ev(E("for(const u of G.units.slice())if(u.team===1&&!u.elite&&Math.hypot(u.x-G.player.x,u.y-G.player.y)<520){G.units.splice(G.units.indexOf(u),1);delete G.byId[u.id]}return 1"))
async def m():
    g=await start('warrior' if sec!='cloud' else 'mage','seal',39 if sec in('rock','herd') else 30,1 if sec!='cloud' else 0,w=W,h=H)
    if sec=='rock':
        await zone(g,'zhuolu','g04')
        for n,id_,rx,ry,f,nm in ((23,'g04',421,72,'rhino','长角原'),(35,'g15',406,77,'ape','万蹄渡')):
            await setm(g,n,0,id_);await near(g,0,0);d=await g.ev(E("const r=Ridge.QXY('%s',%d,%d),t=Ridge.Journey.target(),p=G.player;const [a,b]=W2S(r.x,r.y);return {rock:[r.x|0,r.y|0],mark:[t.x|0,t.y|0],gap:Math.round(Math.hypot(r.x-t.x,r.y-t.y)),scr:[a|0,b|0,LW,LH],desc:t.desc}"%(id_,rx,ry)));rec(tag=nm+'裂石离动手点',**d)
            await clean(g);await full(g,'rock_%s_a'%id_,nm+' 站在动手点（撞开前）')
            await g.ev("Ridge.Beast.enter('%s')"%f);await ff(g,20)
            await g.ev(E("G.player.face=Math.PI/2;return 1"));s=await st(g);await tapk(g,'ctx');
            for i in range(3):await ff(g,8);await full(g,'rock_%s_b%d'%(id_,i),nm+' 朝南（背对石头）出招 %d'%i,.1)
            await ff(g,40);s2=await st(g);rec(tag=nm+'背对石头出招后',before=s['key'],after=s2['key'],desc=s2['desc'],msg=say(await took(g)));await full(g,'rock_%s_c'%id_,nm+' 出招之后')
            # 站到石头跟前看一眼：前、后
            await setm(g,n,0,id_);await stand(g,d['rock'][0],d['rock'][1]+90);await clean(g);await full(g,'rock_%s_d'%id_,nm+' 石头真正的位置（撞开前）');await setm(g,n+1,0,id_);await stand(g,d['rock'][0],d['rock'][1]+90);await clean(g);await full(g,'rock_%s_e'%id_,nm+' 石头真正的位置（撞开后）')
    if sec=='rescue':
        await zone(g,'youshan','s05')
        for n,part,id_,nm in ((3,0,'s03','拉出阿青之前'),(5,1,'s05','撬橇之前'),(6,0,'s05','撬橇之后'),(6,1,'s06','接药包'),(7,0,'s06','合箱：四个都在这儿了'),(9,2,'s08','装销：阿青说话'),(11,1,'s10','拉老五之前'),(12,0,'s10','拉老五之后'),(14,1,'s13','扶岑远'),(15,1,'s13','和阿青分药')):
            await setm(g,n,part,id_);t=await st(g)
            if t['key']=='m%02d'%n:await near(g,-70,26)
            await clean(g);nn=await g.ev(E("const p=G.player;return G.npcs.filter(n=>(!Ridge.life||Ridge.life.visible(n,G))&&Math.hypot(n.x-p.x,n.y-p.y)<620).map(n=>[n.n,Math.round(Math.hypot(n.x-p.x,n.y-p.y))])"));rec(tag=nm,key=t['key'],desc=t['desc'],npc=nn);await full(g,'res_%02d_%d'%(n,part),nm)
        for k,id_,nm in (('s06','s12','蜂崖：采蜜人在哪'),('s07','s13','晒药台：药农在哪')):
            await g.ev(E("const s=Ridge.QL.state;s.sides={};s.sides['%s']=true;return 1"%k));await setm(g,20,0,id_);await clean(g);nn=await g.ev(E("const p=G.player;return G.npcs.filter(n=>Math.hypot(n.x-p.x,n.y-p.y)<620).map(n=>n.n)"));rec(tag=nm,npc=nn);await full(g,'res_'+k,nm)
    if sec=='herd':
        await zone(g,'zhuolu','g08');await g.ev(E("Ridge.QL.state.sides={};return 1"));await setm(g,29,0,'g08');await g.ev(E("Ridge.Journey.track('g04');Ridge.QL.state.journey.parts={g04:1};return 1"));await ff(g,9);await near(g,-60,20);await clean(g);await tapk(g,'ctx');await asyncio.sleep(.15);nn=await g.ev(E("const p=G.player;return G.npcs.filter(n=>Math.hypot(n.x-p.x,n.y-p.y)<620).map(n=>n.n)"));rec(tag='巨骨坡铜镜：说话的牧人在不在',npc=nn,talk=await text(g,'#s-ql .storyTalk'));await full(g,'g04talk','巨骨坡：牧人说话，画面里没有牧人');await dom(g,'#answer')
        await setm(g,20,1,'g01');await near(g,-50,14);await clean(g);await tapk(g,'ctx');await asyncio.sleep(.15);await full(g,'alan0','南风坡：说去逐水营找阿岚')
        await dom(g,'#answer');await ff(g,20);await full(g,'alan1','阿岚就站在旁边');rec(tag='阿岚',npc=await g.ev("G.npcs.filter(n=>n.n.includes('阿岚')).map(n=>[Ridge.QPts[n.home].n,Math.round(Math.hypot(n.x-G.player.x,n.y-G.player.y))])"),track=(await st(g))['track'])
        await setm(g,22,1,'g03');await near(g,-40,14);await clean(g);await tapk(g,'ctx');await asyncio.sleep(.15);await full(g,'rhinotalk','裂蹄谷：摸刻纹却说按蹄印');await dom(g,'#answer')
    if sec=='cloud':
        await g.ev(E("CH.ridgeV1={main:12,journey:{},sides:{},visits:{},rewards:{},hunts:{}};saveGame();return 1"));await zone(g,'youshan','s10');await full(g,'c0','冰镜湖：云上回信键');await tapk(g,'cloud')
        for i in range(120):
            await asyncio.sleep(.25)
            if await g.ev('!!G?.ridge?.cloud'):break
        await ff(g,40);await asyncio.sleep(.6);await full(g,'c1','云上第一眼');await tapk(g,'log');await asyncio.sleep(.3);await full(g,'c2','山街行记弹窗',.1);await domt(g,'#pbtns button, #s-pop button','继续');await ff(g,6)
        for tag,lt,id_ in (('台上','0','s13'),('台上带完信','3','s13')):
            await g.ev(E("const Q=Ridge.QL;const a=Ridge.QPts?.['%s'];return 1"%id_))
        rec(tag='云上任务栏',track=(await st(g))['track'],scr=(await st(g))['scr'])
    if sec=='misc':
        await zone(g,'youshan','s01');await setm(g,0,0,'s01');await full(g,'ai','松雪驿：路人名字带「· AI」')
        await setm(g,20,0,'s08');await g.ev(E("G.player.pot=0;CH.pot=0;return 1"));p=await g.ev("(()=>{const n=G.npcs.find(n=>n.n.includes('阿雪'));return [n.x,n.y]})()");await stand(g,p[0]-60,p[1]+16);await tapk(g,'pot');await ff(g,8);await full(g,'pot','风炉镇：没药水，站在货娘旁边也买不了');rec(tag='没药水',msg=say(await took(g)))
        # 野外能不能回复药水：打怪掉不掉、行记有没有卖
        rec(tag='药水上限',pot=await g.ev("[CH.pot,typeof POT_MAX!=='undefined'?POT_MAX:null]"))
    f=await g.ev("khFaults().map(r=>[r.where,r.n,r.text.slice(0,300)])");print('报错',g.errors[:8],f,'缺图',[r for r in g.reqs if r[2]!=200][:10])
    if g.shots:sheet([p for p,_ in g.shots],os.path.join(REALOUT,'all_'+sec+'.jpg'),3,640,[l for _,l in g.shots],72)
    json.dump(ROW,open(os.path.join(REALOUT,'rows.json'),'w'),ensure_ascii=False);await bye(g)
asyncio.run(m())
