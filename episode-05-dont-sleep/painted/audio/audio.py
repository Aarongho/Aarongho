# Score + sound effects for "Don't Sleep", then the user's ElevenLabs voice (pauses stretched) on top, bed ducked under it.
# Plan: a continuous bed that never drops out (river water, the boat's diesel hum, insects and frogs at night, birds at dawn),
# a low drone with a slow lullaby (his warm voice), quiet stingers and one hard one at the end:
#   43.6 he says your name, 54.0 his face in the water, 73.2 the rolled hammock sags open, 77.72 he comes up out of the river.
# usage: ./py audio/audio.py build/audio.wav
import sys, os, json, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from audiolib import *

HERE = os.path.dirname(os.path.abspath(__file__))
B = beats(); D = B['duration']
mx = Mix(D)
st = Mix(D)   # scare stingers: mixed after the ducking so the voice never pushes them down

# ---------------- custom sounds ----------------
def cluster(d, g=1.0):
    return pad([50, 51, 56, 57, 62, 63], d, 0.02, 2.0, 2600, 0.012, 10) * g
def stinger(t, g=1.0):
    st.sfx(t, timp(36, 0.9 * g, 3.0), 1); st.sfx(t, thud(0.8 * g, 45, 1.2), 1)
    st.sfx(t - 0.02, sweep_noise(0.9, 5000, 400, 0.5 * g), 1); st.music(t, cluster(3.2, 0.9 * g), 0.6)
def soft_sting(t, g=0.6):
    st.music(t - 0.6, pad([38, 39, 45], 3.4, 0.6, 2.0, 700), 0.5 * g); st.music(t, bell(mf(86), 3.5), 0.3 * g)
    st.sfx(t - 0.8, sweep_noise(0.9, 300, 2600, 0.12 * g, 0.4), 1)
def heart(t0, t1, bpm0, bpm1, g=0.55):
    t = t0
    while t < t1:
        u = (t - t0) / (t1 - t0); bpm = bpm0 + (bpm1 - bpm0) * u
        mx.sfx(t, timp(48, g, 0.5), 1); mx.sfx(t + 0.22, timp(44, g * 0.7, 0.4), 1); t += 60 / bpm
def water(d):  # a big slow river against the hull: low wash with swells
    t = tt(d); return 0.4 * bp(noise(d), 120, 1400) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.17 * t) ** 2)
def diesel(d, g=1.0):  # the riverboat engine far below deck
    t = tt(d); ph = 2 * np.pi * 27 * t; s = np.sign(np.sin(ph)) * 0.3 + np.sin(2 * ph) * 0.3 + 0.25 * lp(noise(d), 200)
    return lp(s, 400) * g * 0.25
def insects(d):  # night jungle: crickets chirping in pulses + a few frogs
    t = tt(d); cr = bp(noise(d), 4200, 5200) * (np.sin(2 * np.pi * 24 * t) > 0.3) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.4 * t))
    fr = np.sin(2 * np.pi * 420 * t) * (np.sin(2 * np.pi * 1.7 * t) > 0.92) * 0.3
    return 0.3 * cr + lp(fr, 900)
def birds(d):
    out = np.zeros(int(SR * d)); r = np.random.default_rng(5)
    for k in range(int(d * 1.2)):
        c = chirp(0.5); j = int(r.uniform(0, max(1, len(out) - len(c)))); out[j:j + len(c)] += c[:len(out) - j]
    return out
def drip(t, g=0.2): mx.sfx(t, bell(mf(96), 0.15), g * 0.5, 0.2); mx.sfx(t, splash(g * 0.3, 0.2), 1)
def rope(t, g=0.3, d=0.8): mx.sfx(t, creak(d, g), 1, 0.2)

# ---------------- music: low drone and a slow lullaby ----------------
prog = []; t = 0.3; i = 0
seq = [(45, 'm'), (41, 'M7'), (43, 'M'), (40, 'sus4')]
while t < D - 2:
    r, q = seq[i % 4]; d = 6.4
    if not (42.0 < t < 47.0 or 71.0 < t < 77.7): prog.append((t, d, r, q))
    t += d; i += 1
mx.pads(prog, 0.15, cut=750, lo=38, hi=62, att=2.5, rel=2.5)
lull = [69, 72, 76, 74, 72, 71, 69, 64]
def lullaby(t0, n=8, g=0.1, step_=0.75):
    for k in range(n): mx.music(t0 + k * step_, bell(mf(lull[k % 8] + 12), 2.4), g, -0.2)
lullaby(0.6, 8, 0.1); lullaby(11.0, 8, 0.09, 0.8); lullaby(27.0, 8, 0.08, 0.8); lullaby(36.6, 6, 0.07, 0.9); lullaby(64.6, 5, 0.06, 1.0)

# ---------------- ambience: never silent ----------------
mx.bed(0, D, water, 0.35, 1.0, 2.0); mx.bed(0, 79.0, diesel, 0.5, 1.5, 1.0)
mx.bed(0, 7.4, birds, 0.12, 1.0, 1.0)
mx.bed(7.0, 48.4, insects, 0.18, 1.5, 1.5); mx.bed(48.2, 69.8, birds, 0.15, 1.5, 1.0); mx.bed(69.8, 79.0, insects, 0.12, 1.0, 1.0)
for k in range(6): rope(7.6 + k * 1.6, 0.12, 0.7)                                                         # hammocks swaying
for c, a in ((19.58, 0.35), (19.93, 0.2), (20.85, 0.5), (21.0, 0.25)): mx.sfx(c, splash(a, 0.8), 1, 0.2)   # dolphins leaping out and diving back in
mx.sfx(19.75, breath(False, 0.1, 0.3), 1)
for k in range(5): drip(22.0 + k * 0.8, 0.18)
mx.sfx(25.3, splash(0.15, 0.6), 1)                                                                         # the hand slips under
mx.bed(34.3, 36.7, lambda d: rumble(d, 0.5), 0.5, 0.5, 0.5)                                               # the river hums
heart(41.0, 44.5, 60, 66, 0.35)
soft_sting(43.6, 0.8); mx.sfx(43.4, breath(True, 0.15, 0.6), 1, 0.4)                                       # your name, right at your ear
mx.music(44.6, pad([38, 44, 45], 3.6, 0.8, 2.0, 700), 0.25)
# ---------------- sunrise ----------------
mx.sfx(49.6, rustle(0.4, 0.35), 1, 0.2); mx.sfx(50.4, thud(0.4, 70, 0.4), 1); mx.sfx(50.6, breath(True, 0.35, 0.6), 1)
for k in range(8): drip(52.6 + k * 0.45, 0.2)
soft_sting(54.0, 0.7)
mx.sfx(57.4, creak(0.5, 0.25), 1); mx.sfx(58.0, step('wood', 0.3), 1)
mx.sfx(62.4, rustle(0.4, 0.2), 1)
rope(64.6, 0.25, 1.2)
# ---------------- that night again ----------------
rope(72.4, 0.45, 1.6); mx.sfx(72.5, clunk(0.2), 1, 0.3); soft_sting(73.2, 0.6)
for k in range(5): drip(73.3 + k * 0.6, 0.25)
for k in range(10): mx.sfx(75.4 + k * 0.2, pop(0.05), 1, (k % 3 - 1) * 0.3)                               # bubbles rising
mx.sfx(76.6, sweep_noise(1.1, 300, 2600, 0.15, 0.4), 1)
stinger(77.72, 1.1); mx.sfx(77.72, splash(1.0, 1.2), 1)

bed = os.path.join(os.path.dirname(os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else 'build/audio.wav')), 'bed.wav')
mx.write(bed, fade_out=1.5)
stw = bed.replace('bed.wav', 'stingers.wav'); st.write(stw, fade_out=0.5)
out = sys.argv[1] if len(sys.argv) > 1 else 'build/audio.wav'
voice = os.path.join(HERE, 'voice.mp3')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', voice, '-i', bed, '-i', stw, '-filter_complex',
  '[0:a]aresample=48000,pan=stereo|c0=c0|c1=c0,loudnorm=I=-16:TP=-2:LRA=9,asplit=2[v][sc];'
  '[1:a]aresample=48000,volume=-7dB[b];[b][sc]sidechaincompress=threshold=0.04:ratio=4:attack=20:release=400[bd];'
  '[2:a]aresample=48000,volume=-7dB[s];[v][bd][s]amix=inputs=3:duration=longest:normalize=0,alimiter=limit=0.95,apad', '-t', str(D), '-ar', '48000', out], check=True)
print('wrote', out)
