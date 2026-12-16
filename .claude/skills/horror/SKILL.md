---
name: horror
description: The user's horror anthology Shorts studio (format of the Korean "World Ghost Stories" / "Spooky Tales in the School" comic books). Covers (A) the episode script plus the ElevenLabs copy-paste version with v3 emotion tags, (B) the thumbnail (painted cover matching the video, or B/W horror manga with blood red), (C) the animated vertical Short in the painted 2D style, made in code, and (D) the upload pack: title, caption, hashtags and tags. Use whenever the user asks for a horror or ghost story, a new episode, "script untuk cerita ke N", an ElevenLabs script, a thumbnail, cover, "buat thumbnailnya", episode art, the Short / video / animation, caption, hashtags or tags.
---

# Horror anthology studio

Four parts. Do the part the user asked for. A full new episode runs A, then C once the user sends the voice mp3, then B and D.


## PART A: SCRIPT

One episode = one standalone urban legend, told as a 1–2 minute Short. Take the **story format** of World Ghost Stories / Spooky Tales in the School, never their art.

### 1. Pick the episode

- **Region**: one country per arc (USA first, then Russia, UK, Japan, etc.). Each episode gets a real city and a real local legend, superstition or place (e.g. New Orleans cemetery breath rule, San Antonio Ghost Tracks).
- **Title**: new every episode, 2–4 words, punchy, can be a rule or command ("Hold Your Breath", "The Ghost Tracks").
- **Cast**: kids or teens, 2–4 named characters, plus one adult who knows the legend (grandma, shop owner, janitor).

### 2. Twist variety (most important rule)

Never reuse the same twist type twice in a row. Banned as a default: "someone goes missing" and "a person who wasn't supposed to be there". Rules do not have to be time-based.

Rotate through twist types and log which one each episode used:

| Type | Example |
|---|---|
| Possession that "worked" | Ep 1: Jake survives, but the ghost now answers for him |
| Karma / jealousy backfire | Ep 2: Mason sabotages his friend; ghosts save the friend and expose Mason |
| Cursed object | the thing you kept is keeping you |
| Wrong rescuer | the helper was the ghost all along |
| Rule misunderstood | they followed the rule, but the rule meant something else |
| Recording reveals | CCTV / phone / class photo shows what was really there |
| Swap / reflection | the one who came back is the copy |
| Kindness rewarded | the ghost only wanted to be remembered |
| Loop / repeat | the dare happens again, to the viewer's "next" |

Used so far: Ep 1 possession-that-worked (New Orleans), Ep 2 karma/jealousy (San Antonio Ghost Tracks), Ep 3 loop to the viewer (Key West, Robert the Doll).

### 3. Structure (240–420 spoken words ≈ 1:00–2:20)

1. **Hook (first 1–2 lines, under 5 s)**: the rule or legend + a broken rule. "In New Orleans, every kid knows one rule… Jake didn't."
2. **Legend**: what locals say happens, in 1–2 sentences.
3. **Setup**: characters, the dare or the motive, one funny or human moment.
4. **Escalation in 3 beats** ("On Monday… On Tuesday… On Wednesday…"), each one creepier and concrete (cold breath, changed handwriting, dog growling).
5. **The adult explains the fix / the danger**, in their own voice.
6. **Climax**: a countdown or race, physical detail, a single spoken line from the ghost.
7. **False relief**, then **twist** (per section 2), ending on a creepy line of dialogue.
8. **Question to audience**, always last: one direct question + "Tell me in the comments." Example: "Would you have held your breath… or is someone already in there somewhere?"

Style: short sentences, present-tense punch, ellipses for pauses, numbers spelled out for counting, sensory details over explanation. Kid-safe gore level (scary, not graphic).

### 4. Deliverables

Write into `<episode-slug>/`:

1. `script.md`: title, episode number, region/city, twist type, beat list with rough times.
2. `elevenlabs_paste.txt`: **only** the spoken text with tags, nothing else, ready to paste. No headers, no notes, no stage directions.

### ElevenLabs v3 tags

Put tags in square brackets before the line they colour. Use: `[whispers]`, `[serious]`, `[mysterious]`, `[storytelling]`, `[mischievously]`, `[laughs]`, `[nervous]`, `[curious]`, `[uneasy]`, `[tense]`, `[building tension]`, `[dramatic]`, `[faster, panicked]`, `[frantic]`, `[shouting]`, `[calm, soft]`, `[sad, emotional]`, `[relieved]`, `[excited]`, `[whispers sweetly, creepy]`, `[inhales deeply]`, `[short pause]`, `[long pause]`. Character voices: `[old woman voice, serious, Southern accent]`, `[little girl voice]`.

One tag cluster per paragraph is enough; tag every emotional shift. Dialogue in quotes. Sound words written out ("HAAAAH!", "Click. Click.").

### 5. Check before delivering

- Hook says the rule and the broken rule within 2 lines.
- Twist type differs from the previous episode's.
- Ends with a question to the audience.
- Word count 240–420.
- Paste file has no non-spoken text.

## PART B: THUMBNAIL

### Look

Two approved looks. Default: **painted cover (matches the video)**. Use the manga cover only if the user asks for it.

**Painted cover (Ep 1 final, `hold-your-breath/thumbnail/thumbnail_ep1_painted.png`)**

- Use the video's own painted kit, so the characters look exactly like the Short. Add a `P.thumb` shot plus `thumbText()` to `story.js`. Opening the built HTML with `?render=1&scale=1#thumb` shows only that shot.
- Render it with `node thumb.mjs <abs path to build html> <out.png>`, as in `hold-your-breath/painted/thumb.mjs`.
- Picture:
  - the hero in close-up, mid-scare (Ep 1: cheeks puffed, eyes squeezed shut, sweat drop, fists);
  - the ghost right behind them with void eyes and a grin, a hand resting on the hero's shoulder;
  - darkened set, a red glow behind the ghost, a heavy vignette.
- Text, all in the 'Title' serif (Merriweather 700):
  - a red `EPISODE N` tag;
  - the title in two lines, white line 1 and yellow `#e0ad25` line 2, thick dark outline plus shadow;
  - a small `USA · CITY` line.
- Title sits in the top 32%. The face sits in the middle. Keep the bottom 20% free of key detail.

**Manga cover (Ep 1 alternative, made in Canva)**


- **Comic-book cover**, not a cute 2D / 3D toon style (rejected).
- **High-contrast horror manga ink**: stark black and white, dense cross-hatching, heavy solid blacks, hyper-detailed frightened face.
- **One spot colour only: blood red**, used on the ghost / the key object (red shadow figure, red ribbon, red light, red handprints). Everything else B/W.
- Paper grain, ink texture, vertical 9:16 (1080x1920). Also make 16:9 (1280x720) if asked.

### Layout

- **Picture first**: one striking moment from the story, the scariest image, not a summary. Typical: close-up terrified kid in front, red ghost looming behind or inside a reflection.
- **Text only**:
  - `EPISODE N` (small, top, in a banner or badge),
  - the **title** big (e.g. `HOLD YOUR BREATH`), heavy condensed display font, white with thick black outline or red,
  - a small region badge (`USA`, `RUSSIA`, …) like the country tag on the comic covers.
- **No caption sentences** on the picture (the user rejected "He didn't hold his breath"-style lines).
- Keep the bottom 20% and right edge free of key detail (Shorts UI overlays them).
- Face must read at phone size: big eyes, clear silhouette, red element large.

### How to make it

#### Option 1: image generator (Canva `generate-image` worked best for the cover art)

Prompt template:

```
High-contrast horror manga illustration, black and white ink with dense
cross-hatching and heavy solid blacks, hyper-detailed terrified face,
blood red as the only colour on {RED ELEMENT}. {SCENE: who, where, the
scariest moment from the story}. Vertical comic book cover composition,
paper grain, dramatic lighting, no text.
```

Then add the text layers (EPISODE N, title, region badge) in the design tool, not in the prompt, so spelling is exact. Generate 3 variants and show them side by side; let the user pick.

Note: Canva is fine for thumbnails only. The Shorts video itself is made in code (no Canva).

#### Option 2: in code (when no generator is wanted)

Draw with the manga ink kit in `hold-your-breath/manga/src/ink.js` (faces, hatching, red spot colour) at 1080x1920, then lay the text out in HTML (`thumbnail/thumb.html` pattern) and screenshot with Playwright at deviceScaleFactor 2.

### Check before delivering

- Manga cover: only black, white, greys and red. Painted cover: same palette as the video (blue-grey, yellow accent, red only on the ghost).
- Title readable at 200 px wide.
- No sentence captions.
- `EPISODE N` and the region badge present.
- Image matches this episode's twist and does not spoil the final line.

Save as `<episode-slug>/thumbnail/thumbnail_epN.png` (painted: `thumbnail_epN_painted.png`) and send it to the user.


## PART C: THE SHORT (painted 2D video, in code, never Canva)

Start from `hold-your-breath/painted/`: copy the folder to `<episode-slug>/painted/` and replace `story.js`, `words.json` and `audio/audio.py`. It is built on the `animation` skill kit:

- `build.mjs` makes a single HTML;
- `render.mjs` makes the MP4 and contact sheets;
- `node render.mjs --stills a,b,c` gives quick checks.

### Look (from the user's reference: "creepy dan menawan")

- Painted 2D, muted blue-grey, dark outlines, fog, paper grain.
- One bright accent colour: yellow `#e0ad25` (hero's hoodie, the title's second line). Red only for the ghost's bow and danger lights.
- Captions: Merriweather 700 54px, phrase by phrase, at y 1580.
- Title card at about 6 s.
- 1080x1920, 24 fps.

### Pipeline

1. **Voice:** the user sends the ElevenLabs mp3.
   - Align the words with pocketsphinx to `src/words.json`.
   - Time every shot and caption from those word times.
2. **Characters:** draw people with `figure()` from `figure.js`.
   - Full limbs with IK, 5-finger hands, `ground:` so the soles touch the floor, contact shadow.
   - Never draw a bust with no arms. Never let feet float.
   - Falls and collapses: keep the feet planted and buckle the knees, then go down to kneeling, then fall on the side. No rigid plank rotation.
3. **Ghosts:** draw them through `ghostLayer`, so a see-through body has no overlap seams.
   - **Real-world scale (user feedback, Ep 2):** people and objects must keep true proportions, e.g. a car must never look smaller than a person.
     - An adult standing next to a car is about 1.2× the car's roof height. A kid is about 0.85× the roof height.
     - In `figure()` terms: adult face unit s ≈ 23 × the car's scale (`car()` at s = 1 is about 610 long and 290 tall). Kids: s ≈ 17 × the car's scale.
     - Scale people by depth when they are nearer the camera, and re-check every shot that has a person and a vehicle or a door.
4. **Audio** (`audio/audio.py`):
   - D-minor drone, bell lullaby, heartbeat under tension, risers, stingers, ambience, SFX on the word times;
   - voice loudnorm -16, bed at -11 dB with sidechain ducking;
   - `apad`, then trim to the exact video length, so the MP4 never ends early.
   - Put scare stingers on their own track, mixed *after* the sidechain ducking (Ep 2 `st = Mix(D)` → `stingers.wav`), so the narration never pushes the jump scare down.
5. **Review:** render, then check every `build/review/contact-*.jpg`. Deliver to `deliver/epN_<slug>.mp4`.

### Feedback to apply from Episode 2 on (user, after Ep 1 v2)

1. **Pacing and shot changes like the user's "Do Not Count Us" reference (calm, smooth, normal pace; only jump scares are fast).**
   This replaced the Ep 2 v1 approach, which the user rejected as still choppy: dissolves on every cut, big eased zooms and whip pans.
   - **Cut placement:** clean cuts, placed in the pause between spoken sentences, never mid-sentence. Snap every shot start to the middle of the nearest gap between words in `words.json` (`snapCut()` in Ep 2 `story.js`).
   - **Fades:** no dissolves between ordinary shots. Use a slow fade through black (0.8–1.2 s) only for a jump in time or place ("that afternoon", "one night", flashback, "drove home", lights dying).
   - **Shot length:** hold each shot 3–8 s. Avoid shots under about 2 s except jump scares.
   - **Change inside the shot:** let things happen within the held shot instead of cutting: handprints appear one by one, a light goes out, a car rolls in.
   - **Camera:** one slow, constant-speed move per shot (linear pan or push). At most about 10% zoom and about 90 units of travel per shot (`cam2` clamps this). No ease-in-out zooms.
   - **Shake:** none outside scares. During danger, keep it light (2–4).
   - **Framing:** keep the same camera framing for repeated shots of the same place, so cutting back reads instantly.
   - **Jump scares are the exception:** hard cut, snap zoom, camera shake and a 2–4 frame white or red flash.
   - **Never a slideshow, never a "spawn" (user feedback on Ep 2 v2: the first minute felt like a slideshow of pictures, with things popping in).** A held still picture with a slow zoom reads as a slideshow. Something must move in every shot:
     - every body breathes, sways from the feet and lets its gaze drift (Ep 2 `figure()` wrapper in `story.js`);
     - nothing appears from nowhere: cars drive in and brake, ghosts drift in from the dark while fading, props are lifted into frame by a hand and swapped while the arm is lowered;
     - gestures happen on screen (a fist pump rises, a head turns smoothly), never a pose that switches between frames;
     - ambient motion in every set: fog drifting, lights blinking, an engine shudder, keys spinning;
     - never crossfade one background into another inside a shot (the hallway turning into a driveway): cut to a new shot instead.
   - **Acting follows the script (user feedback on Ep 2 v2).** Expression and body language match each line as it is narrated: a smile that is forced trembles, "shaking" means the body trembles (`tremble`), relief bounces, guilt makes the eyes slide away, a dare comes with a hand gesture.
   - **Lip sync on every spoken line.** Characters move their mouths ("komat-kamit") only while their own quoted words are spoken, and the mouth closes in the pauses. Pass `say: [from, to]` (seconds from `words.json`) to `figure()`; `sayMouth` sets the mouth shape for shouting (`'shout'`) and `restMouth` sets it between words. The head nods slightly on the syllables.
2. **The ending must feel like horror, not a calm epilogue.**
   - The ghost-controls-the-hero beat is the climax. Build it with music, lighting and a jump scare:
     - music: the drone drops to near silence before the reveal, then a hard stinger with low boom and dissonant strings;
     - lighting: lights flicker and die, the room goes cold blue to black, a single red or harsh source lights the possessed face from below, and the shadows grow;
     - motion: slow creep-in on the face, then a sudden snap (head jerk, void eyes open, grin) on the stinger, with camera shake and a 2–4 frame white or red flash;
     - after the scare: hold the creepy face in near silence while the last line and the audience question play.
   - Plan at least one mid-story jump scare too, in addition to the final one.
3. Lighting carries mood in every scene: dim the set and add flicker, red danger glow and deep vignettes as tension rises. Never leave a scary scene evenly lit.


## PART D: UPLOAD PACK (title, caption, hashtags, tags)

Write `<episode-slug>/upload_epN.md` with these parts, all in English for the USA audience. Example: `hold-your-breath/upload_ep1.md`.

1. **Title**, max about 60 characters: the hook as a cliffhanger, without spoiling the twist, plus `#shorts`. Example: "He Didn't Hold His Breath Past the Cemetery... #shorts".
2. **Caption**:
   - line 1: the rule;
   - line 2: the broken rule;
   - one teaser line;
   - the audience question from the script's last line, plus "Tell me in the comments 👇";
   - `Spooky Tales · Episode N · USA, City`;
   - a follow line;
   - 8–10 hashtags.
3. **Hashtags for TikTok/Reels:** 5–8, mixing broad (`#horrorstory #scarystories #ghoststory #creepy`) and story-specific ones (city, legend, place) plus `#fyp`.
4. **Tags for the YouTube tag box:** about 20, comma-separated. Use the genre, the city, the legend name, the real location, the twist keyword ("possession story") and long-tail phrases ("animated horror story").

Check: no spoiler of the final twist in the title or the first caption line; the question is the same as in the script; the city and episode number are correct.
