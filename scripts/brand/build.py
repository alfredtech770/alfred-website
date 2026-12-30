# 2026-12-30: og-image.jpg, og-alfred.jpg and og-image-square.png are now the Ibiza sunset, not made here.
# 2026-12-30: the tab and app icons now carry the full name ALFRED, not the A. Do not run the icon part below without changing it first.
"""Draws every Alfred logo file from one source: the wide ALFRED lettering (Archivo, open licence).
Run from the repo root: python3 scripts/brand/build.py   (needs Pillow, fonttools, brotli)"""
import io
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
from PIL import Image, ImageDraw, ImageFont

INK, BLACK = "#EFEEEA", "#0A0A0B"

def cut(weight, width=125):
    f = TTFont("public/fonts/archivo.woff2")
    f = instancer.instantiateVariableFont(f, {"wght": weight, "wdth": width}); f.flavor = None
    return f

def outline(font, word, w, h):
    """Path of `word`, exactly w wide and h high, letters evenly spaced."""
    gs, cmap = font.getGlyphSet(), font.getBestCmap()
    boxes = []
    for c in word:
        b = BoundsPen(gs); gs[cmap[ord(c)]].draw(b); boxes.append(b.bounds)
    cap = max(b[3] for b in boxes); s = h / cap
    ink = sum((b[2] - b[0]) * s for b in boxes)
    gap = (w - ink) / (len(word) - 1) if len(word) > 1 else 0
    pen, x = SVGPathPen(gs, ntos=lambda v: ("%.2f" % v).rstrip("0").rstrip(".")), 0
    for c, b in zip(word, boxes):
        gs[cmap[ord(c)]].draw(TransformPen(pen, (s, 0, 0, -s, x - b[0] * s, h)))
        x += (b[2] - b[0]) * s + gap
    return pen.getCommands(), (w if len(word) > 1 else ink)

thin, mark, bold = cut(430), cut(500), cut(640)
logo, _ = outline(thin, "ALFRED", 112, 11.4)
wide, _ = outline(mark, "ALFRED", 1000, 146)
open("src/components/logoPaths.js", "w").write(
    "/* Made by scripts/brand/build.py. Do not edit by hand. */\n"
    'export var LOGO = "%s";\nexport var WORDMARK = "%s";\n' % (logo, wide))
for name, color in (("logo-white", INK), ("logo-black", BLACK)):
    open("public/brand/%s.svg" % name, "w").write(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 112 11.4" role="img" aria-label="Alfred"><path fill="%s" d="%s"/></svg>\n' % (color, logo))

# The icon: the A of the logo, white on black.
a, aw = outline(bold, "A", 0, 50)
open("public/favicon.svg", "w").write(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" role="img" aria-label="Alfred"><rect width="100" height="100" rx="22" fill="%s"/><path transform="translate(%.2f 25)" fill="#fff" d="%s"/></svg>\n' % (BLACK, (100 - aw) / 2, a))

def ttf(font, size):
    b = io.BytesIO(); font.save(b); b.seek(0); return ImageFont.truetype(b, size)

def icon(size, share, rounded):
    """share: height of the A compared with the icon."""
    n = 1024; im = Image.new("RGBA", (n, n), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    if rounded: d.rounded_rectangle((0, 0, n - 1, n - 1), int(n * .22), fill=BLACK)
    else: d.rectangle((0, 0, n, n), fill=BLACK)
    f = ttf(bold, int(n * share / .686)); x0, y0, x1, y1 = d.textbbox((0, 0), "A", font=f)
    d.text(((n - x1 - x0) / 2, (n - y1 - y0) / 2), "A", font=f, fill="#fff")
    return im.resize((size, size), Image.LANCZOS)

small = {s: icon(s, .54, True) for s in (16, 32, 48)}
small[16].save("public/favicon-16x16.png"); small[32].save("public/favicon-32x32.png")
icon(96, .5, True).save("public/favicon-96x96.png")
icon(256, .54, True).save("public/favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])
icon(180, .44, False).convert("RGB").save("public/apple-touch-icon.png")
for s in (192, 512): icon(s, .4, False).convert("RGB").save("public/android-chrome-%dx%d.png" % (s, s))

def lettering(d, x, y, w, h, font, color=INK):
    """ALFRED drawn exactly w wide, with its feet at y + h."""
    f = ttf(font, int(h / .686)); boxes = [d.textbbox((0, 0), c, font=f, anchor="ls") for c in "ALFRED"]
    gap = (w - sum(b[2] - b[0] for b in boxes)) / 5
    for c, b in zip("ALFRED", boxes):
        d.text((x - b[0], y + h), c, font=f, fill=color, anchor="ls"); x += b[2] - b[0] + gap

def cover(path, w, h, fx=.5, fy=.5):
    im = Image.open(path).convert("RGB"); k = max(w / im.width, h / im.height)
    im = im.resize((round(im.width * k + .5), round(im.height * k + .5)), Image.LANCZOS)
    x, y = int((im.width - w) * fx), int((im.height - h) * fy); return im.crop((x, y, x + w, y + h))

def shade(im, start, strength):
    """Darkens the bottom so the lettering reads."""
    m = Image.new("L", (1, im.height)); 
    for y in range(im.height): m.putpixel((0, y), int(255 * strength * max(0, (y / im.height - start) / (1 - start))))
    im.paste(Image.new("RGB", im.size, BLACK), (0, 0), m.resize(im.size)); return im

def spaced(d, x, y, text, font, gap, color):
    for c in text: d.text((x, y), c, font=font, fill=color, anchor="ls"); x += d.textlength(c, font=font) + gap

# Images shown when a link is shared.
def home(w, h, out, fx, fy):
    im = shade(cover("public/img/hero-home.webp", w, h, fx, fy), .35, .92); d = ImageDraw.Draw(im); m = 48
    lh = (w - 2 * m) * .146
    lettering(d, m, h - m - lh, w - 2 * m, lh, mark)
    if out.endswith(".png"): im = im.resize((600, 600), Image.LANCZOS)
    im.save(out, quality=86)
home(1200, 630, "public/og-image.jpg", .5, .62)
home(1200, 1200, "public/og-image-square.png", .55, .5)

title, label = cut(470), cut(520)
def share(slug, words, photo, fx=.5, fy=.5):
    im = Image.new("RGB", (1200, 630), BLACK); d = ImageDraw.Draw(im)
    if photo: im.paste(cover("public/img/%s.webp" % photo, 520, 630, fx, fy), (680, 0))
    lettering(d, 56, 60, 190, 19.4, thin)
    size = 88 if photo else 120
    f = ttf(title, size)
    while photo and max(d.textlength(t, font=f) for t in words) > 580: size -= 2; f = ttf(title, size)
    y = 560 - (len(words) - 1) * size * .96 - 46
    for t in words: d.text((52, y), t, font=f, fill=INK, anchor="ls"); y += size * .96
    spaced(d, 56, 574, "ALFREDCONCIERGE.APP", ttf(label, 19), 2, "#A3A29E")
    im.save("public/og-%s.jpg" % slug, quality=86)
share("yachts", ["YACHTS"], "yachts-day", .62)
share("exotic-cars", ["CARS"], "svc-cars", .3)
share("dining", ["RESTAURANTS"], "svc-dining")
share("hotels", ["HOTELS"], "svc-hotels")
share("nightlife", ["NIGHTLIFE"], "svc-nightlife")
share("wellness", ["WELLNESS"], "svc-wellness")
share("jets", ["PRIVATE", "JETS"], None)
