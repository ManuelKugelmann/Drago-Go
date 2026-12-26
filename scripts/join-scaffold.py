"""The scaffold the Zahlenmauer stands on, joined from our painted wood: public/art/things/scaffold.webp.

Usage: python scripts/join-scaffold.py
Seen from the front, light from the upper left: a board, 30 px thick, with its upper edge TOP px below the picture's; two posts carry it and go on below the picture.
"""
from joinery import ART, DARK, OAK, PALE, Picture

WIDE, HIGH, TOP = 800, 920, 6
DARK, OAK, PALE = ([round(part + (grey - part) * 0.3) for part in tone] for tone, grey in ((DARK, 100), (OAK, 138), (PALE, 160)))  # weathered, as the wood in the painting


def scaffold():
    p = Picture(WIDE, HIGH)
    p.lay(DARK, (176, 330), (624, 60), 17, 5, shade=0.2)  # the brace, behind the posts
    for i, x in enumerate((168, 632)):
        p.lay(OAK, (x, 24), (x, HIGH + 30), 30, 11 + i, shade=0.35)
        p.nail(x - 5, 300 if i == 0 else 78); p.nail(x + 5, 312 if i == 0 else 66)
    p.lay(DARK, (132, 50), (204, 50), 22, 21, shade=0.4); p.lay(DARK, (596, 50), (668, 50), 22, 22, shade=0.4)  # what the board lies on
    p.lay(PALE, (6, TOP + 15), (WIDE - 6, TOP + 15), 30, 31, shade=0.5)
    for x in (150, 186, 614, 650): p.nail(x, TOP + 16)
    return p.done()


if __name__ == '__main__': scaffold().save(ART / 'things/scaffold.webp', quality=86, method=6)
