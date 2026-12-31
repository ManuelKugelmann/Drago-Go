"""The ways to the market in the main cavern, round the ledge before the station: the slide, the stairs and the hand cart with their boards, as pieces that lie on the painting (public/art/deep/things/
way-<id>.webp). Where one is not known yet there is the bare rock of the painting (home-left.webp).

  python scripts/cut-ways.py <painted tile> [<look.png>]   -> the pieces and src/data/wayThings.js

The tile is the piece TILE of home-left.webp, 1024 px wide, over which they were painted with FLUX.2 klein 4B (Apache 2.0) on our own computer, after a rough guide with the things in their places.
To be cut again when that part of the painting is another one (join-wings.py)."""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as ndi

ROOT = Path(__file__).resolve().parent.parent; DEEP = ROOT / 'public/art/deep'
LEFT, TOP, WIDE = TILE = (230, 1600, 800)  # px of home-left.webp
FROM, U = -.5, 2400  # the wing's left edge in widths of the middle painting, and that width in px
# In px of the tile. parts: what belongs to a way; board: the wood its name is written on, upper left, upper right, lower right, lower left; opens: what a finger finds, left, top, right, bottom.
WAYS = {
    'foot': dict(parts=[[(418, 225), (436, 150), (640, 122), (648, 205), (634, 290), (640, 420), (694, 505), (640, 560), (560, 628), (470, 612), (455, 560), (460, 400), (424, 305)]],
                 board=[(430, 242), (620, 219), (621, 270), (433, 293)], opens=(425, 215, 630, 610)),
    'slide': dict(parts=[[(18, 560), (60, 520), (100, 478), (190, 386), (330, 374), (346, 436), (418, 440), (420, 588), (330, 600), (236, 604), (184, 700), (150, 772), (60, 724), (18, 684)]],
                  board=[(219, 516), (401, 515), (401, 569), (219, 569)], opens=(30, 385, 405, 655)),
    'cart': dict(parts=[[(272, 612), (494, 612), (532, 716), (470, 748), (290, 742), (268, 700)], [(254, 762), (492, 780), (492, 926), (252, 908)]],
                 board=[(269, 833), (472, 851), (471, 909), (267, 890)], opens=(262, 625, 500, 912)),
}
SOFT = 7       # px of the tile: a piece ends this softly
WOOD = (172, 138, 100)  # the boards as light and warm as the others of the cavern, so that their names are read as well
SAME = 26      # of 255: rock that differs less from the painting is the same rock, only in another light


def in_its_light(tile, there):
    """The painted tile, its rock as light as the painting around it."""
    same = ndi.gaussian_filter((np.abs(tile - there).max(-1) < SAME).astype(np.float32), 30) + 1e-3
    away = np.stack([ndi.gaussian_filter((there - tile)[..., c] * (np.abs(tile - there).max(-1) < SAME), 30) / same for c in range(3)], -1)
    return tile + away


def warmed(tile, board):
    mask = Image.new('L', tile.shape[1::-1]); ImageDraw.Draw(mask).polygon(board, fill=255); wood = np.asarray(mask.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(1.5)))[..., None] / 255
    return tile + (tile * (np.float32(WOOD) / tile[wood[..., 0] > .9].mean(0)) - tile) * wood


def main():
    there = np.asarray(Image.open(DEEP / 'home-left.webp').convert('RGB').crop((LEFT, TOP, LEFT + WIDE, TOP + WIDE)).resize((1024, 1024), Image.LANCZOS)).astype(np.float32)
    tile = in_its_light(np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(np.float32), there); scale = 1024 / WIDE; rows = ''; look = Image.fromarray(there.clip(0, 255).astype(np.uint8))
    for way in WAYS.values(): tile = warmed(tile, way['board'])
    for name, way in WAYS.items():
        mask = Image.new('L', (1024, 1024)); draw = ImageDraw.Draw(mask)
        for part in way['parts']: draw.polygon(part, fill=255)
        alpha = np.asarray(mask.filter(ImageFilter.MinFilter(2 * SOFT + 1)).filter(ImageFilter.GaussianBlur(SOFT))); ys, xs = np.where(alpha > 2)
        a, b, c, d = [round(v / scale) for v in (xs.min(), ys.min(), xs.max(), ys.max())]  # px of the painting
        piece = Image.fromarray(np.dstack([tile.clip(0, 255), alpha]).astype(np.uint8)).resize((WIDE, WIDE), Image.LANCZOS).crop((a, b, c, d)); path = DEEP / f'things/way-{name}.webp'; piece.save(path, quality=84, method=6, alpha_quality=90)
        u = lambda x: f'{(LEFT + x) / U + FROM:.5f}'; v = lambda y: f'{(TOP + y) / U:.5f}'; x0, y0, x1, y1 = [one / scale for one in way['opens']]
        rows += (f"    'way-{name}': {{ box: [{u(a)}, {v(b)}, {u(c)}, {v(d)}], board: [{', '.join(f'[{u(x / scale)}, {v(y / scale)}]' for x, y in way['board'])}], "
                 f"opens: [{u(x0)}, {v(y0)}, {u(x1)}, {v(y1)}] }},\n")
        whole = Image.fromarray(np.dstack([tile.clip(0, 255), alpha]).astype(np.uint8)); look.paste(whole, (0, 0), whole); print(name, piece.size, path.stat().st_size // 1024, 'KB')
    (ROOT / 'src/data/wayThings.js').write_text(
        '// Made by scripts/cut-ways.py: the ways to the market round the station of the main cavern, as pieces of its painting (public/art/deep/things/way-<id>.webp). In shares of the painting in the middle:\n'
        '// box: the part a piece covers, left, top, right, bottom; board: the wood its name is written on, upper left, upper right, lower right, lower left; opens: what a finger finds.\n'
        f'export const WAY_THINGS = {{\n{rows}}};\n', encoding='utf-8', newline='\n')
    if len(sys.argv) > 2: look.save(sys.argv[2])


main()
