"""山海契 · 召唤《召唤》 66 拍 A 宫调式。主题移到 A 上，钢片琴、八音盒在高处叮叮地唱，竖琴一路往上撩，合唱托着，像在等什么落下来。
前奏 1-2：合唱、竖琴上行 | A 3-10：钢片琴 + 八音盒唱主题 | B 11-18：笛子高八度接主题，钢片琴应，钟、定音鼓滚奏收尾
循环：3 → 18。"""
from mlib import Song, chords_of, pitch, ARP
from acc import arp, pad, bass

S = Song(66, seed=311)
INTRO_BARS, TOTAL_BARS = 2, 18
CE = S.track('钢片琴', 0, 8, vol=116, rev=96, pan=74)
MB = S.track('八音盒', 1, 10, vol=96, rev=96, pan=56)
DI = S.track('笛子', 2, 73, vol=100, rev=94, pan=66)
HP = S.track('竖琴', 3, 46, vol=92, rev=90, pan=36)
ST = S.track('弦乐', 4, 49, vol=78, rev=94, pan=64)
CB = S.track('低音提琴', 5, 43, vol=78, rev=76, pan=64)
CO = S.track('合唱', 6, 52, vol=82, rev=100, pan=64)
BL = S.track('钟', 7, 14, vol=80, rev=100, pan=60)
VB = S.track('颤音琴', 8, 11, vol=110, rev=98, pan=80)
KT = S.track('打击', 9, 0, vol=86, rev=80, pan=64)
TP = S.track('定音鼓', 10, 47, vol=80, rev=80, pan=64)

CH = chords_of('A A | A D F#m E A D E A | A D F#m E A D E A')
THEME = ('E4:1 A4:1 B4:.5 C#5:.5 ^E5:1 | ^F#5:1.5 E5:.5 C#5:1 B4:1 | A4:.5 B4:.5 C#5:1 B4:.5 A4:.5 F#4:1 | ^E4:4 |'
         'E4:1 A4:1 B4:.5 C#5:.5 ^E5:1 | ^A5:1.5 F#5:.5 E5:1 C#5:1 | B4:.5 C#5:.5 E5:1 C#5:.5 B4:.5 A4:.5 F#4:.5 | ^A4:4')


def rise(b, v=50, oct=1):
    """竖琴从低往上撩一把：这一小节的和弦，八个音一路上去"""
    c = CH[b - 1][0]
    t = [pitch(x) + 12 * (oct - 1) for x in ARP[c]]
    seq = t + [t[2] + 12, t[3] + 12]
    for k, p in enumerate(seq):
        S.note(HP, S.bar(b) + 2 + k * .25, 2, p, v + k * 3)


# ---------------- 前奏 ----------------
S.seq(CO, 1, 'A3+E4:8', vel=50)
S.note(CB, S.bar(1), 8, 'A1', 56)
rise(1, 44); rise(2, 50)
S.seq(VB, 1, 'r:3 E6:1 | r:2 A6:1 r:1', vel=80)

# ---------------- A 3-10：钢片琴 + 八音盒 ----------------
S.seq(CE, 3, THEME, vel=86, oct=1)
S.seq(MB, 3, THEME, vel=62, oct=1)
arp(S, HP, CH, 3, 10, n=8, vel=46, oct=1)
pad(S, ST, CH, 3, 10, vel=40)
pad(S, CO, CH, 3, 10, vel=38)
bass(S, CB, CH, 3, 10, octv=2, vel=56, low=28)
for b in (6, 10):
    rise(b, 46)
S.note(BL, S.bar(3), 8, 'A3', 64)
S.seq(VB, 6, 'r:1 B5:1 E6:1 r:1', vel=72)

# ---------------- B 11-18：笛子接主题 ----------------
S.seq(DI, 11, THEME, vel=94, oct=1)
S.seq(CE, 14, 'r:2 E6:.5 F#6:.5 A6:1', vel=70)
S.seq(CE, 18, 'r:2 C#7:.5 B6:.5 A6:1', vel=66)
arp(S, HP, CH, 11, 18, n=16, vel=40, oct=1, stop_at=(18, 2))
pad(S, ST, CH, 11, 18, vel=50, top=True)
pad(S, CO, CH, 11, 18, vel=44, oct=1)
bass(S, CB, CH, 11, 18, octv=2, vel=60, low=28)
S.note(BL, S.bar(11), 8, 'A3', 68)
S.note(BL, S.bar(15), 8, 'E3', 60)
S.note(KT, S.bar(11), 3, 'A#2', 40)
for k in range(16):
    S.note(TP, S.bar(18) + k * .25, .25, 'E2', 30 + k * 3)
rise(18, 48)

S.cc(KT, S.bar(TOTAL_BARS + 1) + 12, 110, 0)
S.write('/home/claude/shqmus/gacha.mid')
print('ok', INTRO_BARS * 4 * 60 / S.bpm, TOTAL_BARS * 4 * 60 / S.bpm)
