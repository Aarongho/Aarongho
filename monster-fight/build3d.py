"""Build arena3d.html: the fight rules from src/game.js with the 3D stage in src3d/."""
import base64, pathlib
R = pathlib.Path(__file__).parent
read = lambda p: (R / p).read_text()
g = read("src/game.js")
sim, rest = g.split("/* ===== Gambar ===== */")
audio = rest[rest.index("/* ===== Suara"):rest.index("/* ===== Jalankan")]
sim = sim.replace("' is Mega Evolving!'", "' is going MEGA!'").replace("G.pt > 2.3", "G.pt > 2.6")
js = "\n".join([sim, audio, *[read(f"src3d/{n}.js") for n in ("over", "models", "stage", "hud", "main")]])
font = base64.b64encode((R / "assets/lilita-one-latin-400-normal.woff2").read_bytes()).decode()
html = read("src3d/page.html").replace("__FONT__", font).replace("__THREE__", read("vendor/three.bundle.js").replace("</script", "<\\/script")).replace("__GAME__", js)
(R / "arena3d.html").write_text(html)
print("arena3d.html", len(html) // 1024, "KB")
