# 小工具：按原文替换，替换前确认只出现一次。用法见各批的补丁脚本。
import sys
def sub(p, pairs):
    s = open(p, encoding='utf8').read()
    for a, b in pairs:
        assert s.count(a) == 1, (p, s.count(a), a[:80])
        s = s.replace(a, b, 1)
    open(p, 'w', encoding='utf8').write(s)
def app(p, text):
    open(p, 'a', encoding='utf8').write(text)
