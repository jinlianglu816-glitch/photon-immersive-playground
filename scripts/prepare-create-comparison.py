from pathlib import Path

from PIL import Image

root = Path(__file__).resolve().parents[1]
source = Image.open(root / "reference" / "create-comparison-reference.png").convert("RGB")
target = root / "public" / "assets" / "create-cat-reference.webp"
source.save(target, "WEBP", quality=92, method=6)
print(f"{target.name}: {source.width}x{source.height}")
