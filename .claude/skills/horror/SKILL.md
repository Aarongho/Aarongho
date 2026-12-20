---
name: horror
description: The user's horror anthology Shorts studio (format of the Korean "World Ghost Stories" / "Spooky Tales in the School" comic books). Covers (A) the episode script plus the ElevenLabs copy-paste version with v3 emotion tags, (B) the thumbnail (painted cover matching the video, or B/W horror manga with blood red), (C) the animated vertical Short in the painted 2D style, made in code, and (D) the upload pack: title, caption, hashtags and tags. Use whenever the user asks for a horror or ghost story, a new episode, "script untuk cerita ke N", an ElevenLabs script, a thumbnail, cover, "buat thumbnailnya", episode art, the Short / video / animation, caption, hashtags or tags.
---

# Horror anthology studio

Four parts. Do the part the user asked for. A full new episode runs A, then C once the user sends the voice mp3, then B and D.


## PART A: SCRIPT

One episode = one standalone story, told as a narrated Short of **about 2:40–2:55, never over 2:59**. Take the **story format** of World Ghost Stories / Spooky Tales in the School, never their titles, plots, twists or art.

**The user's guide is the rulebook:** `references/panduan-cerita-horor.md` ("Panduan Membuat Cerita Horor Narasi", 16 Dec 2026). Read it before writing any script. This part applies it to the Shorts. Where they disagree, the guide wins.

**Language:** the narration language follows the arc. The USA arc is narrated in English, so the guide's Indonesian rules are applied in English. Swap the sound words for English ones (section 6). Write in Indonesian only when the user asks for it.

### 0. The formula (never changes)

1. **Hook:** one strange thing, no spoiler.
2. **Narration in 6 beats:** atmosphere, first strange thing, second strange thing, explanation, climax, aftermath.
3. **Closing:** what mystery is left, then one question to the listener.

Targets:
- 290–320 spoken words.
- 8–10 pauses of about 2 s each.
- **Check the real mp3 length.** ElevenLabs reads about 150 words a minute, faster than the guide's 110. If the voice comes back under about 2:30, slow it down with ElevenLabs speed about 0.9, or add `[long pause]`. If it comes back over 2:59, cut words.

### 1. Pick the series

| | World Ghost Stories | Spooky Tales in the School |
|---|---|---|
| Setting | city, village, old house, river, forest, street | classroom, lockers, library, hall, bathroom, school bus |
| Cast | kids, teens, sometimes adults | students, teachers, janitor |
| Ghost source | the country's legend, tradition, festival | school legend, a student from long ago |
| Explainer | grandma, grandpa, old local, guide | senior teacher, janitor, older student |
| Flavour | culture, mystic, old | everyday, relatable |

Region: one country per arc (USA first). Each episode gets a real city and a real local legend, tradition or place.

### 2. Find the seed

Seed = something specific to that country or place + one thing that is not normal.
- Take one from: a folk legend or creature, or a tradition or festival.
- Combine it with one from: an everyday object, modern tech (notification, photo gallery, voice note, CCTV, GPS, smart speaker, class group chat), or a place.

Folk legends are safe to use; book plots are not.

### 3. Twist type (choose before writing)

**The same twist type must not appear in 3 stories in a row.** Also never use "someone goes missing" or "a person who wasn't supposed to be there" as the twist (the user's standing rule).

| No | Twist type | Used in (the guide's stories, then the Shorts) |
|---|---|---|
| 1 | Wrong count (one more or one less) | Foto Kelas, Koin di Pinggir Jalan |
| 2 | Identity swap (name, face, place taken) | Lembar Jawaban Nilai 100, Boneka Terkecil; Shorts Ep 4 One Second Late (the reflection takes his place) |
| 3 | The helper was the ghost | Gadis di Bus Sekolah; Shorts Ep 5 Don't Sleep |
| 4 | The person closest isn't really them | Hantu Tanpa Wajah; Shorts Ep 1 Hold Your Breath (possession that "worked") |
| 5 | Karma (greed, lying, mocking, bullying) | Mangkuk Nasi Kelima, Meja Paling Belakang, Gundukan Tanah; Shorts Ep 2 The Ghost Tracks |
| 6 | Repeats or waits again | Surat di Loker Sepatu, Suara Bagpipe |
| 7 | Trapped since long ago | Ruang Hukuman, Panggilan dari Loker |
| 8 | Evidence left behind (prints, photo, message) | Tangisan di Tepi Sungai |
| 9 | It follows you home | Perempuan Bermasker |
| 10 | Lonely ghost wants a friend | Anak Berkostum Hantu |
| 11 | Victim passes on (saved, but someone else is next) | Gundukan Tanah (partly) |
| 12 | Wrong time (it all happened in the past) | not yet |
| 13 | The main character is the ghost | not yet |
| 14 | Living object (a dead thing moves or talks) | Shorts Ep 3 Ask Him First |

### 4. Hook: two sentences, no spoiler

The first sentence is a normal situation. The second is one strange thing. Then stop and pause.

Rotate the kind of strange thing:
- **a number that doesn't match:** five bowls, a family of four;
- **an object in the wrong place:** incense still burning beside the coins;
- **wrong time:** the paper had yellowed as if kept for years;
- **a strange habit:** in twenty years the gardener never flattened it.

The hook must never be:
- a spoiler of the character's action;
- a spoiler of the twist;
- **a rule** ("never walk there after dark", "there's one rule");
- a naming of the ghost.

Quick test: if the listener can guess the ending from the hook, change the hook.

### 5. Six beats (about 310 words)

| Beat | Content | Words | Tip |
|---|---|---|---|
| 1. Atmosphere | place, time, weather, smell, sound | ~40 | all senses, not only sight |
| 2. First strange thing | small oddity; the character shrugs it off | ~50 | the character asks "Huh? What's that?" |
| 3. Second strange thing | escalation, closer and more personal | ~60 | sounds + heartbeat |
| 4. Explanation | an older person tells where it comes from | ~50 | 2–3 sentences |
| 5. Climax | the ghost appears and speaks (the bold line) | ~50 | pause before and after the ghost line |
| 6. Aftermath | saved or not, but mystery remains | ~30 | never 100% solved |
| Closing | last news, then the question | ~30 | ties back to the hook |

### 6. Slow delivery

- One sentence, one action. Ellipses are breaths.
- Repeat a sound to build tension: the first one soft, the second one closer.
- Use at least 3 different kinds of sound per story, and vary them between episodes.
- Pause after the hook, before the ghost appears, after the ghost line, and before the closing question.

English sound bank:

| Use | Sounds |
|---|---|
| Heart | THUMP-THUMP, BA-DUM, DUM… DUM… |
| Steps | Tap… tap…, Tock… tock…, Shff… shff…, Creak… creak… |
| Doors, things | Creeeak, SKREEE, BANG!, Click, CLANG! |
| Light | Pop!, Bzzzt…, Click |
| Ghost voice | Hee-hee-hee…, Hoo… hoo…, Shhhh… |
| Nature | Whooo, Drip… drip…, Splash!, Caw! |

### 7. The ghost line

The climax line: **bold in `script.md`**, at most about 15 words. It points to the character's mistake, then asks for something or threatens. Example: "You broke my home… and you never asked."

### 8. The closing question

One question that ties back to the hook. Core formula: "If [the hook's trigger happened to you]… would you [do what the character did]?"

Rotate between the five types:
- **choice of action:** "…would you pick it up?";
- **self-check:** "Have you ever counted… how many are in there?";
- **doubt:** "…are you sure it's really far away?";
- **moral reflection:** "Have you ever lied to your teacher?";
- **answer dilemma:** "What answer would you give?".

For the Shorts, add "Tell me in the comments."

### 9. Stay fresh: matrix, rotation, log

- **Matrix:** pick a country, place, object, explainer, twist and ending. At least 3 of these must differ from the last story.
- **Rotate:**
  - twist: never the same in 3 stories in a row;
  - ending: saved / not saved / ambiguous / repeats / saved but changed / someone else is the victim;
  - explainer: not grandma every time;
  - characters: age, gender and personality;
  - hook type;
  - question type.
- **Never copy the books:** not the BIP titles, plots or twists, only the way they tell a story.
- **Log:** the guide's earlier stories are in the reference file (section 9C). Add a row for each Shorts episode here as soon as its script is written:

| # | Title | Series | Place | Object | Twist | Ending | Explainer | Hook type | Question type |
|---|---|---|---|---|---|---|---|---|---|
| Ep 1 | Hold Your Breath | World | New Orleans, USA | breath / cemetery | 4 the person closest isn't him (possession) | saved but changed | grandma | rule (old style) | choice of action |
| Ep 2 | The Ghost Tracks | World | San Antonio, USA | car + baby powder | 5 karma | not saved (ambiguous) | locals | rule (old style) | choice of action |
| Ep 3 | Ask Him First | World | Key West, USA | doll + phone camera | 14 living object | ambiguous | museum guide | strange habit | self-check |
| Ep 4 | One Second Late | World | Salar de Uyuni, Bolivia | salt-flat mirror + jeep | 2 identity swap (doppelgänger reflection) | went home "a little different" | guide + locals | wrong time (reflection one second late) | self-check (raise your hand at the screen) |
| Ep 5 | Don't Sleep | World | Amazon River, Brazil | hammock + riverboat railing | 3 the helper was the ghost | saved by the crew, ghost still in the river | crew member | strange habit (stranger talks all night) | self-check (last voice before sleep) |

### 10. Deliverables

Write into `<episode-slug>/`:

1. `script.md`: title, episode number, series, seed, twist type, ending, hook type, question type, word count, the 6-beat plan with rough times, the **bold ghost line**, and the checklist from section 11 ticked.
2. `elevenlabs_paste.txt`: **only** the spoken text with tags, nothing else, ready to paste. No headers, no notes, no stage directions, no bold.

### ElevenLabs v3 tags

Put tags in square brackets before the line they colour.

- **Emotion:** `[whispers]`, `[serious]`, `[mysterious]`, `[storytelling]`, `[mischievously]`, `[laughs]`, `[nervous]`, `[curious]`, `[uneasy]`, `[tense]`, `[building tension]`, `[dramatic]`, `[faster, panicked]`, `[frantic]`, `[shouting]`, `[calm, soft]`, `[sad, emotional]`, `[relieved]`, `[excited]`, `[whispers sweetly, creepy]`, `[inhales deeply]`, `[slowly]`.
- **Pauses:** `[short pause]`, `[long pause]`. The guide's `[jeda]` becomes `[long pause]`.
- **Character voices:** e.g. `[old woman voice, serious, Southern accent]`, `[little girl voice]`.

Tag every emotional shift. Dialogue goes in quotes. Sound words are written out.

### 11. Checklist before delivering (the guide's, all must pass)

- [ ] Hook is exactly 2 sentences: normal + strange, no spoiler.
- [ ] Hook is not a rule.
- [ ] Narration has the 6 beats.
- [ ] At least 3 different kinds of sound.
- [ ] One bold ghost line, at most about 15 words.
- [ ] The ending leaves a mystery.
- [ ] The closing question ties back to the hook.
- [ ] 290–320 words, with 8–10 pauses.
- [ ] The twist differs from the last 2 stories (check the log).
- [ ] No title, plot or twist from the BIP books.
- [ ] Timed: at most 2:59 (estimate from words; confirm on the mp3).
- [ ] The story is added to the log (section 9).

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

**Make it creepy, not cute (user feedback on Ep 3: "lebih creepy dan serem").** The first Ep 3 cover was too friendly. The approved version (`episode-03-ask-him-first/thumbnail/thumbnail_ep3_creepy.png`) does this:
- the ghost or cursed object huge and close, filling the middle, lit from below, with dark eye sockets and small red pupils, a stitched or too-wide grin;
- a dark red-black background, the set only faint behind it;
- the victim small and see-through (a reflection) or inside a screen the ghost holds, screaming;
- one story prop that tells the twist (Ep 3: Robert holding a phone that is recording her);
- cracks, red tint and a vignette of about 0.95;
- the title's second word in blood red `#c8241f` instead of yellow.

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

**The target look and motion: "Do Not Count Us" (youtu.be/mkxaM-PiIN8). The user sent the full mp4 and said "aku mau kayak gini". Studied in full: 194 s, 1920x1080, 24 fps, about 50–60 shots.**

**Format stays vertical 9:16 Shorts (user's decision after studying this reference).** Translate the 16:9 compositions to vertical: stack the subject over the setting (a sign over the sea, a face over the town), use tall insert shots, and for line-ups pan sideways along the row instead of showing it all at once. Keep captions one line where possible, 50–54 px at 1920 high.

*Story telling in pictures*
- **One picture per narration phrase.** Shots are 2–5 s (mean about 4 s; only a few long held shots of 7–14 s). Each phrase gets its own literal image: "Nineteen houses" shows the row of houses, "one shop" the shop, "one boat" the boat, "the church clock had hands, but no numbers" a close-up of the clock.
- **Lots of insert shots of objects:** a pencil on a brass hook, shop shelves with no prices, tally marks on a wall, names in a register, a bell, a radio, a teapot. Objects carry the clues. Plan about one insert for every two character shots.
- **Rules and warnings are physical props in the world**: a hand-painted wooden sign, letters appearing word by word as the narrator reads them, or repainted by a hand in a later season.
- **The hook is a flash-forward** of the scariest image (the line of hooded figures and the one in the main character's coat), then a fade to black, then "My name is …" in daylight.
- **POV body shots:** the camera looks down at the narrator's own sleeves, hands and feet ("I looked down. Yellow sleeves.").
- **The scare is quiet**: a lantern goes out with every number counted, the screen goes black on the last one, then a single light is still burning. Darkness and absence scare more than a jump.
- **The ending reveal is shown as a wide pattern** (a line of identical yellow coats, a rack of coats), then the dock is empty, then the question to the viewer.

*Look*
- Flat cel shading with thick dark outlines, watercolour-paper grain, soft fog bands.
- Desaturated grey-blue by day, deep navy by night. The main character's colour (the yellow raincoat) is the only saturated colour. Lantern light is the only warm light.
- Faces semi-realistic with eyelids, bags and wrinkles. Ghosts are faceless hoods with a black void.
- Captions: small (about 28 px at 1080 high, about 2.6% of the height), white bold serif with a soft shadow, one line, bottom centre.

*Motion (limited animation that never stops)*
- **Every shot has a slow linear camera move:** a push-in of about 3–6%, or a slow pan across shelves or house fronts. Nothing is ever a frozen still.
- **Characters move little**, mostly breathing, a blink, the mouth when speaking, and one clear gesture per shot (a hand over a mouth, a hand raised, pouring tea).
- **Small moving details carry the life of the shot:** the lantern sways and its flame flickers, steam rises, clock hands tick, fog drifts, snow falls, lights go out one by one.
- **Fades through black** only for a jump in time or place (hook to story, day to night, dawn), plus a slow fade at the very end. Everything else is a clean cut on the narration pause.

*Sound*
- A continuous ambient bed (sea, wind, low drone) under the whole narration. It never drops to digital silence; pauses sit at about -28 dB, not -60.

#### Ep 4 lessons: camera always moving, mirrors and reflections

- **The camera never stops** (user: "kuncinya kamera nya selalu bergerak"). Every shot has one slow linear move (push, pan or tilt, clamped to about 120 units and 0.12 zoom), plus a faint hand-held drift from a global shot clock (`NOW`): a few px of `wobble`, never a shake. Use a real shake only for a scare.
- **People react like real life** (user: "cara manusianya bereaksi just like in real life"). A reaction is a small chain, not one pose: look down, freeze, look up at the other person, then speak. Fear shows in the body first (hands curl, breathing speeds up, tremble), then the face.
- **Mirror shots.** Draw the sky, then the same sky flipped about the horizon, then a thin water tint and wind ripples. Reflect each object about its own ground line (`reflect(g, G, draw)`), drawn before the real object.
- **Reflections must look like real water** (user: "reflection ga kayak gitu di dunia nyata"). A plain flipped copy looks like a paper cutout. Ep 4 `reflect()` draws the flipped copy on an offscreen canvas, tints it darker and colder (source-atop), blurs it about 1.8 px, then copies it back in 3 px horizontal bands shifted sideways by ripples that grow with distance below the waterline. The reflection is always upside down and touches the object's ground line. Anything seen *in* the water (a face, a car) is upside down too. Never draw a standing upright figure as if it were the reflection.
- **Looking down into water** (POV feet, over-the-shoulder) shows only stars. Fill the frame first, so no grey band shows when the camera moves.
- **A lagging reflection** is the same pose function called at `t - 1`. Plan the poses as functions of time, so the double can replay them late. For "it stays behind", move the person sideways, so the gap is obvious in 9:16.
- **Clues by absence.** Once something is wrong, take the reflection away (the run, at the door). Viewers notice it without narration.
- **THE KEY RULE (user, Ep 5): every action must look the way it looks in real life. If it can't be drawn convincingly, don't force it: change the camera angle so it can.** In this order, prefer:
  1. a POV shot (what the character sees: eyelids closing, looking down over a rail, a face leaning in);
  2. a close insert of the part that acts (a hand gripping a wet shoulder, feet on tiptoe from the side);
  3. a top-down shot (people lying down);
  4. a shot that only implies the action through its result (sound, shake, someone already pulled back).
  Never draw a frontal bust or figure bent into a pose it can't make.
- **Lying in a hammock (Ep 5 fix).** Side-on busts with the cloth across the chest looked absurd. Use the overhead view (`hammockTop`): a long cloth cocoon, a rolled jacket as a pillow, face up, eyes doing the acting. Close-ups use the same layout with the camera pushed in. **v3 fix (user): a head alone over a blanket does not read as a sleeping person.** Show the body: shoulders and shirt on the cloth (a frontal `figure0` bust), arms bent with the hands resting on the belly over the blanket, blanket only from the waist down, the dip between the legs and the feet pushing it up at the end.
- **Never draw a floating head with a neck stump (Ep 5 v3).** A person or ghost in water keeps their body: a sinking sleeper is a full figure, tilted, arms drifting up, legs trailing; a face under the surface keeps its shoulders.
- **Animals do the thing they are famous for (Ep 5 v3).** 'Pink dolphins' = a whole dolphin (long beak, melon, flukes, flipper) leaping out in an arc, the body angle following the arc, splash and droplets where it leaves and re-enters, mirrored in the water; not a back rolling at the surface.
- **Physics of place.** Hammocks hang on the deck, so a sleeper's hand cannot reach the river. Check where every object really is before you write an action for it.
- **Being grabbed from behind.** Do a close-up from behind: back of the head with hair, ears and neck, and wet shoulders. The rescuer's hand enters and grips, and a camera jolt shows the pull.
- **Tiptoe** reads only from the side: rotate the shoe about the toe, and keep the leg vertical down to the moved ankle.
- **Quiet stingers.** In a soft story, use a low swell plus one glass tone, and keep one hard stinger for the final frame. Each music note gets an echo one second late (theme mirrors the twist).

### Pipeline

1. **Voice:** the user sends the ElevenLabs mp3.
   - Align the words with pocketsphinx to `src/words.json`.
   - Time every shot and caption from those word times.
   - Fix by hand any words the aligner stacks on one time (Ep 3: both THUMP-THUMPs landed on 71.5 s).
   - **Voice too short?** ElevenLabs squeezes `[long pause]` to about 0.5–1 s. If the mp3 is well under 2:40, do not ask for a re-record: insert silence at the pause gaps with `audio/stretch.py` (Ep 3: 2:09 became 2:21) and shift the word times with it. Remind the user to use speed about 0.9 next time.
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
3. **Props, phones and physical actions must behave like the real world (user feedback on Ep 3 v1: the phone drop looked wrong, and the scrolling phone faced the viewer).**
   - **A screen always faces its user.** From outside we see only the back of the phone (case, camera lens), the fingertips round its edges, and the screen light on the face. While she scrolls, change the colour of that light. Use `phoneBack()` and `gripTips()` from Ep 3 `story.js`.
   - **To show what is on a screen, cut to a POV shot**, like the camera is the person taking the photo: the phone held in her own hands in the lower frame, forearms rising from the bottom edge, thumbs over the screen edges (`povPhone()` in Ep 3 `story.js`). The user liked the Ep 3 photo-taking shot best: phone in the lower frame and the real scene behind it. To compare a photo with reality, lower the phone out of frame to reveal the real thing, then raise it back.
   - **The final audience POV** (camera roll and similar) uses the same `povPhone()` with neutral dark sleeves, because those hands are the viewer's.
   - **Dropped or thrown objects follow physics.** Show the object in the hand in every frame before the drop. It leaves from the hand's exact position and falls faster and faster (gravity), tumbling. It bounces once, slides, and settles flat. After that it stays in the same world position while the character runs on: it never appears in mid-air next to the body. Ep 3 `P.run` is the pattern.
   - **A phone lying on a bed or table lies flat** (a squashed shape, screen up, light going up). When it buzzes, it shakes. The hand picks it up and turns it to the face.
   - **Anyone who changes place walks** (knees lift, arms swing; `walk()` in Ep 3 `story.js`). A body sliding sideways with still legs is not allowed.
   - **Objects that are already in the scene are there from the first frame of the shot.** Reveal them with light or a camera move. Never pop them in when the narration mentions them (Ep 3: the phone in Robert's hand).
4. **The picture shows the action, even when the narration only asks about it (user feedback on Ep 2).** When the narrator asks "what do you think the children did to Mason?", the ghost kids still visibly walk through Jason on screen, while the voice keeps it a question.
5. Lighting carries mood in every scene: dim the set and add flicker, red danger glow and deep vignettes as tension rises. Never leave a scary scene evenly lit.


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
