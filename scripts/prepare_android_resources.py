#!/usr/bin/env python3
"""
Populates Android mipmap launcher icons (mdpi..xxxhdpi) and landscape splash screen
from assets_master/ui/app_icon.png and assets_master/ui/loading_screen.png.
"""
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
RES = ROOT / "android" / "app" / "src" / "main" / "res"
APP_ICON = ROOT / "assets_master" / "ui" / "app_icon.png"
SPLASH = ROOT / "assets_master" / "ui" / "loading_screen.png"

MIPMAP_SIZES = {
    "mipmap-mdpi": 48,
    "mipmap-hdpi": 72,
    "mipmap-xhdpi": 96,
    "mipmap-xxhdpi": 144,
    "mipmap-xxxhdpi": 192,
}

SPLASH_SIZES = {
    "drawable": (1280, 720),
    "drawable-land-mdpi": (480, 320),
    "drawable-land-hdpi": (800, 480),
    "drawable-land-xhdpi": (1280, 720),
    "drawable-land-xxhdpi": (1600, 960),
    "drawable-land-xxxhdpi": (1920, 1080),
}


def make_round_icon(im: Image.Image) -> Image.Image:
    size = im.size[0]
    mask = Image.new("L", (size, size), 0)
    d = ImageDraw.Draw(mask)
    d.ellipse([0, 0, size - 1, size - 1], fill=255)
    out = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    out.paste(im, (0, 0), mask)
    return out


def main():
    if not RES.exists():
        raise SystemExit(f"Android res directory not found: {RES}")

    icon_src = Image.open(APP_ICON).convert("RGBA")
    for folder, px in MIPMAP_SIZES.items():
        d = RES / folder
        d.mkdir(parents=True, exist_ok=True)
        resized = icon_src.resize((px, px), Image.Resampling.LANCZOS)
        resized.save(d / "ic_launcher.png", "PNG", optimize=True)
        make_round_icon(resized).save(d / "ic_launcher_round.png", "PNG", optimize=True)
        # Adaptive foreground (padded to safe zone)
        fg_size = int(px * 2.25)
        fg = Image.new("RGBA", (fg_size, fg_size), (0, 0, 0, 0))
        inner = icon_src.resize((int(fg_size * 0.68), int(fg_size * 0.68)), Image.Resampling.LANCZOS)
        off = (fg_size - inner.width) // 2
        fg.alpha_composite(inner, (off, off))
        fg.save(d / "ic_launcher_foreground.png", "PNG", optimize=True)

    splash_src = Image.open(SPLASH).convert("RGB")
    for folder, (w, h) in SPLASH_SIZES.items():
        d = RES / folder
        d.mkdir(parents=True, exist_ok=True)
        # Center-crop to target aspect ratio cleanly
        src_ar = splash_src.width / splash_src.height
        dst_ar = w / h
        if src_ar > dst_ar:
            new_w = int(splash_src.height * dst_ar)
            x0 = (splash_src.width - new_w) // 2
            cropped = splash_src.crop((x0, 0, x0 + new_w, splash_src.height))
        else:
            new_h = int(splash_src.width / dst_ar)
            y0 = (splash_src.height - new_h) // 2
            cropped = splash_src.crop((0, y0, splash_src.width, y0 + new_h))
        cropped.resize((w, h), Image.Resampling.LANCZOS).save(d / "splash.png", "PNG", optimize=True)

    # Update adaptive icon background color to deep SPPG navy
    bg_xml = RES / "values" / "ic_launcher_background.xml"
    bg_xml.parent.mkdir(parents=True, exist_ok=True)
    bg_xml.write_text(
        '<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#0C2E58</color>\n</resources>\n',
        encoding="utf-8",
    )
    print("Generated all Android mipmap icons and landscape splash screens!")


if __name__ == "__main__":
    main()
