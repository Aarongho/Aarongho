---
name: horror-thumbnail
description: Make the thumbnail / cover for an episode of the user's horror anthology Shorts, in the look of a World Ghost Stories–style comic book cover drawn as high-contrast black-and-white horror manga with blood red as the only colour. Use whenever the user asks for a thumbnail, cover, "buat thumbnailnya", or episode art.
---

# Horror episode thumbnail

## Look (approved by the user)

- **Comic-book cover**, not a cute 2D / 3D toon style (rejected).
- **High-contrast horror manga ink**: stark black and white, dense cross-hatching, heavy solid blacks, hyper-detailed frightened face.
- **One spot colour only: blood red**, used on the ghost / the key object (red shadow figure, red ribbon, red light, red handprints). Everything else B/W.
- Paper grain, ink texture, vertical 9:16 (1080x1920). Also make 16:9 (1280x720) if asked.

## Layout

- **Picture first**: one striking moment from the story, the scariest image, not a summary. Typical: close-up terrified kid in front, red ghost looming behind or inside a reflection.
- **Text only**:
  - `EPISODE N` (small, top, in a banner or badge),
  - the **title** big (e.g. `HOLD YOUR BREATH`), heavy condensed display font, white with thick black outline or red,
  - a small region badge (`USA`, `RUSSIA`, …) like the country tag on the comic covers.
- **No caption sentences** on the picture (the user rejected "He didn't hold his breath"-style lines).
- Keep the bottom 20% and right edge free of key detail (Shorts UI overlays them).
- Face must read at phone size: big eyes, clear silhouette, red element large.

## How to make it

### A. Image generator (Canva `generate-image` worked best for the cover art)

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

### B. In code (when no generator is wanted)

Draw with the manga ink kit in `hold-your-breath/manga/src/ink.js` (faces, hatching, red spot colour) at 1080x1920, then lay the text out in HTML (`thumbnail/thumb.html` pattern) and screenshot with Playwright at deviceScaleFactor 2.

## Check before delivering

- Only black, white, greys and red. No other hue.
- Title readable at 200 px wide.
- No sentence captions.
- `EPISODE N` and the region badge present.
- Image matches this episode's twist and does not spoil the final line.

Save as `<episode-slug>/thumbnail/thumbnail_epN.png` and send it to the user.
