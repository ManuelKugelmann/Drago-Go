// The dragon that helps to clear up: painted alive, it runs to the piece the child has tapped and leaps at it when the answer was right.
import { calm } from '../../calm.js';
import { mountDragon } from '../../dragons/canvas.js';
import { extentsOf } from '../../dragons/extents.js';
import { touched } from '../../dragons/touched.js';
import { facingOn } from '../../scene3d/facing.js';
import { sceneRatio } from '../../scene3d/fitted.js';
import { element } from '../dom.js';
import { INSIDE } from './flight.js';
import { besideOf } from './room.js';
import { TALL, coveredBy, sharedBy } from './spots.js';
import { THICK, bodiesOf, standing } from './walk.js';

const MOST = 460, ASPECT = 1.5, FLOOR = 0.91; // px its picture has at most; the shape of its canvas, where its feet are until it says so
const SPEED = 5.2, HOMEWARD = 7.5, LEAST_SECONDS = 0.35, MOST_SECONDS = 1.5, NEAR = 0.2; // world units a second, and on its way home, where nobody waits for it; on so short a way it does not turn
const FIGURE = 0.85, FINGER = 14, SEEN_MS = 1500; // how much of its canvas's height it fills (stage.js); px: a finger that misses it by so much still means it; so long its first picture is waited for
const SMALLER = 0.68, FACE = 0.3, CROWDED = 0.5; // it is no grown dragon's size: the piece is what matters; where its face is, from the middle of its feet, as a share of its length; how much worse a place where it covers a mate is than one behind a rock

/** node, stage: of the cavern. from: { at, tall } where it lives there, or null: it comes in from the left. -> null where it cannot be shown, else { goTo(piece, others: solids of the rest, mates: { at, tall } of the dragons that stand there), leap(), think(), paint(now), box(), drop() } */
export function createDigger({ node, stage, friend, look, from, quiet, onSeen }) {
    const holder = element('div', 'world-live'), tall = TALL * SMALLER, long = extentsOf(1, 'stand').long * tall, world = node.querySelector(':scope > canvas');
    let at = from?.at ?? null, start = null, goal = null, since = 0, seconds = 0, facing = 'right', then = null, live = null;
    let high = from?.tall ?? tall, grows = [high, high], leaves = false, called = 0, shown = false, free = false; // as tall as it is now: at its place as it lives there; it goes away for good; when it was called, and whether there is a picture of it
    node.prepend(holder);
    holder.style.width = `${Math.round((MOST * ASPECT) / sceneRatio())}px`;
    try { live = mountDragon(holder, friend, { ...look, ground: true, look: 'child', lively: true, inScene: true, sun: stage.sun, place: stage.place }); } catch (error) { console.warn(error); }
    if (!live) { holder.remove(); return null; }
    const floor = () => parseFloat(holder.style.getPropertyValue('--dragon-floor')) / 100 || FLOOR;
    const turn = (to) => { if (to !== facing) live.set({ facing: facing = to }); };
    const seen = () => { const { left, top } = node.getBoundingClientRect(), { x, y, height } = stage.seen({ at: at ?? start, tall: high }, null); return { x: left + x, y: top + y, height }; }; // its feet on the screen, in the last picture
    live.feel(world, seen, { quiet }); // what can be tapped lies over the picture of the world, so it comes first
    const outOfSight = () => { const { x, height } = stage.seen({ at, tall: high }, null), half = (height * long) / tall / 2; return x + half < 0 || x - half > node.clientWidth; };

    return {
        /** Beside a piece (pieceIn of room.js), where it is seen well, behind nothing that stands in the room, none of the other pieces (heaps: { at, tall, wide } of them), and none of its mates stands behind or before it; resolves when it is there. */
        goTo(piece, others, mates, heaps) {
            const there = mates.map((mate) => stage.seen(mate, INSIDE)), crowded = (at) => Math.max(0, ...there.map((mate) => sharedBy(stage.seen({ at, tall }, INSIDE), mate, long / tall)));
            const things = [...standing(stage.stands), ...heaps], covered = (at) => coveredBy(stage.seen({ at, tall }, INSIDE), things.filter((thing) => thing.at[2] > at[2]).map((thing) => ({ ...stage.seen(thing, INSIDE), wide: thing.wide })), long / tall, 2 * THICK);
            const { at: spot, side } = besideOf(piece, long, tall, [...others, ...bodiesOf(stage.stands)], (at) => stage.unseen(at, long, tall) + covered(at) + CROWDED * crowded(at));
            return this.goAt(spot, side);
        },
        /** To that place; side: 1 when what it works at is at its left, 0: nothing, it looks to the side it went to. size: as tall as it is there. most: seconds it takes at most */
        goAt(spot, side, size = tall, speed = SPEED, most = MOST_SECONDS) {
            leaves = false;
            free = side === 0;
            grows = [high, size];
            start = at ?? [-stage.halfWide(spot[2]) - long, spot[1], spot[2]];
            goal = spot;
            const way = Math.hypot(goal[0] - start[0], goal[2] - start[2]);
            seconds = calm() ? 0 : Math.min(most, Math.max(LEAST_SECONDS, way / speed));
            since = 0;
            turn(facingOn(start, goal));
            const ends = (side || start[0] - goal[0]) < 0 ? 'right' : 'left';
            live.set({ way: way > NEAR ? { x: goal[0] - start[0], z: goal[2] - start[2] } : null });
            return new Promise((done) => { then?.(); then = () => { live.set({ way: null }); turn(ends); done(); }; });
        },
        /** Back to its place, or as far as it can be seen; without one the way it came. */
        leave(home) {
            const [, y, z] = at ?? start, was = free, there = this.goAt(home?.at ?? [-stage.halfWide(z) - long, y, z], 1, home?.tall, HOMEWARD);
            leaves = true;
            free = was;
            return there;
        },
        /** It stays where it is. -> { at, tall } there */
        stops() {
            at ??= start;
            goal = null;
            live.set({ way: null });
            return { at, tall: high };
        },
        /** Where it is now, or null: it has not come in yet. */
        where: () => at,
        moves: () => goal !== null,
        /** Whether that click was a tap on it, not the end of a stroke. */
        hit(event) { return live.tapped() && this.meant(event); },
        /** Whether that click was on it, or the end of a stroke. */
        meant({ clientX, clientY }) {
            const picture = holder.querySelector('canvas'), { x, y, height } = seen(), size = height / FIGURE;
            return !live.tapped() || Boolean(picture && touched(picture, { left: x - (size * ASPECT) / 2, top: y - size * floor(), width: size * ASPECT, height: size }, clientX, clientY, FINGER));
        },
        leap() { live.action('pounce'); },
        cheer() { live.action('happy'); },
        think() { live.action('peek'); },
        paint(now) {
            called ||= now;
            if (!shown) { // until then the one at its place stands for it
                if (!live.head() && now - called < SEEN_MS) return;
                shown = true;
                onSeen();
            }
            if (goal) {
                since ||= now;
                const t = seconds ? Math.min(1, (now - since) / 1000 / seconds) : 1, before = at ?? start;
                at = start.map((value, i) => value + (goal[i] - value) * t);
                high = grows[0] + (grows[1] - grows[0]) * t;
                live.went(Math.hypot(at[0] - before[0], at[2] - before[2]) / high);
                if (t === 1 || (leaves && outOfSight())) { goal = null; const arrived = then; then = null; arrived?.(); }
            }
            if (at) stage.digs(holder.querySelector('canvas'), floor(), at, high, free);
        },
        /** Where it is, or will be, on the screen: { x: of its face, y: of its feet, height }, px. */
        box() { const { x, y, height } = stage.seen({ at: goal ?? at, tall }, INSIDE); return { x: x + (facing === 'left' ? -FACE : FACE) * (long / tall) * height, y, height }; },
        pause(on) { holder.hidden = on; },
        drop() { stage.digs(null); live.destroy(); holder.remove(); then?.(); then = null; },
    };
}
