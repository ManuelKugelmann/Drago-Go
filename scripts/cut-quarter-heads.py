"""Cuts the heads that look at the child half from the side:
python scripts/cut-quarter-heads.py <folder of the raw pictures, quarter-<species>-cut.png> [species ...]   -> public/art/dragons/quarter/<species>.webp, the same without its horns in quarter/bare/, src/data/dragonQuarterHeads.js
Run by hand. Measured by hand in scripts/quarter-heads.json, px of the raw picture (1024 x 1024):
eyes: middle and half the size, with the painted line; skull: its middle, crown, chin, and how wide it is; jaw: the line from the throat below the chin and up to the nape, all below it is taken away and
the line is drawn anew, thinner towards the nape; mouth: just under the painted one, from left to right; crown: the line of the skull from the far brow to the nape, and goes: the outlines of its horns, as in bare-heads.py (none: it keeps its horns); lean: radians the head is turned forward; away: scraps that do not belong to it; from: the name of the raw picture, if it is another.
"""
import json
import os
import sys
from importlib.machinery import SourceFileLoader
from multiprocessing import Pool
from pathlib import Path
import cv2
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

ROOT = Path(__file__).resolve().parent.parent
heads = SourceFileLoader('cut_heads', str(ROOT / 'scripts/cut-heads.py')).load_module()
bare_heads = SourceFileLoader('bare_heads', str(ROOT / 'scripts/bare-heads.py')).load_module()
IN_CELL = 132  # px a skull is high in a cell of the sheet, for which the numbers of bare-heads.py are made
RAW, SIDE, MARGIN, FINE = 1024, heads.SIDE, 10, 2
OUTLINE = 7  # how wide the painted outline of a face is, px of the raw picture
LINE, THIN = 6.5, 0.35  # half the width of the line of the jaw, px of the raw picture; from this share of its way on it gets thinner
INK = np.array([0.055, 0.05, 0.065])
EVEN, DARK = 10.5, 0.2  # how thick the outline round the head becomes, px of the raw picture; darker than this is outline


def smooth(points):
    """A soft line through its points."""
    way = np.array([points[0], *points, points[-1]], float)
    out = []
    for a, b, c, d in zip(way, way[1:], way[2:], way[3:]):
        for t in np.arange(0, 1, 0.04):
            out.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t ** 2 + (3 * b - a - 3 * c + d) * t ** 3))
    return np.array([*out, points[-1]])


def even(head, wide):
    """The outline round the whole head equally thick, without the steps and lumps it was cut out with. head: colours not multiplied; wide: px."""
    round_of = lambda share: (lambda reach: np.hypot(*np.mgrid[-reach:reach + 1, -reach:reach + 1]) <= reach)(max(1, round(wide * share)))
    solid = cv2.morphologyEx(((head[..., 3] > 0.5) & (head[..., :3].max(2) > DARK)).astype(np.uint8), cv2.MORPH_OPEN, round_of(0.25).astype(np.uint8)) > 0  # without a pale rim outside the line
    label, count = ndi.label(solid)
    solid = ndi.binary_fill_holes(np.isin(label, 1 + np.flatnonzero(ndi.sum(solid, label, range(1, count + 1)) > 2 * wide ** 2)))
    whole = ndi.binary_fill_holes(cv2.morphologyEx(np.pad(solid, 40).astype(np.uint8), cv2.MORPH_CLOSE, round_of(2.6).astype(np.uint8))[40:-40, 40:-40] > 0)  # a brow or an eye may touch the edge
    out, far = (ndi.gaussian_filter((ndi.distance_transform_edt(~one) - ndi.distance_transform_edt(one)).clip(-3 * wide, 3 * wide), wide / 4) for one in (solid, whole))
    most, least = (far - wide * 1.15).clip(-0.5, 0.5), (out - wide * 0.7).clip(-0.5, 0.5)
    line = np.where(out > 0, 0.5 - least, 0) * (1 - head[..., 3])
    alpha = np.minimum(np.maximum(head[..., 3], line), 0.5 - most)
    return np.dstack([head[..., :3] * (1 - line[..., None]) + INK * line[..., None], alpha])


def cut(raw, how):
    jaw = smooth(how['jaw'])
    under = np.zeros((RAW, RAW), np.uint8)
    (rx, ry), (lx, ly) = jaw[0], jaw[-1]
    cv2.fillPoly(under, [np.array([*jaw, (0, ly), (0, RAW), (RAW, RAW), (RAW, ry + 0.25 * (RAW - rx)), (rx, ry)]).round().astype(np.int32)], 1)
    alpha = raw[..., 3] * (1 - ndi.gaussian_filter(under.astype(np.float32), 2.2))
    for scrap in how.get('away', []):
        gone = np.zeros((RAW, RAW), np.float32)
        cv2.fillPoly(gone, [np.array(scrap, np.int32)], 1)
        alpha *= 1 - ndi.gaussian_filter(gone, 0.8)
    label, _ = ndi.label(alpha > 0.25)
    x, y = (int(v) for v in how['eyes'][0][:2])
    alpha *= ndi.gaussian_filter((label == label[y, x]).astype(np.float32), 0.7)
    ink = np.zeros((RAW * FINE, RAW * FINE), np.float32)
    for i, (px, py) in enumerate(jaw):
        at = i / (len(jaw) - 1)
        wide = LINE * min(1, (1 - at) / (1 - THIN))
        if wide > 0.6:
            cv2.circle(ink, (int(px * FINE), int(py * FINE)), max(1, round(wide * FINE)), 1, -1, cv2.LINE_AA)
    ink = cv2.resize(ink, (RAW, RAW), interpolation=cv2.INTER_AREA) * raw[..., 3]
    colour = raw[..., :3] * (1 - ink[..., None]) + INK * ink[..., None]
    return even(np.dstack([colour, np.maximum(alpha, ink)]), EVEN)


def below_line(raw, x, y, wide, high):
    """The eye as measured, but beginning exactly at the upper edge of its painted line: the lid takes that line along."""
    dark, tops = raw[..., :3].max(2) < 0.3, []
    for column in range(int(x - 0.2 * wide), int(x + 0.2 * wide), 3):
        rows = np.arange(int(y - 1.35 * high), int(y - 0.55 * high))
        label, found = ndi.label(dark[rows, column])
        thick = [rows[label == i] for i in range(1, found + 1) if (label == i).sum() >= 9]
        if thick:
            tops.append(thick[0][0])
    top, low = np.median(tops) - 1 if tops else y - high, y + 1.03 * high
    return [x, (top + low) / 2, 1.04 * wide, (low - top) / 2]


def shut(small, eyes, scale):
    """The head without eyes; the outline of the face, close to the far eye, stays."""
    half = heads.without_eyes(small, eyes, 1.06, corners=3)
    inside = ndi.distance_transform_edt(small[..., 3] > 0.5) / scale
    edge = cv2.resize(((OUTLINE + 2 - inside) / 3).clip(0, 1).astype(np.float32), half.shape[1::-1], interpolation=cv2.INTER_AREA)[..., None]
    before = cv2.resize(sheet_of(small), half.shape[1::-1], interpolation=cv2.INTER_AREA)
    return half * (1 - edge) + before * edge


def sheet_of(flat):
    """Colours that are not multiplied by how solid they are."""
    return np.dstack([flat[..., :3] / np.maximum(flat[..., 3:], 1e-3), flat[..., 3:]])


def without_horns(small, how, put, scale, tones):
    """small: colours multiplied. put: (places in the raw picture) -> in this one."""
    _, crown, chin, _ = how['skull']
    zoom = (chin - crown) * scale / IN_CELL
    image = Image.fromarray((sheet_of(small).clip(0, 1) * 255).round().astype(np.uint8), 'RGBA')
    made, _ = bare_heads.bare(image, put(how['crown']), {key: [put(one) for one in how.get(key, [])] for key in ('goes', 'lines')}, zoom, 2 * LINE * scale, tones)
    done = even(np.asarray(made).astype(np.float32) / 255, EVEN * scale)
    return np.dstack([done[..., :3] * done[..., 3:], done[..., 3]])


def job(species, how, folder, tones):
    raw = np.asarray(Image.open(folder / f"quarter-{how.get('from', species)}-cut.png").convert('RGBA')).astype(np.float32) / 255
    how = {**how, 'eyes': [below_line(raw, *eye) for eye in how['eyes']]}
    done = cut(raw, how)
    ys, xs = np.where(done[..., 3] > 0.3)
    size = max(np.ptp(xs), np.ptp(ys)) + 2 * MARGIN
    left, top = (xs.min() + xs.max() - size) / 2, ys.min() - MARGIN
    flat = np.dstack([done[..., :3] * done[..., 3:], done[..., 3]])
    scale = SIDE / size
    small = cv2.warpAffine(cv2.GaussianBlur(flat, (0, 0), 0.4 / scale), np.float32([[scale, 0, -left * scale], [0, scale, -top * scale]]), (SIDE, SIDE), flags=cv2.INTER_LINEAR).clip(0, 1)
    eyes = [[(x - left) / size, (y - top) / size, w / size, h / size] for x, y, w, h in how['eyes']]
    put = lambda points: (np.array(points, float) - [left, top]) * scale
    out = ROOT / 'public/art/dragons/quarter'
    for path, head in [(out, small)] + ([(out / 'bare', without_horns(small, how, put, scale, tones))] if 'goes' in how else []):
        path.mkdir(exist_ok=True)
        sheet = np.zeros((SIDE + SIDE // 2, SIDE, 4), np.float32)
        sheet[:SIDE] = sheet_of(head)
        sheet[SIDE:, :SIDE // 2] = shut(head, eyes, scale)
        Image.fromarray((sheet.clip(0, 1) * 255).round().astype(np.uint8)).save(path / f'{species}.webp', quality=88, method=6)
    mouth = np.array(how['mouth'], float)
    t = (mouth[:, 0] - mouth[0, 0]) / (mouth[-1, 0] - mouth[0, 0])
    d, c, b, a = np.polyfit(t, (mouth[:, 1] - top) / size, 3)
    middle, crown, chin, wide = how['skull']
    share = lambda values: [v / RAW for v in values]
    return {'piece': share([left, top, size]), 'skull': share([middle, crown, chin, wide]), 'mouth': [(mouth[0, 0] - left) / size, (mouth[-1, 0] - left) / size, a, b, c, d, (chin - top) / size - (a + b / 2 + c / 4 + d / 8)],
            'eyes': [share(eye) for eye in how['eyes']], 'lean': how['lean'], **({'line': (put(how['crown'])).round(1).tolist()} if 'crown' in how else {})}


if __name__ == '__main__':
    folder = Path(sys.argv[1]).resolve()
    written = lambda value: '[' + ', '.join(map(written, value)) + ']' if isinstance(value, list) else f'{value:.4f}'
    os.chdir(ROOT)
    colours, table = bare_heads.from_js('dragonColours.js', 'COLOURS'), ROOT / 'src/data/dragonQuarterHeads.js'
    lines = {line.split(':')[0].strip(): line for line in table.read_text(encoding='utf-8').splitlines() if line.startswith('    ')}
    measured = [(species, how) for species, how in json.loads((ROOT / 'scripts/quarter-heads.json').read_text()).items() if species in sys.argv[2:] or not sys.argv[2:]]
    with Pool(3) as pool:
        made = pool.starmap(job, [(species, how, folder, [colours[species][tone] for tone in ('body', 'shade')]) for species, how in measured])
    for (species, _), one in zip(measured, made):
        lines[species] = f"    {species}: {{ {', '.join(f'{key}: {written(value)}' for key, value in one.items())} }},"
        print(species)
    table.write_text('\n'.join([
        '// The heads that look at the child half from the side (public/art/dragons/quarter/). Written by scripts/cut-quarter-heads.py, not by hand. Shares of the painting.',
        '// piece, skull and mouth: as in dragonFrontHeads.js. eyes: as in dragonEyes.js. lean: radians it is turned forward, it was painted looking up.',
        '// line: of the skull, px of the picture (448), as in dragonSkulls.js; without one it keeps the horns it was painted with.',
        'export const QUARTER_HEADS = {', *(lines[species] for species in sorted(lines)), '};', '']), encoding='utf-8', newline='\n')
