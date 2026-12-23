# Gives the lying and sitting dragons what their pictures were painted without: folded wings, and what makes a kind
# special (mushroom cap, water lily, pearls, leaf, fern, stripes on the tail). All of it is cut from other pictures of the
# same dragon; the wing is the part public/art/dragons/rig/ has. Changes the cells "sleep", "sit" and "hungry" of
# public/art/dragons/<species>.webp and their boxes in src/data/dragonArt.js.
# Run by hand after cut-dragons.py and cut-rig.py: python scripts/paint-asleep.py [species ...]
# The first run keeps each picture as it was in scripts/asleep/ (<species>.webp asleep, <species>-<cell>.webp); every run
# starts from there. After cutting a species anew delete its files there.
# Do not run match-poses.py after this: it works points out from the boxes, and those include the wings now.
import json, re, sys
from multiprocessing import Pool
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi

ROOT = Path(__file__).resolve().parent.parent
CELL, FINE = 448, 4  # px of a cell; masks and turned pieces are made this much finer
PLACES = {'stand': (0, 0), 'sit': (2, 0), 'sleep': (0, 1), 'hungry': (1, 1)}
STAND_HEIGHT = 0.80  # as in cut-dragons.py

def cell(sheet, name):
    x, y = PLACES[name]
    return sheet.crop((x * CELL, y * CELL, (x + 1) * CELL, (y + 1) * CELL))

def inside(outline, size=(CELL, CELL)):
    mask = Image.new('L', (size[0] * FINE, size[1] * FINE))
    ImageDraw.Draw(mask).polygon([(x * FINE, y * FINE) for x, y in outline], fill=255)
    return mask.resize(size, Image.BOX)

def cut(picture, outline):
    piece = np.asarray(picture).copy()
    piece[..., 3] = (piece[..., 3] * (np.asarray(inside(outline, picture.size)) / 255.0)).astype(np.uint8)
    return Image.fromarray(piece)

def laid(piece, hold, at, turn=0, size=1, high=1, onto=(CELL, CELL)):
    """The piece moved so that its point `hold` comes to `at`, turned clockwise by `turn` degrees around it; high: how much
    of its own height it keeps."""
    a = np.radians(turn)
    back = np.array([[np.cos(a), np.sin(a)], [-np.sin(a) / high, np.cos(a) / high]]) / size
    shift = np.array(hold) - back @ np.array(at)
    way = (*back[0], shift[0], *back[1], shift[1])
    flat = np.asarray(piece).astype(np.float32)
    flat[..., :3] *= flat[..., 3:] / 255  # or the empty places bleed into the rim
    layers = [Image.fromarray(flat[..., k]).transform(onto, Image.AFFINE, way, Image.BICUBIC) for k in range(4)]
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

def sitting_leaf(sheet, sitting):
    outline = [(55, 65), (130, 65), (130, 130), (119, 141), (110, 145), (98, 146), (70, 140)]
    sitting.alpha_composite(laid(cut(cell(sheet, 'stand'), outline), (110, 142), (203, 400), 112, 0.72))
    return sitting

def sitting_lily(sheet, sitting):
    outline = [(55, 60), (190, 60), (190, 140), (150, 147), (129, 141), (110, 138), (104, 146), (85, 162), (55, 162)]
    sitting.alpha_composite(laid(cut(cell(sheet, 'stand'), outline), (118, 139), (112, 366), -4, 0.72))
    return sitting

SPECIAL = {
    ('pilzhuetchen', 'sleep'): cap, ('seerosenschweif', 'sleep'): lily, ('perlenauge', 'sleep'): pearls, ('blattwedel', 'sleep'): leaf,
    ('farnfluegel', 'sleep'): fern, ('flackerschweif', 'sleep'): stripes, ('blattwedel', 'sit'): sitting_leaf, ('seerosenschweif', 'sit'): sitting_lily,
}
# scraps of the paintings that are taken away first
SCRAPS = {('perlenauge', 'sleep'): [(236, 250), (252.5, 250), (252, 262), (250, 272), (249, 278), (236, 274)]}
# where a wing starts, seen from the nape (dragonPoints.js); then its turn, its size and how much of its height stays
WINGS = {'sleep': ((-14, 12), -14, 0.92, 0.82), 'sit': ((-24, 14), 0, 0.78, 1), 'hungry': ((-18, 10), 0, 0.78, 1)}
# these were painted without wings; asleep nobody has any
WINGLESS = {'sit': ['pilzhuetchen', 'schneeflitz'], 'hungry': ['felsenpurzel', 'flackerschweif', 'funkenfloh', 'glitzerfirn', 'schneeflitz', 'wellenwusel']}

def tidy(picture, outline):
    pixels = np.asarray(picture).copy()
    pixels[np.asarray(inside(outline, picture.size)) > 127, 3] = 0
    return Image.fromarray(pixels)

def mended(wing):
    """The wing without the fine holes some have in their skin: filled with the colour beside them."""
    pixels = np.asarray(wing).copy()
    solid = pixels[..., 3] > 200
    holes = ndi.binary_fill_holes(ndi.binary_closing(np.pad(solid, 4), iterations=2))[4:-4, 4:-4] & ~solid
    near = ndi.distance_transform_edt(~ndi.binary_erosion(solid), return_distances=False, return_indices=True)
    pixels[holes] = pixels[tuple(near)][holes]
    return Image.fromarray(pixels)

def winged(species, name, picture):
    rig = json.loads((ROOT / f'public/art/dragons/rig/{species}.json').read_text('utf8'))
    part, joint, whole = rig['parts']['wing'], rig['joints']['wing'], rig['box']
    (x, y, w, h), at, size = part['from'], part['at'], part['size']
    wing = Image.open(ROOT / f'public/art/dragons/rig/{species}.webp').convert('RGBA').crop((x, y, x + w, y + h))
    points = (ROOT / 'src/data/dragonPoints.js').read_text('utf8')
    nape = re.search(rf'\b{species}: \{{.*?\b{name}: \{{.*?nape: \[([\d.]+), ([\d.]+)\]', points, re.S)
    (dx, dy), turn, scale, high = WINGS[name]
    hold = [(joint[k] - at[k]) * (w, h)[k] / size[k] for k in (0, 1)]
    scale *= STAND_HEIGHT * CELL / (whole[3] - whole[1]) * size[0] / w
    picture.alpha_composite(laid(mended(wing), hold, (float(nape[1]) * CELL + dx, float(nape[2]) * CELL + dy), turn, scale, high))
    return picture

def paint(species):
    path = ROOT / f'public/art/dragons/{species}.webp'
    sheet, boxes = Image.open(path).convert('RGBA'), {}
    for name in ('sleep', 'sit', 'hungry'):
        wings, special = name == 'sleep' or species in WINGLESS[name], SPECIAL.get((species, name))
        if not wings and not special: continue
        kept = ROOT / 'scripts/asleep' / (f'{species}.webp' if name == 'sleep' else f'{species}-{name}.webp')
        if not kept.exists(): cell(sheet, name).save(kept, quality=95, method=6)
        picture = Image.open(kept).convert('RGBA')
        if (species, name) in SCRAPS: picture = tidy(picture, SCRAPS[species, name])
        if wings: picture = winged(species, name, picture)
        if special: picture = special(sheet, picture)
        x, y = PLACES[name]
        sheet.paste(picture, (x * CELL, y * CELL))
        # the game sets a dragon on the ground and centres it by its box: the middle and the bottom stay those of the bare figure
        left, _, right, bottom = Image.open(kept).getchannel('A').point(lambda a: 255 * (a > 8)).getbbox()
        new_left, top, new_right, _ = picture.getchannel('A').point(lambda a: 255 * (a > 8)).getbbox()
        wider = max(left - new_left, new_right - right, 0)
        boxes[name] = [round(v / CELL, 3) for v in (left - wider, top, right + wider, bottom)]
    sheet.save(path, quality=84, alpha_quality=90, method=6)
    return species, boxes, path.stat().st_size

if __name__ == '__main__':
    data = ROOT / 'src/data/dragonArt.js'
    text = data.read_bytes().decode('utf8')
    with Pool(4) as pool:
        for species, boxes, size in pool.imap(paint, sys.argv[1:] or sorted(path.stem for path in (ROOT / 'public/art/dragons').glob('*.webp'))):
            for name, box in boxes.items():
                text, count = re.subn(rf'("{species}": .*?"{name}": )\[[^\]]*\]', lambda m: m[1] + json.dumps(box), text)
                assert count == 1, species
            print(species, size)
    data.write_bytes(text.encode('utf8'))
