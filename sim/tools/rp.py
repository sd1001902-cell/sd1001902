import json,sys,statistics as S,collections as C
sys.path.insert(0,'/home/claude/bal/fm');from an import BN,NM
R=sys.argv[1];N=sys.argv[2:]
def L(n):
    o=[]
    for l in open(f'{R}/{n}.txt'):
        if l.startswith('{'):
            j=json.loads(l)
            if 'fail' in j or j.get('err'):print('报错',n,str(j)[:200]);continue
            o.append(j)
    return o
D={n:L(n) for n in N}
ORD=[('youdu',0,'普通幽都'),('tianqing',0,'普通天倾'),('night',0,'普通王庭'),('youdu',1,'英雄幽都'),('tianqing',1,'英雄天倾'),('night',1,'英雄王庭')]
BO=dict(youdu=['t_fei','t_taowu','t_tuo','t_qiongqi','t_lei','t_hundun','t_yong','t_taotie'],tianqing=['tq_xiqu','tq_kunpeng','tq_xiangliu','tq_chen','tq_zhurong','tq_ge','tq_chiyou','tq_gonggong'],night=['nt_gargoyle','nt_wolf','nt_rider','nt_siren','nt_count','nt_witch','nt_king','nt_dragon'])
p=lambda v:'%3d%%'%round(100*S.mean(j['win'] for j in v)) if v else '  — '
for dg,h,t in ORD:
    row=[]
    for n in N:
        v=[j for j in D[n] if j['dg']==dg and j['h']==h];row.append('%s %s 秒伤%5d'%(n,p(v),S.mean(j['team'] for j in v)) if v else '')
    v=[j for j in D[N[0]] if j['dg']==dg and j['h']==h]
    print('--',t,'家底 我%.0f 队友%.0f'%(S.mean(j['pil'] for j in v),S.mean(j['cil'] for j in v)) if v else '','｜',' ｜ '.join(x for x in row if x))
    for b in BO[dg]:
        print('    %-3s'%BN[b],'  '.join('%s %s'%(n,p([j for j in D[n] if j['b']==b and j['h']==h])) for n in N if any(j['b']==b and j['h']==h for j in D[n])))
if len(N)>1:
    a,b=D[N[0]],D[N[1]]
    print('玩家秒伤 ',N[0],'→',N[1],' '.join('%s %+.0f%%'%(NM[k],100*(S.mean(j['dps'] for j in b if j['k']==k)/S.mean(j['dps'] for j in a if j['k']==k)-1)) for k in sorted({j['k'] for j in a})))
