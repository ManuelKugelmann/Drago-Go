# Run by hand after a repaint in gen-art.mjs (entries with REPAINT): python scripts/match-colours.py <old> <new> <out>
# Needs Pillow. The repaint keeps its drawing and takes its colours from the old picture:
# brightness matched in mean and spread, colour taken mostly from the old picture's soft colour layer.
import sys
from PIL import Image, ImageStat, ImageFilter
old = Image.open(sys.argv[1]).convert('YCbCr'); new = Image.open(sys.argv[2]).convert('YCbCr').resize(old.size, Image.LANCZOS)
oy, ocb, ocr = old.split(); ny, ncb, ncr = new.split()
so, sn = ImageStat.Stat(oy), ImageStat.Stat(ny)
k = 1 + (so.stddev[0] / max(1e-6, sn.stddev[0]) - 1) * .85
y = ny.point(lambda v: max(0, min(255, int((v - sn.mean[0]) * k + so.mean[0]))))
soft = lambda c: c.filter(ImageFilter.GaussianBlur(10))
cb = Image.blend(ncb, soft(ocb), .75); cr = Image.blend(ncr, soft(ocr), .75)
Image.merge('YCbCr', (y, cb, cr)).convert('RGB').save(sys.argv[3], quality=84, method=6)
