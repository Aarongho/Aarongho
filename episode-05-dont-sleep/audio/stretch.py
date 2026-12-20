# Lengthen the pauses ElevenLabs squeezed (the guide wants ~2 s pauses): insert silence at the [long pause] gaps,
# then shift the word timings to match. usage: python3 audio/stretch.py
import json, subprocess, numpy as np, wave, os
H = os.path.dirname(os.path.abspath(__file__))
INS = [(12.25, 0.6), (25.2, 0.8), (42.5, 0.6), (44.6, 1.4), (57.85, 0.6), (65.1, 1.2), (69.15, 0.6)]
SR = 48000
raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', f'{H}/voice_ep5.mp3', '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'], capture_output=True, check=True).stdout
a = np.frombuffer(raw, np.int16); parts = []; prev = 0
for t, d in INS:
    j = int(t * SR); parts += [a[prev:j], np.zeros(int(d * SR), np.int16)]; prev = j
parts.append(a[prev:]); out = np.concatenate(parts)
tmp = f'{H}/voice_long.wav'
with wave.open(tmp, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(out.tobytes())
dst = os.path.join(H, '..', 'painted', 'audio', 'voice.mp3')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', tmp, '-b:a', '192k', dst], check=True); os.remove(tmp)
W = json.load(open(f'{H}/words.json'))
def sh(x): return round(x + sum(d for t, d in INS if x >= t), 3)
for w in W: w['s'] = sh(w['s']); w['e'] = sh(w['e'])
json.dump(W, open(os.path.join(H, '..', 'painted', 'src', 'words.json'), 'w'))
print('voice', len(out) / SR, 's; last word ends', W[-1]['e'])
