// The painted layers of the garden give way a little when the phone is tilted or the mouse moves: what is far goes along with the eye, the plants right
// in front go against it, the lawn with all that stands on it stays. Panning moves the layers by `transform`; this uses `translate`, so both add up.
import { covered } from '../dragons/painted/canvas.js';
import { createLean } from '../encounter/lean.js';
import { PLAIN_FROM, detail } from '../fidelity.js';
import { createLoop } from '../loop.js';

const ASIDE = 20, UP = 5; // scene units the eye moves
const GAP = 50, REST = 200; // ms from picture to picture while it moves; and how often it is asked while it does not
const SEEN = 1; // px: less than that nobody sees, and a hand is never quite still

/** How much wider a layer has to be at either side, scene units. speed: of the layer, as in parallax/maths.js. */
export const roomFor = (speed) => ASIDE * Math.abs(1 - speed);
/** Where the upper edge of a layer is, px from that of the window, for an eye that does not lean. layer: of landscape.js; sky: px over the garden; unit: px of a scene unit */
export const upperEdge = ({ still, reaches, speed, top }, sky, unit) => (still ? 0 : Math.min(sky + top * unit, reaches ? -UP * Math.abs(1 - speed) * unit : Infinity));
/** Where a layer stands for an eye that leans aside and up (-1 .. 1), scene units. */
export const leant = (speed, aside, up) => [ASIDE * (1 - speed) * aside, -UP * (1 - speed) * up];

/** stage: the garden's element; layers: [{ node, speed, still: it does not move up and down }]; unit(): px of a scene unit. -> stop() */
export function leanLayers(stage, layers, unit) {
    if (detail('scene') >= PLAIN_FROM) return () => {};
    const lean = createLean();
    let last = 0, shown = [0, 0];
    const loop = createLoop((now, anew) => {
        const aside = lean.at(anew ? 0 : Math.min(0.3, (now - last) / 1000)), up = lean.up();
        last = now;
        if (Math.hypot(aside - shown[0], up - shown[1]) * ASIDE * unit() < SEEN) return REST;
        shown = [aside, up];
        for (const { node, speed, still } of layers) {
            const [x, y] = leant(speed, aside, up).map((way) => (way * unit()).toFixed(1));
            node.style.translate = `${x}px ${still ? 0 : y}px`;
        }
        return GAP;
    }, () => covered(stage));
    loop.start();
    return () => { loop.stop(); lean.stop(); };
}
