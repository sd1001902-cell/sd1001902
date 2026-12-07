"""山海契 · 首领《首领》 150 拍，E 弗里几亚（E 上面压 F，小二度摩擦）。写法照一刀斩《穷奇》（用户说比之前好）：
低音弦乐十六分顿弓一刻不停（3+3+3+3+4 重音），铜管吼主题——山海契主题的头（五-一-二-三-五）拧进弗里几亚。
前奏 1-4：脉动 + 高音颤弓由弱到强 + 尺八风啸，最后两下铜管 | A 5-12：铜管主题，二胡后半接 | B 13-20：每两小节往上爬（E→F→F#→B7），二胡笛子十六分狂奔
C 21-28：压下来只剩心跳和尺八，再半音一级级爬上去 | D 29-36：全体冲顶。循环 5 → 36。"""
from mlib import Song, pitch

S = Song(150, seed=331)
INTRO_BARS, TOTAL_BARS = 4, 36
ER = S.track('二胡', 1, 40, vol=124, rev=62, pan=50)
DI = S.track('笛子', 0, 73, vol=106, rev=66, pan=76)
OS = S.track('低音弦乐', 4, 48, bank=40, vol=118, rev=42, pan=56)
CB = S.track('低音提琴', 5, 43, vol=104, rev=40, pan=64)
VT = S.track('高音颤弓', 6, 44, bank=20, vol=96, rev=70, pan=70)
PD = S.track('中音颤弓', 15, 44, vol=86, rev=70, pan=60)
TK = S.track('太鼓', 7, 116, vol=96, rev=40, pan=60)
SK = S.track('尺八', 8, 77, vol=108, rev=88, pan=62)
KT = S.track('打击', 9, 0, vol=106, rev=36, pan=64)
TP = S.track('定音鼓', 10, 47, vol=104, rev=50, pan=64)
TB = S.track('长号', 11, 57, vol=86, rev=56, pan=58)
HN = S.track('圆号', 13, 60, vol=96, rev=60, pan=72)
CO = S.track('合唱', 12, 52, vol=88, rev=82, pan=64)
PP = S.track('琵琶', 3, 106, vol=104, rev=44, pan=90)
ZH = S.track('古筝', 2, 107, vol=96, rev=60, pan=34)
RV = S.track('反向镲', 14, 119, vol=96, rev=60, pan=64)

V = {'Em': ('E', ['G3', 'B3', 'E4']), 'F/E': ('E', ['F3', 'A3', 'C4']), 'C/E': ('E', ['G3', 'C4', 'E4']),
     'B7': ('B', ['A3', 'D#4', 'F#4']), 'C': ('C', ['G3', 'C4', 'E4']), 'Fm': ('F', ['Ab3', 'C4', 'F4']),
     'F#m': ('F#', ['A3', 'C#4', 'F#4']), 'B7b9': ('B', ['A3', 'C4', 'D#4', 'F#4'])}
CH = ('Em Em Em Em | Em C/E F/E Em Em C/E B7 Em | Em Em Fm Fm F#m F#m B7b9 B7b9 | Em Em Em Em Em F/E Em Em |'
      ' Em C/E F/E Em Em C/E B7 Em').replace('|', ' ').split()


def root(b, octv):
    return pitch(V[CH[b - 1]][0] + str(octv))


OST = [0, 0, 12, 0, 0, 1, 0, 12, 0, 0, 12, 0, 3, 1, 0, 1]
ACC = (0, 3, 6, 9, 12)


def ostinato(b0, b1, vel=86, step=.25):
    n = int(4 / step)
    for b in range(b0, b1 + 1):
        r = root(b, 2)
        if r > pitch('D#2') + 6: r -= 12
        if r < pitch('C2'): r += 12
        for k in range(n):
            i = k * (16 // n)
            S.note(OS, S.bar(b) + k * step, step * .7, r + OST[i], vel + (26 if i in ACC else 0))


def bassline(b0, b1, vel=86, pattern=((0, .75, 14), (1.5, .5, 0), (3, .75, 6))):
    for b in range(b0, b1 + 1):
        r = root(b, 1)
        if r < pitch('E1'): r += 12
        for pos, d, dv in pattern:
            S.note(CB, S.bar(b) + pos, d, r, vel + dv)


def taiko(b0, b1, base=100):
    for b in range(b0, b1 + 1):
        for k, v, n in ((0, 20, 'D2'), (3, -4, 'D2'), (6, 4, 'D2'), (9, -8, 'D2'), (10, -40, 'A2'), (12, 10, 'D2'), (14, -20, 'A2'), (15, -14, 'A2')):
            S.note(TK, S.bar(b) + k * .25, .4, n, base + v)
        for k in (2, 5, 8, 11):
            S.note(KT, S.bar(b) + k * .25, .1, 'B2', 44)


def pads(tr, b0, b1, vel=60, oct=0):
    for b in range(b0, b1 + 1):
        for x in V[CH[b - 1]][1]:
            S.note(tr, S.bar(b), 3.95, pitch(x) + 12 * oct, vel)


def stab(bar, pos, vel=104):
    r = root(bar, 3)
    for p in (r, r + 1, r + 7):
        S.note(TB, S.bar(bar) + pos, .4, p, vel)
        S.note(HN, S.bar(bar) + pos, .4, p + 12, vel - 10)


def crash(bar, v=114):
    S.note(KT, S.bar(bar), 2, 'E3', v)
    S.note(KT, S.bar(bar), 2, 'C#3', v - 16)


def ramp(tr, b0, beats, v0, v1, steps=16):
    for k in range(steps + 1):
        S.cc(tr, S.bar(b0) + beats * k / steps, 11, int(v0 + (v1 - v0) * k / steps))


def fill(bar, start=2, vel=88):
    S.seq(KT, S.bar(bar) + start, 'G2:.25 G2:.25 A2:.25 A2:.25 F2:.25 G2:.25 F2:.25 F2:.25', vel=vel)


# 主题：五-一-二-三-五 拧进 E 弗里几亚（B E F G B），第二句往上顶到 C，再从 B7 拽回来
BR = ('r:.5 B3:.5 >^E4:1 F4:.5 G4:.5 >^B4:1 | >^C5:1.5 B4:.5 G4:.5 F4:.5 E4:1 | >^F4:1.5 E4:.5 C4:.5 E4:.5 F4:1 | >^E4:3 r:1 |'
      'r:.5 B3:.5 >^E4:1 F4:.5 G4:.5 >^B4:1 | >^E5:1.5 C5:.5 B4:.5 G4:.5 F4:1 | >D#4:1 F#4:1 A4:1 >B4:1 | >^C5:1.5 B4:.5 >F4:1 E4:1')

# ---------------- 前奏 1-4 ----------------
ostinato(1, 2, vel=56, step=.5)
ostinato(3, 4, vel=62)
S.note(TK, S.bar(1), .5, 'D2', 112)
S.note(TK, S.bar(3), .5, 'D2', 104)
bassline(1, 3, vel=72, pattern=((0, 3.5, 10),))
S.note(VT, S.bar(2), 8, 'E5', 92)
S.note(VT, S.bar(3), 4, 'F5', 92)
ramp(VT, 2, 8, 30, 120)
for k in range(24):
    S.note(TP, S.bar(3) + k * .25, .25, 'E2', 40 + int(k * 3))
S.seq(SK, 4, '~^B5:1.5 r:2.5', vel=104)
S.cc(VT, S.bar(4) + 2, 11, 0)
S.cc(VT, S.bar(4) + 3.9, 11, 127)
stab(4, 3, 112)
stab(4, 3.5, 118)
S.note(RV, S.bar(5) - 3.29, 3.4, 'C4', 90)

# ---------------- A 5-12 ----------------
ostinato(5, 12)
bassline(5, 12)
taiko(5, 12)
crash(5)
crash(9, 104)
S.seq(TB, 5, BR, vel=106)
S.seq(HN, 5, BR, vel=94)
S.seq(ER, 9, BR, vel=90, oct=1)
S.note(VT, S.bar(5), 8, 'E5', 60)
S.note(VT, S.bar(5), 8, 'F5', 54)
ramp(VT, 5, 8, 70, 100)
pads(PD, 5, 12, vel=56)
for b in range(5, 13):
    r = root(b, 3) + 12
    for beat in (0, 2):
        for k in range(4):
            for p in (r, r + 7):
                S.note(PP, S.bar(b) + beat + k * .25, .22, p, 58 + k * 5)
for b in (5, 7, 9, 11):
    S.note(TP, S.bar(b), 1, 'E2', 100)
fill(12, 3)

# ---------------- B 13-20：一级级往上爬 ----------------
ostinato(13, 20, vel=90)
bassline(13, 20, vel=90)
taiko(13, 20, base=104)
crash(13)
crash(17, 110)
X = '>E5:.25 F5:.25 G5:.25 B5:.25 >~C6:1 B5:.5 G5:.5 F5:.5 E5:.5 | >~^B5:1.5 A5:.25 G5:.25 F5:1 E5:1'
for bar, t in ((13, 0), (15, 1), (17, 2)):
    S.seq(ER, bar, X, vel=100, tr_=t)
    S.seq(DI, bar, X, vel=94, tr_=t)
    for b in (bar, bar + 1):
        stab(b, 1.5, 96)
        stab(b, 3, 100)
S.seq(ER, 19, '>G5:.25 G#5:.25 A5:.25 A#5:.25 B5:.25 C6:.25 C#6:.25 D6:.25 >~^D#6:2 | >E6:2 r:2', vel=104)
S.seq(DI, 19, '>G5:.25 G#5:.25 A5:.25 A#5:.25 B5:.25 C6:.25 C#6:.25 D6:.25 >~^D#6:2 | >E6:2 r:2', vel=96)
pads(PD, 13, 20, vel=62)
pads(VT, 13, 19, vel=58, oct=1)
S.note(TP, S.bar(13), 1, 'E2', 104)
S.note(TP, S.bar(15), 1, 'F2', 104)
S.note(TP, S.bar(17), 1, 'F#2', 106)
S.note(TP, S.bar(19), 1, 'B2', 108)
stab(20, 2.5, 116)
stab(20, 3, 120)
S.note(RV, S.bar(21) - 3.29, 3.4, 'C4', 84)

# ---------------- C 21-28：压下来，再爬上去 ----------------
crash(21, 100)
S.note(CB, S.bar(21), 16, 'E1', 92)
S.note(OS, S.bar(21), 16, 'E2', 70)
for b in range(21, 25):  # 心跳
    for pos, v in ((0, 116), (.5, 84), (2, 108), (2.5, 78)):
        S.note(TK, S.bar(b) + pos, .4, 'D2', v)
S.seq(CO, 21, 'E4+F4+B4:16', vel=56)
S.seq(SK, 21, '~^B5:3 A5:.5 G5:.5 | ^F5:4 | ~^E5:2 F5:2 | ^E5:3 r:1', vel=100)
ostinato(25, 26, vel=66, step=.5)
ostinato(27, 28, vel=84)
bassline(25, 28, vel=86)
for b, n in ((25, 'E5'), (26, 'F5'), (27, 'F#5'), (28, 'G5')):
    S.note(VT, S.bar(b), 4, n, 100)
ramp(VT, 25, 16, 40, 127, steps=32)
S.seq(TB, 25, '>^E3:4 >^F3:4 >^F#3:4 >^G3:2 >^G#3:2', vel=96)
S.seq(HN, 25, '^B3:4 ^C4:4 ^C#4:4 ^D4:2 ^D#4:2', vel=84)
S.seq(CO, 25, 'E4+B4:4 F4+C5:4 F#4+C#5:4 G4+D5:2 G#4+D#5:2', vel=70)
for b in (25, 26):
    for k in range(8):
        S.note(TK, S.bar(b) + k * .5, .4, 'D2', 82 + (20 if k % 2 == 0 else 0))
taiko(27, 28, base=96)
for k in range(32):
    S.note(TP, S.bar(27) + k * .25, .25, 'E2', 46 + k * 2)
S.note(RV, S.bar(29) - 3.29, 3.4, 'C4', 96)
fill(28, 2, 96)

# ---------------- D 29-36：冲顶 ----------------
S.seq(ER, 29, BR, vel=104, oct=1)
S.seq(DI, 29, BR, vel=98, oct=2)
ostinato(29, 36, vel=92)
bassline(29, 36, vel=92)
taiko(29, 35, base=108)
for pos, v in ((0, 124), (1.5, 100), (2, 118)):
    S.note(TK, S.bar(36) + pos, .4, 'D2', v)
crash(29, 124)
crash(33, 116)
RIFF = 'E3:.75 E3:.25 r:.5 F3:.5 E3:1 G3:.5 F3:.5'
for b in range(29, 37):
    r = root(b, 3) - pitch('E3')
    if b == 36:
        S.seq(TB, b, '>E3:.75 E3:.25 r:3', vel=110)
        continue
    S.seq(TB, b, RIFF, vel=104, tr_=r)
    S.seq(HN, b, RIFF, vel=86, tr_=r + 12)
pads(PD, 29, 36, vel=66)
pads(CO, 29, 36, vel=64, oct=1)
for b in range(29, 36):  # 古筝十六分像风
    ups = [pitch(x) + 12 for x in V[CH[b - 1]][1]]
    seq = ups + [ups[0] + 12] + ups[::-1][1:] + [ups[0]]
    for k in range(16):
        S.note(ZH, S.bar(b) + k * .25, .4, seq[k % len(seq)], 56 + (14 if k % 4 == 0 else 0))
for b in (29, 31, 33, 35):
    S.note(TP, S.bar(b), 1, 'E2' if b != 35 else 'B2', 108)
stab(36, 2.5, 116)
fill(36, 3, 96)

S.cc(KT, S.bar(TOTAL_BARS + 1) + 9, 110, 0)
S.write('/home/claude/shqmus/boss.mid')
print('ok', INTRO_BARS * 4 * 60 / S.bpm, TOTAL_BARS * 4 * 60 / S.bpm)
