from pathlib import Path
from PIL import Image

root = Path(__file__).resolve().parents[1]
for name in ("creator-native3d", "creator-vr180"):
    source = root / "reference" / f"{name}-source.png"
    target = root / "public" / "assets" / f"{name}.webp"
    with Image.open(source) as image:
        image.convert("RGB").save(target, "WEBP", quality=90, method=6)
    print(f"{target.name}: {target.stat().st_size} bytes")
