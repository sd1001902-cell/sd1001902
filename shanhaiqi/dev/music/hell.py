"""山海契 · 炼狱《炼狱》 4/4 120，C 弗里几亚属音阶 + 三全音（C Db E F F# G Ab Bb）。笨重、压人、烧着的。写法照一刀斩《梼杌》：
每一拍都是太鼓的重踏；低音弦乐 + 低音提琴带三全音的八分音符 riff（3+3+2 重音）；铜管在低处吼山海契主题的头（五-一-二-三-五 → G C Db E G）。
前奏 1-4 重踏越来越近 | A 5-12 铜管主题，二胡在高处尖叫回应 | B 13-20 每两小节升全音（C→D→E→F#）
C 21-28 半速：每小节只砸一下，合唱；再八分音符踏回来、半音往上挤 | D 29-36 全奏，笛子二胡在最高处唱主题。循环 5 → 36。"""
from mlib import Song, pitch

S = Song(120, seed=341)
INTRO_BARS, TOTAL_BARS = 4, 36
ER = S.track('二胡', 1, 40, vol=124, rev=62, pan=50)
DI = S.track('笛子', 0, 73, vol=104, rev=66, pan=76)
OS = S.track('低音弦乐', 3, 48, bank=40, vol=124, rev=40, pan=58)
CB = S.track('低音提琴', 4, 43, vol=110, rev=40, pan=64)
TB = S.track('长号', 5, 57, vol=92, rev=52, pan=56)
HN = S.track('圆号', 6, 60, vol=100, rev=58, pan=72)
TK = S.track('太鼓', 7, 116, vol=104, rev=44, pan=60)
VT = S.track('高音颤弓', 8, 44, bank=20, vol=96, rev=70, pan=70)
KT = S.track('打击', 9, 0, vol=106, rev=42, pan=64)
TP = S.track('定音鼓', 10, 47, vol=108, rev=56, pan=64)
CO = S.track('合唱', 11, 52, vol=94, rev=82, pan=64)
PD = S.track('中音颤弓', 12, 44, vol=88, rev=66, pan=60)
RV = S.track('反向镲', 13, 119, vol=94, rev=60, pan=64)
PP = S.track('琵琶', 14, 106, vol=108, rev=46, pan=88)
BR = S.track('铜管齐奏', 15, 61, vol=96, rev=56, pan=64)

ROOT = {b: 'C' for b in range(1, 37)}
ROOT.update({7: 'Db', 11: 'Db', 12: 'G', 15: 'D', 16: 'D', 17: 'E', 18: 'E', 19: 'F#', 20: 'F#', 26: 'Db', 27: 'D', 28: 'Eb', 31: 'Db', 33: 'Ab', 34: 'Bb', 35: 'G'})
RIFF = [0, 0, 12, 0, 6, 0, 7, 6]


def r2(b):
    p = pitch(ROOT[b] + '2')
    return p - 12 if p > pitch('G2') else p


def riff(b0, b1, vel=86, brass=True):
    for b in range(b0, b1 + 1):
        r = r2(b)
        for k, off in enumerate(RIFF):
            a = 24 if k in (0, 3, 6) else 0
            S.note(OS, S.bar(b) + k * .5, .34, r + off, vel + a)
            if k in (0, 3, 6):
                S.note(CB, S.bar(b) + k * .5, .4, r + off - 12 if r + off - 12 >= pitch('E1') else r + off, vel + 4)
                if brass:
                    S.note(TB, S.bar(b) + k * .5, .4, r + off, vel - 6)


def stomp(b0, b1, base=104, eighths=False):
    for b in range(b0, b1 + 1):
        for beat, dv in ((0, 18), (1, 0), (2, 10), (3, 0)):
            S.note(TK, S.bar(b) + beat, .45, 'D2', base + dv)
        if eighths:
            for beat in range(4):
                S.note(TK, S.bar(b) + beat + .5, .3, 'A2', base - 30)
        p = pitch(ROOT[b] + '2')
        S.note(TP, S.bar(b), .8, p if p <= pitch('A2') else p - 12, base - 6)


def stab(bar, pos, v=106):
    r = pitch(ROOT[bar] + '3')
    for p in (r, r + 1, r + 6):
        S.note(BR, S.bar(bar) + pos, .4, p, v)
        S.note(HN, S.bar(bar) + pos, .4, p + 12, v - 14)


def crash(bar, v=112):
    S.note(KT, S.bar(bar), 2, 'E3', v)
    S.note(KT, S.bar(bar), 2, 'C#3', v - 16)


def ramp(tr, b0, beats, v0, v1, steps=16):
    for k in range(steps + 1):
        S.cc(tr, S.bar(b0) + beats * k / steps, 11, int(v0 + (v1 - v0) * k / steps))


# 前奏：重踏越来越近
for b in range(1, 5):
    for beat in range(4):
        S.note(TK, S.bar(b) + beat, .45, 'D2', 60 + (b - 1) * 14 + (12 if beat == 0 else 0))
S.note(CB, S.bar(1), 16, 'C2', 70)
S.seq(CO, 3, 'C3+Db3+G3:8', vel=60)
S.note(RV, S.bar(5) - 3.29, 3.4, 'C4', 94)
stab(4, 3, 116)

# A 5-12：主题的头五-一-二-三-五（G C Db E G），第二句顶到 Ab、Bb 再落回 C
M3 = ('r:.5 G2:.5 >^C3:1 Db3:.5 E3:.5 >^G3:1 | >^Ab3:1.5 G3:.5 E3:.5 Db3:.5 C3:1 | >^Db3:2 C3:1 Bb2:1 | ^C3:4 |'
      'r:.5 G2:.5 >^C3:1 Db3:.5 E3:.5 >^G3:1 | >^Bb3:1.5 Ab3:.5 G3:.5 E3:.5 F3:1 | >^E3:1 Db3:1 C3:1 Bb2:1 | >^C3:2 r:2')
S.seq(BR, 5, M3, vel=108)
S.seq(HN, 5, M3, vel=96, oct=1)
riff(5, 12, brass=False)
stomp(5, 12)
crash(5)
S.seq(ER, 8, 'r:2 ~^Db6:1 C6:1', vel=100)
S.seq(DI, 8, 'r:2 ~^Db6:1 C6:1', vel=94)
S.seq(ER, 12, 'r:2 ~^E6:1 F6:1', vel=104)
S.seq(DI, 12, 'r:2 ~^E6:1 F6:1', vel=96)
for b in range(5, 13):
    r = pitch(ROOT[b] + '4')
    for beat in (0, 2):
        for k in range(4):
            S.note(PP, S.bar(b) + beat + k * .25, .22, r, 54 + k * 5)
            S.note(PP, S.bar(b) + beat + k * .25, .22, r + 1, 48 + k * 5)

# B 13-20 全音一级级往上
HEAD = '>G4:.5 C5:.5 >Db5:.5 E5:.5 >~^G5:2 | F5:1 E5:1 ~^Db5:2'
for i, bar in enumerate((13, 15, 17, 19)):
    S.seq(ER, bar, HEAD, vel=104, tr_=2 * i)
    S.seq(DI, bar, HEAD, vel=96, tr_=2 * i + 12)
    S.note(VT, S.bar(bar), 8, pitch('C5') + 2 * i + 1, 80)
    stab(bar, 1.5)
    stab(bar + 1, 0, 100)
    stab(bar + 1, 2.5, 108)
riff(13, 20, vel=90)
stomp(13, 20, base=108, eighths=True)
crash(13)
crash(17, 116)
S.note(RV, S.bar(21) - 3.29, 3.4, 'C4', 90)

# C 21-28 半速重砸，再挤上去
for b in range(21, 25):
    S.note(TK, S.bar(b), .5, 'D2', 126)
    S.note(TK, S.bar(b) + 2.5, .4, 'A2', 84)
    S.note(TP, S.bar(b), 1.5, 'C2', 116)
    for p in ('C2', 'Db2', 'G2'):
        S.note(TB, S.bar(b), 1.2, p, 112)
    S.note(KT, S.bar(b), 2, 'E3', 98)
S.note(CB, S.bar(21), 16, 'C2', 92)
S.seq(CO, 21, 'C3+Db3+G3:8 C3+Db3+F#3:8', vel=70)
S.seq(ER, 22, 'r:2 ~^G4:2 | ~^Ab4:4', vel=84)
S.seq(ER, 24, 'r:2 ~^F#4:2', vel=84)
riff(25, 28, vel=86)
stomp(25, 26, base=104)
stomp(27, 28, base=110, eighths=True)
for b, n in ((25, 'C5'), (26, 'Db5'), (27, 'D5'), (28, 'Eb5')):
    S.note(VT, S.bar(b), 4, n, 100)
ramp(VT, 25, 16, 40, 127, 32)
S.seq(BR, 25, '>^C3:4 >^Db3:4 >^D3:4 >^Eb3:2 >^E3:2', vel=104)
S.seq(CO, 25, 'C4+G4:4 Db4+Ab4:4 D4+A4:4 Eb4+Bb4:2 E4+B4:2', vel=74)
for k in range(16):
    S.note(TP, S.bar(28) + k * .25, .25, 'C2', 60 + k * 4)
S.note(RV, S.bar(29) - 3.29, 3.4, 'C4', 96)

# D 29-36 冲顶：笛子二胡在最高处唱主题
TOP = ('r:.5 G5:.5 >^C6:1 Db6:.5 E6:.5 >^G6:1 | >^Ab6:1.5 G6:.5 E6:.5 Db6:.5 C6:1 | >^Db6:2 C6:1 Bb5:1 | ^C6:4 |'
       'r:.5 G5:.5 >^C6:1 Db6:.5 E6:.5 >^G6:1 | >^Bb6:1.5 Ab6:.5 G6:.5 E6:.5 F6:1 | >^E6:1 Db6:1 C6:1 Bb5:1 | >^C6:2 r:2')
S.seq(DI, 29, TOP, vel=100)
S.seq(ER, 29, TOP, vel=104, oct=-1)
S.seq(BR, 29, M3, vel=104)
riff(29, 36, vel=92)
stomp(29, 35, base=112, eighths=True)
for beat, v in ((0, 124), (1, 110), (1.5, 116)):
    S.note(TK, S.bar(36) + beat, .45, 'D2', v)
crash(29, 124)
crash(33, 118)
for b in range(29, 37):
    for x in ('C4', 'G4', 'Db5'):
        S.note(PD, S.bar(b), 3.9, pitch(x) + (pitch(ROOT[b] + '4') - pitch('C4')), 64)
S.seq(CO, 29, 'C4+G4+C5:32', vel=64)
stab(36, 2.5, 118)
for k in range(4):
    S.note(KT, S.bar(36) + 3 + k * .25, .2, 'G2' if k < 2 else 'F2', 96)

S.cc(KT, S.bar(TOTAL_BARS + 1) + 8, 110, 0)
S.write('/home/claude/shqmus/hell.mid')
print('ok', INTRO_BARS * 4 * 60 / S.bpm, TOTAL_BARS * 4 * 60 / S.bpm)
