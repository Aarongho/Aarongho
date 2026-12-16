# Score + sound effects for "The Ghost Tracks", then the user's ElevenLabs voice on top with the bed ducked under it.
# Horror plan: crossing bells and a cold D-minor drone; heartbeat from 12:08 to the train; the music drops to near
# silence before each scare, then a hard stinger (low boom + dissonant cluster + noise sweep):
#   129.6 the slap on the inside of the windshield, 143.39 the hand grabs his ankle, 149.7 the lunge at the camera.
# usage: ./py audio/audio.py build/audio.wav
import sys, os, json, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from audiolib import *

HERE = os.path.dirname(os.path.abspath(__file__))
B = beats(); D = B['duration']
mx = Mix(D)
st = Mix(D)   # scare stingers: mixed after the ducking so the voice never pushes them down

# ---------------- custom sounds ----------------
def horn(d, g=1.0, notes=(311.1, 370.0, 466.2), bend=0.0):
    """Freight-train air horn: three detuned reedy tones; bend < 0 drops the pitch over time (doppler)."""
    t = tt(d); k = 1 + bend * (t / d); s = 0
    for f in notes:
        ph = 2 * np.pi * np.cumsum(f * k * (1 + 0.003 * np.sin(2 * np.pi * 5 * t))) / SR
        s = s + np.sign(np.sin(ph)) * 0.5 + np.sin(2 * ph) * 0.3
    env = np.minimum(1, t / 0.08) * np.minimum(1, (d - t) / 0.35)
    return lp(s, 2600) * env * g * 0.18
def xbell(n, every=0.55, g=1.0):
    """Railroad-crossing bell: a bright ding repeating."""
    out = np.zeros(int(SR * n * every) + SR)
    for i in range(n):
        b = bell(1180, 0.5) * 0.6; h = bell(2360, 0.3) * 0.2; b[:len(h)] += h; j = int(SR * i * every); out[j:j + len(b)] += b
    return out * g
def cluster(d, g=1.0):
    """Dissonant string cluster for stingers."""
    return pad([50, 51, 56, 57, 62, 63], d, 0.02, 2.0, 2600, 0.012, 10) * g
def stinger(t, g=1.0):
    st.sfx(t, timp(36, 0.9 * g, 3.0), 1); st.sfx(t, thud(0.9 * g, 45, 1.2), 1)
    st.sfx(t - 0.02, sweep_noise(0.9, 5000, 400, 0.6 * g), 1); st.music(t, cluster(3.2, 0.9 * g), 0.6)
def heart(t0, t1, bpm0, bpm1, g=0.55):
    t = t0
    while t < t1:
        u = (t - t0) / (t1 - t0); bpm = bpm0 + (bpm1 - bpm0) * u
        mx.sfx(t, timp(48, g, 0.5), 1); mx.sfx(t + 0.22, timp(44, g * 0.7, 0.4), 1); t += 60 / bpm

# ---------------- music: cold drones, a music box for the children ----------------
Dm, Bb, Gm, A = 50, 46, 43, 45
seq = [(Dm, 'm'), (Bb, 'M7'), (Gm, 'm'), (A, 'sus4')]
QUIET = [(15.65, 17.2), (77.6, 78.4), (92.8, 93.6), (110.2, 116.4), (128.3, 129.6), (132.4, 133.3), (138.6, 143.39), (148.9, 149.7)]
def quiet(t0, d): return any(a < t0 + d and t0 < b for a, b in QUIET)
prog = []; t = 0.3; bar = 6.4; i = 0
while t < D - 2:
    r, q = seq[i % 4]; d = bar
    if not quiet(t, d): prog.append((t, d, r, q))
    else:  # shorten around a silence instead of dropping the whole bar
        for a, b in QUIET:
            if a < t + d and t < b:
                if a - t > 1.0: prog.append((t, a - t, r, q))
                if t + d - b > 1.0: prog.append((b, t + d - b, r, q))
                break
    t += bar; i += 1
mx.pads(prog, 0.2, cut=850, lo=38, hi=62, att=2.5, rel=2.5)
for (t0, d, r, q) in prog: mx.music(t0, bass(mf(r - 12), d, 0.6), 0.22)
box = [74, 77, 81, 79, 77, 74, 73, 74]
def musicbox(t0, n=8, g=0.15, step_=0.45, up=12):
    for k in range(n): mx.music(t0 + k * step_, bell(mf(box[k % len(box)] + up), 2.2), g, 0.3)
musicbox(17.6, 8, 0.15); musicbox(20.5, 8, 0.13); musicbox(105.9, 8, 0.12, 0.5); musicbox(134.0, 8, 0.11, 0.55); musicbox(150.6, 5, 0.1, 0.6)
mx.music(36.7, pad([38, 39, 51], 4, 1.0, 2.0, 700), 0.3)                         # Mason's smile drops
mx.music(110.3, pad(chord(46, 'M', 50, 70), 5.5, 1.0, 2.5, 1500), 0.22)        # false relief (warm major)

# ---------------- crossing, night, cars ----------------
mx.bed(0, 11.5, wind, 0.22, fi=0.5, fo=1.0); mx.sfx(0.1, xbell(20, 0.55, 0.22), 1, -0.3)
mx.sfx(5.3, rumble(3.8, 0.4), 1); mx.sfx(7.6, creak(1.4, 0.25), 1)
mx.bed(11.5, 17.4, wind, 0.18, 0.6, 0.6); mx.sfx(13.0, horn(2.4, 0.35), 1, 0.2); mx.sfx(12.8, rumble(2.8, 0.55), 1)
stinger(15.65, 0.65)                                                            # "A train came." -> white flash
mx.bed(17.4, 24.0, wind, 0.2, 1.0, 0.8); mx.sfx(20.4, xbell(6, 0.55, 0.1), 1, -0.3); mx.sfx(21.0, rumble(3.0, 0.3), 1)
mx.bed(24.0, 39.1, room, 0.25, 0.8, 0.8)
mx.bed(39.1, 53.8, night, 0.5, 0.8, 0.8)
mx.sfx(43.95, clunk(0.6), 1); mx.sfx(45.4, rustle(1.6, 0.5), 1, 0.3); mx.sfx(48.6, sweep_noise(1.5, 2000, 6000, 0.08), 1)
mx.bed(53.8, 63.7, room, 0.18, 0.6, 0.6); mx.sfx(55.0, rumble(8, 0.25), 1)
mx.sfx(61.7, click(0.6), 1); mx.sfx(62.35, clunk(0.5), 1)
mx.bed(63.7, 78.3, night, 0.5, 0.8, 0.5)
mx.bed(63.7, 68.1, lambda d: rumble(d, 0.5), 0.3, 0.4, 0.3)                    # Ethan's engine idling
mx.sfx(65.4, rumble(1.8, 0.4), 1); mx.sfx(68.15, clunk(0.5), 1)                 # rolling on, then engine off
for c in (76.03, 76.76): mx.sfx(c, click(0.9), 1)
heart(72.3, 92.8, 66, 140)
# the train: far horn, bells, rumble rising to the pass
mx.sfx(79.7, xbell(24, 0.5, 0.3), 1, -0.2)
mx.sfx(80.75, horn(1.3, 0.3), 1, 0.3)
mx.bed(80.0, 92.8, lambda d: rumble(d, 1.0) * np.linspace(0.2, 1.0, len(rumble(d, 1.0))), 0.6, 0.5, 0.2)
for c in (82.35, 82.7, 83.0): mx.sfx(c, clunk(0.45), 1)                         # door handle rattles
for c in (84.35, 84.75, 85.0): mx.sfx(c, thud(0.8, 90, 0.4), 1)                 # banging on the glass
mx.sfx(88.6, horn(3.6, 0.9), 1); mx.sfx(88.6, sweep_noise(4.0, 150, 2200, 0.35, 0.8), 1)
mx.sfx(93.6, creak(4.2, 0.35), 1); mx.sfx(93.7, rumble(4.4, 0.35), 1)          # the car rolls uphill (near silence)
mx.bed(93.6, 98.2, lambda d: rumble(d, 0.5), 0.35, 0.2, 0.1)
mx.sfx(98.15, horn(2.6, 1.0, bend=-0.08), 1); mx.sfx(98.15, whoosh(1.6, False, 0.8), 1); mx.bed(98.15, 101.4, lambda d: rumble(d, 1.0), 0.9, 0.05, 0.6)
for k in range(10): mx.sfx(98.2 + k * 0.29, clunk(0.35), 1, (k % 2) * 0.4 - 0.2)   # wheels over the joints
mx.bed(101.4, 116.4, wind, 0.2, 0.8, 0.8)
for c in (106.34, 107.44, 108.2, 109.0): mx.sfx(c, bell(mf(86), 1.6), 0.18, 0.3)
mx.bed(116.4, 119.6, lambda d: rumble(d, 0.5), 0.3, 0.4, 0.3); mx.sfx(119.5, clunk(0.5), 1)
mx.bed(119.6, 130.4, night, 0.45, 0.4, 0.4)
for c in (125.56, 126.41, 127.22): mx.sfx(c, timp(41, 0.4, 1.4), 1)
mx.sfx(128.4, sweep_noise(1.2, 300, 3000, 0.12, 0.4), 1)                        # creeping whine before the slap
stinger(129.6, 1.0); mx.sfx(129.6, thud(1.0, 110, 0.4), 1)                      # MID JUMP SCARE: slap on the glass
mx.bed(130.4, D, room, 0.15, 0.6, 1.5)
for k in range(5): mx.sfx(130.6 + k * 0.25, step('wood', 0.6), 1)
for k in range(7): mx.sfx(135.0 + k * 0.45, creak(0.35, 0.18), 1, 0.3)          # finger squeaking on the glass
mx.sfx(138.6, rumble(4.8, 0.25), 1); mx.sfx(140.8, breath(False, 0.4, 0.9), 1, -0.4); mx.sfx(142.0, breath(True, 0.35, 0.6), 1, -0.4)
stinger(143.39, 1.0)                                                            # FINAL SCARE: the grab
mx.sfx(145.0, rumble(4.0, 0.35), 1); heart(145.1, 149.6, 120, 170, 0.45)
for k in range(6): mx.sfx(145.4 + k * 0.6, rustle(0.5, 0.35), 1, (k % 3 - 1) * 0.5)   # small bodies scrambling
mx.sfx(148.9, sweep_noise(0.8, 400, 4000, 0.2, 0.5), 1)
stinger(149.7, 1.1)                                                             # the lunge at the camera
mx.bed(150.5, D, wind, 0.18, 1.0, 1.5)

bed = os.path.join(os.path.dirname(os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else 'build/audio.wav')), 'bed.wav')
mx.write(bed, fade_out=1.5)
stw = bed.replace('bed.wav', 'stingers.wav'); st.write(stw, fade_out=0.5)
out = sys.argv[1] if len(sys.argv) > 1 else 'build/audio.wav'
voice = os.path.join(HERE, 'voice.mp3')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', voice, '-i', bed, '-i', stw, '-filter_complex',
  '[0:a]aresample=48000,pan=stereo|c0=c0|c1=c0,loudnorm=I=-16:TP=-2:LRA=9,asplit=2[v][sc];'
  '[1:a]aresample=48000,volume=-10dB[b];[b][sc]sidechaincompress=threshold=0.04:ratio=4:attack=20:release=400[bd];'
  '[2:a]aresample=48000,volume=-7dB[s];[v][bd][s]amix=inputs=3:duration=longest:normalize=0,alimiter=limit=0.95,apad', '-t', str(D), '-ar', '48000', out], check=True)
print('wrote', out)
