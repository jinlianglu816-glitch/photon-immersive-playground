from pathlib import Path
from PIL import Image

assets = Path(__file__).resolve().parents[1] / "public" / "assets"

for source_name, output_name, quality in [
    ("immersive-lagoon.png", "immersive-lagoon.webp", 88),
    ("immersive-foreground.png", "immersive-foreground.webp", 90),
]:
    source = assets / source_name
    output = assets / output_name
    with Image.open(source) as image:
        image.load()
        cropped = image.crop((0, 0, image.width, image.height - 80))
        if output_name.endswith("foreground.webp"):
            cropped.save(output, "WEBP", quality=quality, method=6, exact=True)
        else:
            cropped.convert("RGB").save(output, "WEBP", quality=quality, method=6)
        print(f"{output.name}: {cropped.size}, {output.stat().st_size} bytes")
        if cropped.mode == "RGBA":
            print(f"alpha extrema: {cropped.getchannel('A').getextrema()}")
