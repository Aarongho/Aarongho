# Score + sound effects for "Hold Your Breath", then the user's ElevenLabs voice on top with the bed ducked under it.
# usage: ./py audio/audio.py build/audio.wav
import sys, os, json, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from audiolib import *

HERE = os.path.dirname(os.path.abspath(__file__))
B = beats(); D = B['duration']
W = json.load(open(os.path.join(HERE, '..', 'src', 'words.json')))
def wt(w, n=1): return [q['s'] for q in W if ''.join(c for c in q['w'] if c.isalpha()).lower() == w][n - 1]
mx = Mix(D)

# ---------------- music: slow, cold D-minor drones; a music-box motif for Josephine ----------------
Dm, Bb, Gm, A = 50, 46, 43, 45
bar = 7.2
prog = []; t = 0.3; seq = [(Dm, 'm'), (Bb, 'M7'), (Gm, 'm'), (A, 'sus4')]
i = 0
while t < D - 2:
    r, q = seq[i % 4]
    if not (107.6 < t < 115.6): prog.append((t, bar, r, q))   # silence right after the collapse
    t += bar; i += 1
mx.pads(prog, 0.22, cut=900, lo=38, hi=62, att=3.0, rel=3.5)
for (t0, d, r, q) in prog: mx.music(t0, bass(mf(r - 12), d, 0.6), 0.25)
box = [74, 77, 81, 79, 77, 74, 73, 74]   # a little lullaby on a high bell
def lullaby(t0, n=8, g=0.16, step_=0.42):
    for k in range(n): mx.music(t0 + k * step_, bell(mf(box[k % len(box)] + 12), 2.2), g, 0.3)
lullaby(8.6); lullaby(wt('humming') - 0.4, 8, 0.14); lullaby(wt('keep') - 0.3, 8, 0.18, 0.5); lullaby(135.5, 8, 0.15, 0.55)
mx.music(0.2, bell(mf(62), 5), 0.25)
# heartbeat during the breath-hold, getting faster
t = wt('breath', 5) + 0.6; bpm = 62
while t < wt('green'):
    mx.sfx(t, timp(48, 0.55, 0.5), 1); mx.sfx(t + 0.22, timp(44, 0.35, 0.4), 1)
    bpm = min(150, bpm + 3); t += 60 / bpm
mx.sfx(wt('fifty') - 2.5, sweep_noise(3.6, 200, 4200, 0.35, 0.7), 1)            # riser into the grab
# stingers
for ts, g in [(wt('grabbed') - 0.05, 0.7), (wt('red') - 0.15, 0.55), (wt('grabbed', 2) - 0.05, 0.6), (wt('burst') - 0.05, 0.45)]:
    mx.sfx(ts, timp(41, g, 2.2), 1); mx.sfx(ts, sweep_noise(0.7, 3000, 300, g * 0.5), 1)
mx.music(wt('jakes') - 0.3, pad([38, 39, 50, 51], 6, 0.2, 3, 700), 0.35)          # dissonant swell for the twist
mx.sfx(wt('jakes') - 0.3, rumble(6, 0.5), 1)

# ---------------- ambience + effects ----------------
mx.bed(0, 31.6, wind, 0.25, fi=0.5, fo=1.5)
mx.bed(0, 12, lambda d: 0.4 * hp(noise(d), 2500) * 0.3, 0.25)                    # light rain
for t0, t1 in [(3.2, 6.2), (11.8, 15.2), (19, 37.5), (77.4, 87.9)]: mx.bed(t0, t1, lambda d: rumble(d, 0.6), 0.35, 0.6, 0.8)
mx.bed(87.9, 107.6, lambda d: rumble(d, 0.35), 0.25, 0.5, 0.5)                    # idling at the red light
mx.sfx(87.9, sweep_noise(1.2, 1500, 400, 0.3), 1)                                  # brakes
mx.bed(37.5, 61.2, room, 0.25, 1, 1); mx.bed(61.2, 77.4, room, 0.2, 1, 1); mx.bed(109.4, 132.9, room, 0.22, 1, 1)
mx.sfx(wt('growling') - 0.3, roar(2.2, 0.35, 70), 1, 0.2); mx.sfx(wt('growling') + 1.6, roar(1.6, 0.3, 65), 1, 0.2)
mx.sfx(107.55 + 0.95, thud(1.0, 48, 1.0), 1); mx.sfx(107.55 + 0.95, rustle(0.4, 0.5), 1)
for k in range(int((121.3 - 110.0) / 0.95)): mx.sfx(110.0 + k * 0.95, bell(1000, 0.25) * 0.5, 0.25, 0.4)   # heart monitor
mx.sfx(121.35, thud(0.7, 70, 0.5), 1, -0.2); mx.sfx(121.4, creak(0.7, 0.4), 1, -0.2)
mx.sfx(wt('jake', 0) if False else wt('tilted') - 0.1, creak(0.9, 0.25), 1)
mx.bed(132.9, D, wind, 0.22, fi=1.5, fo=2.0)

bed = os.path.join(os.path.dirname(os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else 'build/audio.wav')), 'bed.wav')
mx.write(bed, fade_out=1.5)
out = sys.argv[1] if len(sys.argv) > 1 else 'build/audio.wav'
voice = os.path.join(HERE, 'voice.mp3')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', voice, '-i', bed, '-filter_complex',
  '[0:a]aresample=48000,pan=stereo|c0=c0|c1=c0,loudnorm=I=-16:TP=-2:LRA=9,asplit=2[v][sc];'
  '[1:a]aresample=48000,volume=-11dB[b];[b][sc]sidechaincompress=threshold=0.04:ratio=5:attack=20:release=400[bd];'
  '[v][bd]amix=inputs=2:duration=longest:normalize=0,alimiter=limit=0.95,apad', '-t', str(D), '-ar', '48000', out], check=True)
print('wrote', out)
