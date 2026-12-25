import sys,json,statistics as S,collections as C
d=sys.argv[1];sys.path.insert(0,'/home/claude/bal/fm');sys.argv=['x',d]
import an;an.R=d
from an import rel,NM,f
for n in ('mixn','full','t1','t2'):
    A,B=an.load('a_'+n),an.load('b_'+n);b,y,DB,Bs=rel(B)
    ks=sorted({r['k'] for r in A});sd=lambda R:{(r['b'],r['k'],r['s'] if 's' in r else i):r for i,r in enumerate(R)}
    print(n,'流派差 %.2f'%(max(b.values())/min(b.values())),f(B))
    print('  ',' '.join('%s %.2f'%(NM[k],b[k]) for k in sorted(b,key=lambda k:-b[k])))
    a,x,DA,_=rel(A)
    for k in ks:
        print('   ',NM[k],'秒伤 %d → %d (%+.1f%%)'%(S.mean(r['dps'] for r in A if r['k']==k),S.mean(r['dps'] for r in B if r['k']==k),100*(S.mean(r['dps'] for r in B if r['k']==k)/S.mean(r['dps'] for r in A if r['k']==k)-1)))
def ks(p):
    D=C.defaultdict(list)
    for l in open(p):
        if l.startswith('{'):
            j=json.loads(l);D[j['gear'],j['lv']].append(j)
        elif l.strip():print('??',l[:200])
    return D
import os
L=[x for x in ('l10','l9','l8') if os.path.exists(f'/home/claude/bal/fm/{d}/{x}_ks.txt')]
if L:
    X=[ks(f'/home/claude/bal/fm/{d}/{x}_ks.txt') for x in L]
    for k in sorted(X[0]):print('流波',k,' ｜ '.join('%s 限时%d/%d 倒%.1f 团灭%d 用时%.2f'%(n,sum(r['in'] for r in x[k]),len(x[k]),S.mean(r['dead'] for r in x[k]),sum(r['wipe'] for r in x[k]),S.median(r['t']/r['lim'] for r in x[k])) for n,x in zip(L,X)))
    print('合计',' ｜ '.join('%s 限时%d/%d 倒%.1f 团灭%d'%(n,sum(r['in'] for v in x.values() for r in v),sum(len(v) for v in x.values()),S.mean(r['dead'] for v in x.values() for r in v),sum(r['wipe'] for v in x.values() for r in v)) for n,x in zip(L,X)))
