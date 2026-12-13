# 小工具：按「原文 -> 新文」逐条替换，每条必须正好命中一次，否则报错不写文件
import sys
def apply(path, pairs):
    s = open(path, encoding='utf8').read()
    for i, (a, b) in enumerate(pairs):
        n = s.count(a)
        if n != 1:
            print(f'!! {path} 第 {i+1} 条命中 {n} 次：{a[:70]!r}'); sys.exit(1)
        s = s.replace(a, b)
    open(path, 'w', encoding='utf8').write(s)
    print(f'ok {path} {len(pairs)} 处')
