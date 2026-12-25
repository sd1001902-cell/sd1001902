# 出任务用的零件：首领名单、流派、按格子出团本任务。a/b 用同一批队友，r 用集合石真实补人
import json,subprocess,sys
import os
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))   # sim/
sha=lambda r:subprocess.run(['git','-C',R,'rev-parse',r],capture_output=True,text=True).stdout.strip()
OLD=['+(m.x??.58)*.93+readiness(q,m,scores)','+m.x*.55']      # 按老办法挑人，前后两版才是同一批队友
V={'a':dict(ref=sha('b925de5'),sub=[OLD]),'b':dict(ref=sha('origin/main'),sub=[OLD]),'r':dict(ref=sha('origin/main'))}
D13=[('warrior',1),('warrior',2),('paladin',2),('hunter',0),('hunter',1),('hunter',2),('rogue',0),('rogue',1),('rogue',2),('priest',2),('mage',0),('mage',1),('mage',2)]
Y=['t_fei','t_taowu','t_tuo','t_qiongqi','t_lei','t_hundun','t_yong','t_taotie']
Q=['tq_xiqu','tq_kunpeng','tq_xiangliu','tq_chen','tq_zhurong','tq_ge','tq_gonggong','tq_chiyou']
N=['nt_gargoyle','nt_wolf','nt_count','nt_witch','nt_rider','nt_siren','nt_king','nt_dragon']
TANK=[('warrior',0),('paladin',0)];HEAL=[('priest',0),('priest',1),('paladin',1)];D4=[('mage',1),('warrior',2),('hunter',2),('rogue',0)]
def cells(dg,bs,sp,n,**k): return [dict(dg=dg,boss=b,cls=c,ti=t,n=n,**k) for b in bs for c,t in sp]
def T(name,cs,sec=2.2,js=('raid.js','rv.js'),**com): return dict(name=name,kind='rv',js=list(js),arg=dict(com=com,cells=cs),sec=sec,chunk=10)
def suite(v):
    o=[]
    def add(n,*a,**k): t=T(v+'_'+n,*a,**k);t['ver']=v;o.append(t)
    add('rank',cells('night',['nt_rider','nt_king','nt_gargoyle','nt_count'],D13,[5,17],gear='T3'))
    add('n3',cells('night',['nt_wolf','nt_witch','nt_siren'],D4,[0,12],gear='T3'))
    add('dragon',cells('night',['nt_dragon'],D4+TANK+HEAL,[0,24],gear='T3'),sec=2.6)
    add('chiyou',cells('tianqing',['tq_chiyou'],D4+TANK+HEAL,[0,24],gear='T2'),sec=2.4)
    add('tq',cells('tianqing',Q[:7],D4,[0,8],gear='T2'))
    add('yd',cells('youdu',Y,D4,[0,8],gear='T1'),core=0,comt=0)
    # 高一档去打低一档
    add('over_n',cells('night',N,D4,[0,6],gear='H3'),core=2,comt=2)
    add('over_q',cells('tianqing',Q,D4,[0,6],gear='T3'))
    add('over_y',cells('youdu',Y,D4,[0,6],gear='T2'))
    k=[dict(dg=d,lv=lv,gear=g) for g,ls in (('T0',(3,4,5,6)),('T1',(8,10)),('T2',(12,14,15)),('T3',(15,16,18,20))) for lv in ls for d in ('ruins','xiong','xuangong','liubo','tiangui')]
    o.append(dict(name=v+'_ks',ver=v,kind='ks',js=['ks3.js'],arg=dict(runs=k),rep=6,sec=1.6,chunk=10))
    o.append(dict(name=v+'_dm',ver=v,kind='dm',js=['lib.js','dm.js'],arg=dict(s=6,gear=['T0','T1','T2','T3','H3'],n=[1,3,5]),specs=[c+str(t) for c,t in D13],sec=6))
    return o
