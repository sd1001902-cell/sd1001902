"""山海荡妖录 · 配乐谱子：python3 compose.py 生成八首 MIDI（title s1 s2 s3 s4 s5 boss final），再 python3 render.py 出 MP3。
写法沿用一刀斩 / 山海契：文字谱 → MIDI → 音色库渲染 → 循环点无缝 → 按响度出 MP3。
场景曲要能跟着割草的节奏往前走（鼓不停），旋律舒展好听；首领曲用压着小二度的调式、十六分音符不停、半音爬升、心跳段。"""
import os
from mlib import Song, chords_of, pitch, PAD, ROOT, ARP, FIFTH
from acc import arp, pad, bass, hits

HERE = os.path.dirname(os.path.abspath(__file__))
# 补几个和弦
ARP.update({'Db': ['Db3', 'Ab3', 'Db4', 'F4', 'Ab4', 'Db5'], 'Bbm': ['Bb2', 'F3', 'Bb3', 'Db4', 'F4', 'Bb4'], 'Dm7': ['D3', 'A3', 'C4', 'D4', 'F4', 'A4']})
PAD.update({'Db': ['F3', 'Ab3', 'Db4'], 'Bbm': ['F3', 'Bb3', 'Db4'], 'Dm7': ['F3', 'A3', 'C4']})
ROOT.update({'Db': 'Db', 'Bbm': 'Bb', 'Dm7': 'D'}); FIFTH.update({'Db': 'Ab', 'Bbm': 'F', 'Dm7': 'A'})
META = {}


class Arr:
    """一首曲子的常用织体"""
    def __init__(self, S, CH, tracks):
        self.S, self.CH = S, CH
        for k, v in tracks.items(): setattr(self, k, v)

    def chord(self, b, pos=0):
        c = self.CH[b - 1]; return c[0] if len(c) == 1 or pos < self.S.bpb / len(c) else c[1]

    def ost(self, b0, b1, vel=76, pat=(0, 0, 12, 0, 7, 0, 12, 10), acc=(0, 3, 6), tr='OS', step=.5, gate=.34, octv=2):
        S = self.S; n = int(S.bpb / step)
        for b in range(b0, b1 + 1):
            for k in range(n):
                r = pitch(ROOT[self.chord(b, k * step)] + str(octv))
                if r > pitch('C#3') + (octv - 2) * 12: r -= 12
                S.note(getattr(self, tr), S.bar(b) + k * step, gate, r + pat[k % len(pat)], vel + (22 if k in acc else 0))

    def groove(self, b0, b1, base=92, pat=((0, 18), (1.5, 0), (2, 10), (3, -4), (3.5, 4)), hat=8, hatv=38, snare=()):
        S = self.S
        for b in range(b0, b1 + 1):
            for pos, dv in pat: S.note(self.TK, S.bar(b) + pos, .4, 'D2', base + dv)
            for k in range(hat): S.note(self.KT, S.bar(b) + k * S.bpb / hat, .1, 'F#2', hatv + (10 if k % 2 == 0 else 0))
            for pos in snare: S.note(self.KT, S.bar(b) + pos, .2, 'D2', base - 20)

    def trem(self, b0, b1, vel=56, beats=(0, 2), tr='PP', octv=4):
        S = self.S
        for b in range(b0, b1 + 1):
            for beat in beats:
                r = pitch(ROOT[self.chord(b, beat)] + str(octv))
                if r > pitch('G4') + (octv - 4) * 12: r -= 12
                for k in range(4):
                    S.note(getattr(self, tr), S.bar(b) + beat + k * .25, .22, r, vel + k * 4); S.note(getattr(self, tr), S.bar(b) + beat + k * .25, .22, r + 7, vel - 4 + k * 4)

    def fast(self, b0, b1, vel=58, tr='SF', up=12):
        S = self.S
        for b in range(b0, b1 + 1):
            for k in range(int(S.bpb * 4)):
                t = [pitch(x) for x in PAD[self.chord(b, k * .25)]]
                S.note(getattr(self, tr), S.bar(b) + k * .25, .2, t[[0, 1, 2, 1][k % 4]] + up, vel + (12 if k % 4 == 0 else 0))

    def stab(self, bar, pos, v=100, tr='BR'):
        for x in PAD[self.chord(bar, pos)]: self.S.note(getattr(self, tr), self.S.bar(bar) + pos, .4, pitch(x), v)

    def crash(self, bar, v=104): self.S.note(self.KT, self.S.bar(bar), 2, 'C#3', v)

    def fill(self, bar, start=2, v=80): self.S.seq(self.KT, self.S.bar(bar) + start, 'G2:.25 G2:.25 A2:.25 A2:.25 F2:.25 G2:.25 F2:.25 F2:.25', vel=v)

    def roll(self, bar, start, beats, note='F#2', v0=44, v1=100, tr='TP'):
        n = int(beats * 4)
        for k in range(n): self.S.note(getattr(self, tr), self.S.bar(bar) + start + k * .25, .25, note, int(v0 + (v1 - v0) * k / max(1, n - 1)))


def done(S, name, intro, total, lufs, bpb=4):
    S.write(os.path.join(HERE, name + '.mid'))
    META[name] = dict(bpm=S.bpm, intro=intro, total=total, bpb=bpb, lufs=lufs)


def std_tracks(S, lead=73, lead2=40):
    return dict(DI=S.track('主奏', 0, lead, vol=106, rev=68, pan=74), ER=S.track('副奏', 1, lead2, vol=118, rev=64, pan=50), ZH=S.track('古筝', 2, 107, vol=96, rev=62, pan=36), PP=S.track('琵琶', 3, 106, vol=104, rev=48, pan=88),
                OS=S.track('低音弦乐', 4, 48, bank=40, vol=110, rev=46, pan=58), CB=S.track('低音提琴', 5, 43, vol=98, rev=44, pan=64), SF=S.track('快弓弦乐', 6, 48, vol=100, rev=58, pan=68), TK=S.track('太鼓', 7, 116, vol=98, rev=44, pan=60),
                HN=S.track('圆号', 8, 60, vol=100, rev=64, pan=70), KT=S.track('打击', 9, 0, vol=102, rev=44, pan=64), TP=S.track('定音鼓', 10, 47, vol=96, rev=54, pan=64), TB=S.track('长号', 11, 57, vol=84, rev=58, pan=56),
                CO=S.track('合唱', 12, 52, vol=84, rev=82, pan=64), ST=S.track('弦乐', 13, 49, vol=78, rev=78, pan=64), RV=S.track('倒放镲', 14, 119, vol=88, rev=60, pan=64), BR=S.track('铜管', 15, 61, vol=92, rev=56, pan=62))


def stage(name, bpm, prog, A, B, SLOW, BUILD, lead=73, lead2=40, seed=1, ost_pat=(0, 0, 12, 0, 7, 0, 12, 10), ost_acc=(0, 3, 6), gpat=((0, 18), (1.5, 0), (2, 10), (3, -4), (3.5, 4)), bright=True, bell=None):
    """场景曲通用骨架（4/4，前奏 2 小节，循环 3→34）：A 主奏唱主题 | B 圆号/副奏接 | C 收一收再推上去 | D 全奏"""
    S = Song(bpm, seed=seed); a = Arr(S, chords_of(prog), std_tracks(S, lead, lead2)); CH = a.CH
    br = [(0, .75, 'R', 10), (1.5, .5, 'R', 0), (2, .75, 'R', 6), (3.5, .5, 'R', 0)]
    if bell is not None: S.tracks['合唱'].update(prog=bell, vol=92, rev=76, pan=40); a.BL = a.CO
    # 前奏
    a.ost(1, 2, vel=62, pat=ost_pat, acc=ost_acc); S.note(a.TK, S.bar(1), .4, 'D2', 104); S.note(a.TK, S.bar(2), .4, 'D2', 98); S.note(a.TK, S.bar(2) + 2, .4, 'D2', 96)
    S.note(a.CB, S.bar(1), 8, ROOT[CH[0][0]] + '1', 70); a.roll(2, 2, 2, v0=44, v1=92); S.note(a.RV, S.bar(3) - 2.9, 3, 'C4', 82)
    # A 3-10
    S.seq(a.DI, 3, A, vel=100); S.seq(a.ER, 3, A, vel=86, oct=-1)
    a.ost(3, 10, pat=ost_pat, acc=ost_acc); bass(S, a.CB, CH, 3, 10, octv=1, vel=82, low=28, rhythm=br); a.groove(3, 10, pat=gpat); a.trem(3, 10); pad(S, a.ST, CH, 3, 10, vel=44); a.crash(3); a.fill(10, 3)
    if bell is not None: arp(S, a.BL, CH, 3, 10, vel=46, oct=1)
    # B 11-18
    S.seq(a.HN, 11, B, vel=98); S.seq(a.TB if not bright else a.PP, 11, B, vel=84 if not bright else 74, oct=-1 if not bright else 1)
    a.fast(11, 18); a.ost(11, 18, vel=80, pat=ost_pat, acc=ost_acc); bass(S, a.CB, CH, 11, 18, octv=1, vel=84, low=28, rhythm=br); a.groove(11, 18, base=96, pat=gpat); arp(S, a.ZH, CH, 11, 18, vel=50); a.crash(11)
    for b in (17, 18): a.stab(b, 0, 94); a.stab(b, 1.5, 90); a.stab(b, 3, 98)
    a.roll(18, 0, 4, v0=50, v1=110)
    # C 19-26：前四小节收，后四小节推
    S.seq(a.ER, 19, SLOW, vel=94); arp(S, a.ZH, CH, 19, 22, n=16, vel=52, acc=12); pad(S, a.ST, CH, 19, 22, vel=52); pad(S, a.CO, CH, 19, 22, vel=40) if bell is None else arp(S, a.BL, CH, 19, 22, vel=50, oct=1)
    bass(S, a.CB, CH, 19, 22, octv=2, vel=70, low=28, rhythm=[(0, 2, 'R', 6), (2, 2, '5', 0)]); a.groove(19, 22, base=80, pat=((0, 14), (2, 6)), hat=4, hatv=30); a.crash(19, 82)
    S.seq(a.DI, 23, BUILD, vel=98); S.seq(a.ER, 23, BUILD, vel=90, oct=-1); a.ost(23, 26, vel=82, pat=ost_pat, acc=ost_acc); a.fast(23, 26, vel=60)
    bass(S, a.CB, CH, 23, 26, octv=1, vel=84, low=28, rhythm=[(0, .5, 'R', 10), (1, .5, 'R', 0), (2, .5, 'R', 6), (3, .5, 'R', 0)])
    for b in range(23, 27):
        for k in range(8): S.note(a.TK, S.bar(b) + k * .5, .35, 'D2', 74 + (b - 23) * 6 + (14 if k % 2 == 0 else 0))
    a.roll(25, 0, 8, v0=40, v1=104); a.stab(26, 2.5, 106); a.stab(26, 3, 110); S.note(a.RV, S.bar(27) - 2.6, 2.6, 'C4', 88)
    # D 27-34：全奏
    S.seq(a.DI, 27, A, vel=104, oct=1); S.seq(a.ER, 27, A, vel=98); S.seq(a.HN, 27, B, vel=72)
    a.ost(27, 34, vel=84, pat=ost_pat, acc=ost_acc); bass(S, a.CB, CH, 27, 34, octv=1, vel=88, low=28, rhythm=br); a.groove(27, 33, base=104, pat=gpat); S.seq(a.TK, 34, 'D2:1 r:.5 D2:.5 D2:1 r:1', vel=104)
    a.trem(27, 34, vel=60); arp(S, a.ZH, CH, 27, 34, n=16, vel=50, acc=12, stop_at=(34, 3)); pad(S, a.ST, CH, 27, 34, vel=58, top=True)
    if bell is None: pad(S, a.CO, CH, 27, 34, vel=50)
    for b in range(27, 34): a.stab(b, 1.5, 86)
    a.crash(27, 110); a.crash(31, 102); a.fill(34, 2, 84)
    S.cc(a.KT, S.bar(35) + 8, 110, 0); done(S, name, 2, 34, -15)


# ———————— 标题《山海》：D 宫，80 拍，箫唱、古筝铺、二胡接 ————————
def title():
    S = Song(80, seed=7); T = dict(XI=S.track('箫', 0, 77, vol=108, rev=84, pan=70), ER=S.track('二胡', 1, 40, vol=112, rev=72, pan=52), ZH=S.track('古筝', 2, 107, vol=100, rev=70, pan=40), ST=S.track('弦乐', 3, 49, vol=76, rev=84, pan=64), CB=S.track('低音', 4, 43, vol=92, rev=50, pan=64), HP=S.track('竖琴', 5, 46, vol=80, rev=76, pan=90), CO=S.track('合唱', 6, 52, vol=70, rev=88, pan=64), TK=S.track('太鼓', 7, 116, vol=84, rev=60, pan=60), KT=S.track('打击', 9, 0, vol=70, rev=50, pan=64))
    CH = chords_of('D D | D Bm G A D Bm G/A D | Bm G D A Bm G A A | D Bm G A D Bm G/A D'); a = Arr(S, CH, T)
    TH = '^F#5:2 E5:1 D5:1 | ^B4:2 A4:2 | D5:1.5 E5:.5 F#5:1 A5:1 | ^F#5:4 | ^A5:2 B5:1 A5:1 | ^F#5:2 E5:2 | D5:1.5 E5:.5 F#5:1 E5:1 | ^D5:4'
    MID = '~^B4:2 D5:1 F#5:1 | ^E5:2 D5:1 B4:1 | ~^A4:1.5 B4:.5 D5:1 F#5:1 | ^E5:4 | ~^F#5:2 A5:1 B5:1 | ^A5:2 F#5:1 D5:1 | ^E5:1.5 F#5:.5 A5:1 B5:1 | ^A5:4'
    arp(S, a.ZH, CH, 1, 2, vel=58); S.note(a.CB, S.bar(1), 8, 'D2', 60)
    S.seq(a.XI, 3, TH, vel=92); arp(S, a.ZH, CH, 3, 10, vel=58); pad(S, a.ST, CH, 3, 10, vel=40); bass(S, a.CB, CH, 3, 10, octv=2, vel=62, low=28)
    S.seq(a.ER, 11, MID, vel=92); arp(S, a.ZH, CH, 11, 18, n=16, vel=52, acc=10); pad(S, a.ST, CH, 11, 18, vel=48); pad(S, a.CO, CH, 11, 18, vel=36); bass(S, a.CB, CH, 11, 18, octv=2, vel=66, low=28, rhythm=[(0, 2, 'R', 4), (2, 2, '5', 0)]); arp(S, a.HP, CH, 15, 18, vel=44, oct=1)
    for b in range(11, 19): S.note(a.TK, S.bar(b), .5, 'D2', 60); S.note(a.TK, S.bar(b) + 2.5, .4, 'D2', 44)
    S.seq(a.XI, 19, TH, vel=100, oct=1); S.seq(a.ER, 19, TH, vel=92); arp(S, a.ZH, CH, 19, 26, n=16, vel=56, acc=12, stop_at=(26, 3)); pad(S, a.ST, CH, 19, 26, vel=56, top=True); pad(S, a.CO, CH, 19, 26, vel=44); arp(S, a.HP, CH, 19, 26, vel=46, oct=1)
    bass(S, a.CB, CH, 19, 26, octv=2, vel=72, low=28, rhythm=[(0, 2, 'R', 4), (2, 2, '5', 0)])
    for b in range(19, 27): S.note(a.TK, S.bar(b), .5, 'D2', 72); S.note(a.TK, S.bar(b) + 1.5, .4, 'D2', 46); S.note(a.TK, S.bar(b) + 2.5, .4, 'D2', 54)
    S.note(a.KT, S.bar(19), 2, 'C#3', 70); done(S, 'title', 2, 26, -16)


# ———————— 首领：E 弗里几亚 ————————
def boss(name, bpm, tr=0, seed=5, choir=False):
    S = Song(bpm, seed=seed); a = Arr(S, chords_of('Em ' * 42), std_tracks(S, 61, 40)); S.tracks['琵琶'].update(prog=68, vol=104, rev=56, pan=70); a.SU = a.PP
    t = lambda txt: txt  # 文字谱里直接写 E 调，整体移调用 tr_
    def seq(trk, bar, txt, vel=90, oct=0): S.seq(trk, bar, txt, vel=vel, oct=oct, tr_=tr)
    def drive(b0, b1, vel=70, root='E2', up=0):
        """十六分顿弓 3+3+3+3+4，一刻不停"""
        r = pitch(root) + tr + up
        for b in range(b0, b1 + 1):
            for k in range(16):
                off = [0, 0, 1, 0, 0, 1, 0, 0, 3, 0, 0, 1, 0, 0, 1, 0][k]
                S.note(a.OS, S.bar(b) + k * .25, .17, r + off, vel + (24 if k in (0, 3, 6, 9, 12) else 0)); S.note(a.SF, S.bar(b) + k * .25, .17, r + 12 + off, vel - 14 + (20 if k in (0, 3, 6, 9, 12) else 0))
    def drums(b0, b1, base=98):
        for b in range(b0, b1 + 1):
            for pos in (0, .75, 1.5, 2.25, 3): S.note(a.TK, S.bar(b) + pos, .3, 'D2', base + (12 if pos == 0 else 0))
            for k in range(8): S.note(a.KT, S.bar(b) + k * .5, .1, 'F#2', 40 + (12 if k % 2 == 0 else 0))
            S.note(a.KT, S.bar(b) + 1, .2, 'D2', base - 26); S.note(a.KT, S.bar(b) + 3, .2, 'D2', base - 22)
    RIFF = '>E4:1.5 F4:.5 >E4:.75 D4:.25 E4:1 | >G4:1.5 F4:.5 ^E4:2 | >E4:.5 F4:.5 G4:.5 A4:.5 >Bb4:1.5 A4:.5 | G4:.5 F4:.5 ^E4:3'
    ANS = '>B4:1.5 C5:.5 >B4:.75 A4:.25 B4:1 | >D5:1.5 C5:.5 ^B4:2 | >E5:.5 D5:.5 C5:.5 B4:.5 >A4:1 G4:.5 F4:.5 | ^E4:4'
    # 前奏 1-2
    drive(1, 2, vel=58); S.note(a.TK, S.bar(1), .4, 'D2', 110); S.note(a.TK, S.bar(2), .4, 'D2', 104); S.note(a.TK, S.bar(2) + 1.5, .4, 'D2', 100); a.roll(2, 2, 2, note='E2', v0=50, v1=104); S.note(a.RV, S.bar(3) - 2.6, 2.6, 'C4', 86)
    # A 3-10：铜管吼主题
    seq(a.DI, 3, RIFF, vel=104); seq(a.TB, 3, RIFF, vel=96, oct=-1); seq(a.DI, 7, ANS, vel=104); seq(a.HN, 7, ANS, vel=96, oct=-1)
    drive(3, 10); drums(3, 10); a.crash(3); a.crash(7, 96)
    for b in range(3, 11): S.note(a.CB, S.bar(b), .5, pitch('E1') + tr, 96); S.note(a.CB, S.bar(b) + 2.25, .5, pitch('E1') + tr, 84)
    # B 11-18：唢呐/二胡尖声应，低音换 F
    HI = '>~E5:1 F5:.5 E5:.5 >G5:1.5 F5:.5 | >~E5:.5 D5:.5 E5:.5 F5:.5 ^E5:2 | >~A5:1 G5:.5 F5:.5 >G5:1 F5:.5 E5:.5 | >~F5:1.5 E5:.5 ^E5:2'
    seq(a.SU, 11, HI, vel=100); seq(a.ER, 11, HI, vel=92); seq(a.SU, 15, HI, vel=104, oct=0); seq(a.ER, 15, HI, vel=96, oct=1)
    for b in range(11, 19): drive(b, b, vel=72, root='F2' if b in (13, 17) else 'E2')
    drums(11, 18, base=102); a.crash(11); a.fill(18, 2, 88)
    for b in range(11, 19): S.note(a.CB, S.bar(b), .5, pitch('F1' if b in (13, 17) else 'E1') + tr, 96)
    for b in (12, 14, 16, 18): S.note(a.BR, S.bar(b) + 3, .4, pitch('E4') + tr, 100); S.note(a.BR, S.bar(b) + 3, .4, pitch('B3') + tr, 96); S.note(a.BR, S.bar(b) + 3.5, .4, pitch('F4') + tr, 104); S.note(a.BR, S.bar(b) + 3.5, .4, pitch('C4') + tr, 100)
    # C 19-26：半音一级级往上爬
    CL = '>E4:1 F4:.5 E4:.5 >G4:1 F4:1'
    for i, b in enumerate(range(19, 27)):
        up = i // 2 if i < 6 else 3 + (i - 6); S.seq(a.DI, b, CL, vel=96 + i * 2, tr_=tr + up); S.seq(a.TB, b, CL, vel=88 + i * 2, oct=-1, tr_=tr + up)
        drive(b, b, vel=66 + i * 3, up=up); S.note(a.CB, S.bar(b), .5, pitch('E1') + tr + up, 96)
        for k in range(8): S.note(a.TK, S.bar(b) + k * .5, .3, 'D2', 76 + i * 4 + (14 if k % 2 == 0 else 0))
        if choir or i >= 4: S.note(a.CO, S.bar(b), 3.9, pitch('E4') + tr + up, 60 + i * 3); S.note(a.CO, S.bar(b), 3.9, pitch('B4') + tr + up, 56 + i * 3)
    a.roll(25, 0, 8, note='E2', v0=50, v1=112)
    # D 27-30：突然压下，只剩心跳
    for b in range(27, 31):
        for pos in (0, .5): S.note(a.TK, S.bar(b) + pos, .4, 'D2', 96 - pos * 30)
        for pos in (2, 2.5): S.note(a.TK, S.bar(b) + pos, .4, 'D2', 84 - (pos - 2) * 30)
        S.note(a.CB, S.bar(b), 3.8, pitch('E1') + tr, 70); S.note(a.ST, S.bar(b), 3.9, pitch('E3') + tr, 40 + (b - 27) * 8); S.note(a.ST, S.bar(b), 3.9, pitch('F3') + tr, 36 + (b - 27) * 8)
    seq(a.SU, 27, '^~B4:3 C5:1 | ^B4:4 | ^~E5:3 F5:1 | ^E5:2 r:2', vel=84)
    for k in range(16): S.note(a.TP, S.bar(30) + k * .25, .25, pitch('E2') + tr, 40 + k * 4)
    S.note(a.RV, S.bar(31) - 2.6, 2.6, 'C4', 92)
    # E 31-38：冲顶全奏
    seq(a.DI, 31, RIFF, vel=110, oct=1); seq(a.TB, 31, RIFF, vel=100, oct=-1); seq(a.HN, 31, RIFF, vel=100); seq(a.DI, 35, ANS, vel=110, oct=1); seq(a.HN, 35, ANS, vel=100); seq(a.SU, 31, HI, vel=92, oct=1); seq(a.SU, 35, HI, vel=92, oct=1)
    drive(31, 38, vel=76); drums(31, 38, base=108); a.crash(31, 114); a.crash(35, 106); a.fill(38, 2, 92)
    for b in range(31, 39): S.note(a.CB, S.bar(b), .5, pitch('E1') + tr, 100); S.note(a.CB, S.bar(b) + 2.25, .5, pitch('E1') + tr, 88); S.note(a.CO, S.bar(b), 3.9, pitch('E4') + tr, 62); S.note(a.CO, S.bar(b), 3.9, pitch('B4') + tr, 58); S.note(a.CO, S.bar(b), 3.9, pitch('E5') + tr, 54 if choir else 40)
    S.cc(a.KT, S.bar(39) + 8, 110, 0); done(S, name, 2, 38, -12.5)


# ———————— 东海《潮》：F 宫，3/4，一拍一个浪 ————————
def sea():
    S = Song(150, beats_per_bar=3, seed=17); T = std_tracks(S, 73, 40); S.tracks['琵琶'].update(prog=46, vol=86, rev=76); T['HP'] = T['PP']
    CH = chords_of('F F | F F Dm Dm Bb Bb C C F F Dm Dm Bb C F F | Dm Dm Bb Bb F F C C Dm Dm Bb Bb C C C C | F F Dm Dm Bb Bb C C F F Dm Dm Bb C F F'); a = Arr(S, CH, T)
    TH = '^C5:2 D5:1 | ^F5:2 G5:1 | ^A5:2 G5:1 | ^F5:3 | ^D5:2 F5:1 | ^G5:2 A5:1 | ^C6:2 A5:1 | ^G5:3 | ^A5:2 C6:1 | ^D6:2 C6:1 | ^A5:2 G5:1 | ^F5:3 | ^D5:2 C5:1 | D5:1 F5:1 G5:1 | ^A5:1.5 G5:.5 F5:1 | ^F5:3'
    MID = '~^D5:2 F5:1 | ^A5:3 | ^G5:2 F5:1 | ^D5:3 | ~^C5:2 F5:1 | ^A5:3 | ^G5:2 A5:1 | ^C6:3 | ~^D6:2 C6:1 | ^A5:3 | ^G5:2 F5:1 | ^D5:3 | ^E5:1 G5:1 C6:1 | ^E6:3 | ^D6:1 C6:1 G5:1 | ^C6:3'
    wave = lambda b0, b1, v: [S.note(a.ZH, S.bar(b) + k * .5, .9, pitch(ARP[a.chord(b)][[0, 1, 2, 3, 4, 3][k]]), v + (12 if k == 0 else 0)) for b in range(b0, b1 + 1) for k in range(6)]
    def beat(b0, b1, base=90, full=True):
        for b in range(b0, b1 + 1):
            S.note(a.TK, S.bar(b), .4, 'D2', base + 12)
            if full: S.note(a.TK, S.bar(b) + 1.5, .3, 'D2', base - 14); S.note(a.TK, S.bar(b) + 2, .3, 'D2', base - 4); [S.note(a.KT, S.bar(b) + k * .5, .1, 'F#2', 36 + (10 if k % 2 == 0 else 0)) for k in range(6)]
    b3 = [(0, 1.4, 'R', 8), (1.5, .5, '5', 0), (2, .9, 'R', 2)]
    wave(1, 2, 54); S.note(a.CB, S.bar(1), 6, 'F1', 66); S.note(a.RV, S.bar(3) - 2.6, 2.6, 'C4', 76)
    S.seq(a.DI, 3, TH, vel=98); wave(3, 18, 56); pad(S, a.ST, CH, 3, 18, vel=44); bass(S, a.CB, CH, 3, 18, octv=1, vel=80, low=28, rhythm=b3); beat(3, 18, 88); a.crash(3, 90); arp(S, a.HP, CH, 11, 18, n=6, idx=[0, 2, 4, 5, 4, 2], vel=42, oct=1)
    S.seq(a.ER, 19, MID, vel=96); S.seq(a.HN, 27, '^D4:3 | ^F4:3 | ^F4:3 | ^D4:3 | ^G4:3 | ^G4:3 | ^G4:3 | ^C5:3', vel=80); wave(19, 34, 54); a.fast(27, 34, vel=52); pad(S, a.ST, CH, 19, 34, vel=50); pad(S, a.CO, CH, 19, 26, vel=38)
    bass(S, a.CB, CH, 19, 34, octv=1, vel=82, low=28, rhythm=b3); beat(19, 26, 78, full=False); beat(27, 34, 94); a.crash(19, 80)
    for k in range(24): S.note(a.TP, S.bar(33) + k * .25, .25, 'C2', 40 + k * 3)
    a.stab(34, 1.5, 100); a.stab(34, 2, 106); S.note(a.RV, S.bar(35) - 2.6, 2.6, 'C4', 88)
    S.seq(a.DI, 35, TH, vel=104, oct=1); S.seq(a.ER, 35, TH, vel=98); wave(35, 50, 58); pad(S, a.ST, CH, 35, 50, vel=58, top=True); pad(S, a.CO, CH, 35, 50, vel=48); a.fast(35, 50, vel=54); arp(S, a.HP, CH, 35, 50, n=6, idx=[0, 2, 4, 5, 4, 2], vel=44, oct=1)
    bass(S, a.CB, CH, 35, 50, octv=1, vel=88, low=28, rhythm=b3); beat(35, 50, 100); a.crash(35, 108); a.crash(43, 100)
    for b in range(35, 51, 2): a.stab(b, 0, 80, tr='HN')
    S.cc(a.KT, S.bar(51) + 8, 110, 0); done(S, 's4', 2, 50, -15, bpb=3)


if __name__ == '__main__':
    title()
    # 青丘《狐鸣》：G 宫，轻快，笛子领
    stage('s1', 126, 'G G | G Em C D G Em Am/D G | Em C G D Em C D D | G Em C D Em C D D | G Em C D G Em Am/D G',
          'D5:.5 E5:.5 G5:1 E5:.5 D5:.5 B4:1 | A4:.5 B4:.5 D5:1 ^E5:2 | G5:.5 A5:.5 B5:1 A5:.5 G5:.5 E5:1 | ^D5:3 r:1 | D5:.5 E5:.5 G5:1 E5:.5 D5:.5 B4:1 | A4:.5 B4:.5 D5:.5 E5:.5 ^G5:2 | A5:.5 G5:.5 E5:.5 D5:.5 B4:1 A4:1 | ^G4:3 r:1',
          'B3:1 D4:1 E4:1.5 D4:.5 | ^B3:2 A3:1 G3:1 | A3:1 B3:1 D4:1.5 E4:.5 | ^D4:4 | E4:1 G4:1 A4:1.5 G4:.5 | ^E4:2 D4:1 B3:1 | A3:1 B3:.5 D4:.5 E4:1 F#4:1 | ^D4:4',
          '~^B5:2 A5:1 G5:1 | ~^E5:3 G5:1 | ~^A5:2 G5:1 E5:1 | ^D5:4', '>D5:1 E5:1 G5:1 A5:1 | >~^B5:2 A5:1 G5:1 | >A5:1 B5:1 D6:1 E6:1 | >~^D6:3 r:1', seed=11,
          ost_pat=(0, 12, 7, 12, 0, 12, 7, 12), ost_acc=(0, 4), gpat=((0, 14), (1, -8), (2, 8), (2.5, -6), (3.5, 0)))
    # 邽山《乱石》：E 羽，行军，二胡领、圆号接
    stage('s2', 134, 'Em Em | Em C D Bm Em C D Em | Em G D Bm C D Em Em | C D Em Em C D Bm Bm | Em C D Bm Em C D Em',
          '>B4:1 E5:.5 G5:.5 >A5:1.5 G5:.5 | E5:.5 D5:.5 E5:1 ^B4:2 | >D5:1 G5:.5 A5:.5 >B5:1.5 A5:.5 | G5:.5 A5:.5 ^E5:3 | >B5:1 A5:.5 G5:.5 >E5:1.5 G5:.5 | A5:.5 B5:.5 D6:1 ^B5:2 | >A5:.5 G5:.5 E5:.5 D5:.5 >E5:1 G5:1 | ^E5:3 r:1',
          'E4:2 G4:1 A4:1 | ^B4:3 A4:1 | G4:2 E4:1 D4:1 | ^E4:4 | E4:2 G4:1 A4:1 | ^B4:2 D5:2 | ^B4:2 A4:1 B4:1 | ^E4:4',
          '~^E5:2 D5:1 B4:1 | ~^A4:3 B4:1 | ~^D5:2 B4:1 A4:1 | ^B4:4', '>E5:1 G5:1 A5:1 B5:1 | >~^D6:2 B5:1 A5:1 | >B5:1 D6:1 E6:1 D6:1 | >~^B5:3 r:1', lead=40, lead2=73, seed=23, bright=False)
    # 钩吾《雪》：B 羽，冷，箫领、钢片琴一路点
    stage('s3', 118, 'Bm Bm | Bm G D A Bm G A Bm | G A Bm Bm G A F#m F#m | Bm G D A Em G A A | Bm G D A Bm G A Bm',
          '^F#5:3 E5:1 | ^D5:2 B4:2 | ^E5:3 F#5:1 | ^A5:4 | ^B5:3 A5:1 | ^F#5:2 E5:2 | D5:1 E5:1 ^F#5:2 | ^B4:4',
          'B3:1 D4:1 E4:1 F#4:1 | ^A4:2 F#4:2 | E4:1 F#4:1 A4:1 B4:1 | ^D5:3 B4:1 | A4:1 F#4:1 E4:1 D4:1 | ^E4:2 F#4:2 | A4:1 F#4:1 E4:1 C#4:1 | ^B3:4',
          '~^F#5:2 E5:1 D5:1 | ~^E5:3 F#5:1 | ~^D5:2 B4:1 A4:1 | ^B4:4', '>B4:1 D5:1 E5:1 F#5:1 | >~^A5:2 F#5:1 E5:1 | >F#5:1 A5:1 B5:1 C#6:1 | >~^D6:3 r:1', lead=77, lead2=40, seed=31, bright=False, bell=8,
          ost_pat=(0, 7, 12, 7, 0, 7, 12, 14), ost_acc=(0, 4), gpat=((0, 16), (2, 6), (3.5, -2)))
    sea()
    # 不周《天倾》：C 弗里几亚属（降二级、大三度），唢呐领，重
    stage('s5', 128, 'C C | C Db C Fm C Db Bbm C | Fm Fm C C Db Db C C | Fm Db C C Fm Db C C | C Db C Fm C Db Bbm C',
          '>C5:1 Db5:.5 C5:.5 >E5:1.5 F5:.5 | >G5:1 Ab5:.5 G5:.5 ^F5:2 | >E5:.5 F5:.5 G5:1 >Ab5:1 G5:.5 F5:.5 | ^E5:3 r:1 | >C5:1 Db5:.5 C5:.5 >E5:1.5 F5:.5 | >G5:1 Bb5:.5 Ab5:.5 ^G5:2 | >F5:.5 E5:.5 Db5:1 >E5:1 Db5:1 | ^C5:3 r:1',
          'C4:1.5 Db4:.5 E4:2 | ^F4:2 E4:1 Db4:1 | C4:1.5 E4:.5 G4:2 | ^Ab4:3 G4:1 | F4:1.5 E4:.5 Db4:2 | ^E4:2 G4:2 | ^Ab4:1.5 G4:.5 F4:1 Db4:1 | ^C4:4',
          '~^Ab5:2 G5:1 F5:1 | ~^E5:3 F5:1 | ~^G5:2 F5:1 Db5:1 | ^C5:4', '>C5:1 Db5:1 E5:1 F5:1 | >~^G5:2 Ab5:1 G5:1 | >F5:1 G5:1 Ab5:1 Bb5:1 | >~^C6:3 r:1', lead=68, lead2=40, seed=41, bright=False,
          ost_pat=(0, 0, 1, 0, 0, 12, 0, 6), ost_acc=(0, 3, 5), gpat=((0, 20), (.75, 0), (1.5, 6), (2, 14), (3, 0), (3.5, 8)))
    boss('boss', 152)
    boss('final', 162, tr=5, seed=9, choir=True)
    import json; json.dump(META, open(os.path.join(HERE, 'meta.json'), 'w')); print('谱子写完：', ', '.join(META))
