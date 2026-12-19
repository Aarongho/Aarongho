# Score + sound effects for "One Second Late", then the user's ElevenLabs voice (pauses stretched) on top, bed ducked under it.
# Plan (from the "Do Not Count Us" study): one continuous ambient bed of wind over shallow water that never drops out,
# a cold glassy drone with an echo that answers every note ONE SECOND late, and quiet stingers rather than loud ones:
#   30.6 the reflection's hand, 45.0 it tilts its head, 66.9 the waving Mateo smiles, 82.4 eyes in your screen.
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
def soft_sting(t, g=0.6):  # a low swell + glass tone: wrong, not loud
    st.music(t - 0.6, pad([38, 39, 45], 3.4, 0.6, 2.0, 700), 0.5 * g); st.music(t, bell(mf(87), 3.5), 0.35 * g)
    st.sfx(t - 0.8, sweep_noise(0.9, 300, 2600, 0.12 * g, 0.4), 1)
def heart(t0, t1, bpm0, bpm1, g=0.55):
    t = t0
    while t < t1:
        u = (t - t0) / (t1 - t0); bpm = bpm0 + (bpm1 - bpm0) * u
        mx.sfx(t, timp(48, g, 0.5), 1); mx.sfx(t + 0.22, timp(44, g * 0.7, 0.4), 1); t += 60 / bpm
def water(d):  # shallow water lapping on salt: soft filtered noise with slow swells
    t = tt(d); return 0.35 * bp(noise(d), 300, 2200) * (0.55 + 0.45 * np.sin(2 * np.pi * 0.23 * t) ** 2)
def engine(d, g=1.0, f=34, fall=0.0):  # old diesel idle / drive; fall < 0 drops pitch and level as it leaves
    t = tt(d); k = 1 + fall * t / d; ph = 2 * np.pi * np.cumsum(f * k) / SR
    s = np.sign(np.sin(ph)) * 0.4 + np.sin(2 * ph) * 0.3 + 0.2 * lp(noise(d), 300)
    env = np.minimum(1, t / 0.6) * np.minimum(1, (d - t) / 0.6) * (1 + fall * 0.9 * t / d)
    return lp(s, 900) * env * g * 0.3
def splashes(t0, t1, every=0.29, g=0.5):
    t = t0; i = 0
    while t < t1: mx.sfx(t, splash(g, 0.5), 1, -0.2 if i % 2 else 0.2); t += every; i += 1

# ---------------- music: glassy drone, every note echoed one second late ----------------
prog = []; t = 0.3; i = 0
seq = [(50, 'm'), (46, 'M7'), (43, 'm'), (45, 'sus4')]
while t < D - 2:
    r, q = seq[i % 4]; d = 6.0
    if t < 5.6: r, q = 50, 'sus4'
    if not (40.8 < t < 46.0 or 62.6 < t < 66.9): prog.append((t, d, r, q))
    t += d; i += 1
mx.pads(prog, 0.16, cut=800, lo=38, hi=62, att=2.5, rel=2.5)
mel = [74, 77, 76, 72, 74, 69]
def theme(t0, n=6, g=0.12, step_=0.9):
    for k in range(n):
        mx.music(t0 + k * step_, bell(mf(mel[k % 6] + 12), 2.4), g, -0.3)
        mx.music(t0 + k * step_ + 1.0, bell(mf(mel[k % 6] + 12), 2.4), g * 0.55, 0.3)   # the reflection, one second late
theme(0.8, 6, 0.1); theme(6.0, 6, 0.12); theme(10.8, 4, 0.12); theme(69.0, 6, 0.09, 1.0)

# ---------------- ambience: never silent ----------------
mx.bed(0, 5.8, lambda d: 0.3 * hp(noise(d), 2500), 0.25, 0.2, 1.2)
mx.bed(0, D, wind, 0.35, 1.0, 2.0); mx.bed(0, D, water, 0.3, 1.0, 2.0)
for k in range(10): mx.sfx(0.3 + k * 0.45, splash(0.08, 0.3), 1, (k % 3 - 1) * 0.4)      # last drops on the mirror
mx.sfx(5.6, sweep_noise(1.2, 2000, 300, 0.12), 1)
mx.bed(16.0, 19.2, wind, 0.5, 0.6, 0.8)                                                  # Silence. Only the wind.
# ---------------- the hand, the step ----------------
mx.sfx(26.9, rustle(0.4, 0.2), 1); mx.sfx(27.9, rustle(0.4, 0.12), 1, 0.3)               # his sleeve ... its sleeve, a second later
soft_sting(30.6, 0.5)
mx.sfx(38.1, splash(0.4, 0.6), 1, 0.2); mx.sfx(38.7, splash(0.25, 0.5), 1, 0.2)
heart(41.4, 45.5, 72, 110, 0.6)
mx.sfx(43.4, breath(True, 0.25, 0.5), 1); mx.sfx(44.2, breath(False, 0.25, 0.5), 1)
soft_sting(45.0, 0.8); mx.sfx(45.0, creak(1.0, 0.15), 1)
# ---------------- headlights, get in ----------------
mx.sfx(46.65, click(1.0), 1); mx.sfx(46.7, clunk(0.4), 1)
mx.sfx(47.2, engine(0.8, 0.9, 20), 1); mx.bed(47.8, 58.7, lambda d: engine(d, 0.8), 1.0, 0.3, 0.8)
splashes(52.1, 55.3, 0.29, 0.5)
for k in range(5): mx.sfx(52.3 + k * 0.62, breath(k % 2 == 0, 0.3, 0.35), 1)
mx.sfx(55.7, clunk(0.35), 1, 0.3)                                                         # hand on the handle
mx.bed(56.0, 58.7, lambda d: rumble(d, 0.4), 0.3, 0.8, 0.3)
# ---------------- the reflection drives away ----------------
mx.sfx(58.9, engine(4.6, 0.6, 30, -0.4), 1, -0.3)
mx.bed(58.7, 63.6, lambda d: engine(d, 0.8), 0.6, 0.2, 0.5)                               # the real jeep is still idling beside him
mx.music(62.8, pad([38, 44, 45], 4.6, 1.0, 2.0, 600), 0.25)
soft_sting(66.9, 1.0)
# ---------------- dawn, home ----------------
mx.sfx(68.6, engine(3.6, 0.5, 32), 1)
mx.sfx(73.3, click(0.08), 1); mx.sfx(74.3, click(0.06), 1, 0.3)                           # blink ... blink, a second late
# ---------------- your screen ----------------
mx.bed(76.0, D, lambda d: rumble(d, 0.3), 0.4, 1.5, 1.0)
mx.sfx(77.0, rustle(0.6, 0.1), 1, -0.3); mx.sfx(78.0, rustle(0.6, 0.08), 1, 0.3)
heart(79.5, 82.3, 70, 90, 0.35)
stinger(82.4, 0.75)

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
