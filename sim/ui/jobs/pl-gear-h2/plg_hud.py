import sys
from kh import *
async def main():
    cls,tree=sys.argv[1],int(sys.argv[2]);gear=sys.argv[3] if len(sys.argv)>3 else 'H3';core=int(sys.argv[4]) if len(sys.argv)>4 else 3
    extra="const a=khOrangeId('%s',%d),b=khOrangeComId('%s');ch.khOrT={};if(%d){ch.eq[ITEM[a].slot]=a;ch.eq[ITEM[b].slot]=b;ch.khOrT={[a]:%d,[b]:%d}}delete ch.khGear;"%(cls,tree,cls,core,core,core)
    g=await boot(cls,tree,gear,char=False)
    r=await g.char(cls,tree,gear,extra=extra);print('char',r if isinstance(r,dict) else 'ok')
    print('raid',await raid(g,'youdu'))
    await g.ev(CLOCK)
    print(await g.ev(E("""const b=G.bossU[0];for(const u of G.units)if(u.team===1&&u.kind!=='boss')u.alive=false;
      G.party.forEach((u,i)=>{u.x=u.px=b.x+(i%5-2)*60;u.y=u.py=b.y+120+Math.floor(i/5)*45});G.region=G.map.regions.find(r=>r.id===b.arena.reg)||G.region;b.hpMax*=8;b.hp=b.hpMax;G.player.target=b.id;G.auto=true;G.manual=false;G.input.pull=1;return [b.name||b.mob,khSpec(CH)]""")))
    cells={};names=[]
    for s in range(40):
        await g.ev('__fr(30)')
        c=await g.ev(E("try{const L=[];khCollectCore(G,G.player,(...a)=>L.push(a.length===1?a[0]:a.find(x=>x&&typeof x==="object")||{}));return L.map(e=>[e.n||e.label,String(e.value??'')])}catch(e){return String(e)}"))
        if isinstance(c,list):
            for n,v in c:cells.setdefault(n,[]).append(v)
        elif s==0:print('core',c)
        if s in (14,24,39):names.append(await g.shot('%s%d_%s_%d'%(cls,tree,gear,s)))
    print(json.dumps(dict(k=cls+str(tree),cells={k:[len(v),sorted(set(v))[:12]] for k,v in cells.items()}),ensure_ascii=False));print(g.errors[:3])
    sheet(names,'%s%d_%s_sheet'%(cls,tree,gear),1,760)
    for n in names:os.remove(n)
    await bye(g)
asyncio.run(main())
