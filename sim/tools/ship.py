# 写进度和待办：ship.py 工作树 "标题" "进度正文" 待办行…
import sys
root,title,body,*todo=sys.argv[1:]
v=open(root+'/kaihuang-demo/party05/ver.txt').read().strip()
def top(p,new):
    s=open(p,encoding='utf8').read();a='<!-- /kh:auto -->\n';i=s.index(a)+len(a)
    s=s[:i]+'\n'+new.strip()+'\n'+s[i:];open(p,'w',encoding='utf8').write(s)
top(root+'/docs/kaihuang/PROGRESS.md',f'## 2026-12-25 · {title}\n\n构建 `{v}`。{body}\n')
top(root+'/docs/kaihuang/TODO.md',f'## 2026-12-25 · {title}\n\n'+'\n'.join(todo)+'\n')
