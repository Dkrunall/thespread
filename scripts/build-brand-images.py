"""
Makes the favicon, app icons and link-preview cards from the logo and jar photos.

    python scripts/build-brand-images.py .

Writes src/app/{favicon.ico,icon.png,apple-icon.png,opengraph-image.jpg} and public/og/<jar>.jpg.
Needs Pillow.
"""
import sys
from PIL import Image, ImageDraw
root = sys.argv[1]
CREAM = (248, 239, 207)
logo = Image.open(f"{root}/public/thesp.png").convert("RGBA")

# Favicon: the script "D" from the logo on a cream rounded square.
from PIL import ImageChops
m = logo.split()[3].point(lambda v: 255 if v > 40 else 0)
assert m.getpixel((100, 400)) == 255, "no letter at the sample point"
ImageDraw.floodfill(m, (100, 400), 128)  # a point inside the D's lower stroke
mask = m.point(lambda v: 255 if v == 128 else 0)
r, g_, b_, al = logo.split()
d = Image.merge("RGBA", (r, g_, b_, ImageChops.multiply(al, mask))).crop(mask.getbbox())
print("D box", mask.getbbox())
def icon(size, radius_frac=0.22, pad_frac=0.12):
    im = Image.new("RGBA", (size * 4, size * 4), (0, 0, 0, 0))
    ImageDraw.Draw(im).rounded_rectangle((0, 0, size * 4 - 1, size * 4 - 1), int(size * 4 * radius_frac), fill=CREAM + (255,))
    box = int(size * 4 * (1 - 2 * pad_frac))
    r = box / max(d.size); g = d.resize((round(d.width * r), round(d.height * r)), Image.LANCZOS)
    im.alpha_composite(g, ((size * 4 - g.width) // 2, (size * 4 - g.height) // 2))
    return im.resize((size, size), Image.LANCZOS)
icon(512).save(f"{root}/src/app/icon.png")
# Apple icons get rounded by iOS, so fill the square.
icon(180, 0, 0.14).convert("RGB").save(f"{root}/src/app/apple-icon.png")
ico = icon(256)
ico.save(f"{root}/src/app/favicon.ico", sizes=[(16, 16), (32, 32), (48, 48), (64, 64)])

# Link previews: logo on paper, beside a real jar photo. One for the site, one per jar.
import os
W, H = 1200, 630
paper = Image.open(f"{root}/public/paper.webp").convert("RGB").resize((W, W)).crop((0, 0, W, H)).convert("RGBA")
def card(photo_id, out):
    og = paper.copy()
    photo = Image.open(f"{root}/public/photos/{photo_id}.webp").convert("RGB")
    pw = 520
    scale = H / 1150
    p = photo.resize((int(photo.width * scale), int(photo.height * scale)), Image.LANCZOS)
    top = int(440 * scale)
    left = int((p.width - pw) / 2) + 10
    og.paste(p.crop((left, top, left + pw, top + H)), (W - pw, 0))
    l = logo.copy(); l.thumbnail((560, 400), Image.LANCZOS)
    og.alpha_composite(l, ((W - pw - l.width) // 2, (H - l.height) // 2))
    og.convert("RGB").save(out, quality=86, optimize=True, progressive=True)
card("saffron-honey", f"{root}/src/app/opengraph-image.jpg")
os.makedirs(f"{root}/public/og", exist_ok=True)
for f in os.listdir(f"{root}/public/photos"):
    card(f[:-5], f"{root}/public/og/{f[:-5]}.jpg")
print("ok")
