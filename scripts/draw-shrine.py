# Draws the shrine Funkel sits on in the adventure places (public/art/adventure/shrine.webp): out of paintings of the game (slabs, bush), the rest as SVG, painted by Chrome, then brushed over.
# A picture is 100 x 100 units, the foot stands at the bottom centre. Run by hand: python scripts/draw-shrine.py
from pathlib import Path
from cel import body, painted, painting, surface

OUT = Path(__file__).resolve().parent.parent / 'public/art/adventure/shrine.webp'
PX = 224

def shrine():
    """A small altar of painted slabs: Funkel sits on it, the gems are laid into the front by the game (`sockets` in things.js)."""
    slab = lambda k, x, y, wide, high: painting(f'../../scripts/kit/slab-{k}', x, y, wide, high)
    dark = '<path d="M12 53H88V59H12ZM10 81H90V85H10Z" fill="#2c2420" opacity="0.4"/>'  # the shade under what stands out
    panel = '<path d="M17 63Q17 60 20 60H80Q83 60 83 63V77Q83 80 80 80H20Q17 80 17 77Z" fill="#5f584e" opacity="0.55"/><path d="M19 80.500H81" stroke="#e6dfce" stroke-width="1.200" stroke-linecap="round" opacity="0.6"/>'
    top = body('top', 'M14 34Q50 30 86 34L96 44Q50 48 4 44Z', '#dcd5c4', '#bdb5a3', '#8b8374', surface('top', 0.06, 0.12, '#4a4238', 0.6, 3))
    cushion = '<ellipse cx="50" cy="38.500" rx="24" ry="4.200" fill="#e6cf8c" opacity="0.6"/>'
    moss = lambda x, y, wide, turn: painting('encounter/bush', x, y, wide, wide * 0.6, f'transform="rotate({turn} {x + wide / 2} {y + wide * 0.3})"')
    block = body('block', 'M12 46H88Q91 46 91 50V86H9V50Q9 46 12 46Z', '#d0c8b6', '#aca492', '#7a7265', surface('block', 0.05, 0.08, '#40382e', 0.7, 6) + surface('pits', 0.4, 0.4, '#40382e', 0.3, 2))
    return block + slab(1, 1, 81, 98, 18) + panel + dark + top + slab(2, 3, 42, 94, 12) + cushion + moss(2, 34, 20, -8) + moss(80, 82, 18, 6)


if __name__ == '__main__':
    painted([('shrine', shrine())], PX)['shrine'].save(OUT, quality=88, method=6)
    print(OUT.name, OUT.stat().st_size)
