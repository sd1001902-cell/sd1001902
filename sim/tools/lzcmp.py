import json,sys
def rd(p):
    D={}
    for l in open(p):
        if l.startswith('{'):
            j=json.loads(l);D[j['key'],j['gear'],j['dn'],j['n']]=j
        elif l.strip():print(p,l[:300])
    return D
A,B=rd(sys.argv[1]),rd(sys.argv[2])
for k in B:
    a,b=A.get(k),B[k]
    if not a:continue
    m=B.get((k[0],k[1],'best',k[3]),b)['dps'];ma=A.get((k[0],k[1],'best',k[3]),a)['dps']
    print(k[1],k[0],k[2],'%d目标'%k[3],'秒伤 %d→%d (%+.0f%%)'%(a['dps'],b['dps'],100*(b['dps']/max(1,a['dps'])-1)),'占代打 %d%%→%d%%'%(100*a['dps']/ma,100*b['dps']/m),'手按 %d→%d 亮/分 %s→%s 亮着 %d→%d%% 按不动 %d→%d%% 空 %d→%d%% 挨 %d→%d'%(a['mpm'],b['mpm'],a['edge'],b['edge'],a['lit'],b['lit'],a['stuck'],b['stuck'],a['idle'],b['idle'],a['taken'],b['taken']),'奶 %d→%d'%(a['heal'],b['heal']) if a['heal'] else '')
