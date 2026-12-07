"""山海契 · 首页《山海图》 76 拍 D 宫调式。全游戏的主题从这里来：笛子唱，古筝铺，舒展、大气、留白。
前奏 1-2：钟、古筝 | A 3-10：笛子独奏主题 | B 11-18：二胡转到 B 羽（关系小调），笛子在后面应 | A' 19-26：笛子二胡八度齐奏，竖琴、合唱、太鼓轻轻进来
循环：3 → 26。"""
from mlib import Song, chords_of
from acc import arp, pad, bass, pipa, hits

S = Song(76, seed=301)
INTRO_BARS, TOTAL_BARS = 2, 26
DI = S.track('笛子', 0, 73, vol=104, rev=86, pan=70)
ER = S.track('二胡', 1, 40, vol=116, rev=78, pan=50)
ZH = S.track('古筝', 2, 107, vol=94, rev=74, pan=38)
HP = S.track('竖琴', 3, 46, vol=86, rev=84, pan=84)
ST = S.track('弦乐', 4, 49, vol=80, rev=86, pan=64)
CB = S.track('低音提琴', 5, 43, vol=82, rev=62, pan=64)
CO = S.track('合唱', 6, 52, vol=78, rev=92, pan=64)
TK = S.track('太鼓', 7, 116, vol=86, rev=64, pan=60)
BL = S.track('钟', 8, 14, vol=82, rev=96, pan=64)
KT = S.track('打击', 9, 0, vol=92, rev=64, pan=64)
PP = S.track('琵琶', 10, 106, vol=96, rev=60, pan=88)
TP = S.track('定音鼓', 11, 47, vol=84, rev=70, pan=64)

CH = chords_of('D D | D G Bm Asus/A D G Em/A D | Bm G Bm D Em Bm G A | D G Bm Asus/A D G Em/A D')

THEME = ('A4:1 D5:1 E5:.5 F#5:.5 ^A5:1 | ^B5:1.5 A5:.5 F#5:1 E5:1 | D5:.5 E5:.5 F#5:1 E5:.5 D5:.5 B4:1 | ^A4:4 |'
         'A4:1 D5:1 E5:.5 F#5:.5 ^A5:1 | ^D6:1.5 B5:.5 A5:1 F#5:1 | E5:.5 F#5:.5 A5:1 F#5:.5 E5:.5 D5:.5 B4:.5 | ^D5:4')
B = ('F#5:1 E5:.5 D5:.5 ^B4:2 | A4:.5 B4:.5 D5:1 ~^E5:2 | F#5:1 A5:1 ~^B5:1.5 A5:.5 | ^F#5:4 |'
     'E5:1 F#5:.5 E5:.5 D5:1 B4:1 | ~^D5:2 E5:1 F#5:1 | ~^A5:1.5 F#5:.5 E5:1 D5:1 | ^E5:3 r:1')

# ---------------- 前奏 ----------------
S.note(BL, S.bar(1), 8, 'D4', 80)
arp(S, ZH, CH, 1, 2, vel=50)
S.note(CB, S.bar(1), 8, 'D2', 58)
S.seq(ST, 1, 'D3+A3:8', vel=40)
S.seq(HP, 2, 'r:2 A4:.5 D5:.5 E5:.5 F#5:.5', vel=50)

# ---------------- A 3-10：笛子独奏 ----------------
S.seq(DI, 3, THEME, vel=94)
arp(S, ZH, CH, 3, 10, vel=52)
pad(S, ST, CH, 3, 10, vel=42)
bass(S, CB, CH, 3, 10, octv=2, vel=62, low=28)
for b in range(3, 11):  # 手鼓轻轻点着
    S.note(KT, S.bar(b), .2, 'F5', 40)
    S.note(KT, S.bar(b) + 2.5, .2, 'E5', 32)
S.note(BL, S.bar(3), 8, 'D4', 70)

# ---------------- B 11-18：二胡，B 羽 ----------------
S.seq(ER, 11, B, vel=92)
S.seq(DI, 14, 'r:2 A5:.5 B5:.5 D6:1', vel=74)
S.seq(DI, 18, 'r:3 A5:.5 C#6:.5', vel=72)
arp(S, ZH, CH, 11, 14, vel=54)
arp(S, HP, CH, 15, 18, n=16, vel=40, oct=1)
arp(S, ZH, CH, 15, 18, vel=50)
pad(S, ST, CH, 11, 18, vel=50)
bass(S, CB, CH, 11, 18, octv=2, vel=66, low=28, rhythm=[(0, 1.5, 'R', 6), (2, 1.5, 'R', 0)])
pipa(S, PP, CH, 15, 18, vel=50)
hits(S, TK, 15, 18, [(0, 62), (2.5, 48)], 'D2')
for k in range(16):
    S.note(TP, S.bar(18) + k * .25, .25, 'A2', 36 + k * 3)

# ---------------- A' 19-26：齐奏 ----------------
S.seq(DI, 19, THEME, vel=100)
S.seq(ER, 19, THEME, vel=86, oct=-1)
arp(S, ZH, CH, 19, 26, vel=54, stop_at=(26, 3))
arp(S, HP, CH, 19, 25, n=16, vel=40, oct=1)
pad(S, ST, CH, 19, 26, vel=56, top=True)
pad(S, CO, CH, 19, 26, vel=48)
bass(S, CB, CH, 19, 26, octv=2, vel=70, low=28, rhythm=[(0, 1.5, 'R', 6), (2, 1.5, 'R', 0)])
hits(S, TK, 19, 25, [(0, 76), (1.5, 52), (2, 64), (3.5, 50)], 'D2')
S.note(TK, S.bar(26), 1, 'D2', 70)
S.note(KT, S.bar(19), 3, 'E3', 66)
S.note(TP, S.bar(19), 1.5, 'D2', 82)
S.note(BL, S.bar(19), 8, 'D4', 76)

S.cc(KT, S.bar(TOTAL_BARS + 1) + 10, 110, 0)
S.write('/home/claude/shqmus/home.mid')
print('ok', INTRO_BARS * 4 * 60 / S.bpm, TOTAL_BARS * 4 * 60 / S.bpm)
