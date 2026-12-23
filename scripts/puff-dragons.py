"""Works out how far each spot of a painted dragon stands out towards us, as one channel per picture, and writes them to
public/art/dragons/relief/ (cells/, rig/, turns/, heads/, quarter/: each like the picture of that name, half as large, black far, white near).

A painting has no heights, but its dark lines tell where one form ends and the next begins: between them the skin is puffed
like a cushion. A cut without a line (where the wing was taken off the body) is no edge, so no rim is seen there. The eyes
are laid flat: what is flat stays as it is painted. The shader makes slopes, crevices and raised spots of it (painted/rig/relief.js).
Run it anew when a painting changes:  python scripts/puff-dragons.py [species ...]
"""
import glob, json, os, re, sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

ART, OUT = 'public/art/dragons/', 'public/art/dragons/relief/'
CELL, STANDS = 448, 0.8  # px of a pose in the sheet, height of the standing dragon in it
VIEW, TALL = 320, 0.76   # the same for the views from the front and from behind
BODY, SKULL = 780, 287   # px of the painting: height of a dragon, of its skull (painted/ahead.js)
SKIN = ('body', 'wing', 'arm')
ROUND, BROAD = 0.095, 0.25  # how wide the shoulder of a small and of a large form is, share of the dragon's height
FLAT = 0.5


def js_points(path):
    """The numbers of a data file: { species: ... } as python."""
    text = open(path, encoding='utf-8').read()
    body = re.sub(r'//.*', '', text[text.index('= {') + 2:text.rindex('}') + 1])
    return json.loads(re.sub(r',(\s*[}\]])', r'\1', re.sub(r'([{,]\s*)(\w+):', r'\1"\2":', body)))


def shoulder(distance, wide):
    return np.sqrt(np.clip(1 - (1 - np.clip(distance / wide, 0, 1)) ** 2, 0, 1))


def height_of(picture, tall, eyes=()):
    """picture: RGBA. tall: px of the dragon standing in it. eyes: [(x, y, half width, half height)] px."""
    rgba = np.asarray(picture).astype(float) / 255
    alpha, light, by = rgba[..., 3], rgba[..., :3] @ [0.213, 0.715, 0.072], tall / 358
    soft = lambda values, px: ndi.gaussian_filter(values * alpha, px * by) / np.maximum(ndi.gaussian_filter(alpha, px * by), 1e-3)
    line = np.clip((soft(light, 9) * 0.62 - light) / 0.12, 0, 1) * (alpha > 0.5) > 0.5
    # only a silhouette with a line along it is an edge
    away = ndi.distance_transform_edt(~line)
    along = ndi.binary_dilation(line, iterations=max(2, round(3 * by))) & (alpha < 0.5)
    form = ndi.distance_transform_edt(~(along | (line & (ndi.distance_transform_edt(alpha > 0.5) < 6 * by))))
    fine = np.clip((light - soft(light, 3)) * 2.2, -0.25, 0.25)
    height = 0.55 * ndi.gaussian_filter(shoulder(away, ROUND * tall), 2.2 * by) + 0.4 * ndi.gaussian_filter(shoulder(form, BROAD * tall), 4 * by) + 0.12 * fine
    yy, xx = np.mgrid[0:height.shape[0], 0:height.shape[1]]
    for x, y, wide, high in eyes:
        flat = np.exp(-(((xx - x) / (1.7 * wide)) ** 2 + ((yy - y) / (1.6 * high)) ** 2) ** 2)
        ring = (flat > 0.02) & (flat < 0.2) & (alpha > 0.5) & (away > 4 * by)
        height = height * (1 - flat) + flat * (np.median(height[ring]) if ring.any() else FLAT)
    # beside the dragon the height goes on, so that no neighbour shines in where the picture is drawn small
    inside = alpha > 0.5
    if inside.any():
        near = ndi.distance_transform_edt(~inside, return_distances=False, return_indices=True)
        height = height[tuple(near)]
    return np.clip(height, 0, 1)


def store(height, path):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    grey = Image.fromarray(height.astype(np.float32)).resize((height.shape[1] // 2, height.shape[0] // 2), Image.BOX)
    Image.fromarray(np.round(np.asarray(grey) * 255).clip(0, 255).astype(np.uint8)).convert('RGB').save(path, 'WEBP', quality=90, method=6)


def of_head(head, piece, skull, eyes):
    """A head that looks at the child, and below it, half as large, the same without eyes. piece, skull, eyes: as in the data files."""
    side, (left, top, wide), (_, crown, chin, _) = head.width, piece, skull
    eyes = [((x - left) / wide * side, (y - top) / wide * side, w / wide * side, h / wide * side) for x, y, w, h in eyes]
    upper = height_of(head.crop((0, 0, side, side)), BODY / SKULL * (chin - crown) / wide * side, eyes)
    whole = np.full(head.size[::-1], FLAT)
    whole[:side] = upper
    whole[side:, :side // 2] = upper[::2, ::2]
    return whole


def main(names):
    points, front = js_points('src/data/dragonPoints.js'), js_points('src/data/dragonEyes.js')
    heads, quarter = js_points('src/data/dragonFrontHeads.js'), js_points('src/data/dragonQuarterHeads.js')
    for name in names:
        rig, atlas = json.load(open(f'{ART}rig/{name}.json')), Image.open(f'{ART}rig/{name}.webp').convert('RGBA')
        left, top, right, bottom = rig['box']
        part = rig['parts']['body']
        share, eye = part['from'][3] / part['size'][1], [2 * v for v in rig['eye']['size']]
        whole = np.full(atlas.size[::-1], FLAT)
        for kind in SKIN:
            x, y, wide, high = rig['parts'][kind]['from']
            ex, ey = ((rig['eye']['at'][k] - part['at'][k]) * share for k in (0, 1))
            eyes = [(ex, ey, eye[0] * share * 0.85, eye[1] * share * 0.85)] if kind == 'body' else []
            whole[y:y + high, x:x + wide] = height_of(atlas.crop((x, y, x + wide, y + high)), (bottom - top) * share, eyes)
        store(whole, f'{OUT}rig/{name}.webp')

        sheet = Image.open(f'{ART}{name}.webp').convert('RGBA')
        whole = np.full(sheet.size[::-1], FLAT)
        cells = re.findall(r"\"(\w+)\"", re.search(r'cells: \[(.*?)\]', open('src/data/dragonArt.js', encoding='utf-8').read()).group(1))
        stand = STANDS * CELL
        for i, cell in enumerate(cells):
            x, y = i % 3 * CELL, i // 3 * CELL
            known = points.get(name, {}).get('stand' if cell == 'blink' else cell, {}).get('eye')
            half = [eye[k] * stand / (bottom - top) * 0.85 for k in (0, 1)]
            whole[y:y + CELL, x:x + CELL] = height_of(sheet.crop((x, y, x + CELL, y + CELL)), stand, [(known[0] * CELL, known[1] * CELL, *half)] if known else [])
        store(whole, f'{OUT}cells/{name}.webp')

        strip = Image.open(f'{ART}turns/{name}.webp').convert('RGBA')
        whole = np.full(strip.size[::-1], FLAT)
        for i in range(strip.width // VIEW):
            eyes = [(x * VIEW, y * VIEW, w * VIEW, h * VIEW) for x, y, w, h in front.get(name, [])] if i in (0, 3) else []
            whole[:, i * VIEW:(i + 1) * VIEW] = height_of(strip.crop((i * VIEW, 0, (i + 1) * VIEW, VIEW)), TALL * VIEW, eyes)
        store(whole, f'{OUT}turns/{name}.webp')

        store(of_head(Image.open(f'{ART}heads/{name}.webp').convert('RGBA'), heads[name]['piece'], heads[name]['skull'], front.get(name, [])), f'{OUT}heads/{name}.webp')
        if name in quarter:
            one = quarter[name]
            for path in ('quarter/', 'quarter/bare/')[:2 if 'line' in one else 1]:
                store(of_head(Image.open(f'{ART}{path}{name}.webp').convert('RGBA'), one['piece'], one['skull'], one['eyes']), f'{OUT}{path}{name}.webp')
        print(name)


if __name__ == '__main__':
    main(sys.argv[1:] or [os.path.basename(path)[:-5] for path in sorted(glob.glob(ART + '*.webp'))])
