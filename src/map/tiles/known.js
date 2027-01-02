// The map pieces that are there, and what lies where on them. Pure.
import { tileAt } from '../geo.js';
import { sortIntoSquares, touch } from './ask.js';

/** frame: createFrame(). zoom: the level of the pieces. A piece is { x, y } with its things (decode.js). */
export function createKnown(frame, zoom) {
    const pieces = new Map(); // 'x/y' -> { tile, things, edges, squares: made with the first question }
    let all = null, byLayer = {};
    const pieceAt = (lat, lon) => { const at = tileAt(lat, lon, zoom); return pieces.get(`${Math.floor(at.x)}/${Math.floor(at.y)}`); };
    const squaresOf = (piece) => (piece.squares ??= sortIntoSquares(piece.things, piece.edges));
    function inBox(layer, box) {
        let found = null;
        for (const piece of pieces.values()) {
            if (!touch(piece.edges, box)) continue;
            const more = squaresOf(piece).box(box, layer);
            found = found ? [...found, ...more] : more;
        }
        return found ?? [];
    }
    return {
        add(tile, things) { pieces.set(`${tile.x}/${tile.y}`, { tile, things, edges: edgesOf(tile, frame, zoom), squares: null }); all = null; byLayer = {}; },
        drop(tile) { if (pieces.delete(`${tile.x}/${tile.y}`)) { all = null; byLayer = {}; } },
        /** Everything known, from all pieces. */
        things: () => (all ??= [...pieces.values()].flatMap((piece) => piece.things)),
        /** Everything known of one layer. */
        of(layer) { return (byLayer[layer] ??= this.things().filter((thing) => thing.layer === layer)); },
        /** Whether the piece with this place is there. */
        has: (lat, lon) => Boolean(pieceAt(lat, lon)),
        /** The things that may lie at the place; null while its piece is missing. */
        near(lat, lon) {
            const piece = pieceAt(lat, lon);
            if (!piece) return null;
            return squaresOf(piece)(...frame.toXY(lat, lon));
        },
        /** The things of one layer (null: of all) whose box comes within `gap` metres of a point, in metres of the frame. */
        around: (layer, x, y, gap) => inBox(layer, [x - gap, y - gap, x + gap, y + gap]),
        /** The same for those whose box touches the one from one point to another, [x, y]. */
        between: (layer, [ax, ay], [bx, by]) => inBox(layer, [Math.min(ax, bx), Math.min(ay, by), Math.max(ax, bx), Math.max(ay, by)])
    };
}

/** The edges of a piece in metres: [x0, y0, x1, y1]. */
export function edgesOf(tile, frame, zoom) {
    const { left, top, size } = frame.ofTile(tile.x, tile.y, zoom);
    return [left, top - size, left + size, top];
}
