#!/usr/bin/env python3
"""
Precision Asset Extractor for SPPG Simulator: Dapur MBG (v2.0 Illustrated Art Edition)
- Flood-fills pure white (#FFFFFF) exterior background using BFS from cell edges
  so white chef coats, white rice, and white MBG vans inside dark ink contours stay 100% opaque!
- Applies soft 1px anti-aliased alpha edge feathering + white fringe decontamination.
- Generates smooth 4-frame animated character strips + warm framed bust portraits for all 12 roles.
- Maps all 60+ illustrated sprites directly into assets_master/{environment,objects,characters,ui/portraits}.
"""
from collections import deque
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
ILLUS = ROOT / "assets_master" / "illustrated"
MASTER = ROOT / "assets_master"


def remove_white_bg_floodfill(im: Image.Image, thresh: int = 232, max_chroma: int = 24) -> Image.Image:
    """BFS floodfill from image borders to remove exterior white background cleanly."""
    rgba = im.convert("RGBA")
    w, h = rgba.size
    px = rgba.load()

    visited = bytearray(w * h)
    bg_mask = bytearray(w * h)
    q = deque()

    def is_bg_color(r: int, g: int, b: int) -> bool:
        lo = min(r, g, b)
        hi = max(r, g, b)
        return lo >= thresh and (hi - lo) <= max_chroma

    # Seed from all 4 borders
    for x in range(w):
        for y in (0, h - 1):
            idx = y * w + x
            if not visited[idx]:
                r, g, b, _ = px[x, y]
                if is_bg_color(r, g, b):
                    visited[idx] = 1
                    q.append((x, y))
    for y in range(h):
        for x in (0, w - 1):
            idx = y * w + x
            if not visited[idx]:
                r, g, b, _ = px[x, y]
                if is_bg_color(r, g, b):
                    visited[idx] = 1
                    q.append((x, y))

    while q:
        cx, cy = q.popleft()
        bg_mask[cy * w + cx] = 1
        for nx, ny in ((cx - 1, cy), (cx + 1, cy), (cx, cy - 1), (cx, cy + 1)):
            if 0 <= nx < w and 0 <= ny < h:
                nidx = ny * w + nx
                if not visited[nidx]:
                    r, g, b, _ = px[nx, ny]
                    if is_bg_color(r, g, b):
                        visited[nidx] = 1
                        q.append((nx, ny))

    # Clear background pixels and softly feather 1-pixel rim adjacent to background
    for y in range(h):
        row_off = y * w
        for x in range(w):
            if bg_mask[row_off + x]:
                px[x, y] = (0, 0, 0, 0)

    # Anti-aliased soft rim cleanup (remove near-white JPEG compression fringe pixels touching bg)
    edge_adjust = []
    for y in range(1, h - 1):
        row_off = y * w
        for x in range(1, w - 1):
            if bg_mask[row_off + x]:
                continue
            r, g, b, a = px[x, y]
            # Check if touches background
            touches_bg = (
                bg_mask[row_off + x - 1]
                or bg_mask[row_off + x + 1]
                or bg_mask[row_off - w + x]
                or bg_mask[row_off + w + x]
            )
            if touches_bg:
                lum = (r + g + b) / 3.0
                chroma = max(r, g, b) - min(r, g, b)
                if lum > 210 and chroma < 28:
                    # Fade out light fringe smoothly
                    new_a = int(max(0, min(255, (245 - lum) * 6.5)))
                    edge_adjust.append((x, y, (max(0, r - 25), max(0, g - 25), max(0, b - 25), new_a)))

    for x, y, val in edge_adjust:
        px[x, y] = val

    return rgba


def trim_and_pad(im: Image.Image, target_size: tuple[int, int], pad_ratio: float = 0.06) -> Image.Image:
    bbox = im.getbbox()
    if bbox:
        im = im.crop(bbox)
    tw, th = target_size
    max_w = int(tw * (1 - pad_ratio * 2))
    max_h = int(th * (1 - pad_ratio * 2))
    scale = min(max_w / max(1, im.width), max_h / max(1, im.height))
    nw = max(1, int(im.width * scale))
    nh = max(1, int(im.height * scale))
    resized = im.resize((nw, nh), Image.Resampling.LANCZOS)
    out = Image.new("RGBA", (tw, th), (0, 0, 0, 0))
    # Anchor slightly toward bottom-center for crisp isometric ground alignment
    ox = (tw - nw) // 2
    oy = th - nh - int(th * pad_ratio)
    out.alpha_composite(resized, (ox, max(0, oy)))
    return out


def slice_grid(sheet_path: Path, cols: int, rows: int, mapping: list[tuple[int, int, str, tuple[int, int], bool]]):
    sheet = Image.open(sheet_path).convert("RGBA")
    cw = sheet.width / cols
    ch = sheet.height / rows
    for col, row, rel_out, size, flip_x in mapping:
        x0 = int(round(col * cw))
        y0 = int(round(row * ch))
        x1 = int(round((col + 1) * cw))
        y1 = int(round((row + 1) * ch))
        cell = sheet.crop((x0, y0, x1, y1))
        clean = remove_white_bg_floodfill(cell)
        if flip_x:
            clean = clean.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
        final = trim_and_pad(clean, size)
        dest = MASTER / rel_out
        dest.parent.mkdir(parents=True, exist_ok=True)
        final.save(dest, "PNG")


def make_character_anim_and_portrait(cell_rgba: Image.Image, char_id: str, bg_hex: str):
    """Creates a smooth 4-frame animated walk/work strip (1024x320) + framed bust portrait (384x384)."""
    bbox = cell_rgba.getbbox()
    if bbox:
        cell_rgba = cell_rgba.crop(bbox)

    # 1. Smooth 4-frame animated sprite strip (natural bounce, gentle sway & stride shift)
    fw, fh = 256, 320
    strip = Image.new("RGBA", (fw * 4, fh), (0, 0, 0, 0))
    # Frame transforms: (scale_x, scale_y, dy_px, rotate_deg)
    poses = [
        (1.00, 1.00, 0, 0.0),
        (1.02, 0.97, -5, -1.8),
        (1.00, 1.01, -1, 0.0),
        (0.98, 0.98, -5, 1.8),
    ]
    base_h = int(fh * 0.86)
    base_scale = min((fw * 0.84) / max(1, cell_rgba.width), base_h / max(1, cell_rgba.height))
    bw = max(1, int(cell_rgba.width * base_scale))
    bh = max(1, int(cell_rgba.height * base_scale))

    for idx, (sx, sy, dy, rot) in enumerate(poses):
        nw = max(1, int(bw * sx))
        nh = max(1, int(bh * sy))
        fr = cell_rgba.resize((nw, nh), Image.Resampling.LANCZOS)
        if abs(rot) > 0.01:
            fr = fr.rotate(rot, resample=Image.Resampling.BICUBIC, expand=True)
        # Soft contact shadow oval under feet
        frame_canvas = Image.new("RGBA", (fw, fh), (0, 0, 0, 0))
        sh = Image.new("RGBA", (fw, fh), (0, 0, 0, 0))
        sd = ImageDraw.Draw(sh)
        sd.ellipse([fw // 2 - 46, fh - 34, fw // 2 + 46, fh - 12], fill=(20, 16, 12, 82))
        sh = sh.filter(ImageFilter.GaussianBlur(4))
        frame_canvas.alpha_composite(sh)

        ox = (fw - fr.width) // 2
        oy = fh - 22 - fr.height + dy
        frame_canvas.alpha_composite(fr, (ox, max(0, oy)))
        strip.alpha_composite(frame_canvas, (idx * fw, 0))

    char_dest = MASTER / "characters" / f"char_{char_id}_sheet.png"
    char_dest.parent.mkdir(parents=True, exist_ok=True)
    strip.save(char_dest, "PNG")

    # 2. High-Craft Illustrated Bust Portrait (384x384) cropped to upper body + head!
    size = 384
    bg_rgb = tuple(int(bg_hex.lstrip("#")[i : i + 2], 16) for i in (0, 2, 4))
    portrait = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    # Warm radial studio backdrop
    pdraw = ImageDraw.Draw(portrait)
    for y in range(size):
        t = y / size
        r = int(min(255, bg_rgb[0] * (1.35 - 0.65 * t)))
        g = int(min(255, bg_rgb[1] * (1.35 - 0.65 * t)))
        b = int(min(255, bg_rgb[2] * (1.35 - 0.65 * t)))
        pdraw.line([(0, y), (size, y)], fill=(r, g, b, 255))
    # Subtle warm highlight glow behind head
    glow = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    gd.ellipse([54, 24, 330, 300], fill=(255, 246, 214, 72))
    glow = glow.filter(ImageFilter.GaussianBlur(28))
    portrait = Image.alpha_composite(portrait, glow)

    # Crop upper 56% of character (head + shoulders + uniform collar)
    bust_h = int(cell_rgba.height * 0.56)
    bust = cell_rgba.crop((0, 0, cell_rgba.width, bust_h))
    bscale = min((size * 0.88) / max(1, bust.width), (size * 0.90) / max(1, bust.height))
    bnw = max(1, int(bust.width * bscale))
    bnh = max(1, int(bust.height * bscale))
    bust_rs = bust.resize((bnw, bnh), Image.Resampling.LANCZOS)
    portrait.alpha_composite(bust_rs, ((size - bnw) // 2, size - bnh))

    # Crisp golden-ivory portrait border
    bdr = ImageDraw.Draw(portrait)
    bdr.rectangle([4, 4, size - 5, size - 5], outline=(255, 244, 214, 200), width=8)
    port_dest = MASTER / "ui" / "portraits" / f"portrait_{char_id}.png"
    port_dest.parent.mkdir(parents=True, exist_ok=True)
    portrait.save(port_dest, "PNG")


def extract_all():
    # 1. SPPG Cutaway Hero Building (16:9 full sheet -> transparent PNG)
    sppg_raw = Image.open(ILLUS / "sppg_cutaway_hq.jpg").convert("RGBA")
    sppg_clean = remove_white_bg_floodfill(sppg_raw, thresh=236, max_chroma=20)
    sppg_final = trim_and_pad(sppg_clean, (1280, 960), pad_ratio=0.02)
    sppg_final.save(MASTER / "environment" / "sppg_building_cutaway.png", "PNG")
    print("[OK] sppg_building_cutaway.png")

    # 2. Buildings, Vehicles & Trees (4x4 sheet)
    slice_grid(
        ILLUS / "sheet_buildings_vehicles.jpg",
        4,
        4,
        [
            # Row 0: SPPG wing, SDN School, SMP School (expansion), Pasar Rakyat
            (0, 0, "environment/room_gudang_pangan.png", (768, 512), False),
            (1, 0, "environment/building_sekolah_indonesia.png", (960, 700), False),
            (2, 0, "environment/room_dapur_utama.png", (768, 512), False),
            (3, 0, "environment/building_pasar_tradisional.png", (896, 720), False),
            # Row 1: MBG Box Van (SW + SE + flipped NW + NE), Blue Supplier Pickup (SW + SE + NW + NE)
            (0, 1, "objects/veh_mobil_mbg_sw.png", (512, 384), False),
            (1, 1, "objects/veh_mobil_mbg_se.png", (512, 384), False),
            (0, 1, "objects/veh_mobil_mbg_nw.png", (512, 384), False),
            (1, 1, "objects/veh_mobil_mbg_ne.png", (512, 384), True),
            (2, 1, "objects/veh_pemasok_sw.png", (512, 384), False),
            (2, 1, "objects/veh_pemasok_nw.png", (512, 384), False),
            (2, 1, "objects/veh_pemasok_se.png", (512, 384), True),
            (2, 1, "objects/veh_pemasok_ne.png", (512, 384), True),
            # Row 2: Rumah Permukiman, Klinik Gizi (Pemorsian expansion), Gudang Biru (Pencucian exp), SPBU/Kantor
            (0, 2, "environment/building_permukiman.png", (896, 720), False),
            (1, 2, "environment/room_pemorsian.png", (768, 512), False),
            (2, 2, "environment/room_pencucian.png", (768, 512), False),
            (3, 2, "environment/room_kantor_pengelola.png", (768, 512), False),
            # Row 3: Tropical Banana & Mango Trees!
            (0, 3, "environment/prop_tree_banana.png", (384, 448), False),
            (1, 3, "environment/prop_tree_mango.png", (384, 448), False),
        ],
    )
    print("[OK] Buildings, Vehicles & Tropical Trees extracted")

    # 3. Kitchen Stainless Equipment (4x4 sheet)
    slice_grid(
        ILLUS / "sheet_equipment.jpg",
        4,
        4,
        [
            (0, 0, "objects/equip_kulkas_freezer.png", (448, 448), False),
            (2, 0, "objects/equip_rak_gudang.png", (448, 448), False),
            (0, 1, "objects/equip_bak_cuci.png", (448, 448), False),
            (1, 1, "objects/equip_meja_stainless.png", (448, 448), False),
            (2, 1, "objects/equip_penanak_nasi.png", (448, 448), False),
            (0, 2, "objects/equip_kompor_industri.png", (448, 448), False),
            (2, 2, "objects/obj_makanan_matang.png", (448, 448), False),
            (3, 2, "objects/equip_troli.png", (448, 448), False),
        ],
    )
    print("[OK] Commercial Stainless Equipment extracted")

    # 4. Ompreng & Indonesian MBG Foods (4x4 sheet) + save food sprites for UI icons!
    slice_grid(
        ILLUS / "sheet_food_ompreng.jpg",
        4,
        4,
        [
            (1, 0, "objects/obj_ompreng_isi.png", (384, 384), False),
            (1, 1, "objects/obj_ompreng_kosong.png", (384, 384), False),
            # Individual authentic Indonesian dishes for market/menu icons!
            (0, 2, "illustrated/food_nasi_bowl.png", (256, 256), False),
            (1, 2, "illustrated/food_ayam_goreng.png", (256, 256), False),
            (2, 2, "illustrated/food_telur_balado.png", (256, 256), False),
            (1, 3, "illustrated/food_sayur_kangkung.png", (256, 256), False),
            (2, 3, "illustrated/food_orek_tempe.png", (256, 256), False),
            (3, 3, "illustrated/food_semangka.png", (256, 256), False),
        ],
    )
    print("[OK] Ompreng & Indonesian Foods extracted")

    # 5. Farm, Raw Ingredients Pallet & Terrain Tiles (2x2 sheet)
    slice_grid(
        ILLUS / "sheet_farm_and_terrain.jpg",
        2,
        2,
        [
            (0, 0, "environment/building_peternakan_kebun.png", (896, 720), False),
            (1, 0, "objects/obj_bahan_pangan.png", (448, 448), False),
        ],
    )
    print("[OK] Farm & Raw Ingredients Pallet extracted")

    # 6. All 12 Indonesian Characters (4x3 sheet -> animated 4-frame strips + bust portraits!)
    char_grid = [
        (0, 0, "kepala_sppg", "#1e3a5f"),
        (1, 0, "ahli_gizi", "#0f5257"),
        (2, 0, "akuntan", "#5c3818"),
        (3, 0, "juru_masak", "#164e63"),
        (0, 1, "petugas_pemorsian", "#065f46"),
        (1, 1, "petugas_pencucian", "#1d4ed8"),
        (2, 1, "sopir", "#0c4a6e"),
        (3, 1, "kurir", "#7c2d12"),
        (0, 2, "pedagang", "#78350f"),
        (1, 2, "petani", "#14532d"),
        (2, 2, "guru", "#52402b"),
        (3, 2, "siswa", "#991b1b"),
    ]
    csheet = Image.open(ILLUS / "sheet_characters_12.jpg").convert("RGBA")
    cw = csheet.width / 4.0
    ch = csheet.height / 3.0
    for col, row, cid, bg in char_grid:
        cell = csheet.crop((int(col * cw), int(row * ch), int((col + 1) * cw), int((row + 1) * ch)))
        clean = remove_white_bg_floodfill(cell, thresh=234, max_chroma=22)
        make_character_anim_and_portrait(clean, cid, bg)
    print("[OK] All 12 Indonesian Character animated sheets + illustrated portraits generated!")


if __name__ == "__main__":
    extract_all()
