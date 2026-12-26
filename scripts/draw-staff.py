"""What is made of wood and hemp in the pit of "Steinschatz": the measuring staff, the small boards with the names of the layers, the red one of a flag
and the cord it hangs on. python scripts/draw-staff.py -> public/art/dig/staff.webp, tag.webp, flag.webp, cord.webp (two px for one on the page, the cord three; dig.css stretches the boards' middle)"""
from pathlib import Path
from PIL import Image
from joinery import PALE, Picture

ART = Path(__file__).resolve().parent.parent / 'public/art/dig'
RED = (166, 74, 54)

def sawn(wide, high, tone, seed):
    """one board with a little room round it for its shadow"""
    return Picture(wide, high).lay(tone, (5, high / 2 - 2), (wide - 6, high / 2 - 2), high - 13, seed, shade=.35, light=.8).done()

sawn(420, 104, PALE, 14).rotate(-90, Image.BICUBIC, expand=True).save(ART / 'staff.webp', quality=88, method=6)
sawn(132, 48, PALE, 100).save(ART / 'tag.webp', quality=88, method=6)
sawn(112, 60, RED, 7).save(ART / 'flag.webp', quality=88, method=6)
Image.open(ART.parent / 'school/rope.webp').rotate(90, expand=True).save(ART / 'cord.webp', quality=88, method=6)
