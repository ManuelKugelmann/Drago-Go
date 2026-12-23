# Prints a sleeping dragon in gold for the back of the cards of "Drachen-Paare": public/art/kit/card-dragon.webp, transparent.
# The dragon comes from its own painted sheet; dark lines become deep teal, light parts gold. Run by hand: python scripts/paint-cardback.py
from pathlib import Path
import numpy as np
from PIL import Image

ART = Path(__file__).resolve().parent.parent / 'public/art'
SHEET, CELL, WIDE = 'dragons/frostling.webp', (0, 448, 448, 896), 200  # the lying one; px wide in the end
INKS = [(0.0, (24, 74, 88)), (0.34, (66, 128, 134)), (0.62, (214, 186, 122)), (1.0, (255, 236, 184))]  # brightness -> colour

def card_dragon():
    cell = Image.open(ART / SHEET).convert('RGBA').crop(CELL)
    cell = cell.crop(cell.getchannel('A').point(lambda a: 255 * (a > 40)).getbbox())
    cell = cell.resize((WIDE, round(cell.height * WIDE / cell.width)), Image.LANCZOS)
    pixels = np.asarray(cell).astype(float)
    solid = pixels[..., 3] > 200
    light = pixels[..., :3] @ [0.3, 0.59, 0.11]
    low, high = np.percentile(light[solid], [2, 96])
    light = np.clip((light - low) / (high - low), 0, 1)
    at, colours = [a for a, _ in INKS], np.array([c for _, c in INKS])
    print_ = np.stack([np.interp(light, at, colours[:, i]) for i in range(3)] + [pixels[..., 3]], axis=-1)
    return Image.fromarray(print_.round().astype(np.uint8), 'RGBA')

if __name__ == '__main__':
    out = ART / 'kit/card-dragon.webp'
    card_dragon().save(out, quality=88, method=6)
    print(out.name, Image.open(out).size, out.stat().st_size)
