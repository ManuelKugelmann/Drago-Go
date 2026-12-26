"""The wall of the garden as it stands behind the endless land, public/art/land/garden-wall.webp: a straight strip that goes on without an end.
In the painting (public/art/garden/lawn.webp) the wall runs towards us at both sides, so its stones grow. Here every column is brought to one height and as
much wider, the light lies evenly, and the two ends meet along the line where it shows least. By code out of our own painting.

  python scripts/unroll-wall.py
"""
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

from carry_by_seam import seam

ART = Path(__file__).resolve().parent.parent / 'public' / 'art'
FOOT = ((0, 457), (276, 427), (471, 404), (643, 391), (804, 380), (1080, 376), (1356, 379), (1528, 388), (1700, 402), (1884, 420), (2034, 441), (2160, 457))  # px of the painting: where the wall meets the lawn
TALL, ABOVE, LAWN = 104, 4, 212  # px of the strip: the wall, room over it, lawn before it
LAST = 70  # px at its lower edge in which the lawn becomes one colour: that one goes on below it
OVER = 260  # px in which the two ends may meet
EVEN = 0.85  # how much of the difference in light from end to end goes

lawn = np.asarray(Image.open(ART / 'garden/lawn.webp').convert('RGBA')).astype(np.float32)
high, wide = lawn.shape[:2]
columns = np.arange(wide)
top = cv2.GaussianBlur((lawn[..., 3] > 128).argmax(0).astype(np.float32)[None], (0, 0), 12)[0]
foot = cv2.GaussianBlur(np.interp(columns, *zip(*FOOT)).astype(np.float32)[None], (0, 0), 30)[0]
grown = TALL / (foot - top)  # how much larger a column becomes, to both sides alike
reach = np.concatenate([[0], np.cumsum(grown)])
long = int(reach[-1])
source = np.interp(np.arange(long) + 0.5, reach, np.arange(wide + 1)) - 0.5  # which column of the painting comes there
rows = np.arange(ABOVE + TALL + LAWN)[:, None]
down = np.interp(source, columns, top) + (rows - ABOVE) / np.interp(source, columns, grown)
strip = cv2.remap(np.dstack([lawn[..., :3] * lawn[..., 3:] / 255, lawn[..., 3]]), np.broadcast_to(source, down.shape).astype(np.float32), down.astype(np.float32), cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE).clip(0, 255)

for first, last in ((0, ABOVE + TALL), (ABOVE + TALL, len(strip))):  # wall and lawn, each its own light: from end to end, and at each height by itself
    part = strip[first:last, :, :3]
    tone = cv2.GaussianBlur(part, (0, 0), sigmaX=110, sigmaY=9 if first == 0 else 40, borderType=cv2.BORDER_REPLICATE)
    part *= 1 + EVEN * (tone.mean(1, keepdims=True) / np.maximum(tone, 1) - 1)

# a stone much lighter or darker than the others would be seen again at every turn: what is far from the wall's own tone comes nearer to it
wall = strip[ABOVE:ABOVE + TALL, :, :3]
usual = np.median(wall, (0, 1))
apart = cv2.GaussianBlur(wall, (0, 0), 4) - usual
inside = np.interp(np.arange(TALL), (10, 22, TALL - 34, TALL - 16), (0, 1, 1, 0))[:, None, None]  # neither the top stones nor the grass at its foot
wall -= apart * np.clip((np.abs(apart).max(-1, keepdims=True) - 14) / 14, 0, 1) * 0.85 * inside

# what is left of a difference between the ends goes over a long way
start, end = strip[:, :OVER], strip[:, long - OVER:]
for first, last in ((0, ABOVE + TALL), (ABOVE + TALL, len(strip))):
    apart = end[first:last, :, :3].mean((0, 1)) / start[first:last, :, :3].mean((0, 1))
    fade = np.clip(1 - np.arange(long) / 700, 0, 1)[None, :, None]
    strip[first:last, :, :3] *= 1 + (apart - 1) * fade
line = np.asarray(seam(np.abs(start - end)[..., :3].sum(-1) + 1e-3)[0])[:, None]
soft = np.where(np.arange(len(strip)) < ABOVE + TALL, 4, 200)[:, None]  # through the wall along its joints, the lawn slowly
line = np.where(soft > 4, OVER / 2, line)
cover = np.clip((np.arange(OVER)[None] - line) / soft + 0.5, 0, 1)[..., None]  # 1: the start of the strip, 0: its end
strip = np.concatenate([end * (1 - cover) + start * cover, strip[:, OVER:long - OVER]], 1)
grass = strip[ABOVE + TALL + 6:, :, :3]  # its large patches of light would be a little hill at every turn: they grow faint, the strokes stay
patches = cv2.GaussianBlur(np.concatenate([grass, grass, grass], 1), (0, 0), 3)[:, grass.shape[1]:2 * grass.shape[1]]
grass += (patches.mean(1, keepdims=True) - patches) * 0.86 * np.clip(np.arange(len(grass)) / 24, 0, 1)[:, None, None]
ends = np.clip((np.arange(len(strip)) - len(strip) + LAST) / (LAST - 2), 0, 1)[:, None, None]
strip[..., :3] += (strip[-LAST:, :, :3].mean((0, 1)) - strip[..., :3]) * ends * ends * (3 - 2 * ends)
colour = strip[..., :3] / np.maximum(strip[..., 3:], 1) * 255
picture = Image.fromarray(np.dstack([colour, strip[..., 3]]).clip(0, 255).round().astype(np.uint8), 'RGBA')
picture.save(ART / 'land/garden-wall.webp', quality=80, method=6)
print(picture.size, (ART / 'land/garden-wall.webp').stat().st_size)
