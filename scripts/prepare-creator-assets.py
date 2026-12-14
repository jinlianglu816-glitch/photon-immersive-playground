from pathlib import Path

from PIL import Image

assets = Path(__file__).resolve().parents[1] / "public" / "assets"
source = Image.open(assets / "creator-ai-10.webp")
# Keep the actual Quest viewport from the product demo; remove its title card.
spatial_story = source.crop((320, 160, 1500, 860))
spatial_story.save(assets / "creator-spatial-story.webp", "WEBP", quality=92, method=6)
print(f"creator-spatial-story.webp: {spatial_story.width}x{spatial_story.height}")
