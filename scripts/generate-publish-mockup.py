from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageOps

APP_ROOT = Path(__file__).resolve().parents[1]
WORKSPACE = APP_ROOT.parent
TEMPLATE_PATH = WORKSPACE / "references" / "macbook-template-preview.jpg"
DASHBOARD_PATH = WORKSPACE / "references" / "publish-dashboard.png"
OUTPUT_PATH = APP_ROOT / "public" / "assets" / "publish-macbook.webp"


def scaled_box(box, scale):
    return tuple(round(value * scale) for value in box)


def main():
    template = Image.open(TEMPLATE_PATH).convert("RGB")
    dashboard = Image.open(DASHBOARD_PATH).convert("RGB")

    # Replace only the template's display; retain its bezel, camera and aluminium base.
    screen_box = (215, 142, 788, 501)
    screen_size = (screen_box[2] - screen_box[0], screen_box[3] - screen_box[1])
    screen = ImageOps.pad(dashboard, screen_size, Image.Resampling.LANCZOS, color="#f7f8fa")
    screen_mask = Image.new("L", screen_size, 0)
    ImageDraw.Draw(screen_mask).rounded_rectangle((0, 0, screen_size[0] - 1, screen_size[1] - 1), radius=4, fill=255)
    template.paste(screen, screen_box[:2], screen_mask)

    # Isolate the laptop from the template's photographic background.
    scale = 4
    mask = Image.new("L", (template.width * scale, template.height * scale), 0)
    draw = ImageDraw.Draw(mask)
    draw.rounded_rectangle(scaled_box((193, 112, 808, 527), scale), radius=35 * scale, fill=255)
    base = [(120, 524), (880, 524), (879, 539), (866, 548), (834, 553), (165, 553), (132, 548), (121, 539)]
    draw.polygon([(x * scale, y * scale) for x, y in base], fill=255)
    mask = mask.resize(template.size, Image.Resampling.LANCZOS)
    template.putalpha(mask)
    device = template.crop((108, 98, 892, 568))

    width, height = 1600, 1200
    yy, xx = np.mgrid[0:height, 0:width]
    distance = np.sqrt(((xx - width * 0.52) / (width * 0.78)) ** 2 + ((yy - height * 0.42) / (height * 0.9)) ** 2)
    blend = np.clip(distance, 0, 1)[..., None]
    center = np.array([239, 238, 234])
    edge = np.array([226, 224, 219])
    pixels = (center * (1 - blend) + edge * blend).astype(np.uint8)
    canvas = Image.fromarray(pixels, "RGB").convert("RGBA")

    device_width = 1360
    device_height = round(device.height * device_width / device.width)
    device = device.resize((device_width, device_height), Image.Resampling.LANCZOS)
    device_x = (width - device_width) // 2
    device_y = 190

    shadow = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    ImageDraw.Draw(shadow).ellipse((260, 920, 1340, 1040), fill=(38, 36, 34, 58))
    shadow = shadow.filter(ImageFilter.GaussianBlur(32))
    canvas.alpha_composite(shadow)
    canvas.alpha_composite(device, (device_x, device_y))

    OUTPUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    canvas.convert("RGB").save(OUTPUT_PATH, "WEBP", quality=95, method=6)
    print(f"Created {OUTPUT_PATH} at {width}x{height}")


if __name__ == "__main__":
    main()
