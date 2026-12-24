"""The ledge at the near end of the hollow world, on which the basket and the book stand: rock seen a little from above, its far edge ragged, with moss
and loose stones. Worked out and painted like the hollow world itself (build-hollow.py). Writes public/art/base/ledge.webp.

  <python with torch> -u -X utf8 scripts/build-ledge.py
"""
import importlib.util, math
from pathlib import Path
import cv2, numpy as np, torch
from PIL import Image

spec = importlib.util.spec_from_file_location('hollow', Path(__file__).parent / 'build-hollow.py'); hollow = importlib.util.module_from_spec(spec); spec.loader.exec_module(hollow)
from_hollow = 'GPU at noise fbm boulders smin smax step mix rgb three normal look texture brushed chunks'.split(); globals().update({name: getattr(hollow, name) for name in from_hollow})
SHARP = 2                                                      # px for one of the page, for phones
W, H, DOWN = 1800 * SHARP, 136 * SHARP, math.radians(33)       # px, and how far the eye looks down
SUN = rgb(-.30, .80, .52) / rgb(-.30, .80, .52).norm(); EDGE = -118.  # where the ledge ends towards the hollow

def ground(p):
    """-> distance to the rock, how level it is there"""
    x, y, z = p.unbind(-1); broad = fbm(p * .006 + 3) - .5; joint, who = boulders(p * at(p.new_tensor(.016), p.new_tensor(.03), p.new_tensor(.022)) + fbm(p * .02)[..., None] * .7)
    top = y - broad * 16 - (who - .5) * 5 - step(0., .16, joint) * 3.4 - (fbm(p * .05) - .5) * 4; edge = -(z - EDGE - (fbm(at(x * .012, 2., 5.)) - .5) * 60 - (noise(at(x * .05, 8., 1.)) - .5) * 12)
    d = smax(top, edge, 10.); near, size = boulders(at(x * .024, 4., z * .024) + 11)                          # and loose stones along its far edge
    lump = step(.50, .8, size) * step(-30., -85., z); d = smin(d, smax(y + 2 - lump * step(.06, .5, near) * 30 * (.5 + size * .6) - broad * 16, edge + 8, 8.), 5.)
    return d * .55, joint

@torch.no_grad()
def paint():
    v, u = torch.meshgrid(H - torch.arange(H, device=GPU) - .5, torch.arange(W, device=GPU) + .5 - W / 2, indexing='ij'); u, v = u.reshape(-1).float() / SHARP, v.reshape(-1).float() / SHARP
    ahead, up = rgb(0., -math.sin(DOWN), -math.cos(DOWN)), rgb(0., math.cos(DOWN), -math.sin(DOWN)); eye = rgb(1., 0., 0.) * u[:, None] + up * (v[:, None] - 46) - ahead * 420; far = torch.full_like(u, 250.); done = torch.zeros_like(u, dtype=torch.bool)
    for _ in range(170): d = ground(eye + ahead * far[:, None])[0]; far += torch.where(done, 0., d.clamp(-3, 14)); done = done | (far > 820)
    p = eye + ahead * far[:, None]; solid = far < 700; x, y, z = p.unbind(-1); field = lambda q: ground(q)[0]
    n, big = normal(field, p, .6), normal(field, p, 5.); joint = ground(p)[1]; _, who = boulders(p * at(p.new_tensor(.016), p.new_tensor(.03), p.new_tensor(.022)) + fbm(p * .02)[..., None] * .7)
    tex = {name: texture(path) for name, path in (('rock', 'base-rock'), ('slab', 'map/ground/rock'), ('grass', 'map/ground/meadow'))}
    rock, slab = three(tex['rock'], p, big, 150.), three(tex['slab'], p, big, 104.); tone = 1 + ((mix(rock, slab, step(.3, .6, fbm(p * .012 + 4))) * rgb(.35, .4, .25)).sum(-1) * 2.05 - 1) * .6
    col = rgb(.50, .455, .40) * (.82 + .36 * who)[:, None] * tone[:, None]; tuft = noise(at(x * .4, y * .1, z * .3)); moss = step(.50, .70, fbm(at(x * .012, 3., z * .03) + 20) + (tuft - .5) * .25 + step(.18, 0., joint) * .16) * step(.45, .8, n[:, 1])
    fresh = mix(rgb(.20, .26, .14).expand_as(p), rgb(.35, .40, .21).expand_as(p), tuft); col = mix(col, fresh * (.6 + .5 * tone)[:, None], moss * .75)
    dark, q = torch.zeros_like(x), 1.
    for i in range(1, 7): e = i * i * 1.3 + 1.5; dark = dark + (e - field(p + n * e) / .55).clamp(min=0) / e * q; q *= .78
    free = (1 - dark * .42).clamp(0, 1); face = (n * SUN).sum(-1).clamp(min=0); face = face + (step(.15, .7, face) - face) * .5
    lit = col * (rgb(1.10, .92, .70) * (face * (.35 + .65 * free))[:, None] + rgb(.50, .56, .66) * (.35 + .45 * free * (.6 + .4 * n[:, 1]))[:, None]) * (.84 + .16 * step(0., .16, joint))[:, None]
    lit = lit * (.62 + .38 * step(EDGE - 40, EDGE + 90, z)[:, None]) * (1 - .22 * step(40., 110., z))[:, None] * (.86 + .28 * fbm(at(x * .004, 7., 1.)))[:, None]; lit = (lit / (1 + lit * .25) * 1.12).clamp(0, 1) ** .94
    out = torch.cat([lit, solid[:, None].float()], -1).reshape(H, W, 4).cpu().numpy(); down = torch.atan2(-(big @ up), big[:, 0]) + math.pi / 2
    return (out * 255 + .5).astype(np.uint8), down.reshape(H, W).cpu().numpy(), far.reshape(H, W).cpu().numpy()

if __name__ == '__main__':
    picture, flow, far = paint(); parts = []
    # the strokes are measured by the width of the picture: it is painted in pieces that overlap, each as wide as the hollow world upright
    STEP, WIDE, OVER = 900, 1100, 200; whole = np.zeros((H, W, 3), np.float32); weight = np.zeros((H, W, 1), np.float32)
    for left in range(0, W, STEP):
        right = min(W, left + WIDE); piece = brushed(picture[:, left:right], flow[:, left:right], far[:, left:right], np.zeros((H, right - left), np.float32)); share = np.ones(right - left, np.float32)
        if left: share[:OVER] = np.linspace(0, 1, OVER)
        if right < W: share[-OVER:] = np.linspace(1, 0, OVER)
        whole[:, left:right] += piece[..., :3] * share[None, :, None]; weight[:, left:right] += share[None, :, None]
    picture[..., :3] = np.clip(whole / np.maximum(weight, 1e-3), 0, 255); picture[..., 3] = cv2.GaussianBlur(picture[..., 3], (3, 3), 0)
    path = hollow.ART / 'base' / 'ledge.webp'; Image.fromarray(picture).save(path, quality=80, method=6); print(path.stat().st_size)
    ground_ = Image.new('RGBA', (W, H), (70, 84, 96, 255)); ground_.alpha_composite(Image.fromarray(picture)); ground_.convert('RGB').save(hollow.ROOT / 'devlog' / 'review' / 'caverns' / 'ledge.png')
