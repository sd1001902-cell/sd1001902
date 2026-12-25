import json,sys,statistics as S,collections as C
sys.path.insert(0,'/home/claude/bal/fm');from an import BN,NM
R,a,b=sys.argv[1:4]
L=lambda n:[json.loads(l) for l in open(f'{R}/{n}.txt') if l.startswith('{')]
A,B=L(a),L(b);NW=max(j["wk"] for j in A if "wk" in j)+1
for n,X in ((a,A),(b,B)):
    for j in X:
        if j['x']=='e':print('出错',n,j)
    print(n,'每周末 我/队友装等',' '.join('%.1f/%.1f'%(S.mean(j['pil'] for j in X if j['x']=='w' and j['wk']==w),S.mean(j['cil'] for j in X if j['x']=='w' and j['wk']==w)) for w in range(NW)),'镇石限时最高层',' '.join('%.1f'%S.mean(max([k['lv'] for k in X if k['x']=='k' and k['w']==wd and k['wk']==w and k['in']] or [0]) for wd in {j['w'] for j in X}) for w in range(NW)))
ORD=[('youdu',0,'普通幽都'),('tianqing',0,'普通天倾'),('night',0,'普通王庭'),('youdu',1,'英雄幽都'),('tianqing',1,'英雄天倾'),('night',1,'英雄王庭')]
band=lambda j:(j['pil']+9*j['cil'])/10;BD=((41,43),(43,45),(45,47),(47,49),(49,51),(51,53),(53,55),(55,57),(57,60))
for dg,h,t in ORD:
    print('--',t);
    for lo,hi in BD:
        o=[]
        for X in (A,B):
            v=[j for j in X if j['x']=='b' and j['dg']==dg and j['h']==h and lo<=band(j)<hi]
            o.append('%3d%%(%3d次)'%(100*S.mean(j['win'] for j in v),len(v)) if len(v)>=15 else '   —     ')
        if any('%' in x for x in o):print('   装等 %d-%d  前 %s 后 %s'%(lo,hi,*o))
    # 第几周全通
    for n,X in (('前',A),('后',B)):
        last={'youdu':'t_taotie','tianqing':'tq_gonggong','night':'nt_dragon'}[dg];wk=[]
        for wd in {j['w'] for j in X}:
            f=[j['wk']+1 for j in X if j['x']=='b' and j['w']==wd and j['dg']==dg and j['h']==h and j['b']==last and j['win']];wk.append(min(f) if f else 9)
        wip=[sum(1-j['win'] for j in X if j['x']=='b' and j['w']==wd and j['dg']==dg and j['h']==h) for wd in {j['w'] for j in X}]
        print('   ',n,'第一次通关在第几周 ',dict(sorted(C.Counter(wk).items())),'中位',S.median(wk),'平均灭团 %.1f 次'%S.mean(wip))
print('== 英雄王庭、英雄天倾逐个首领（全队装等 53 到 57）')
for dg in ('tianqing','night'):
    for b in dict.fromkeys(j['b'] for j in A if j['x']=='b' and j['dg']==dg):
        r=[]
        for X in (A,B):
            v=[j for j in X if j['x']=='b' and j['b']==b and j['h']==1 and 53<=band(j)<57];r.append('%3d%%(%d)'%(100*S.mean(j['win'] for j in v),len(v)) if v else '—')
        print('  ',BN[b],'前',r[0],'后',r[1])
