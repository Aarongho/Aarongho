# Score + sound effects for "Ask Him First", then the user's ElevenLabs voice (pauses stretched) on top, bed ducked under it.
# Horror plan: a music-box theme for Robert over a cold D-minor drone; warm air in the fort; phone buzzes and pings at night;
# the music drops to near silence before each scare, then a hard stinger:
#   75.9 eyes in the closet gap, 108.3 Robert's head lands on her, 140.6 Robert lunges into your camera roll.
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

# ---------------- music: cold drones, a music box for Robert ----------------
Dm, Bb, Gm, A = 50, 46, 43, 45
seq = [(Dm, 'm'), (Bb, 'M7'), (Gm, 'm'), (A, 'sus4')]
QUIET = [(74.9, 75.9), (102.4, 108.3), (139.7, 140.6)]
def quiet(t0, d): return any(a < t0 + d and t0 < b for a, b in QUIET)
prog = []; t = 0.3; bar = 6.4; i = 0
while t < D - 2:
    r, q = seq[i % 4]; d = bar
    if 13.3 <= t < 23.6: r, q = [(50, 'M'), (55, 'M'), (57, 'M'), (55, 'M')][i % 4]   # the warm, safe afternoon
    if not quiet(t, d): prog.append((t, d, r, q))
    else:
        for a, b in QUIET:
            if a < t + d and t < b:
                if a - t > 1.0: prog.append((t, a - t, r, q))
                if t + d - b > 1.0: prog.append((b, t + d - b, r, q))
                break
    t += bar; i += 1
mx.pads(prog, 0.18, cut=850, lo=38, hi=62, att=2.5, rel=2.5)
for (t0, d, r, q) in prog: mx.music(t0, bass(mf(r - 12), d, 0.6), 0.2)
box = [74, 77, 81, 79, 77, 74, 73, 74]
def musicbox(t0, n=8, g=0.15, step_=0.45, up=12, slow=1.0):
    for k in range(n): mx.music(t0 + k * step_ * slow, bell(mf(box[k % len(box)] + up), 2.2), g, 0.3)
musicbox(0.6, 8, 0.14, 0.5); musicbox(6.4, 8, 0.12, 0.5); musicbox(27.6, 8, 0.12, 0.55); musicbox(46.6, 6, 0.1, 0.6)
musicbox(122.9, 8, 0.12, 0.6); musicbox(141.6, 5, 0.1, 0.5, slow=1.6)
def shutter(t): mx.sfx(t, click(1.0), 1); mx.sfx(t + 0.03, sweep_noise(0.12, 3000, 800, 0.25), 1)
def buzz(t, g=0.5):
    d = 0.45; tt_ = tt(d); s = np.sin(2 * np.pi * 150 * tt_) * (np.sin(2 * np.pi * 9 * tt_) > 0) * g * 0.5; mx.sfx(t, lp(s, 600), 1)
def ping(t, g=0.18): mx.sfx(t, bell(mf(88), 0.8), g, 0.2)

# ---------------- museum, afternoon ----------------
mx.bed(0, 13.3, room, 0.3, 0.5, 1.0); mx.sfx(0.2, rumble(3.0, 0.15), 1)
mx.bed(13.3, 18.6, meadow, 0.35, 1.0, 0.8); [mx.sfx(13.8 + k * 0.7, chirp(0.6), 1, 0.5) for k in range(5)]
mx.bed(18.6, 56.3, room, 0.3, 0.6, 1.0)
mx.sfx(20.8, creak(1.0, 0.35), 1, 0.2); mx.sfx(22.4, creak(1.1, 0.4), 1, 0.2)                       # the ceiling fan
for k in range(8): mx.sfx(18.8 + k * 0.5, step('wood', 0.25), 1, -0.3)
mx.sfx(35.1, rustle(0.4, 0.3), 1); mx.sfx(37.4, rustle(0.5, 0.4), 1)                                  # phone up, Zoe grabs her arm
mx.sfx(43.05, sweep_noise(0.5, 6000, 1500, 0.3), 1); shutter(43.9)                                     # Flash. Click.
mx.music(51.4, pad([62, 63, 68], 3.5, 0.8, 2.0, 1500), 0.22)                                           # he's looking at her
# ---------------- night: phone ----------------
mx.bed(56.3, 77.5, night, 0.4, 1.2, 0.8)
for c in (57.4, 58.6, 59.9, 60.9): buzz(c)
for c in (62.0, 63.0, 63.9): ping(c)
mx.music(65.6, pad([38, 39, 45], 4.0, 0.5, 2.0, 700), 0.3)                                            # taken from the shelf
for c, g in ((69.9, 0.25), (70.5, 0.3), (72.2, 0.6), (72.8, 0.7)): mx.sfx(c, step('wood', g), 1, 0.4)   # tap... tap... TAP. TAP.
heart(73.4, 74.9, 60, 60, 0.75)
mx.sfx(74.9, sweep_noise(1.0, 300, 3000, 0.12, 0.4), 1)
stinger(75.9, 1.0)                                                                                     # MID SCARE: eyes in the closet
# ---------------- next morning ----------------
mx.bed(77.5, 100.3, room, 0.3, 1.0, 0.6)
for k in range(10): mx.sfx(77.7 + k * 0.32, step('wood', 0.3), 1, -0.2)
mx.music(84.0, pad(chord(46, 'M', 50, 66), 9.0, 2.0, 3.0, 1200), 0.14)                                # Miss Lottie, a little warmth
for k in range(14): mx.sfx(97.3 + k * 0.2, rustle(0.15, 0.12), 1, 0.2)                                # pencil on paper
mx.bed(100.3, 116.5, room, 0.25, 0.4, 0.4)
mx.sfx(100.7, rustle(0.9, 0.35), 1)                                                                    # slid under the glass
mx.sfx(102.2, creak(1.8, 0.55), 1, 0.3)                                                                # Creeeak.
mx.bed(102.4, 108.3, lambda d: rumble(d, 0.4), 0.3, 1.0, 0.05)
mx.sfx(105.6, creak(2.7, 0.25), 1, 0.1)                                                                # the head turning, straw creaking
stinger(108.3, 1.0)                                                                                    # his eyes land on her
mx.music(109.5, cluster(6.0, 0.5), 0.35); mx.sfx(109.8, rumble(4.4, 0.5), 1)
# ---------------- the run ----------------
mx.bed(116.5, 122.7, night, 0.45, 0.4, 0.8); mx.bed(116.5, 122.7, wind, 0.2, 0.4, 0.8)
tk = 116.8
while tk < 122.5: mx.sfx(tk, step('stone', 0.5), 1, -0.1 if int(tk * 3) % 2 else 0.1); tk += 0.3
for k in range(6): mx.sfx(117.0 + k * 0.9, breath(k % 2 == 1, 0.35, 0.3), 1)
mx.sfx(120.55, clunk(0.6), 1, 0.2); mx.sfx(120.75, click(0.4), 1, 0.2)                                # the phone hits the road
# ---------------- a week later ----------------
mx.bed(122.7, 133.9, room, 0.3, 1.0, 0.6); mx.sfx(124.6, creak(0.7, 0.3), 1)
mx.music(129.6, pad([38, 44, 45], 4.0, 0.3, 2.0, 900), 0.3); mx.sfx(129.7, timp(41, 0.5, 2.0), 1)
for k in range(3): mx.sfx(130.6 + k * 1.0, bell(mf(93), 0.3), 0.12, 0.3)                              # REC blips
# ---------------- your camera roll ----------------
mx.bed(133.9, D, night, 0.3, 0.8, 1.5)
mx.sfx(134.0, rumble(5.7, 0.35), 1); mx.sfx(136.0, sweep_noise(3.6, 200, 2500, 0.12, 0.4), 1)
for k in range(12): mx.sfx(134.2 + k * 0.12, click(0.15), 1)
heart(136.5, 139.7, 80, 130, 0.45)
stinger(140.6, 1.15)                                                                                   # FINAL SCARE: Robert lunges at you
mx.sfx(141.8, breath(False, 0.25, 1.4), 1)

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
