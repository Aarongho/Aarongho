"""Inline the art, font and game code into one self-contained index.html."""
import base64, io, pathlib
from PIL import Image, ImageChops, ImageDraw, ImageFilter
R = pathlib.Path(__file__).parent

def avatar(name, box, bg, holes=()):
    """Square crop with the white page background swapped for a flat colour."""
    im = Image.open(R / f"assets/{name}.png").convert("RGBA")
    alpha = im.getchannel("A")
    im = Image.alpha_composite(Image.new("RGBA", im.size, "white"), im).convert("RGB")
    w, h = im.size
    pad = Image.new("RGB", (w + 80, h + 80), "white"); pad.paste(im, (40, 40))
    probe = pad.copy(); key = (255, 0, 255)
    ImageDraw.floodfill(probe, (0, 0), key, thresh=40)
    for x, y in holes:  # white areas closed in by the line art
        ImageDraw.floodfill(probe, (x + 40, y + 40), key, thresh=40)
    mask = Image.new("L", pad.size); mask.putdata([255 if p == key else 0 for p in list(probe.getdata())])
    mask = mask.filter(ImageFilter.MaxFilter(5))
    tinted = ImageChops.multiply(pad, Image.new("RGB", pad.size, bg))
    out = Image.composite(tinted, pad, mask)
    if name == "turtleguy-mega":  # real transparency: safer than flood fill next to the white cannons
        out = Image.new("RGB", pad.size, bg); out.paste(im, (40, 40), alpha)
    x, y, s = box
    canvas = Image.new("RGB", (s, s), bg); canvas.paste(out, (-(x + 40), -(y + 40)))
    b = io.BytesIO(); canvas.resize((520, 520), Image.LANCZOS).save(b, "PNG")
    return "data:image/png;base64," + base64.b64encode(b.getvalue()).decode()

html = (R / "src/page.html").read_text()
for k, v in {
    "__GAME__": (R / "src/game.js").read_text(),
    "__FONT__": base64.b64encode((R / "assets/lilita-one-latin-400-normal.woff2").read_bytes()).decode(),
    "__IMG_H__": avatar("humanosaur", (-22, -12, 412), "#c9efb0"),
    "__IMG_Z__": avatar("zardman", (22, -28, 440), "#ffe09a", [(405, 275)]),
    "__IMG_MH__": avatar("humanosaur-mega", (37, 62, 345), "#c9efb0"),
    "__IMG_MZ__": avatar("zardman-mega", (28, 45, 390), "#ffe09a"),
    "__IMG_T__": avatar("turtleguy", (8, 4, 202), "#bfe3ff"),
    "__IMG_MT__": avatar("turtleguy-mega", (32, 22, 420), "#bfe3ff"),
}.items():
    html = html.replace(k, v)
(R / "index.html").write_text(html)
print("index.html", len(html) // 1024, "KB")
