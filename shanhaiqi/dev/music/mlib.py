"""极简作曲工具：文字谱 → MIDI（从一刀斩的配乐工具搬过来）。
记谱："D5:1.5 C5:.5 r:1 D4+F4+A4:2 >G5:1 ~A4:1"
  音名+八度（C4=60），#/b 升降；:时值（拍）；r 休止；+ 连成和弦；
  > 重音（力度+18）；~ 从下方二度滑上来（滑音）；^ 加揉音（长音颤音）
"""
import random, mido

NOTE = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
TPB = 480


def pitch(s):
    n = NOTE[s[0]]
    i = 1
    while i < len(s) and s[i] in '#b':
        n += 1 if s[i] == '#' else -1
        i += 1
    return n + 12 * (int(s[i:]) + 1)


class Song:
    def __init__(self, bpm, beats_per_bar=4, seed=1):
        self.bpm, self.bpb = bpm, beats_per_bar
        self.tracks = {}
        self.rnd = random.Random(seed)

    def track(self, name, ch, prog, bank=0, vol=100, rev=60, cho=0, pan=64):
        self.tracks[name] = dict(ch=ch, prog=prog, bank=bank, vol=vol, rev=rev, cho=cho, pan=pan, ev=[], cc=[], pb=[])
        return name

    def bar(self, b):  # 小节号从 1 开始
        return (b - 1) * self.bpb

    def note(self, tr, beat, dur, p, vel, slide=False, vib=False):
        t = self.tracks[tr]
        if isinstance(p, str):
            p = pitch(p)
        t['ev'].append((beat, dur, p, vel))
        if slide:
            t['pb'].append((beat - 0.001, -4096))
            for k in range(1, 7):
                t['pb'].append((beat + k * 0.03, int(-4096 * (1 - k / 6))))
        if vib and dur >= 1.25:
            t['cc'].append((beat + 0.45, 1, 0))
            steps = 6
            for k in range(1, steps + 1):
                t['cc'].append((beat + 0.45 + k * (dur - 0.6) / steps, 1, int(70 * k / steps)))
            t['cc'].append((beat + dur, 1, 0))

    def seq(self, tr, bar, text, vel=90, oct=0, gate=0.95, tr_=0):
        """从第 bar 小节第一拍开始写一串音；返回结束拍。"""
        beat = self.bar(bar) if isinstance(bar, int) else bar
        for tok in text.replace('|', ' ').split():
            acc = slide = vib = False
            while tok[0] in '>~^':
                if tok[0] == '>': acc = True
                if tok[0] == '~': slide = True
                if tok[0] == '^': vib = True
                tok = tok[1:]
            name, d = tok.split(':')
            d = float(d)
            if name != 'r':
                for nm in name.split('+'):
                    self.note(tr, beat, d * gate, pitch(nm) + 12 * oct + tr_, min(127, vel + (18 if acc else 0)), slide, vib)
            beat += d
        return beat

    def cc(self, tr, beat, num, val):
        self.tracks[tr]['cc'].append((beat, num, val))

    def write(self, path, human=0.012):
        mf = mido.MidiFile(ticks_per_beat=TPB)
        meta = mido.MidiTrack()
        meta.append(mido.MetaMessage('set_tempo', tempo=mido.bpm2tempo(self.bpm), time=0))
        mf.tracks.append(meta)
        sec_per_beat = 60 / self.bpm
        for name, t in self.tracks.items():
            ch = t['ch']
            msgs = []
            if ch != 9:
                msgs.append((0, 0, mido.Message('control_change', channel=ch, control=0, value=t['bank'])))
            msgs.append((0, 1, mido.Message('program_change', channel=ch, program=t['prog'])))
            for c, v in ((7, t['vol']), (91, t['rev']), (93, t['cho']), (10, t['pan']), (11, 127)):
                msgs.append((0, 2, mido.Message('control_change', channel=ch, control=c, value=v)))
            for beat, dur, p, vel in t['ev']:
                j = self.rnd.uniform(-human, human) / sec_per_beat if human else 0
                v = max(1, min(127, int(vel + self.rnd.randint(-5, 5))))
                on = max(0, beat + j)
                msgs.append((on, 5, mido.Message('note_on', channel=ch, note=p, velocity=v)))
                msgs.append((on + max(0.03, dur), 3, mido.Message('note_off', channel=ch, note=p, velocity=0)))
            for beat, num, val in t['cc']:
                msgs.append((max(0, beat), 4, mido.Message('control_change', channel=ch, control=num, value=val)))
            for beat, val in t['pb']:
                msgs.append((max(0, beat), 4, mido.Message('pitchwheel', channel=ch, pitch=val)))
            msgs.sort(key=lambda m: (m[0], m[1]))
            tr = mido.MidiTrack()
            tr.append(mido.MetaMessage('track_name', name='ch%d' % ch, time=0))
            last = 0
            for beat, _, m in msgs:
                tick = int(round(beat * TPB))
                m.time = tick - last
                last = tick
                tr.append(m)
            mf.tracks.append(tr)
        mf.save(path)


# 和弦琶音：给出和弦名 → 古筝/竖琴用的音
ARP = {
    'Dm': ['D3', 'A3', 'D4', 'F4', 'G4', 'A4'],
    'F': ['F3', 'C4', 'F4', 'G4', 'A4', 'C5'],
    'Bb': ['Bb2', 'F3', 'C4', 'D4', 'F4', 'A4'],
    'C': ['C3', 'G3', 'C4', 'D4', 'E4', 'G4'],
    'A': ['A2', 'E3', 'A3', 'C#4', 'E4', 'A4'],
    'Em': ['E3', 'B3', 'E4', 'G4', 'A4', 'B4'],
    'G': ['G2', 'D3', 'G3', 'A3', 'B3', 'D4'],
    'D': ['D3', 'A3', 'D4', 'E4', 'F#4', 'A4'],
    'B': ['B2', 'F#3', 'B3', 'D#4', 'F#4', 'B4'],
    'Gm': ['G2', 'D3', 'G3', 'Bb3', 'D4', 'F4'],
    'Am': ['A2', 'E3', 'A3', 'C4', 'D4', 'E4'],
    'Fm': ['F2', 'C3', 'F3', 'Ab3', 'C4', 'Eb4'],
    'Cm': ['C3', 'G3', 'C4', 'Eb4', 'F4', 'G4'],
    'Eb': ['Eb3', 'Bb3', 'Eb4', 'F4', 'G4', 'Bb4'],
    'Ab': ['Ab2', 'Eb3', 'Ab3', 'C4', 'Eb4', 'G4'],
    'Bm': ['B2', 'F#3', 'B3', 'D4', 'E4', 'F#4'],
    'E': ['E2', 'B2', 'E3', 'G#3', 'B3', 'E4'],
    'F#m': ['F#2', 'C#3', 'F#3', 'A3', 'C#4', 'E4'],
    'Asus': ['A2', 'E3', 'A3', 'B3', 'D4', 'E4'],
    'Dsus': ['D3', 'A3', 'D4', 'E4', 'G4', 'A4'],
    'Gadd': ['G2', 'D3', 'G3', 'A3', 'D4', 'E4'],
    'F#': ['F#2', 'C#3', 'F#3', 'A#3', 'C#4', 'F#4'],
}
PAD = {
    'Dm': ['F3', 'A3', 'D4'], 'F': ['F3', 'A3', 'C4'], 'Bb': ['F3', 'Bb3', 'D4'], 'C': ['E3', 'G3', 'C4'],
    'A': ['E3', 'A3', 'C#4'], 'Em': ['G3', 'B3', 'E4'], 'G': ['G3', 'B3', 'D4'], 'D': ['F#3', 'A3', 'D4'],
    'B': ['F#3', 'B3', 'D#4'], 'Gm': ['G3', 'Bb3', 'D4'], 'Am': ['E3', 'A3', 'C4'], 'Fm': ['F3', 'Ab3', 'C4'], 'Cm': ['G3', 'C4', 'Eb4'],
    'Eb': ['G3', 'Bb3', 'Eb4'], 'Ab': ['Ab3', 'C4', 'Eb4'], 'Bm': ['F#3', 'B3', 'D4'], 'E': ['G#3', 'B3', 'E4'], 'F#m': ['F#3', 'A3', 'C#4'],
    'Asus': ['E3', 'A3', 'D4'], 'Dsus': ['E3', 'A3', 'D4'], 'Gadd': ['G3', 'A3', 'D4'], 'F#': ['F#3', 'A#3', 'C#4'],
}
ROOT = {'Dm': 'D', 'F': 'F', 'Bb': 'Bb', 'C': 'C', 'A': 'A', 'Em': 'E', 'G': 'G', 'D': 'D', 'B': 'B', 'Gm': 'G', 'Am': 'A', 'Fm': 'F', 'Cm': 'C', 'Eb': 'Eb', 'Ab': 'Ab', 'Bm': 'B', 'E': 'E', 'F#m': 'F#', 'Asus': 'A', 'Dsus': 'D', 'Gadd': 'G', 'F#': 'F#'}
FIFTH = {'Dm': 'A', 'F': 'C', 'Bb': 'F', 'C': 'G', 'A': 'E', 'Em': 'B', 'G': 'D', 'D': 'A', 'B': 'F#', 'Gm': 'D', 'Am': 'E', 'Fm': 'C', 'Cm': 'G', 'Eb': 'Bb', 'Ab': 'Eb', 'Bm': 'F#', 'E': 'B', 'F#m': 'C#', 'Asus': 'E', 'Dsus': 'A', 'Gadd': 'D', 'F#': 'C#'}


def chords_of(prog):
    """'Dm Dm Bb C|Dm F Bb/C Dm' → 每小节的和弦列表（每小节可用 / 分两半）"""
    out = []
    for c in prog.replace('|', ' ').split():
        out.append(c.split('/'))
    return out
