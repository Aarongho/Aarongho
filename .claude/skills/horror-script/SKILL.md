---
name: horror-script
description: Write a viral horror story script for the user's anthology Shorts series (in the format of the Korean "World Ghost Stories" / "Spooky Tales in the School" comic books), plus the ElevenLabs copy-paste version with v3 emotion tags. Use whenever the user asks for a new episode, a horror/ghost story script, "script untuk cerita ke N", or an ElevenLabs script.
---

# Horror anthology script

One episode = one standalone urban legend, told as a 1–2 minute Short. Take the **story format** of World Ghost Stories / Spooky Tales in the School, never their art.

## 1. Pick the episode

- **Region**: one country per arc (USA first, then Russia, UK, Japan, etc.). Each episode gets a real city and a real local legend, superstition or place (e.g. New Orleans cemetery breath rule, San Antonio Ghost Tracks).
- **Title**: new every episode, 2–4 words, punchy, can be a rule or command ("Hold Your Breath", "The Ghost Tracks").
- **Cast**: kids or teens, 2–4 named characters, plus one adult who knows the legend (grandma, shop owner, janitor).

## 2. Twist variety (most important rule)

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

## 3. Structure (240–420 spoken words ≈ 1:00–2:20)

1. **Hook (first 1–2 lines, under 5 s)**: the rule or legend + a broken rule. "In New Orleans, every kid knows one rule… Jake didn't."
2. **Legend**: what locals say happens, in 1–2 sentences.
3. **Setup**: characters, the dare or the motive, one funny or human moment.
4. **Escalation in 3 beats** ("On Monday… On Tuesday… On Wednesday…"), each one creepier and concrete (cold breath, changed handwriting, dog growling).
5. **The adult explains the fix / the danger**, in their own voice.
6. **Climax**: a countdown or race, physical detail, a single spoken line from the ghost.
7. **False relief**, then **twist** (per section 2), ending on a creepy line of dialogue.
8. **Question to audience**, always last: one direct question + "Tell me in the comments." Example: "Would you have held your breath… or is someone already in there somewhere?"

Style: short sentences, present-tense punch, ellipses for pauses, numbers spelled out for counting, sensory details over explanation. Kid-safe gore level (scary, not graphic).

## 4. Deliverables

Write into `<episode-slug>/`:

1. `script.md`: title, episode number, region/city, twist type, beat list with rough times.
2. `elevenlabs_paste.txt`: **only** the spoken text with tags, nothing else, ready to paste. No headers, no notes, no stage directions.

### ElevenLabs v3 tags

Put tags in square brackets before the line they colour. Use: `[whispers]`, `[serious]`, `[mysterious]`, `[storytelling]`, `[mischievously]`, `[laughs]`, `[nervous]`, `[curious]`, `[uneasy]`, `[tense]`, `[building tension]`, `[dramatic]`, `[faster, panicked]`, `[frantic]`, `[shouting]`, `[calm, soft]`, `[sad, emotional]`, `[relieved]`, `[excited]`, `[whispers sweetly, creepy]`, `[inhales deeply]`, `[short pause]`, `[long pause]`. Character voices: `[old woman voice, serious, Southern accent]`, `[little girl voice]`.

One tag cluster per paragraph is enough; tag every emotional shift. Dialogue in quotes. Sound words written out ("HAAAAH!", "Click. Click.").

## 5. Check before delivering

- Hook says the rule and the broken rule within 2 lines.
- Twist type differs from the previous episode's.
- Ends with a question to the audience.
- Word count 240–420.
- Paste file has no non-spoken text.
