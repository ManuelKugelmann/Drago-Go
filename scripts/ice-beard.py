"""Zapfenzahn has icicles under its chin from the side; the painting from the front has none. This hangs the same ones there.

  python scripts/ice-beard.py   changes in place: public/art/dragons/{heads,turns,rig}/zapfenzahn.webp and its row in src/data/dragonFrontHeads.js

Run by hand after slim-fronts.py, once (it notes that in slim-fronts.json), then puff-dragons.py zapfenzahn. Two of the parts on bones are made shorter:
their tips hung in the air when the head that looks at the child took the place of the other.
"""
import json
from importlib.machinery import SourceFileLoader
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw

slim = SourceFileLoader('slim', str(Path(__file__).with_name('slim-fronts.py'))).load_module()
NAME, CELL = 'zapfenzahn', slim.CELL
LONG, MIDDLE, SMALL = (338, 223, 20, 49), (371, 216, 20, 42), (399, 200, 18, 43)  # where they hang in the picture of the parts: x, y of the root, width, height
SHORTER = [(LONG, 0.66), (MIDDLE, 0.74)]  # those of the parts whose tips hung in the air
HANGS = [(-0.36, SMALL, 0.75, True), (-0.2, MIDDLE, 0.9, True), (0, LONG, 1, False), (0.19, MIDDLE, 0.85, False), (0.34, SMALL, 0.7, False)]  # across the chin (share of the width of the skull), which one, size, the other way round
UNIT = 0.0015  # share of the cell of the front view in one px of that picture
ROOM = 1.24     # the picture of the head becomes so much larger, for what hangs below it
over = lambda low, up: Image.alpha_composite(low, up)


def icicle(parts, box):
    """One of them, cut out of the painting: only what lies between its two sides."""
    x, y, wide, high = box
    piece = np.asarray(parts.crop((x, y, x + wide, y + high))).copy()
    rows, columns = np.mgrid[0:high, 0:wide]
    half = (wide / 2) * np.clip(1.12 - (rows / high) ** 1.7, 0, 1)
    piece[..., 3] = (piece[..., 3] * np.clip(half - abs(columns + 0.5 - wide / 2) + 0.5, 0, 1)).astype(np.uint8)
    return Image.fromarray(piece)


def beard(parts, skull, jaw, size, scale):
    """The icicles on an empty picture. jaw(x): the lowest px of the head there. scale: px in one share of the cell"""
    sheet = Image.new('RGBA', size)
    for at, box, large, turned in HANGS:
        one = icicle(parts, box)
        if turned: one = one.transpose(Image.FLIP_LEFT_RIGHT)
        one = one.resize([max(2, round(v * UNIT * scale * large)) for v in one.size], Image.LANCZOS)
        x = jaw[0](skull[0] + at * skull[3])
        lay = Image.new('RGBA', size)
        lay.paste(one, (round(x - one.width / 2), round(jaw[1](x) - 0.012 * scale)))
        sheet = over(sheet, lay)
    return sheet


def lies_free(art):
    """Asleep on its side one of them stuck out in front of the snout, away from the ground: out of public/art/dragons/zapfenzahn.webp with it."""
    sheet, fine = Image.open(art / f'{NAME}.webp').convert('RGBA'), 8
    left, top, right, foot = 400, 836, 444, 856
    gone = Image.new('L', ((right - left) * fine, (foot - top) * fine))
    ImageDraw.Draw(gone).polygon([((x - left) * fine, (y - top) * fine) for x, y in ((413, 840.6), (427, 840.4), (443, 848), (443, 855), (404.4, 850), (404.4, 847), (409, 844.4))], fill=255)
    pixels = np.asarray(sheet).copy()
    seen = pixels[top:foot, left:right, 3]
    seen[:] = (seen * (1 - np.asarray(gone.resize((right - left, foot - top), Image.BOX), np.float32) / 255)).round()
    Image.fromarray(pixels).save(art / f'{NAME}.webp', quality=92, method=6)


if __name__ == '__main__':
    notes, art = json.loads(slim.NOTES.read_text()), slim.ART
    if 'zapfenzahn, asleep' not in notes:  # after cut-dragons.py
        lies_free(art)
        slim.NOTES.write_text(json.dumps({**notes, 'zapfenzahn, asleep': 'done'}, indent=1, sort_keys=True) + '\n', newline='\n')
        notes = json.loads(slim.NOTES.read_text())
    if 'zapfenzahn, icicles' in notes: raise SystemExit('has them already')
    row = slim.data(slim.HEADS)[NAME]
    (left, top, side), skull, (start, end, a, b, c, d, deep) = row['piece'], row['skull'], row['mouth']
    parts = Image.open(art / f'rig/{NAME}.webp').convert('RGBA')

    sheet, strip = Image.open(art / f'heads/{NAME}.webp').convert('RGBA'), Image.open(art / f'turns/{NAME}.webp').convert('RGBA')
    size = sheet.width
    head = sheet.crop((0, 0, size, size))
    lowest = lambda picture: (lambda x: np.where(np.asarray(picture)[:, int(x), 3] > 200)[0].max())

    small = head.resize((round(side * CELL),) * 2, Image.LANCZOS)  # over the breast, behind the head
    for i in slim.FRONTS:
        cell, front = strip.crop((i * CELL, 0, (i + 1) * CELL, CELL)), Image.new('RGBA', (CELL, CELL))
        front.paste(small, (round(left * CELL), round(top * CELL)))
        hung = np.asarray(beard(parts, skull, (lambda u: u * CELL, lowest(front)), front.size, CELL)).copy()
        hung[..., 3] = (hung[..., 3] * (1 - np.asarray(front)[..., 3] / 255.0)).astype(np.uint8)
        strip.paste(over(cell, Image.fromarray(hung)), (i * CELL, 0))
    strip.save(art / f'turns/{NAME}.webp', quality=90, method=6)

    wide = [left - (ROOM - 1) / 2 * side, top, ROOM * side]
    def larger(picture):
        n = picture.width
        out, inner = Image.new('RGBA', (n, n)), round(n / ROOM)
        out.paste(picture.resize((inner, inner), Image.LANCZOS), (round((n - inner) / 2), 0))
        return out
    head, scale = larger(head), size / wide[2]
    head = over(beard(parts, skull, (lambda u: (u - wide[0]) * scale, lowest(head)), head.size, scale), head)
    done = Image.new('RGBA', sheet.size)
    done.paste(head, (0, 0))
    done.paste(larger(sheet.crop((0, size, size // 2, size + size // 2))), (0, size))
    done.save(art / f'heads/{NAME}.webp', quality=90, method=6)

    lay, under = Image.new('RGBA', parts.size), np.asarray(parts).copy()
    for (x, y, across, high), share in SHORTER:
        lay.paste(icicle(parts, (x, y, across, high)).resize((across, round(high * share)), Image.LANCZOS), (x, y))
        under[y + 4:y + high, x:x + across] = 0  # nothing but air lies behind it
    over(lay, Image.fromarray(under)).save(art / f'rig/{NAME}.webp', quality=90, method=6)

    middle = (ROOM - 1) / 2
    mouth = [(start + middle) / ROOM, (end + middle) / ROOM, *(v / ROOM for v in (a, b, c, d, deep))]
    lines = slim.HEADS.read_text(encoding='utf-8').splitlines()
    at = next(i for i, line in enumerate(lines) if line.strip().startswith(NAME))
    lines[at] = f"    {NAME}: {{ {', '.join(f'{key}: [' + ', '.join(f'{v:.4f}' for v in values) + ']' for key, values in dict(piece=wide, skull=skull, mouth=mouth).items())} }},"
    slim.HEADS.write_text('\n'.join([*lines, '']), encoding='utf-8', newline='\n')
    mark = slim.hashlib.sha1((art / f'heads/{NAME}.webp').read_bytes()).hexdigest()[:12]
    slim.NOTES.write_text(json.dumps({**notes, NAME: mark, 'zapfenzahn, icicles': mark}, indent=1, sort_keys=True) + '\n', newline='\n')
