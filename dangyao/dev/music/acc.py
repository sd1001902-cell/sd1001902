"""伴奏织体：按和弦自动铺古筝琶音、琵琶、弦乐长音、低音、鼓（从一刀斩的配乐工具搬过来）。"""
from mlib import ARP, PAD, ROOT, FIFTH, pitch, chords_of


def chord_at(chs, bar, pos_beat, bpb=4):
    c = chs[bar - 1]
    return c[0] if len(c) == 1 or pos_beat < bpb / len(c) else c[1]


def arp(S, tr, chs, b0, b1, n=8, idx=None, vel=60, acc=12, ring=1.2, oct=0, stop_at=None):
    """b0..b1 小节（含）每小节 n 个音的分解和弦"""
    idx = idx or ([0, 1, 2, 3, 4, 3, 2, 1] if n == 8 else [0, 1, 2, 3, 4, 5, 4, 3, 2, 3, 4, 5, 4, 3, 2, 1])
    step = S.bpb / n
    for b in range(b0, b1 + 1):
        for k in range(n):
            pos = k * step
            if stop_at and b == stop_at[0] and pos >= stop_at[1]:
                break
            c = chord_at(chs, b, pos, S.bpb)
            p = pitch(ARP[c][idx[k % len(idx)]]) + 12 * oct
            v = vel + (acc if pos == int(pos) and int(pos) % 2 == 0 else 0)
            S.note(tr, S.bar(b) + pos, step * ring * (1 if n == 8 else 1.6), p, v)


def pad(S, tr, chs, b0, b1, vel=55, oct=0, top=False):
    for b in range(b0, b1 + 1):
        parts = chs[b - 1]
        L = S.bpb / len(parts)
        for i, c in enumerate(parts):
            notes = [pitch(x) + 12 * oct for x in PAD[c]]
            if top:
                notes.append(notes[0] + 12)
            for p in notes:
                S.note(tr, S.bar(b) + i * L, L * 0.98, p, vel)


def bass(S, tr, chs, b0, b1, octv=2, vel=70, rhythm=None, low=None):
    """rhythm: [(拍位, 时值, 'R'/'5'/'R+', 力度加成)]；默认整小节根音"""
    rhythm = rhythm or [(0, 4, 'R', 0)]
    for b in range(b0, b1 + 1):
        for pos, d, kind, dv in rhythm:
            c = chord_at(chs, b, pos, S.bpb)
            nm = ROOT[c] if kind[0] == 'R' else FIFTH[c]
            o = octv + (1 if kind.endswith('+') else 0)
            p = pitch(nm + str(o))
            if low and p < low:
                p += 12
            S.note(tr, S.bar(b) + pos, d, p, vel + dv)


def pipa(S, tr, chs, b0, b1, vel=62, trem_beats=(), octv=4):
    """琵琶：拍 1、2.5、3、4.5 弹双音/单音；trem_beats 里的拍改成十六分轮指"""
    for b in range(b0, b1 + 1):
        for beat in range(S.bpb):
            c = chord_at(chs, b, beat, S.bpb)
            r = pitch(ROOT[c] + str(octv))
            if r > pitch('G4'):
                r -= 12
            f = r + 7
            t0 = S.bar(b) + beat
            if beat in trem_beats:
                for k in range(4):
                    for p in (r, f):
                        S.note(tr, t0 + k * .25, .22, p, vel - 8 + k * 4)
                continue
            if beat % 2 == 0:
                S.note(tr, t0, .3, r, vel + 8)
                S.note(tr, t0, .3, f, vel + 4)
            if beat in (1, 3):
                S.note(tr, t0 + .5, .25, f if beat == 1 else r + 12, vel - 6)


def hits(S, tr, b0, b1, pattern, note):
    """pattern: [(拍位, 力度)]"""
    for b in range(b0, b1 + 1):
        for pos, v in pattern:
            S.note(tr, S.bar(b) + pos, .4, note, v)
