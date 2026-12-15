---
name: horror
description: The user's horror anthology Shorts studio (format of the Korean "World Ghost Stories" / "Spooky Tales in the School" comic books). Covers (A) writing a new episode script plus the ElevenLabs copy-paste version with v3 emotion tags, and (B) making the episode thumbnail as a comic-book cover in high-contrast black-and-white horror manga with blood red as the only colour. Use whenever the user asks for a horror or ghost story, a new episode, "script untuk cerita ke N", an ElevenLabs script, a thumbnail, cover, "buat thumbnailnya", or episode art.
---

# Horror anthology studio

Two jobs. Do the part the user asked for; for a new episode do A first, then B.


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

Used so far: Ep 1 possession-that-worked, Ep 2 karma/jealousy.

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

### Look (approved by the user)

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

- Only black, white, greys and red. No other hue.
- Title readable at 200 px wide.
- No sentence captions.
- `EPISODE N` and the region badge present.
- Image matches this episode's twist and does not spoil the final line.

Save as `<episode-slug>/thumbnail/thumbnail_epN.png` and send it to the user.
