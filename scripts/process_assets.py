#!/usr/bin/env python3
"""
Tahap 4: Mobile Asset Optimization Pipeline
- Converts high-res master PNGs from assets_master/ into mobile-optimized WebP in public/assets/
- Generates Phaser 3 Texture Atlas (sppg_world_atlas.webp + .json) for sprite batching
- Generates public/assets/manifest.json with dimensions, frame counts, categories & byte sizes
- Generates public/assets/contact-sheet.png inspecting every asset visually
"""
import json
import math
import os
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
MASTER = ROOT / "assets_master"
OUT = ROOT / "public" / "assets"

# Max dimensions for mobile optimization (crisp on 1080p/2400p Android phones, tiny RAM footprint)
RESIZE_RULES = {
    "environment/sppg_building_cutaway": (1024, 768),
    "environment/room_": (576, 384),
    "environment/building_": (640, 512),
    "environment/tile_": (320, 200),
    "environment/prop_": (256, 298),
    "objects/equip_": (256, 256),
    "objects/obj_": (224, 224),
    "objects/veh_": (320, 240),
    "characters/char_": (512, 160),  # 4 frames x 128x160
    "ui/portraits/": (192, 192),
    "ui/icons/": (96, 96),
    "ui/logo_game": (768, 285),
    "ui/app_icon": (512, 512),
    "ui/loading_screen": (1280, 720),
    "ui/main_menu_bg": (1280, 720),
    "ui/panel_frame": (320, 220),
    "ui/btn_": (260, 72),
}


def get_target_size(rel_no_ext: str, orig_size: tuple[int, int]) -> tuple[int, int]:
    for prefix, dims in RESIZE_RULES.items():
        if rel_no_ext.startswith(prefix):
            return dims
    return orig_size


def get_font(size: int):
    p = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
    if os.path.exists(p):
        return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def pack_object_atlas(atlas_items: list[tuple[str, Image.Image]], out_dir: Path):
    """Simple shelf-packer creating a Phaser 3 JSON Hash Texture Atlas (.webp + .json)."""
    atlas_dir = out_dir / "atlases"
    atlas_dir.mkdir(parents=True, exist_ok=True)
    sorted_items = sorted(atlas_items, key=lambda x: x[1].height, reverse=True)
    max_w = 2048
    pad = 4
    x, y, row_h = pad, pad, 0
    placements = []
    for key, im in sorted_items:
        w, h = im.size
        if x + w + pad > max_w:
            x = pad
            y += row_h + pad
            row_h = 0
        placements.append((key, im, x, y, w, h))
        x += w + pad
        row_h = max(row_h, h)
    total_h = y + row_h + pad
    # Round height up to multiple of 16
    total_h = ((total_h + 15) // 16) * 16
    sheet = Image.new("RGBA", (max_w, total_h), (0, 0, 0, 0))
    frames = {}
    for key, im, px, py, w, h in placements:
        sheet.paste(im, (px, py))
        frames[key] = {
            "frame": {"x": px, "y": py, "w": w, "h": h},
            "rotated": False,
            "trimmed": False,
            "spriteSourceSize": {"x": 0, "y": 0, "w": w, "h": h},
            "sourceSize": {"w": w, "h": h},
        }
    webp_path = atlas_dir / "sppg_objects.webp"
    json_path = atlas_dir / "sppg_objects.json"
    sheet.save(webp_path, "WEBP", quality=88, method=4)
    atlas_json = {
        "frames": frames,
        "meta": {
            "app": "SPPG Asset Pipeline",
            "version": "1.0",
            "image": "sppg_objects.webp",
            "format": "RGBA8888",
            "size": {"w": max_w, "h": total_h},
            "scale": "1",
        },
    }
    json_path.write_text(json.dumps(atlas_json, indent=2), encoding="utf-8")
    return {
        "atlasImage": "assets/atlases/sppg_objects.webp",
        "atlasJson": "assets/atlases/sppg_objects.json",
        "frameCount": len(frames),
        "size": [max_w, total_h],
        "bytes": webp_path.stat().st_size,
    }


def build_contact_sheet(entries: list[tuple[str, Path]], out_path: Path):
    cols = 8
    cell_w, cell_h = 192, 176
    rows = math.ceil(len(entries) / cols)
    header_h = 84
    sheet = Image.new("RGB", (cols * cell_w + 32, header_h + rows * cell_h + 32), (16, 24, 38))
    draw = ImageDraw.Draw(sheet)
    draw.text((24, 18), "SPPG SIMULATOR: DAPUR MBG — ASSET CONTACT SHEET", fill=(255, 251, 235), font=get_font(26))
    draw.text((24, 52), f"Total Modular Assets: {len(entries)} | Format: Pre-Rendered 3D PBR -> Mobile WebP", fill=(125, 211, 252), font=get_font(15))

    label_font = get_font(11)
    for idx, (asset_id, img_path) in enumerate(entries):
        r = idx // cols
        c = idx % cols
        x0 = 16 + c * cell_w
        y0 = header_h + r * cell_h
        # Card background with subtle checkerboard hint
        draw.rounded_rectangle([x0 + 4, y0 + 4, x0 + cell_w - 6, y0 + cell_h - 6], radius=10, fill=(30, 41, 59), outline=(56, 75, 102), width=1)
        im = Image.open(img_path).convert("RGBA")
        # For 4-frame character strips, show frame 0 clearly in contact sheet
        if "char_" in asset_id and im.width == im.height * 4 or (im.width > im.height * 2.8 and "char_" in asset_id):
            fw = im.width // 4
            im = im.crop((0, 0, fw, im.height))
        im.thumbnail((cell_w - 28, cell_h - 46), Image.Resampling.LANCZOS)
        ox = x0 + (cell_w - im.width) // 2
        oy = y0 + 12 + ((cell_h - 46) - im.height) // 2
        sheet.paste(im, (ox, oy), im)
        short = asset_id.split("/")[-1]
        if len(short) > 24:
            short = short[:22] + ".."
        draw.text((x0 + cell_w // 2, y0 + cell_h - 18), short, fill=(226, 232, 240), font=label_font, anchor="mm")

    sheet.save(out_path, "PNG", optimize=True)


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    manifest_assets = []
    atlas_items = []
    contact_entries = []
    total_master_bytes = 0
    total_mobile_bytes = 0

    all_files = sorted([p for p in MASTER.rglob("*") if p.suffix.lower() in {".png", ".jpg", ".jpeg"}])
    for src in all_files:
        rel = src.relative_to(MASTER)
        rel_posix = rel.as_posix()
        rel_no_ext = rel.with_suffix("").as_posix()
        category = rel.parts[0]

        im = Image.open(src)
        orig_w, orig_h = im.size
        total_master_bytes += src.stat().st_size

        # Skip raw concept & source illustrated sheets from runtime mobile bundle
        if category in {"concept", "illustrated"}:
            if category == "concept":
                contact_entries.append((rel_no_ext, src))
            continue

        target_w, target_h = get_target_size(rel_no_ext, (orig_w, orig_h))
        if (target_w, target_h) != (orig_w, orig_h):
            im = im.resize((target_w, target_h), Image.Resampling.LANCZOS)

        dest = OUT / rel.with_suffix(".webp")
        dest.parent.mkdir(parents=True, exist_ok=True)
        quality = 88 if category != "ui" else 90
        im.save(dest, "WEBP", quality=quality, method=4)
        out_bytes = dest.stat().st_size
        total_mobile_bytes += out_bytes

        # Also copy app_icon.png as PNG for Android launcher icon pipeline
        if rel_no_ext == "ui/app_icon":
            im.save(OUT / "ui" / "app_icon.png", "PNG", optimize=True)

        # Add objects & props into sprite-batched Texture Atlas!
        if category == "objects" or rel_no_ext.startswith("environment/prop_"):
            atlas_items.append((rel.stem, im.convert("RGBA")))

        is_sheet = category == "characters" and rel.stem.endswith("_sheet")
        entry = {
            "id": rel.stem,
            "key": rel_no_ext,
            "category": category,
            "path": f"assets/{rel.with_suffix('.webp').as_posix()}",
            "masterPath": f"assets_master/{rel_posix}",
            "width": target_w,
            "height": target_h,
            "frames": 4 if is_sheet else 1,
            "frameWidth": target_w // 4 if is_sheet else target_w,
            "frameHeight": target_h,
            "bytes": out_bytes,
        }
        manifest_assets.append(entry)
        contact_entries.append((rel_no_ext, dest))

    atlas_meta = pack_object_atlas(atlas_items, OUT)
    total_mobile_bytes += atlas_meta["bytes"]

    manifest = {
        "game": "SPPG Simulator: Dapur MBG",
        "version": "1.0.0",
        "disclaimer": "Simulasi fiktif yang terinspirasi program MBG, bukan aplikasi resmi pemerintah.",
        "summary": {
            "totalAssets": len(manifest_assets),
            "masterSizeMB": round(total_master_bytes / (1024 * 1024), 2),
            "mobileOptimizedSizeMB": round(total_mobile_bytes / (1024 * 1024), 2),
            "format": "WebP (RGBA/RGB)",
            "atlas": atlas_meta,
        },
        "assets": manifest_assets,
    }
    (OUT / "manifest.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    build_contact_sheet(contact_entries, OUT / "contact-sheet.png")
    print(f"Optimized {len(manifest_assets)} assets: {manifest['summary']['masterSizeMB']} MB master -> {manifest['summary']['mobileOptimizedSizeMB']} MB mobile WebP")
    print(f"Packed Texture Atlas: {atlas_meta['frameCount']} sprites ({atlas_meta['size'][0]}x{atlas_meta['size'][1]})")
    print(f"Wrote manifest.json & contact-sheet.png in {OUT}")


if __name__ == "__main__":
    main()
