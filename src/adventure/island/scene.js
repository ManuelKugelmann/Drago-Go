// The adventure's island in real depth: its painting on its own relief, the marks at its places, the dragon on the path, small things that move.
// Every thing has its place in space; which covers which follows from that.
import { hangInDepth } from '../../ambient/deep.js';
import { artPath, numbersPath } from '../../art.js';
import { AMBIENT_ISLAND } from '../../data/ambientIsland.js';
import { ISLAND } from '../../data/island.js';
import { netMesh, placeOf, unpackFar } from '../../kit/net.js';
import { eyeOn } from '../../kit/pan.js';
import { shadow } from '../../kit/soft.js';
import { fitted } from '../../scene3d/fitted.js';
import { windowCamera } from '../../scene3d/maths.js';
import { createStage } from '../../scene3d/stage.js';
import { letGo, unpacked } from '../../unpacked.js';

const HOURS = { day: [1, 1, 1, 0], dusk: [1, 0.84, 0.78, 0.04], night: [0.46, 0.56, 0.86, 0.16] }; // the light on everything
const SHINING = [1, 1, 1, 0], LIT = 0.45; // what shines by itself; and so much of the evening is taken off the dragon: it is what the child looks at
const NEARER = 3; // metres the dragon stands before its place on the path: its feet are not in the ground

/** The name of the painting: the middle of the island is enough for an upright window, and sharper. */
export const paintingOf = ({ near }) => (near ? 'deep/island' : 'deep/island-wide');

/**
 * canvas: fills the window; time: 'day' | 'dusk' | 'night'. -> null where it cannot be shown, else {
 *   seen(numbers)   the window has another size (islandOn of way.js); resolves when the painting for it hangs, fails when it does not load
 *   draw({ camera (kit/pan.js), aside: [x, y] metres, seconds (null: nothing moves), marks (marks.js), dragon: { at, width, height, below, picture, fresh } or null })
 *   leave() }
 */
export async function createIslandScene(canvas, time) {
    let stage = null;
    try { stage = createStage(canvas); } catch (error) { console.warn(error); }
    if (!stage) return null;
    const onScreen = fitted(canvas), shade = shadow();
    const hour = HOURS[time] ?? HOURS.day, lit = (share) => hour.map((part, i) => part + (SHINING[i] - part) * share), onDragon = lit(LIT);
    stage.light(hour);
    let numbers = null, net = null, hung = null, ambient = null, there = new Set();

    async function hang(next) {
        const name = paintingOf(next);
        net ??= fetch(numbersPath('deep/island')).then((answer) => answer.json()).then((one) => ({ ...one, far: unpackFar(one) }));
        const [painting, relief] = await Promise.all([unpacked(artPath(name)), net]);
        if (!stage || paintingOf(numbers) !== name) { letGo(painting); return; }
        stage.mesh('island', netMesh(ISLAND, relief, relief.far, next.near ? ISLAND.near : 1), painting, { edges: true });
        letGo(hung);
        hung = painting;
        if (ambient) return;
        const { columns, rows, far } = relief, depth = (u, v) => far[Math.round(v * rows) * (columns + 1) + Math.round(u * columns)];
        ambient = hangInDepth(stage, AMBIENT_ISLAND[time] ?? AMBIENT_ISLAND.day, { pointAt: (u, v, away) => placeOf(ISLAND, u, v, away), depth, across: ISLAND.unit[0] / ISLAND.away });
    }

    return {
        seen(next) {
            const before = numbers && paintingOf(numbers);
            numbers = next;
            return before === paintingOf(next) ? Promise.resolve() : hang(next);
        },
        draw({ camera, aside, seconds, marks, dragon }) {
            if (!stage || !hung) return;
            onScreen.fit();
            const now = new Set(marks.map(({ key }) => key));
            for (const key of there) if (!now.has(key)) stage.remove(key);
            there = now;
            for (const { key, shines, glow, ...sheet } of marks) stage.sheet(key, { ...sheet, shared: true, light: shines ? lit(shines) : null, glow: glow ? 1 : 0, onTop: Boolean(glow), haze: [0, 0, 0, glow ? 1 - glow : 0] });
            if (dragon) {
                const { at: [x, y, z], fresh, ...sheet } = dragon;
                stage.sheet('dragon', { ...sheet, at: [x, y, z + NEARER], light: onDragon });
                stage.sheet('dragon-shade', { at: [x, y, z + NEARER - 1], width: sheet.width * 0.5, height: sheet.width * 0.11, below: 0.5, picture: shade, shared: true });
                if (fresh) stage.repaint('dragon');
            }
            ambient(seconds);
            const { eye, window } = eyeOn(numbers, camera, aside, canvas.clientWidth, canvas.clientHeight);
            stage.look(windowCamera({ eye, window, near: 200, far: 5000 }));
            stage.draw();
        },
        leave() {
            onScreen.leave();
            stage?.dispose();
            stage = null;
            letGo(hung);
        },
    };
}
