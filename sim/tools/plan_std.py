# 出一份标准对照任务：python3 plan_std.py 旧版本 新版本 → 写 sim/plan.json
import json,os,sys
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'plan_lib.py')).read()
exec(src.replace("sha('b925de5')","sha(sys.argv[1])").replace("sha('origin/main')","sha(sys.argv[2])").replace('os.path.abspath(__file__)','os.path.abspath(sys.argv[0])'))
tasks=suite('a')+suite('b')
# 集合石自动补满、第一次去
for nm,dg,bs,g,h,core in (('first_yd','youdu',Y,'T0',False,0),('first_tq','tianqing',Q,'T1',False,0),('first_n','night',N,'T2',False,1),('first_hy','youdu',Y,'T1',True,0),('first_hq','tianqing',Q,'T2',True,1),('first_hn','night',N,'T3',True,1)):
    t=T('r_'+nm,cells(dg,bs,[('mage',1),('warrior',2)],[0,8],gear=g,crew='',heroic=h),master=0,core=core,comt=1 if core and g=='T3' else 0);t['ver']='r';tasks.append(t)
tasks.append(dict(name='b_stuck',ver='b',kind='raw',js=['stuck.js'],sec=40));tasks.append(dict(name='b_arrow',ver='b',kind='raw',js=['arrow3.js'],sec=20))
json.dump(dict(title='标准对照 '+sys.argv[1]+' → '+sys.argv[2],versions=V,tasks=tasks),open(os.path.join(R,'plan.json'),'w'),ensure_ascii=False,indent=0)
import collections
c=collections.Counter()
for t in tasks:
    n=sum(x['n'][1]-x['n'][0] for x in t['arg']['cells']) if t['kind']=='rv' else len(t['arg']['runs'])*t['rep'] if t['kind']=='ks' else 65 if t['kind']=='dm' else 1
    c[t['kind']]+=n;c['sec']+=n*t['sec']
print(dict(c),'估计 %.0f 核秒，80 核约 %.0f 秒'%(c['sec'],c['sec']/80))
