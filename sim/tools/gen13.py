import json
exec(open('/home/claude/bal/fm/gen.py').read().split('tasks=suite')[0])
r=sha('origin/main');V={'y':dict(ref=r,diff='b4.diff'),'a':dict(ref=r,sub=[OLD]),'b':dict(ref=r,diff='b4.diff',sub=[OLD])}
tasks=[dict(name='fin',ver='y',kind='rp',js=['raid.js','camp.js','replay.js'],data='snap.json',arg=dict(tag='fin',rep=1,set={}),sec=3,chunk=10)]
for v in 'ab':
    def add(n,cs,sec=2.2,**k): t=T(v+'_'+n,cs,sec=sec,**k);t['ver']=v;tasks.append(t)
    add('mixn',cells('night',['nt_rider','nt_king','nt_gargoyle','nt_count'],D13,[0,6],gear='T3h'),comt=0)
    add('full',cells('night',['nt_rider','nt_king','nt_gargoyle','nt_count'],D13,[0,6],gear='T3'))
    k=[dict(dg=d,lv=lv,gear=g) for g,ls in (('T0',(4,6)),('T1',(8,10)),('T2',(12,14)),('T3',(15,18,20))) for lv in ls for d in ('ruins','xiong','xuangong','liubo','tiangui')]
    tasks.append(dict(name=v+'_ks',ver=v,kind='ks',js=['ks3.js'],arg=dict(runs=k),rep=5,sec=1.6,chunk=10))
json.dump(dict(title='平衡定稿验收',shards=14,versions=V,tasks=tasks),open('/home/claude/bal/farm/sim/plan.json','w'),ensure_ascii=False,indent=0)
