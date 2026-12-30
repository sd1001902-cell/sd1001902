# 团本首领真打倒→逐件掷点→分配结果；满包；幼龙；五人本全自动；秘境结算
import sys;from gl import *
W,H=int(sys.argv[1]),int(sys.argv[2]);EN=sys.argv[3] if len(sys.argv)>3 else 'chrome';T='%d_%s'%(W,EN)
KILL=r"""(()=>{const b=G.bossU?.find(u=>u.mob==='%s')||G.units.find(u=>u.mob==='%s'&&u.alive);if(!b)return 'no boss';for(const u of G.units)if(u.team===1&&u!==b&&u.alive&&u.kind!=='boss')u.alive=false;
 G.party.forEach((u,i)=>{u.x=u.px=b.x+(i%%5-2)*50;u.y=u.py=b.y+90+Math.floor(i/5)*40});if(b.arena&&G.map?.regions)G.region=G.map.regions.find(r=>r.id===b.arena.reg)||G.region;G.player.target=b.id;G.input.pull=1;return [b.mob,b.hp,b.x,b.y]})()"""
async def kill(g,mob,sec=40):
    print(mob,await g.ev(KILL%(mob,mob)));t=time.time()
    while time.time()-t<sec:
        r=await g.ev("(()=>{const b=(G.bossU||[]).find(u=>u.mob==='%s')||G.units.find(u=>u.mob==='%s');if(b&&b.combat&&b.hp>3)b.hp=2;return [SCREEN,b&&b.combat,b&&b.alive,(CH.khLoot||[]).length]})()"%(mob,mob))
        if isinstance(r,list) and r[0]=='pop':return True
        if isinstance(r,list) and not r[1]:await g.ev("(()=>{G.input.pull=1;PAUSED=false;return 1})()")
        await asyncio.sleep(.4)
    print('没等到弹窗',r);await shots(g,T+'_卡住_'+mob);return False
async def walk(g,tag,plan,n=14):
    seen=[]
    for i in range(n):
        if await g.ev("SCREEN")!='pop':break
        b=await g.ev("[...document.querySelectorAll('#pbtns button')].map(b=>b.textContent+(b.disabled?'×':''))");t=(await text(g,'#pbody') or '')[:260]
        nm='%s_%02d'%(tag,i);await shots(g,T+'_'+nm);print('   键',b,'|',t)
        want=plan(i,b)
        if want is None:break
        r=await click(g,'#pbtns button',want,wait_=.5);seen.append([want,r])
    return seen
async def main():
    g=await boot(cls='mage',tree=0,gear='T1',w=W,h=H,engine=EN)
    print('进幽都',await raid(g,'youdu'));await asyncio.sleep(1)
    if await kill(g,'t_fei'):
        def p(i,b):
            j=''.join(b)
            for k in ['需求','贪婪','换上','收下','下一件','分配结果','继续']:
                if any(x.startswith(k) and '×' not in x for x in b):return k
            return None
        print('过程',J(await walk(g,'蜚',p)));print('收完',J(await g.ev("[SCREEN,(CH.khLoot||[]).length,CH.bag.length,charStats(CH).il,CH.raid.done,G&&G.state,PAUSED]")))
    await asyncio.sleep(1.2)
    # 满包再打一个
    await g.ev("(()=>{while(CH.bag.length<48)CH.bag.push('g_ring_'+(CH.bag.length%18));return CH.bag.length})()")
    if await kill(g,'t_taowu'):
        def p(i,b):
            for k in ['需求','贪婪','稍后领取','下一件','分配结果','继续']:
                if any(x.startswith(k) and '×' not in x for x in b):return k
            return None
        print('满包过程',J(await walk(g,'梼杌满包',p)));print('收完',J(await g.ev("[SCREEN,CH.bag.length,(CH.khStash||[]).length,PAUSED]")))
    # 强制黑龙式幼龙掷点、橙装、碎片三种行
    r=await g.ev(E("""CH.khLoot=[];const rows=rollLoot(CH,'nt_dragon',G.party,Math.random,true);rows[0].shards=2;CH.khShards=(CH.khShards||0)+2;if(!rows[0].teamMount)rows[0].teamMount=khWingLot(CH,G.party,'nt_dragon',1);rows.push(khOrangeRow(CH,khOrangeId('mage',0),'nt_dragon',1));
      CH.bag.length=20;CH.khLoot=[{boss:'nt_dragon',title:'英雄 · 永夜黑龙',heroic:true,first:true,last:true,index:0,rolls:rows,looks:G.party.map(u=>({cls:u.cls,race:u.race,fac:u.fac,eq:{...heroEq(u)}})),xp:0}];khRunLoot(()=>uiShow(''));return [SCREEN,rows.map(r=>ITEM[r.id].n)]"""));print('黑龙箱',J(r))
    def p(i,b):
        for k in ['需求','贪婪','收下','换上','下一件','坐骑掷点','返回分配结果','分配结果','继续']:
            if any(x.startswith(k) and '×' not in x for x in b):return k
        return None
    print('黑龙过程',J(await walk(g,'黑龙',p,18)));print('收完',J(await g.ev("[SCREEN,CH.bag.length,CH.mounts,(CH.khOrange||0),CH.bag.filter(id=>ITEM[id].khOrange).map(id=>ITEM[id].n)]")))
    await fin(g)
asyncio.run(main())
