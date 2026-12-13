"""集市的曲子（2.2 新加）：python3 compose_shop.py 只写 shop.mid 并把它记进 meta.json，不动原来八首；再 python3 render.py shop 出 MP3。
G 宫五声，96 拍，轻快不吵：古筝分解和弦打底，笛子唱主句，二胡在后半接一句，琵琶点拍，木鱼和铃鼓带一点集市的热闹。两小节引子 + 十六小节循环。"""
import os, json
from mlib import Song, chords_of, pitch, PAD
from acc import arp, pad, bass
import compose
from compose import Arr, HERE


def shop():
    S = Song(96, seed=23)
    T = dict(DI=S.track('笛', 0, 73, vol=100, rev=70, pan=72), ER=S.track('二胡', 1, 40, vol=108, rev=68, pan=50), ZH=S.track('古筝', 2, 107, vol=98, rev=64, pan=38), PP=S.track('琵琶', 3, 106, vol=96, rev=50, pan=90),
             CB=S.track('低音', 4, 43, vol=88, rev=46, pan=64), YQ=S.track('扬琴', 5, 15, vol=84, rev=66, pan=100), ST=S.track('弦乐', 6, 49, vol=64, rev=80, pan=64), TK=S.track('太鼓', 7, 116, vol=70, rev=50, pan=60), KT=S.track('打击', 9, 0, vol=78, rev=46, pan=64))
    CH = chords_of('G G | G Em C D G Em C/D G | Em C G D Em C D D'); a = Arr(S, CH, T)
    A = 'B4:.5 D5:.5 E5:1 D5:.5 B4:.5 A4:1 | G4:.5 A4:.5 B4:1 ^E5:2 | E5:.5 G5:.5 A5:1 G5:.5 E5:.5 D5:1 | ^D5:1.5 E5:.5 ^A4:2 | B4:.5 D5:.5 E5:1 G5:.5 E5:.5 D5:1 | E5:.5 G5:.5 A5:1 ^B5:2 | A5:.5 G5:.5 E5:.5 G5:.5 A5:.5 G5:.5 E5:.5 D5:.5 | ^G5:3 r:1'
    B = '~^E4:1.5 G4:.5 B4:1 A4:1 | ^G4:2 E4:1 G4:1 | ~^D4:1.5 E4:.5 G4:1 B4:1 | ^A4:3 r:1 | ~^B4:1.5 A4:.5 G4:1 E4:1 | ^G4:2 A4:1 B4:1 | ^D5:1.5 B4:.5 A4:1 B4:1 | ^A4:2 D5:1 E5:1'
    ECHO = 'r:2 r:1 B5:.5 D6:.5 | r:4 | r:2 r:1 A5:.5 B5:.5 | r:2 D6:.5 B5:.5 A5:1 | r:2 r:1 E5:.5 G5:.5 | r:4 | r:4 | r:2 A5:.5 B5:.5 D6:1'
    # 引子：古筝起，木鱼点拍
    arp(S, a.ZH, CH, 1, 2, vel=56); S.note(a.CB, S.bar(1), 8, 'G2', 54)
    # 前八小节：笛子主句
    S.seq(a.DI, 3, A, vel=84); arp(S, a.ZH, CH, 3, 10, vel=54); pad(S, a.ST, CH, 3, 10, vel=30)
    bass(S, a.CB, CH, 3, 10, octv=2, vel=58, low=31, rhythm=[(0, 2, 'R', 4), (2, 2, '5', 0)])
    # 后八小节：二胡接一句，扬琴在高处应两声，笛子歇着
    S.seq(a.ER, 11, B, vel=84); S.seq(a.YQ, 11, ECHO, vel=62); arp(S, a.ZH, CH, 11, 18, n=16, vel=48, acc=10); pad(S, a.ST, CH, 11, 18, vel=38)
    bass(S, a.CB, CH, 11, 18, octv=2, vel=60, low=31, rhythm=[(0, 2, 'R', 4), (2, 2, '5', 0)])
    for b in range(1, 19):
        t = S.bar(b); c2 = [pitch(x) for x in PAD[a.chord(b, 2)]]; c0 = [pitch(x) for x in PAD[a.chord(b, 0)]]
        # 琵琶：二、四拍点一下和弦里的音
        if b >= 3: S.note(a.PP, t + 1, .5, c0[2] + 12, 58); S.note(a.PP, t + 1.5, .4, c0[1] + 12, 46); S.note(a.PP, t + 3, .5, c2[2] + 12, 56); S.note(a.PP, t + 3.5, .4, c2[0] + 12, 44)
        # 木鱼（高、低）和铃鼓
        for pos, n, v in ((0, 'F5', 50), (1, 'E5', 40), (1.5, 'E5', 34), (2, 'F5', 46), (3, 'E5', 40), (3.5, 'E5', 36)): S.note(a.KT, t + pos, .2, n, v + (6 if b >= 11 else 0))
        if b >= 3:
            for pos in (1, 3): S.note(a.KT, t + pos, .2, 'F#3', 34)
            S.note(a.TK, t, .5, 'D2', 50); S.note(a.TK, t + 2.5, .4, 'D2', 36)
    S.write(os.path.join(HERE, 'shop.mid'))
    return dict(bpm=S.bpm, intro=2, total=18, bpb=4, lufs=-17.5)


if __name__ == '__main__':
    p = os.path.join(HERE, 'meta.json'); M = json.load(open(p)); M['shop'] = shop(); json.dump(M, open(p, 'w')); print('集市曲写完，meta 里现在有：', ', '.join(M))
