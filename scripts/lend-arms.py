"""Gives a kind that was painted without arms from the front those of another one, in its own colours: python scripts/lend-arms.py
Changes in place: public/art/dragons/turns/<kind>.webp, its cells from the front, eyes open and shut; run it once on a fresh cut. Then scripts/bare-heads.py for the same kind."""
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

TURNS, CELL, FRONTS = Path(__file__).resolve().parent.parent / 'public/art/dragons/turns', 320, (0, 3)
# to whom, from whom, the left arm there (px of the cell, the right one is its mirror image), how far it is moved, its colour there and here
LOANS = [('farnfluegel', 'wellenwusel', [(140, 122), (132, 131), (124, 146), (112, 166), (103, 182), (98, 194), (99, 202), (106, 203), (113, 203), (117, 197), (122, 186), (130, 176), (137, 163), (141, 146)], (3, 0), (82, 128, 178), (76, 104, 95))]


def lend(to, source, outline, move, there, here):
    ours, theirs = (Image.open(TURNS / f'{name}.webp').convert('RGBA') for name in (to, source))
    for cell in FRONTS:
        box = (cell * CELL, 0, (cell + 1) * CELL, CELL)
        whole, giver = ours.crop(box), theirs.crop(box)
        for turned in (False, True):
            mask = Image.new('L', (CELL * 4, CELL * 4), 0)
            ImageDraw.Draw(mask).polygon([(x * 4, y * 4) for x, y in outline], fill=255)
            mask = np.asarray(mask.resize((CELL, CELL), Image.LANCZOS).filter(ImageFilter.GaussianBlur(0.6)), np.float32) / 255
            px = np.asarray(giver, np.float32)
            tone = px[..., :3] @ np.array([0.3, 0.59, 0.11]) / (np.array(there) @ np.array([0.3, 0.59, 0.11]))
            own = np.abs(px[..., 0] - px[..., 2]) > 14  # its skin; claws and lines stay as they are
            keep = mask * ~((px[..., 1] > 165) & (px[..., 0] > 110) & own)  # the skin of its wing behind the arm stays there
            rgb = np.where(own[..., None], np.clip(tone[..., None] * np.array(here), 0, 255), px[..., :3])
            laid = Image.fromarray(np.dstack([rgb, px[..., 3] * keep]).round().astype(np.uint8), 'RGBA')
            under = whole.transpose(Image.FLIP_LEFT_RIGHT) if turned else whole
            under.alpha_composite(laid.transform(laid.size, Image.AFFINE, (1, 0, -move[0], 0, 1, -move[1])))
            whole = under.transpose(Image.FLIP_LEFT_RIGHT) if turned else under
        ours.paste(whole, box)
    return ours


if __name__ == '__main__':
    for loan in LOANS:
        lend(*loan).save(TURNS / f'{loan[0]}.webp', quality=92, method=6, exact=True)
