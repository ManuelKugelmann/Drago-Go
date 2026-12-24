// How a dragon moves when it is seen from the front, from half behind or from behind (public/art/dragons/turns/):
// the picture is bent, there are no bones. Pure. Places: x from the middle, y up from the feet, shares of its height.
import { pawAt } from '../puppet/gaits.js';
import { swell } from './body.js';
import { headSize } from './headSize.js';
import { levelled, trails } from './level.js';
import { CELL } from './shape.js';
import { wingShift } from './wings.js';

/** The cells of a strip, and where in a cell the dragon stands (scripts/cut-turns.py; the shut eyes: scripts/paint-lids.py). */
export const VIEWS = ['front', 'halfBack', 'back'];
export const STRIP = [...VIEWS, 'frontShut'];
/** Which cell shows this moment. */
export const cellOf = (view, frame) => (view === 'front' && (frame.cell === 'blink' || frame.lid > 0.5) ? 'frontShut' : view);
export const VIEW = { floor: 0.88, tall: 0.76 };
const TAU = Math.PI * 2, STANDS = 0.6;
const LIFT = 0.075, BOB = 0.014, ROCK = 0.035, HIP = 0.3; // a foot rises, the body bobs and rocks, the legs end
const FLAP = 0.02, WALK_FLAP = 0.05, FLY_FLAP = 0.2, JOY = 0.1; // how far the tip of a wing goes up and down
const TAIL = 0.05, BREATH = 0.012;
const NECK = [0.44, 0.6], BESIDE = [0.2, 0.32], OVER_WINGS = [0.72, 0.86]; // a longer neck lifts the head: from here up, but neither the wings nor a raised tail beside it
const LONGEST = 70; // px a neck gets longer at most in these views: it is one picture, more would pull at the cheeks and the wings
const NEARER = 0.014; // the head goes against the way of the eye that sees the scene (rig/draw.js)
const RUMP = { at: 0.2, reach: 0.17, slim: 0.3, side: [0.2, 0.34] }; // the paintings from behind are broad at the hips: so much narrower they are shown, but not the raised tail and the wings beside them
const HEAD = { at: 0.8, neck: 0.64 }; // the middle of the head and where it ends
const PX = 1 / 800; // one px of the painting, a share of the height
const FACE = { x: 0, y: 0.8, wide: 0.19, high: 0.15, turn: [0.05, 0.035] }; // from the front: the middle of the face goes along with a look, the edge of the head stays

const ramp = (value, from, to) => { const t = Math.min(1, Math.max(0, (value - from) / (to - from))); return t * t * (3 - 2 * t); };

/** Where a place of the picture goes. frame: of motion.js, body: of body.js. */
export function bendView([x, y], view, frame, body, part) {
    const { walk, stride, gait, fly, mood, breath, wag } = frame, step = Math.sin(TAU * stride);
    const middle = view === 'halfBack' ? -0.04 : 0, out = x - middle, side = out < 0 ? -1 : 1, away = Math.abs(out);
    let dx = 0, dy = 0;
    const tip = 0.1 * (1 - ramp(y, -0.045, -0.005)); // below the feet there is only the tail: a wide tip (lily, fern) swings as a whole
    const hanging = frame.level && view === 'back' ? (part === 'tail' ? trails(y) : 0) : view === 'back' ? (1 - ramp(away, 0.05 + tip, 0.1 + tip)) * (1 - ramp(y, 0.05, 0.36)) : 0;
    const raised = view === 'halfBack' ? ramp(out, 0.2, 0.42) : 0;
    const leg = (1 - ramp(y, 0.08, HIP)) * (1 - hanging) * (1 - raised);
    for (const [foot, late] of [[-1, 0], [1, 0.5]]) {
        const { up } = pawAt(stride + late, STANDS);
        dy += walk * gait.lift * LIFT * up * leg * ramp(foot * out, -0.04, 0.05);
    }
    const above = 1 - leg;
    dy += above * walk * gait.bob * BOB * Math.abs(step) - body.short * PX * ramp(y, 0, HIP) - mood.low * PX * above;
    const longer = Math.min(LONGEST, body.neck ?? 0) * PX, legs = Math.max(0, -body.short * PX);
    dy += longer * ramp(y, ...NECK) * (1 - ramp(away, ...BESIDE) * (view === 'halfBack' ? 1 : 1 - ramp(y, ...OVER_WINGS)));
    dx += (y * ROCK * walk * (0.5 + gait.rock) * step) - Math.max(0, y - 0.65) * 0.6 * ROCK * walk * step;
    dx += out * BREATH * breath * Math.exp(-(((y - 0.35) / 0.2) ** 2));
    if (view !== 'front') dx -= out * RUMP.slim * (1 - frame.level) * Math.exp(-(((y - RUMP.at) / RUMP.reach) ** 2)) * (1 - ramp(away, ...RUMP.side));
    if (view === 'front') {
        const near = Math.exp(-(((x - FACE.x) / FACE.wide) ** 2) - ((y - FACE.y) / FACE.high) ** 2);
        dx += near * FACE.turn[0] * frame.gaze.head[0];
        dy -= near * FACE.turn[1] * frame.gaze.head[1];
        dx -= NEARER * (frame.aside ?? 0) * ramp(y, 0.5, 0.8);
    }
    dx += TAIL * Math.sin(wag) * (hanging * (1 - y) + raised * 0.5 * y);
    // half from behind the wing beside the raised tail is short: it beats gently, or the tail would go with it
    const spread = view !== 'halfBack' ? ramp(away, 0.13, 0.45) : out < 0 ? ramp(away, 0.1, 0.42) : 0.42 * ramp(out, 0.08, 0.25) * (1 - ramp(out, 0.24, 0.38)) * (1 - ramp(y, 0.66, 0.95));
    const wing = spread * ramp(y, 0.08, 0.6) * (1 - ramp(y, 0.7, 1.25));
    const beat = Math.sin(fly ? TAU * stride : wag);
    dy += wing * (mood.wings * 0.3 + FLAP * breath + JOY * frame.joy + (walk * WALK_FLAP + FLY_FLAP * fly) * beat);
    dx -= side * wing * fly * 0.05 * (1 - beat);
    const [wider, higher] = wingShift([x, y], view, body.wings ?? 1, body.narrowed, body.wingShape?.wide);
    const [aside, along] = view === 'back' ? levelled([x, y], frame.level, part, body.tuck) : [0, 0];
    const up = legs + longer, head = headSize({ at: [middle, HEAD.at + up], neck: [middle, HEAD.neck + up], share: body.head, cell: CELL });
    const [shapedX, shapedY] = body.ahead?.length ? swell([x, y], body.ahead) : [x, y]; // its spots lie where they were painted
    return head(swell([shapedX + dx + wider + aside, shapedY + dy + higher + along], [[middle, 0.33 + legs, 0.24, body.belly]]));
}
