# 看“从刚满级逐周打”的结果：python3 camp.py 目录 名字前缀(camp_near…)
import json,sys,statistics as S,collections as C
sys.path.insert(0,'/home/claude/bal/fm');from an import BN,NM
R=sys.argv[1];names=sys.argv[2:]
ORD=[('youdu',0,'普通幽都'),('tianqing',0,'普通天倾'),('night',0,'普通王庭'),('youdu',1,'英雄幽都'),('tianqing',1,'英雄天倾'),('night',1,'英雄王庭')]
BO=dict(youdu=['t_fei','t_taowu','t_tuo','t_qiongqi','t_lei','t_hundun','t_yong','t_taotie'],tianqing=['tq_xiqu','tq_kunpeng','tq_xiangliu','tq_chen','tq_zhurong','tq_ge','tq_chiyou','tq_gonggong'],night=['nt_gargoyle','nt_wolf','nt_rider','nt_siren','nt_count','nt_witch','nt_king','nt_dragon'])
def load(n):
    A=[]
    for l in open(f'{R}/{n}.txt'):
        if l.startswith('{'):
            j=json.loads(l)
            if j['x']=='e':print('出错',j);continue
            A.append(j)
        elif l.strip():print('??',l[:160])
    return A
for n in names:
    A=load(n);W=sorted({j['w'] for j in A});NW=max(j['wk'] for j in A)+1
    print('=====',n,'世界',len(W),'周',NW)
    for w in range(NW):
        r=[j for j in A if j['x']=='w' and j['wk']==w]
        if not r:continue
        ks=[j for j in A if j['x']=='k' and j['wk']==w]
        print('第%d周末 我 %.1f 队友 %.1f（最低 %.1f 最高 %.1f）｜我的套装件数 T1 %.1f T2 %.1f T3 %.1f ｜队友平均 T1 %.1f T2 %.1f T3 %.1f ｜核心橙 我 %d%% 队友 %.1f/9 ｜镇石 %.1f 层 限时 %d%%'%(w+1,S.mean(j['pil'] for j in r),S.mean(j['cil'] for j in r),S.mean(j['lo'] for j in r),S.mean(j['hi'] for j in r),*[S.mean(j['ps'][i] for j in r) for i in (0,1,2)],*[S.mean(j['cs'][i] for j in r) for i in (0,1,2)],100*S.mean(j['core'] for j in r),S.mean(j['cores'] for j in r),S.mean(j['lv'] for j in ks),100*S.mean(j['in'] for j in ks)))
    B=[j for j in A if j['x']=='b']
    for dg,h,t in ORD:
        print('--',t)
        for b in BO[dg]:
            line=[]
            for w in range(NW):
                v=[j for j in B if j['dg']==dg and j['h']==h and j['b']==b and j['wk']==w]
                if not v:line.append('—');continue
                ww={j['w'] for j in v};won={j['w'] for j in v if j['win']}
                f=[j for j in v if j['k']==1]
                line.append('%2d人到 过%2d 首次%3d%% 每次%3d%% 装%.0f/%.0f'%(len(ww),len(won),100*S.mean(j['win'] for j in f),100*S.mean(j['win'] for j in v),S.mean(j['pil'] for j in f),S.mean(j['cil'] for j in f)))
            print('  %-3s '%BN.get(b,b),' ｜ '.join(line))
