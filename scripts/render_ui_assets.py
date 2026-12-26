#!/usr/bin/env python3
"""
Generate high-craft mobile UI master assets for SPPG Simulator: Dapur MBG:
- Logo game (logo_game.png)
- Android App Icon (app_icon.png 1024x1024)
- Loading Screen (loading_screen.png 1280x720 using concept_sppg_cutaway.jpg)
- Navigation, Equipment, Ingredient, Worker Status, Achievement icons (128x128)
- 9-slice panel plate & glossy mobile button plates
"""
import math
import os
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
MASTER = ROOT / "assets_master"
UI_DIR = MASTER / "ui"
ICON_DIR = UI_DIR / "icons"
ICON_DIR.mkdir(parents=True, exist_ok=True)


def get_font(size: int, bold: bool = True):
    candidates = [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
    ]
    for c in candidates:
        if os.path.exists(c):
            return ImageFont.truetype(c, size)
    return ImageFont.load_default()


def rounded_plate(size, top_rgb, bot_rgb, border_rgb, radius=24):
    w, h = size
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    grad = Image.new("RGBA", (w, h))
    gdraw = ImageDraw.Draw(grad)
    for y in range(h):
        t = y / max(1, h - 1)
        r = int(top_rgb[0] * (1 - t) + bot_rgb[0] * t)
        g = int(top_rgb[1] * (1 - t) + bot_rgb[1] * t)
        b = int(top_rgb[2] * (1 - t) + bot_rgb[2] * t)
        gdraw.line([(0, y), (w, y)], fill=(r, g, b, 255))

    mask = Image.new("L", (w, h), 0)
    mdraw = ImageDraw.Draw(mask)
    mdraw.rounded_rectangle([4, 4, w - 5, h - 5], radius=radius, fill=255)
    img.paste(grad, (0, 0), mask)

    # Top gloss highlight
    gloss = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    gl_d = ImageDraw.Draw(gloss)
    gl_d.rounded_rectangle([10, 8, w - 11, int(h * 0.48)], radius=max(8, radius - 6), fill=(255, 255, 255, 42))
    img = Image.alpha_composite(img, gloss)

    draw = ImageDraw.Draw(img)
    draw.rounded_rectangle([4, 4, w - 5, h - 5], radius=radius, outline=border_rgb + (245,), width=4)
    return img


def composite_3d_icon(src_path: Path, out_path: Path, top_rgb, bot_rgb, border_rgb):
    plate = rounded_plate((128, 128), top_rgb, bot_rgb, border_rgb, radius=26)
    if src_path.exists():
        spr = Image.open(src_path).convert("RGBA")
        bbox = spr.getbbox()
        if bbox:
            spr = spr.crop(bbox)
        spr.thumbnail((96, 96), Image.Resampling.LANCZOS)
        ox = (128 - spr.width) // 2
        oy = (128 - spr.height) // 2
        # Soft drop shadow behind 3D sprite
        sh = Image.new("RGBA", spr.size, (0, 0, 0, 120))
        sh_mask = spr.split()[3].filter(ImageFilter.GaussianBlur(3))
        plate.paste(sh, (ox + 2, oy + 4), sh_mask)
        plate.alpha_composite(spr, (ox, oy))
    plate.save(out_path)


def draw_illustrated_icon(out_path: Path, top_rgb, bot_rgb, border_rgb, draw_fn):
    plate = rounded_plate((128, 128), top_rgb, bot_rgb, border_rgb, radius=26)
    d = ImageDraw.Draw(plate)
    draw_fn(d)
    plate.save(out_path)


def generate_icons():
    # 1. Equipment icons derived directly from our 3D PBR renders!
    equip_map = [
        ("icon_kompor", "objects/equip_kompor_industri.png", (30, 58, 95), (15, 23, 42), (56, 189, 248)),
        ("icon_penanak", "objects/equip_penanak_nasi.png", (30, 58, 95), (15, 23, 42), (56, 189, 248)),
        ("icon_meja", "objects/equip_meja_stainless.png", (30, 58, 95), (15, 23, 42), (56, 189, 248)),
        ("icon_kulkas", "objects/equip_kulkas_freezer.png", (20, 75, 110), (12, 32, 58), (125, 211, 252)),
        ("icon_troli", "objects/equip_troli.png", (30, 58, 95), (15, 23, 42), (56, 189, 248)),
        ("icon_rak", "objects/equip_rak_gudang.png", (60, 48, 32), (28, 22, 16), (251, 191, 36)),
        ("icon_ompreng", "objects/obj_ompreng_isi.png", (16, 85, 65), (8, 42, 34), (52, 211, 153)),
        ("icon_mobil_mbg", "objects/veh_mobil_mbg_se.png", (22, 78, 130), (12, 36, 68), (56, 189, 248)),
    ]
    for name, rel, c1, c2, bd in equip_map:
        composite_3d_icon(MASTER / rel, ICON_DIR / f"{name}.png", c1, c2, bd)

    # 2. Navigation icons (composited 3D + crisp mobile glyphs)
    nav_3d = [
        ("nav_dapur", "environment/room_dapur_utama.png", (22, 101, 154), (12, 46, 82), (96, 165, 250)),
        ("nav_pasar", "environment/building_pasar_tradisional.png", (180, 83, 9), (92, 40, 8), (251, 191, 36)),
        ("nav_menu", "objects/obj_ompreng_isi.png", (15, 118, 110), (8, 56, 54), (45, 212, 191)),
        ("nav_pekerja", "ui/portraits/portrait_juru_masak.png", (37, 99, 235), (23, 42, 95), (147, 197, 253)),
        ("nav_distribusi", "objects/veh_mobil_mbg_se.png", (21, 128, 61), (10, 62, 32), (74, 222, 128)),
        ("nav_gudang", "objects/equip_rak_gudang.png", (120, 65, 25), (62, 32, 14), (253, 186, 116)),
        ("nav_pengembangan", "environment/sppg_building_cutaway.png", (109, 40, 217), (52, 20, 110), (196, 181, 253)),
    ]
    for name, rel, c1, c2, bd in nav_3d:
        composite_3d_icon(MASTER / rel, ICON_DIR / f"{name}.png", c1, c2, bd)

    # Additional crisp illustrated navigation icons
    def draw_lainnya(d):
        for r in range(2):
            for c in range(2):
                x0, y0 = 32 + c * 36, 32 + r * 36
                d.rounded_rectangle([x0, y0, x0 + 28, y0 + 28], radius=7, fill=(241, 245, 249), outline=(148, 163, 184), width=2)
    draw_illustrated_icon(ICON_DIR / "nav_lainnya.png", (51, 65, 85), (24, 32, 48), (148, 163, 184), draw_lainnya)

    def draw_keuangan(d):
        d.ellipse([26, 26, 102, 102], fill=(245, 158, 11), outline=(254, 240, 138), width=5)
        d.ellipse([36, 36, 92, 92], fill=(217, 119, 6), outline=(253, 224, 71), width=2)
        f = get_font(38, True)
        d.text((64, 64), "Rp", fill=(255, 251, 235), font=f, anchor="mm")
    draw_illustrated_icon(ICON_DIR / "nav_keuangan.png", (146, 64, 14), (69, 26, 3), (251, 191, 36), draw_keuangan)

    def draw_pengawasan(d):
        pts = [(64, 22), (100, 36), (96, 76), (64, 106), (32, 76), (28, 36)]
        d.polygon(pts, fill=(16, 185, 129), outline=(209, 250, 229))
        d.line([(46, 64), (58, 78), (84, 48)], fill=(255, 255, 255), width=8, joint="curve")
    draw_illustrated_icon(ICON_DIR / "nav_pengawasan.png", (6, 95, 70), (4, 47, 36), (52, 211, 153), draw_pengawasan)

    def draw_pengaturan(d):
        cx, cy = 64, 64
        for a in range(0, 360, 45):
            rad = math.radians(a)
            x = cx + math.cos(rad) * 34
            y = cy + math.sin(rad) * 34
            d.ellipse([x - 10, y - 10, x + 10, y + 10], fill=(226, 232, 240))
        d.ellipse([34, 34, 94, 94], fill=(226, 232, 240), outline=(100, 116, 139), width=4)
        d.ellipse([48, 48, 80, 80], fill=(30, 41, 59))
    draw_illustrated_icon(ICON_DIR / "nav_pengaturan.png", (71, 85, 105), (30, 41, 59), (148, 163, 184), draw_pengaturan)

    # 3. Ingredient icons (composited directly from our gorgeous illustrated Indonesian food & ingredient sprites!)
    food_illus = [
        ("food_beras", "illustrated/food_nasi_bowl.png", (110, 84, 52), (55, 40, 24), (245, 222, 179)),
        ("food_ayam", "illustrated/food_ayam_goreng.png", (140, 54, 18), (68, 24, 10), (251, 146, 60)),
        ("food_telur", "illustrated/food_telur_balado.png", (120, 62, 34), (58, 28, 16), (253, 224, 171)),
        ("food_sayur", "illustrated/food_sayur_kangkung.png", (20, 96, 50), (10, 48, 26), (74, 222, 128)),
        ("food_tahu_tempe", "illustrated/food_orek_tempe.png", (133, 72, 24), (64, 34, 10), (253, 224, 71)),
        ("food_buah", "illustrated/food_semangka.png", (154, 42, 32), (76, 20, 14), (251, 146, 60)),
        ("food_bumbu", "objects/obj_bahan_pangan.png", (127, 45, 29), (64, 22, 16), (248, 163, 113)),
    ]
    for name, rel, c1, c2, bd in food_illus:
        composite_3d_icon(MASTER / rel, ICON_DIR / f"{name}.png", c1, c2, bd)

    def draw_susu(d):
        d.polygon([(44, 24), (84, 24), (92, 42), (36, 42)], fill=(56, 189, 248), outline=(12, 74, 110))
        d.rectangle([36, 42, 92, 102], fill=(248, 250, 252), outline=(14, 116, 144), width=3)
        d.rectangle([38, 62, 90, 84], fill=(14, 165, 233))
    draw_illustrated_icon(ICON_DIR / "food_susu.png", (12, 94, 148), (8, 47, 73), (125, 211, 252), draw_susu)

    # 4. Worker Status & Achievement icons (8)
    def draw_star(d, color, outline):
        pts = []
        for i in range(10):
            r = 38 if i % 2 == 0 else 17
            a = math.radians(-90 + i * 36)
            pts.append((64 + math.cos(a) * r, 64 + math.sin(a) * r))
        d.polygon(pts, fill=color, outline=outline)

    draw_illustrated_icon(ICON_DIR / "status_aktif.png", (16, 120, 70), (8, 58, 36), (74, 222, 128),
                          lambda d: (d.ellipse([30, 30, 98, 98], fill=(34, 197, 94)), d.line([(46, 64), (58, 78), (84, 48)], fill=(255, 255, 255), width=8)))
    draw_illustrated_icon(ICON_DIR / "status_lelah.png", (161, 98, 7), (78, 46, 6), (250, 204, 21),
                          lambda d: (d.ellipse([30, 30, 98, 98], fill=(245, 158, 11)), d.rectangle([58, 42, 70, 72], fill=(255, 255, 255)), d.ellipse([58, 78, 70, 90], fill=(255, 255, 255))))
    draw_illustrated_icon(ICON_DIR / "status_sakit.png", (153, 27, 27), (76, 14, 14), (248, 113, 113),
                          lambda d: (d.rounded_rectangle([54, 26, 74, 102], radius=6, fill=(255, 255, 255)), d.rounded_rectangle([26, 54, 102, 74], radius=6, fill=(255, 255, 255))))
    draw_illustrated_icon(ICON_DIR / "status_higienis.png", (13, 116, 144), (8, 56, 74), (56, 189, 248),
                          lambda d: (d.polygon([(64, 22), (96, 66), (86, 92), (64, 104), (42, 92), (32, 66)], fill=(125, 211, 252), outline=(255, 255, 255))))
    draw_illustrated_icon(ICON_DIR / "ach_bintang.png", (161, 98, 7), (72, 38, 4), (253, 224, 71),
                          lambda d: draw_star(d, (250, 204, 21), (255, 251, 235)))
    draw_illustrated_icon(ICON_DIR / "ach_higienis.png", (6, 95, 70), (4, 47, 36), (52, 211, 153),
                          lambda d: (d.rounded_rectangle([28, 24, 100, 104], radius=12, fill=(236, 253, 245), outline=(16, 185, 129), width=4),
                                     d.line([(42, 46), (86, 46)], fill=(15, 118, 110), width=5),
                                     d.line([(42, 62), (76, 62)], fill=(15, 118, 110), width=5),
                                     d.ellipse([68, 72, 92, 96], fill=(245, 158, 11))))
    draw_illustrated_icon(ICON_DIR / "ach_skala.png", (124, 58, 237), (59, 24, 120), (196, 181, 253),
                          lambda d: (d.polygon([(36, 30), (92, 30), (84, 72), (44, 72)], fill=(250, 204, 21), outline=(254, 240, 138)),
                                     d.rectangle([58, 72, 70, 92], fill=(234, 179, 8)),
                                     d.rounded_rectangle([40, 90, 88, 104], radius=4, fill=(217, 119, 6))))
    draw_illustrated_icon(ICON_DIR / "ach_perisai.png", (29, 78, 216), (15, 36, 104), (147, 197, 253),
                          lambda d: (d.polygon([(64, 20), (102, 36), (96, 78), (64, 106), (32, 78), (26, 36)], fill=(59, 130, 246), outline=(219, 234, 254)),
                                     draw_star(d, (250, 204, 21), (255, 255, 255))))


def generate_logo_and_brand():
    # 1. Game Logo (1024x380)
    w, h = 1024, 380
    logo = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(logo)

    # Ribbon banner plate
    d.rounded_rectangle([64, 54, w - 64, h - 54], radius=46, fill=(11, 25, 48, 242), outline=(245, 158, 11, 255), width=8)
    d.rounded_rectangle([80, 70, w - 80, h - 70], radius=36, outline=(56, 189, 248, 180), width=3)

    # Embed 3D ompreng badge on left side of logo
    ompreng_path = MASTER / "objects" / "obj_ompreng_isi.png"
    if ompreng_path.exists():
        om = Image.open(ompreng_path).convert("RGBA")
        bbox = om.getbbox()
        if bbox:
            om = om.crop(bbox)
        om.thumbnail((190, 190), Image.Resampling.LANCZOS)
        d.ellipse([96, 94, 290, 288], fill=(16, 85, 65, 240), outline=(250, 204, 21, 255), width=6)
        logo.alpha_composite(om, (193 - om.width // 2, 191 - om.height // 2))

    # Crisp typography with drop shadow (fitted cleanly inside banner)
    f_title = get_font(58, True)
    f_sub = get_font(42, True)
    f_tag = get_font(21, False)

    d.text((324, 114), "SPPG SIMULATOR", fill=(0, 0, 0, 180), font=f_title)
    d.text((320, 110), "SPPG SIMULATOR", fill=(255, 251, 235, 255), font=f_title)
    d.text((324, 188), "DAPUR MBG", fill=(0, 0, 0, 180), font=f_sub)
    d.text((320, 184), "DAPUR MBG", fill=(56, 189, 248, 255), font=f_sub)
    d.rounded_rectangle([320, 248, 900, 290], radius=16, fill=(22, 163, 74, 225))
    d.text((610, 269), "MANAJEMEN DAPUR GIZI  •  EDISI ANDROID", fill=(255, 255, 255, 255), font=f_tag, anchor="mm")
    logo.save(UI_DIR / "logo_game.png")

    # 2. Android App Icon (1024x1024)
    icon = rounded_plate((1024, 1024), (14, 116, 184), (12, 46, 88), (245, 158, 11), radius=210)
    idraw = ImageDraw.Draw(icon)
    # Sunburst circle behind building
    idraw.ellipse([130, 120, 894, 884], fill=(254, 243, 199, 36), outline=(253, 224, 71, 140), width=10)
    sppg_path = MASTER / "environment" / "sppg_building_cutaway.png"
    if sppg_path.exists():
        b = Image.open(sppg_path).convert("RGBA")
        bbox = b.getbbox()
        if bbox:
            b = b.crop(bbox)
        b.thumbnail((760, 560), Image.Resampling.LANCZOS)
        icon.alpha_composite(b, ((1024 - b.width) // 2, 165))
    # Bottom ribbon badge "MBG"
    idraw.rounded_rectangle([180, 730, 844, 896], radius=46, fill=(15, 23, 42, 245), outline=(245, 158, 11, 255), width=10)
    idraw.text((512, 790), "DAPUR MBG", fill=(255, 251, 235), font=get_font(78, True), anchor="mm")
    idraw.text((512, 856), "SPPG SIMULATOR", fill=(56, 189, 248), font=get_font(34, True), anchor="mm")
    icon.save(UI_DIR / "app_icon.png")

    # 3. Loading Screen & Main Menu Hero Backdrop (1280x720) using concept_sppg_cutaway.jpg!
    concept_path = MASTER / "concept" / "concept_sppg_cutaway.jpg"
    if concept_path.exists():
        hero = Image.open(concept_path).convert("RGBA").resize((1280, 720), Image.Resampling.LANCZOS)
        # Save clean text-free warm hero backdrop for Main Menu!
        menu_ov = Image.new("RGBA", (1280, 720), (0, 0, 0, 0))
        md = ImageDraw.Draw(menu_ov)
        for y in range(0, 720):
            # gentle warm cinematic edge vignette
            edge = abs((y - 360) / 360.0) ** 2
            md.line([(0, y), (1280, y)], fill=(12, 20, 34, int(edge * 110)))
        Image.alpha_composite(hero, menu_ov).convert("RGB").save(UI_DIR / "main_menu_bg.png")
        bg = hero.copy()
    else:
        bg = Image.open(UI_DIR / "main_menu_bg.png").convert("RGBA").resize((1280, 720), Image.Resampling.LANCZOS)
    # Cinematic bottom vignette for crisp loading bar readability
    overlay = Image.new("RGBA", (1280, 720), (0, 0, 0, 0))
    od = ImageDraw.Draw(overlay)
    for y in range(420, 720):
        a = int(((y - 420) / 300) * 215)
        od.line([(0, y), (1280, y)], fill=(10, 18, 32, a))
    bg = Image.alpha_composite(bg, overlay)
    logo_sm = logo.resize((680, 252), Image.Resampling.LANCZOS)
    bg.alpha_composite(logo_sm, (300, 415))
    bg.convert("RGB").save(UI_DIR / "loading_screen.png")

    # 4. Panel frame & Button plates
    panel = rounded_plate((320, 220), (18, 28, 46), (11, 18, 32), (56, 189, 248), radius=24)
    panel.save(UI_DIR / "panel_frame.png")
    btn1 = rounded_plate((260, 72), (22, 163, 74), (15, 118, 56), (134, 239, 172), radius=18)
    btn1.save(UI_DIR / "btn_primary.png")
    btn2 = rounded_plate((260, 72), (30, 64, 118), (15, 34, 68), (96, 165, 250), radius=18)
    btn2.save(UI_DIR / "btn_secondary.png")


if __name__ == "__main__":
    generate_icons()
    generate_logo_and_brand()
    print("All UI master assets generated in", UI_DIR)
