# Gives sleeping dragons what makes their kind special and what their sleeping picture was painted without: mushroom cap,
# water lily, pearls, leaf, fern, stripes on the tail. All of it is cut from the standing or sitting picture of the same dragon.
# Changes the cell "sleep" of public/art/dragons/<species>.webp and its box in src/data/dragonArt.js.
# Run by hand after cut-dragons.py: python scripts/paint-asleep.py [species ...]
# The first run keeps the sleeping picture as it was in scripts/asleep/; every run starts from there. After cutting a
# species anew delete its file there.
import json, re, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi

ROOT = Path(__file__).resolve().parent.parent
CELL, FINE = 448, 4  # px of a cell; masks and turned pieces are made this much finer
PLACES = {'stand': (0, 0), 'sit': (2, 0), 'sleep': (0, 1)}

def cell(sheet, name):
    x, y = PLACES[name]
    return sheet.crop((x * CELL, y * CELL, (x + 1) * CELL, (y + 1) * CELL))

def inside(outline):
    mask = Image.new('L', (CELL * FINE, CELL * FINE))
    ImageDraw.Draw(mask).polygon([(x * FINE, y * FINE) for x, y in outline], fill=255)
    return mask.resize((CELL, CELL), Image.BOX)

def cut(picture, outline):
    piece = np.asarray(picture).copy()
    piece[..., 3] = (piece[..., 3] * (np.asarray(inside(outline)) / 255.0)).astype(np.uint8)
    return Image.fromarray(piece)

def laid(piece, hold, at, turn=0, size=1):
    """The piece moved so that its point `hold` comes to `at`, turned clockwise by `turn` degrees around it."""
    a = np.radians(turn)
    cos, sin = np.cos(a) / size, np.sin(a) / size
    way = (cos, sin, hold[0] - cos * at[0] - sin * at[1], -sin, cos, hold[1] + sin * at[0] - cos * at[1])
    flat = np.asarray(piece).astype(np.float32)
    flat[..., :3] *= flat[..., 3:] / 255  # or the empty places bleed into the rim
    layers = [Image.fromarray(flat[..., k]).transform((CELL, CELL), Image.AFFINE, way, Image.BICUBIC) for k in range(4)]
    out = np.dstack([np.asarray(layer) for layer in layers]).clip(0, 255)
    out[..., :3] = (out[..., :3] * 255 / np.maximum(out[..., 3:], 1)).clip(0, 255)
    return Image.fromarray(out.astype(np.uint8))

def cap(sheet, asleep):
    outline = [(170, 246), (222, 243), (221, 224), (230, 208), (246, 197), (264, 191), (290, 184), (309, 179), (324, 184), (340, 197), (356, 202), (356, 120), (170, 120)]
    hat = cut(cell(sheet, 'sit'), outline)
    rim = Image.new('L', (CELL * FINE, CELL * FINE))
    ImageDraw.Draw(rim).line([(x * FINE, y * FINE) for x, y in [(190, 241.5), *outline[1:9], (337, 194.5)]], fill=255, width=int(2.6 * FINE), joint='curve')
    hat.paste((22, 14, 18, 255), (0, 0), rim.resize((CELL, CELL), Image.BOX))  # the line that closes the cap below
    hat = laid(hat, (285, 220), (348, 341), 6, 1.06)
    picture = np.asarray(asleep).copy()
    horns = np.asarray(inside([(282, 290), (282, 225), (404, 225), (404, 296), (380, 290)])) > 127
    picture[horns & (np.asarray(hat)[..., 3] < 250), 3] = 0
    asleep = Image.fromarray(picture)
    asleep.alpha_composite(hat)
    return asleep

def lily(sheet, asleep):
    outline = [(55, 60), (190, 60), (190, 140), (150, 147), (129, 141), (110, 138), (104, 146), (85, 162), (55, 162)]
    asleep.alpha_composite(laid(cut(cell(sheet, 'stand'), outline), (118, 139), (62, 337), -6, 0.72))
    return asleep

def leaf(sheet, asleep):
    outline = [(55, 65), (130, 65), (130, 130), (119, 141), (110, 145), (98, 146), (70, 140)]
    asleep.alpha_composite(laid(cut(cell(sheet, 'stand'), outline), (110, 142), (47, 327), 14, 0.84))
    return asleep

def fern(sheet, asleep):
    outline = [(70, 70), (170, 70), (170, 150), (140, 150), (119, 139), (106, 141), (108, 150), (70, 150)]
    asleep.alpha_composite(laid(cut(cell(sheet, 'stand'), outline), (112, 136), (52, 326), 0, 0.72))
    return asleep

def pearls(sheet, asleep):
    picture = np.asarray(asleep).copy()
    picture[np.asarray(inside([(236, 250), (252.5, 250), (252, 262), (250, 272), (249, 278), (236, 274)])) > 127, 3] = 0  # a scrap behind the horn
    asleep = Image.fromarray(picture)
    x, y, r = 283.5, 311, 8.6
    around = [(x + r * np.cos(a), y + r * np.sin(a)) for a in np.linspace(0, 2 * np.pi, 40)]
    one = cut(cell(sheet, 'sit'), around)
    for at in ((280, 327), (272, 340), (270, 355), (276, 369)): asleep.alpha_composite(laid(one, (x, y), at, 0, 0.98))
    return asleep

def stripes(sheet, asleep):
    corners = np.array([(98, 335), (75, 345), (50, 352), (29, 364), (23, 380), (38, 392), (60, 393), (76, 384), (73, 374), (60, 371)], float)
    steps = np.r_[0, np.cumsum(np.linalg.norm(np.diff(corners, axis=0), axis=1))]
    along = np.arange(0, steps[-1], 0.5)
    line = np.column_stack([ndi.gaussian_filter1d(np.interp(along, steps, corners[:, k]), 8, mode='nearest') for k in (0, 1)])
    ys, xs = np.mgrid[250:420, 0:130]
    away = np.linalg.norm(np.stack([xs, ys], -1)[:, :, None] - line, axis=3)
    near = away.argmin(2)
    side = away.min(2)
    # bands with a tip in the middle, as on the standing dragon's tail; from the skin's light and shade, so the ink stays
    band = np.clip(4 * (np.sin((near * 0.5 + side * 0.45) * 2 * np.pi / 21) + 0.05), 0, 1) * np.clip((near * 0.5 - 11) / 2, 0, 1) * (side < 17) * ~((xs > 82) & (ys > 348))
    band = ndi.gaussian_filter(band, 0.8)
    picture = np.asarray(asleep).astype(np.float32).copy()
    skin = picture[250:420, 0:130, :3]
    orange = np.clip((skin[..., 0] - skin[..., 2] - 60) / 60, 0, 1) * band
    yellow = np.array([252, 208, 96]) * np.clip(skin[..., :1] / 226, 0, 1.02)
    picture[250:420, 0:130, :3] = skin + (yellow - skin) * orange[..., None]
    return Image.fromarray(picture.clip(0, 255).astype(np.uint8))

SPECIAL = {'pilzhuetchen': cap, 'seerosenschweif': lily, 'perlenauge': pearls, 'blattwedel': leaf, 'farnfluegel': fern, 'flackerschweif': stripes}

if __name__ == '__main__':
    data = ROOT / 'src/data/dragonArt.js'
    text = data.read_bytes().decode('utf8')
    for species in sys.argv[1:] or SPECIAL:
        path, kept = ROOT / f'public/art/dragons/{species}.webp', ROOT / f'scripts/asleep/{species}.webp'
        sheet = Image.open(path).convert('RGBA')
        if not kept.exists(): cell(sheet, 'sleep').save(kept, lossless=True)
        picture = SPECIAL[species](sheet, Image.open(kept).convert('RGBA'))
        x, y = PLACES['sleep']
        sheet.paste(picture, (x * CELL, y * CELL))
        sheet.save(path, quality=84, alpha_quality=90, method=6)
        solid = np.asarray(picture)[..., 3] > 8
        rows, columns = np.flatnonzero(solid.any(1)), np.flatnonzero(solid.any(0))
        box = [round(float(v) / CELL, 3) for v in (columns[0], rows[0], columns[-1] + 1, rows[-1] + 1)]
        text, count = re.subn(rf'("{species}": .*?"sleep": )\[[^\]]*\]', lambda m: m[1] + json.dumps(box), text)
        assert count == 1, species
        print(species, box, path.stat().st_size)
    data.write_bytes(text.encode('utf8'))
