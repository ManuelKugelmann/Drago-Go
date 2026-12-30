// The dragon that helps to clear up: painted alive, it hops to the piece the child has tapped and leaps at it when the answer was right.
import { calm } from '../../calm.js';
import { mountDragon } from '../../dragons/canvas.js';
import { extentsOf } from '../../dragons/extents.js';
import { facingOn } from '../../scene3d/facing.js';
import { sceneRatio } from '../../scene3d/fitted.js';
import { element } from '../dom.js';
import { INSIDE } from './flight.js';
import { besideOf } from './room.js';
import { TALL, sharedBy } from './spots.js';

const MOST = 460, ASPECT = 1.5, FLOOR = 0.91; // px its picture has at most; the shape of its canvas, where its feet are until it says so
const SPEED = 5.2, STEP = 0.62, HOP = 0.16, LEAST_SECONDS = 0.35, MOST_SECONDS = 1.5, NEAR = 0.2; // world units a second, and for each hop; how high one is; on so short a way it does not turn
const SMALLER = 0.68, FACE = 0.3, CROWDED = 0.5; // it is no grown dragon's size: the piece is what matters; where its face is, from the middle of its feet, as a share of its length; how much worse a place where it covers a mate is than one behind a rock

/** node, stage: of the cavern. from: { at, tall } where it lives there, or null: it comes in from the left. -> null where it cannot be shown, else { goTo(piece, others: solids of the rest, mates: { at, tall } of the dragons that stand there), leap(), think(), paint(now), box(), drop() } */
export function createDigger({ node, stage, friend, look, from }) {
    const holder = element('div', 'world-live'), tall = TALL * SMALLER, long = extentsOf(1, 'stand').long * tall;
    let at = from?.at ?? null, start = null, goal = null, since = 0, seconds = 0, facing = 'right', then = null, live = null;
    node.prepend(holder);
    holder.style.width = `${Math.round((MOST * ASPECT) / sceneRatio())}px`;
    try { live = mountDragon(holder, friend, { ...look, ground: true, look: 'child', lively: true, inScene: true, sun: stage.sun, place: stage.place }); } catch (error) { console.warn(error); }
    if (!live) { holder.remove(); return null; }
    const floor = () => parseFloat(holder.style.getPropertyValue('--dragon-floor')) / 100 || FLOOR;
    const turn = (to) => { if (to !== facing) live.set({ facing: facing = to }); };

    return {
        /** Beside a piece (pieceIn of room.js), where it is seen well and none of its mates stands behind or before it; resolves when it is there. */
        goTo(piece, others, mates) {
            const there = mates.map((mate) => stage.seen(mate, INSIDE)), crowded = (at) => Math.max(0, ...there.map((mate) => sharedBy(stage.seen({ at, tall }, INSIDE), mate, long / tall)));
            const { at: spot, side } = besideOf(piece, long, tall, others, (at) => stage.unseen(at, long, tall) + CROWDED * crowded(at));
            return this.goAt(spot, side);
        },
        /** To that place; side: 1 when what it works at is at its left. */
        goAt(spot, side) {
            start = at ?? [-stage.halfWide(spot[2]) - long, spot[1], spot[2]];
            goal = spot;
            const way = Math.hypot(goal[0] - start[0], goal[2] - start[2]);
            seconds = calm() ? 0 : Math.min(MOST_SECONDS, Math.max(LEAST_SECONDS, way / SPEED));
            since = 0;
            turn(facingOn(start, goal));
            live.set({ way: way > NEAR ? { x: goal[0] - start[0], z: goal[2] - start[2] } : null });
            return new Promise((done) => { then?.(); then = () => { live.set({ way: null }); turn(side < 0 ? 'right' : 'left'); done(); }; });
        },
        leap() { live.action('pounce'); },
        cheer() { live.action('happy'); },
        think() { live.action('peek'); },
        paint(now) {
            if (goal) {
                since ||= now;
                const t = seconds ? Math.min(1, (now - since) / 1000 / seconds) : 1, way = Math.hypot(goal[0] - start[0], goal[2] - start[2]), hops = Math.max(1, Math.round(way / STEP));
                at = start.map((value, i) => value + (goal[i] - value) * t);
                if (t < 1) at[1] += Math.abs(Math.sin(t * hops * Math.PI)) * HOP;
                else { goal = null; const arrived = then; then = null; arrived?.(); }
            }
            if (at) stage.digs(holder.querySelector('canvas'), floor(), at, tall);
        },
        /** Where it is, or will be, on the screen: { x: of its face, y: of its feet, height }, px. */
        box() { const { x, y, height } = stage.seen({ at: goal ?? at, tall }, INSIDE); return { x: x + (facing === 'left' ? -FACE : FACE) * (long / tall) * height, y, height }; },
        pause(on) { holder.hidden = on; },
        drop() { stage.digs(null); live.destroy(); holder.remove(); then?.(); then = null; },
    };
}
