# Forced alignment of the known script to the voice (pocketsphinx, bundled en-us model) -> words.json
import sys, json, wave, re
from pocketsphinx import Decoder
wav, txt, out = sys.argv[1:4]
raw_words = open(txt).read().split()
norm = lambda w: re.sub(r"[^a-z0-9']", '', w.lower())
words = [norm(w) for w in raw_words]
d = Decoder(lm=None, samprate=16000, loglevel='FATAL')
PRON = {'haaaah': 'HH AA', 'josephine': 'JH OW S AH F IY N', 'orleans': 'AO R L IY N Z', "jake's": 'JH EY K S', 'mmm': 'M', "ethan's": 'IY TH AH N Z', 'handprints': 'HH AE N D P R IH N T S', 'creeeak': 'K R IY K', 'lottie': 'L AA T IY', 'thump-thump': 'TH AH M P TH AH M P', 'zoe': 'Z OW IY', 'mia': 'M IY AH', 'salar': 'S AH L AA R', 'uyuni': 'UW Y UW N IY', "mateo's": 'M AH T EY OW Z', 'mateo': 'M AH T EY OW', 'ernesto': 'EH R N EH S T OW', "jeep's": 'JH IY P S', 'riverboats': 'R IH V ER B OW T S'}
for w in set(words):
    if d.lookup_word(w) is None:
        print('unknown:', w); d.add_word(w, PRON.get(w, 'AH'), True)
d.set_align_text(' '.join(words))
with wave.open(wav, 'rb') as f: raw = f.readframes(f.getnframes())
d.start_utt(); d.process_raw(raw, full_utt=True); d.end_utt()
d.set_alignment(); d.start_utt(); d.process_raw(raw, full_utt=True); d.end_utt()
segs = [s for s in d.get_alignment() if s.name not in ('<s>', '</s>', '<sil>')]
res = [{'w': raw_words[i], 's': round(s.start / 100, 2), 'e': round((s.start + s.duration) / 100, 2)} for i, s in enumerate(segs)]
json.dump(res, open(out, 'w'), indent=0); print(len(res), 'of', len(words), res[:3], res[-3:])
