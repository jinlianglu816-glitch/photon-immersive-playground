from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

root = Path(__file__).resolve().parents[1]
source = root / "reference" / "creator-cat-source.png"
assets = root / "public" / "assets"
width, height = 1152, 864

with Image.open(source) as image:
    image.convert("RGB").save(assets / "create-cat-spatial.webp", "WEBP", quality=92, method=6)

# A hand-authored, softened depth guide for this specific photograph.
# Dark values stay in the room; brighter values move toward the viewer.
depth = Image.new("L", (width, height))
pixels = depth.load()
for y in range(height):
    value = round(28 + 30 * (y / height) ** 1.6)
    for x in range(width):
        pixels[x, y] = value

draw = ImageDraw.Draw(depth)
draw.ellipse((350, 365, 790, 855), fill=142)  # torso and front leg
draw.polygon([(418, 192), (437, 32), (535, 147), (641, 145), (808, 88), (746, 254)], fill=176)
draw.ellipse((337, 91, 803, 511), fill=184)  # head
draw.ellipse((449, 264, 690, 415), fill=211)  # muzzle
draw.polygon([(364, 463), (486, 496), (429, 658), (340, 737), (214, 665)], fill=193)
draw.ellipse((15, 506, 444, 835), fill=255)  # closest paw
draw.polygon([(680, 420), (767, 330), (858, 303), (928, 324), (874, 381), (765, 446)], fill=139)
depth = depth.filter(ImageFilter.GaussianBlur(24))
depth.save(assets / "create-cat-depth.webp", "WEBP", quality=92, method=6)

for name in ("create-cat-spatial.webp", "create-cat-depth.webp"):
    target = assets / name
    print(f"{name}: {target.stat().st_size} bytes")
