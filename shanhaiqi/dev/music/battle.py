"""山海契 · 战斗《斗》 132 拍 B 羽调式（带和声小调的 F# 大三和弦，往回拽）。主题的头改成小调、带附点往前冲；热血，不阴森。
前奏 1-2：太鼓、低音弦乐八分音符起步，倒放镲进 | A 3-10：笛子二胡齐奏战斗主题，琵琶轮指 | B 11-18：圆号吹号角、快弓弦乐、笛子应
C 19-26：前四小节收：古筝流水、二胡把主题拉长唱；后四小节一路往上推，定音鼓滚奏 | D 27-34：全奏，笛子在高处，铜管砸和弦
循环：3 → 34。"""
from mlib import Song, chords_of, pitch, PAD, ROOT
from acc import arp, pad, bass, hits

S = Song(132, seed=321)
INTRO_BARS, TOTAL_BARS = 2, 34
DI = S.track('笛子', 0, 73, vol=106, rev=68, pan=74)
ER = S.track('二胡', 1, 40, vol=120, rev=64, pan=50)
ZH = S.track('古筝', 2, 107, vol=96, rev=62, pan=36)
PP = S.track('琵琶', 3, 106, vol=106, rev=48, pan=88)
OS = S.track('低音弦乐', 4, 48, bank=40, vol=112, rev=46, pan=58)
CB = S.track('低音提琴', 5, 43, vol=98, rev=44, pan=64)
SF = S.track('快弓弦乐', 6, 48, vol=104, rev=58, pan=68)
TK = S.track('太鼓', 7, 116, vol=98, rev=44, pan=60)
HN = S.track('圆号', 8, 60, vol=100, rev=64, pan=70)
KT = S.track('打击', 9, 0, vol=104, rev=44, pan=64)
TP = S.track('定音鼓', 10, 47, vol=98, rev=54, pan=64)
TB = S.track('长号', 11, 57, vol=84, rev=58, pan=56)
CO = S.track('合唱', 12, 52, vol=84, rev=82, pan=64)
ST = S.track('弦乐', 13, 49, vol=78, rev=78, pan=64)
RV = S.track('倒放镲', 14, 119, vol=90, rev=60, pan=64)
BR = S.track('铜管齐奏', 15, 61, vol=92, rev=56, pan=62)

CH = chords_of('Bm Bm | Bm G A F#m Bm G Em/F# Bm | G A Bm Bm G A F# F# | G A Bm Bm Em G F# F# | Bm G A F#m Bm G Em/F# Bm')

THEME = ('>B4:.75 B4:.25 D5:.5 E5:.5 >F#5:1 A5:1 | >~^B5:1.5 A5:.5 F#5:.5 E5:.5 D5:1 | >E5:.75 E5:.25 F#5:.5 A5:.5 >B5:1 A5:.5 F#5:.5 | ^F#5:3 r:1 |'
         '>B4:.75 B4:.25 D5:.5 E5:.5 >F#5:1 A5:1 | >~^D6:1.5 B5:.5 A5:.5 F#5:.5 E5:1 | E5:.5 F#5:.5 G5:.5 F#5:.5 >E5:1 C#5:1 | ^B4:3 r:1')
HORN = ('D4:1.5 E4:.5 F#4:1 G4:1 | ^A4:2 F#4:1 E4:1 | ^F#4:1.5 E4:.5 D4:1 B3:1 | ^B3:4 |'
        'D4:1.5 E4:.5 F#4:1 G4:1 | ^A4:2 B4:1 C#5:1 | ^A#4:2 F#4:1 A#4:1 | ^C#5:4')
SLOW = '~^F#5:2 E5:1 D5:1 | ~^E5:3 F#5:1 | ~^D5:2 B4:1 A4:1 | ^B4:4'


def ost(b0, b1, vel=76):
    """低音弦乐八分音符：3+3+2 重音，跟着和弦的根音走"""
    for b in range(b0, b1 + 1):
        for half in range(len(CH[b - 1])):
            c = CH[b - 1][half]
            r = pitch(ROOT[c] + '2')
            if r > pitch('C#3'): r -= 12
            n = 8 // len(CH[b - 1])
            for k in range(n):
                kk = k + half * n
                off = [0, 0, 12, 0, 7, 0, 12, 10][kk]
                S.note(OS, S.bar(b) + kk * .5, .34, r + off, vel + (22 if kk in (0, 3, 6) else 0))


def groove(b0, b1, base=92, full=True):
    for b in range(b0, b1 + 1):
        for pos, dv, n in ((0, 18, 'D2'), (1.5, 0, 'D2'), (2, 10, 'D2'), (3, -4, 'D2'), (3.5, 4, 'D2')) if full else ((0, 14, 'D2'), (2, 6, 'D2')):
            S.note(TK, S.bar(b) + pos, .4, n, base + dv)
        if full:
            for k in range(8):
                S.note(KT, S.bar(b) + k * .5, .1, 'F#2', 38 + (10 if k % 2 == 0 else 0))  # 闭镲


def trem(b0, b1, vel=56, beats=(0, 2)):
    for b in range(b0, b1 + 1):
        c = CH[b - 1][0]
        r = pitch(ROOT[c] + '4')
        if r > pitch('G4'): r -= 12
        for beat in beats:
            for k in range(4):
                S.note(PP, S.bar(b) + beat + k * .25, .22, r, vel + k * 4)
                S.note(PP, S.bar(b) + beat + k * .25, .22, r + 7, vel - 4 + k * 4)


def fast(b0, b1, vel=58):
    """快弓弦乐：和弦音十六分音符来回"""
    for b in range(b0, b1 + 1):
        for half, c in enumerate(CH[b - 1]):
            t = [pitch(x) for x in PAD[c]]
            L = 4 / len(CH[b - 1])
            for k in range(int(L * 4)):
                S.note(SF, S.bar(b) + half * L + k * .25, .2, t[[0, 1, 2, 1][k % 4]] + 12, vel + (12 if k % 4 == 0 else 0))


def stab(bar, pos, v=100):
    c = CH[bar - 1][0 if pos < 4 / len(CH[bar - 1]) else 1]
    for x in PAD[c]:
        S.note(BR, S.bar(bar) + pos, .4, pitch(x), v)


def crash(bar, v=104):
    S.note(KT, S.bar(bar), 2, 'C#3', v)


def fill(bar, start=2, v=80):
    S.seq(KT, S.bar(bar) + start, 'G2:.25 G2:.25 A2:.25 A2:.25 F2:.25 G2:.25 F2:.25 F2:.25', vel=v)


# ---------------- 前奏 ----------------
ost(1, 2, vel=62)
S.note(TK, S.bar(1), .4, 'D2', 106)
S.note(TK, S.bar(2), .4, 'D2', 100)
S.note(TK, S.bar(2) + 2, .4, 'D2', 96)
S.note(CB, S.bar(1), 8, 'B1', 72)
for k in range(8):
    S.note(TP, S.bar(2) + 2 + k * .25, .25, 'F#2', 44 + k * 7)
S.note(RV, S.bar(3) - 2.9, 3, 'C4', 84)

# ---------------- A 3-10 ----------------
S.seq(DI, 3, THEME, vel=100)
S.seq(ER, 3, THEME, vel=90, oct=-1)
ost(3, 10)
bass(S, CB, CH, 3, 10, octv=1, vel=82, low=28, rhythm=[(0, .75, 'R', 10), (1.5, .5, 'R', 0), (2, .75, 'R', 6), (3.5, .5, 'R', 0)])
groove(3, 10)
trem(3, 10)
pad(S, ST, CH, 3, 10, vel=44)
crash(3)
fill(10, 3)

# ---------------- B 11-18：号角 ----------------
S.seq(HN, 11, HORN, vel=100)
S.seq(TB, 11, HORN, vel=84, oct=-1)
S.seq(DI, 12, 'r:2.5 F#6:.25 E6:.25 D6:.5 B5:.5', vel=86)
S.seq(DI, 16, 'r:2.5 A6:.25 F#6:.25 E6:.5 D6:.5', vel=86)
fast(11, 18)
ost(11, 18, vel=80)
bass(S, CB, CH, 11, 18, octv=1, vel=84, low=28, rhythm=[(0, .75, 'R', 10), (1.5, .5, 'R', 0), (2, .75, 'R', 6), (3.5, .5, 'R', 0)])
groove(11, 18, base=96)
arp(S, ZH, CH, 11, 18, vel=50)
crash(11)
for b in (17, 18):
    stab(b, 0, 96); stab(b, 1.5, 92); stab(b, 3, 100)
for k in range(16):
    S.note(TP, S.bar(18) + k * .25, .25, 'F#2', 50 + k * 4)

# ---------------- C 19-26：收一收，再推上去 ----------------
S.seq(ER, 19, SLOW, vel=94)
arp(S, ZH, CH, 19, 22, n=16, vel=52, acc=12)
pad(S, ST, CH, 19, 22, vel=52)
pad(S, CO, CH, 19, 22, vel=42)
bass(S, CB, CH, 19, 22, octv=2, vel=70, low=28, rhythm=[(0, 2, 'R', 6), (2, 2, '5', 0)])
groove(19, 22, base=80, full=False)
crash(19, 84)
S.seq(DI, 23, '>E5:1 F#5:1 G5:1 A5:1 | >~^B5:2 A5:1 G5:1 | >F#5:1 G5:1 A5:1 A#5:1 | >~^C#6:3 r:1', vel=98)
S.seq(ER, 23, '>E5:1 F#5:1 G5:1 A5:1 | >~^B5:2 A5:1 G5:1 | >F#5:1 G5:1 A5:1 A#5:1 | >~^C#6:3 r:1', vel=90, oct=-1)
ost(23, 26, vel=82)
fast(23, 26, vel=60)
bass(S, CB, CH, 23, 26, octv=1, vel=84, low=28, rhythm=[(0, .5, 'R', 10), (1, .5, 'R', 0), (2, .5, 'R', 6), (3, .5, 'R', 0)])
for b in range(23, 27):
    for k in range(8):
        S.note(TK, S.bar(b) + k * .5, .35, 'D2', 74 + (b - 23) * 6 + (14 if k % 2 == 0 else 0))
S.seq(CO, 23, 'E4+G4+B4:4 G4+B4+D5:4 F#4+A#4+C#5:8', vel=60)
for k in range(32):
    S.note(TP, S.bar(25) + k * .25, .25, 'F#2', 40 + k * 2)
stab(26, 2.5, 108); stab(26, 3, 112)
S.note(RV, S.bar(27) - 2.6, 2.6, 'C4', 90)

# ---------------- D 27-34：全奏 ----------------
S.seq(DI, 27, THEME, vel=104, oct=1)
S.seq(ER, 27, THEME, vel=98)
S.seq(HN, 27, '^D4+F#4:4 | ^D4+G4:4 | ^C#4+E4:4 | ^C#4+F#4:4 | ^D4+F#4:4 | ^D4+G4:4 | ^B3+E4:2 ^A#3+C#4:2 | ^B3+D4:4', vel=70)
ost(27, 34, vel=84)
bass(S, CB, CH, 27, 34, octv=1, vel=88, low=28, rhythm=[(0, .75, 'R', 10), (1.5, .5, 'R', 0), (2, .75, 'R', 6), (3.5, .5, 'R', 0)])
groove(27, 33, base=104)
S.seq(TK, 34, 'D2:1 r:.5 D2:.5 D2:1 r:1', vel=104)
trem(27, 34, vel=60)
arp(S, ZH, CH, 27, 34, n=16, vel=50, acc=12, stop_at=(34, 3))
pad(S, ST, CH, 27, 34, vel=58, top=True)
pad(S, CO, CH, 27, 34, vel=52)
for b in range(27, 34):
    stab(b, 1.5, 88)
crash(27, 112); crash(31, 104)
S.note(TP, S.bar(27), 1.5, 'B1', 100)
fill(34, 2, 84)

S.cc(KT, S.bar(TOTAL_BARS + 1) + 8, 110, 0)
S.write('/home/claude/shqmus/battle.mid')
print('ok', INTRO_BARS * 4 * 60 / S.bpm, TOTAL_BARS * 4 * 60 / S.bpm)
