# 看标准对照的结果：python3 an.py 结果目录
import json,sys,statistics as S,collections as C,math
R=sys.argv[1] if len(sys.argv)>1 else 'result'
NM=dict(warrior0='铁壁',warrior1='破阵',warrior2='狂澜',paladin0='守誓',paladin1='圣疗',paladin2='惩戒',hunter0='精准',hunter1='驭兽',hunter2='游猎',rogue0='奇袭',rogue1='淬毒',rogue2='影遁',priest0='祈愈',priest1='护佑',priest2='咒',mage0='炎',mage1='冰',mage2='雷')
BN=dict(nt_rider='骑士',nt_king='伪王',nt_gargoyle='石像鬼',nt_count='伯爵',nt_witch='女巫',nt_wolf='狼王',nt_siren='女妖',nt_dragon='黑龙',tq_chiyou='蚩尤',tq_xiangliu='相柳',tq_xiqu='犀渠',tq_kunpeng='鲲鹏',tq_chen='沉祝',tq_zhurong='祝融',tq_ge='戈',tq_gonggong='共工',t_fei='蜚',t_taowu='梼杌',t_tuo='橐',t_qiongqi='穷奇',t_lei='雷',t_hundun='混沌',t_yong='墉',t_taotie='饕餮')
def load(n):
    o=[]
    for l in open(f'{R}/{n}.txt'):
        if l.startswith('{'):
            j=json.loads(l)
            if j.get('fail') or j.get('err'): print('报错',n,str(j)[:300]);continue
            o.append(j)
        elif l.strip(): print('??',n,l[:200])
    return o
def role(k): return '坦' if k in('warrior0','paladin0') else '奶' if k in('priest0','priest1','paladin1') else '伤'
def rel(R):
    B=sorted({r['b'] for r in R});K=sorted({r['k'] for r in R});D=C.defaultdict(list)
    for r in R:D[r['b'],r['k']].append(r['dps'])
    M={b:S.mean(S.mean(D[b,k]) for k in K) for b in B}
    return {k:S.mean(S.mean(D[b,k])/M[b] for b in B) for k in K},{k:S.mean(S.mean(D[b,k]) for b in B) for k in K},D,B
def w(v):return sum(r['w'] for r in v)
def f(v):
    if not v:return '—'
    n=len(v);return '%d/%d(%2.0f%%) %3.0f秒 倒%.1f 队%d'%(w(v),n,100*w(v)/n,S.mean([r['t'] for r in v if r['w']] or [0]),S.mean(r['d'] for r in v),S.mean(r['team'] for r in v))
if __name__=='__main__':
    p=json.load(open(f'{R}/plan.json'));print({k:v['ref'][:8] for k,v in p['versions'].items()})
    a,x,DA,B=rel(load('a_rank'));b,y,DB,_=rel(load('b_rank'))
    print('流派差 前 %.2f 后 %.2f'%(max(a.values())/min(a.values()),max(b.values())/min(b.values())))
    for k in sorted(b,key=lambda k:-b[k]):
        d=[S.mean(DB[q,k])/S.mean(DA[q,k])-1 for q in B]
        print('  %-3s 前 %.2f 后 %.2f ｜%d → %d (%+.1f%%)  '%(NM[k],a[k],b[k],x[k],y[k],100*(y[k]/x[k]-1)),' '.join('%s%+.0f'%(BN[q],100*z) for q,z in zip(B,d)))
    for n in ('rank','n3','dragon','chiyou','tq','yd','over_n','over_q','over_y'):
        G=C.defaultdict(lambda:[[],[]]);T=[[],[]]
        for i,v in enumerate('ab'):
            for r in load(f'{v}_{n}'):G[r['b'],r['g'],role(r['k'])][i].append(r);T[i].append(r)
        print('==',n,'｜前',f(T[0]),'｜后',f(T[1]))
        for k in G: print('   %-3s %s %s'%(BN.get(k[0],k[0]),k[1],k[2]),'｜前',f(G[k][0]),'｜后',f(G[k][1]))
