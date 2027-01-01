// The rubble in a cavern: each piece lies at its place in the painted world, and over it, on the page, what is tapped (which pieces and what they take: src/clear/heap.js).
import { artPath } from '../../art.js';
import { stateOf } from '../../clear/heap.js';
import { coat } from '../../clear/coat.js';
import { lump } from '../../clear/lump.js';
import { GONE_AFTER, crumbs, pile, shaken } from '../../clear/loose.js';
import { RUBBLE } from '../../data/rubble.js';
import { letGo, sizeOf, unpacked } from '../../unpacked.js';
import { element } from '../dom.js';
import { INSIDE } from './flight.js';
import { solidOf } from './room.js';

const BEHIND = 1.2; // units to the side of who stands in front
const LEAST = 52, STEP = 6; // px: what a finger finds; in such steps a button follows its piece when somebody leans
const CRUMB = { stone: 'things/material-stone', wood: 'things/material-wood', crystal: 'things/material-crystal', fibre: 'things/material-fibre' };
const LOOKS = { whole: '', cracked: '-cracked', gone: '-rest' };

/** The same picture in other colours. */
function coated(picture, colours) {
    const [width, height] = sizeOf(picture), canvas = Object.assign(document.createElement('canvas'), { width, height }), ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(picture, 0, 0);
    letGo(picture);
    const points = ctx.getImageData(0, 0, width, height);
    coat(points.data, colours);
    ctx.putImageData(points, 0, 0);
    return canvas;
}

/** colours: of COATS (data/rubble.js), or null; onPick(id): a piece was tapped. -> { show(pieces, hits), place(), follow(), paint(now, came): came 0 .. 1, how far a dragon has come to the front: what lies behind its head gets small meanwhile, or it would seem to wear it, strike(id, hits): it cracks or comes away, boxOf(id) (px), spotOf(id), solids(but), buttonOf(id), drop() } */
export function createRubble({ node, stage, colours = null, onPick }) {
    const all = element('div', 'world-homes world-rubble'), shown = new Map(), pictures = new Map(); // piece id -> { piece, state, button, struck: when, whole: it was struck away, spot }
    node.append(all);
    let gone = false;

    const load = (name) => pictures.get(name) ?? pictures.set(name, unpacked(artPath(name)).catch(() => null).then((picture) => {
        if (gone) letGo(picture);
        if (!picture) return null;
        const [width, height] = sizeOf(picture);
        return { on: colours && name.startsWith('clear/') ? coated(picture, colours) : picture, shape: width / height };
    })).get(name);
    const ready = new Map(); // name -> picture that is there
    const pictureOf = (name) => { if (!ready.has(name)) { ready.set(name, null); load(name).then((one) => ready.set(name, one ?? drawn(name))); } return ready.get(name); };
    const artOf = ({ kind }, state = 'whole') => RUBBLE[kind].art ?? `clear/${kind}${LOOKS[state]}`;
    /** In place of a whole piece whose picture is missing. */
    function drawn(name) {
        const kind = Object.keys(RUBBLE).find((one) => artOf({ kind: one }) === name), on = kind ? lump(Object.keys(RUBBLE[kind].gives)[0]) : null;
        return on && { on, shape: on.width / on.height };
    }
    const gives = (piece) => Object.keys(RUBBLE[piece.kind].gives)[0];

    /** Where it lies; known once the picture of the whole piece is there. */
    function spotOf(one) {
        const name = artOf(one.piece), whole = pictureOf(name);
        if (whole) one.spot ??= stage.pieceIn(one.piece, RUBBLE[one.piece.kind].high, whole.shape);
        return one.spot;
    }
    function boxOf(id) {
        const one = shown.get(id), spot = one && spotOf(one);
        if (!spot) return null;
        const { x, y, height } = stage.seen({ at: spot.at, tall: spot.high }, INSIDE);
        return { x, y, height, width: (height * spot.width) / spot.high };
    }
    function place() {
        for (const [id, { button }] of shown) {
            const box = boxOf(id);
            button.hidden = !box;
            if (!box) continue;
            const top = Math.max(0, box.y - box.height), width = Math.max(LEAST, box.width * 0.9), height = Math.max(LEAST, box.y - top);
            button.style.cssText = `left:${box.x - width / 2}px;top:${box.y - height}px;width:${width}px;height:${height}px;translate:none;border-radius:30%`;
            Object.assign(shown.get(id), { rest: box, off: '' });
        }
    }
    function away(id) {
        const one = shown.get(id);
        stage.away(`piece-${id}`);
        for (let i = 0; i < one.flying; i++) stage.away(`crumb-${id}-${i}`);
        one.button.remove();
        shown.delete(id);
    }

    return {
        /** pieces: [{ id, kind, x, tall, small? }] (data/rubble.js); what is cleared away does not lie there any more. */
        show(pieces, hits) {
            for (const [id, one] of shown) if (!one.struck && !pieces.some((piece) => piece.id === id && stateOf(piece, hits) !== 'gone')) away(id);
            for (const piece of pieces) {
                const state = stateOf(piece, hits), known = shown.get(piece.id);
                if (known) { if (!known.struck) known.state = state; continue; }
                if (state === 'gone') continue;
                const button = element('button', 'world-home world-piece');
                button.type = 'button';
                button.setAttribute('aria-label', RUBBLE[piece.kind].name);
                button.addEventListener('click', () => onPick(piece.id));
                all.append(button);
                shown.set(piece.id, { piece, state, button, struck: 0, flying: 0, spot: null });
                for (const more of ['cracked', 'gone']) load(artOf(piece, more));
            }
            place();
        },
        place,
        follow() {
            for (const one of shown.values()) {
                if (!one.rest || !one.spot) continue;
                const { x, y } = stage.seen({ at: one.spot.at, tall: one.spot.high }, null), off = [x - one.rest.x, y - one.rest.y].map((px) => `${Math.round(px / STEP) * STEP}px`).join(' ');
                if (off !== one.off) one.button.style.translate = one.off = off;
            }
        },
        strike(id, hits) {
            const one = shown.get(id);
            if (!one) return;
            one.struck = performance.now();
            one.state = stateOf(one.piece, hits);
            if (one.state === 'gone') one.button.hidden = true;
        },
        paint(now, came = 0) {
            for (const [id, one] of [...shown]) {
                const known = one.spot, spot = spotOf(one), art = pictureOf(artOf(one.piece, one.state)) ? artOf(one.piece, one.state) : artOf(one.piece), picture = pictureOf(art);
                if (!spot || !picture) continue;
                if (!known) place();
                const { at: [x, y, z], high, width } = spot, seconds = one.struck ? (now - one.struck) / 1000 : -1, gonePiece = one.state === 'gone';
                if (gonePiece && seconds >= GONE_AFTER) { away(id); continue; }
                const part = gonePiece ? pile(seconds) : 1, full = came && Math.abs(x - stage.front[0]) < BEHIND ? 1 - came : 1; // every state is as wide as the whole piece
                if (full < 0.02) { stage.away(`piece-${id}`); continue; }
                stage.stand(`piece-${id}`, picture.on, { at: [x + shaken(seconds) * high, y, z], width: width * full, height: (width / picture.shape) * part * full, shade: part > 0.5 && full === 1, art });
                const crumb = pictureOf(CRUMB[gives(one.piece)]), flies = crumb ? crumbs(seconds, id.charCodeAt(0), gonePiece) : [];
                for (let i = 0; i < Math.max(one.flying, flies.length); i++) {
                    const bit = flies[i], size = bit && bit.size * high * (1 - bit.faded);
                    if (!bit || size < 0.01) stage.away(`crumb-${id}-${i}`);
                    else stage.stand(`crumb-${id}-${i}`, crumb.on, { at: [x + bit.x * high * 0.6, y + bit.y * high, z + 0.2 + i * 0.01], width: (i % 2 ? -size : size) * crumb.shape, height: size });
                }
                one.flying = flies.length;
                if (one.struck && !gonePiece && !flies.length) one.struck = 0;
            }
        },
        boxOf,
        spotOf: (id) => (shown.has(id) ? spotOf(shown.get(id)) : null),
        /** What nobody walks through. */
        /** The other pieces that still lie there, as things somebody may stand behind: [{ at, tall, wide: as a share of that }]. */
        heaps: (but) => [...shown].filter(([id, one]) => one.spot && id !== but && one.state !== 'gone').map(([, { spot }]) => ({ at: spot.at, tall: spot.high, wide: spot.width / spot.high })),
        solids: (but = null) => [...shown].filter(([id, one]) => one.spot && id !== but && one.state !== 'gone').map(([, { spot }]) => solidOf(spot)),
        buttonOf: (id) => shown.get(id)?.button ?? null,
        first: () => [...shown.values()].find((one) => one.state !== 'gone')?.button ?? null,
        drop() { gone = true; for (const one of ready.values()) letGo(one?.on); all.remove(); },
    };
}
