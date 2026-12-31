// The adventure's island in real depth: its painting on its own relief, the marks at its places, the dragon on the path, small things that move.
// Every thing has its place in space; which covers which follows from that.
import { hangInDepth } from '../../ambient/deep.js';
import { artPath, numbersPath } from '../../art.js';
import { AMBIENT_ISLAND } from '../../data/ambientIsland.js';
import { ISLAND } from '../../data/island.js';
import { LIGHTS } from '../../data/light.js';
import { netMesh, placeOf, unpackFar } from '../../kit/net.js';
import { eyeOn, pixelsAcross } from '../../kit/pan.js';
import { shadow } from '../../kit/soft.js';
import { blend, blendLight, nameOf } from '../../map/three/sunlit.js';
import { fitted, sceneRatio } from '../../scene3d/fitted.js';
import { windowCamera } from '../../scene3d/maths.js';
import { createStage } from '../../scene3d/stage.js';
import { letGo, unpacked } from '../../unpacked.js';

const SHINING = [1, 1, 1, 0]; // what shines by itself
const LIT = { day: 0, dusk: 0.45, night: 0.8 }; // so much of the hour is taken off the dragon: it is what the child looks for first, a dark one in the dark wood, too
const NEARER = 3; // metres the dragon stands before its place on the path: its feet are not in the ground

/** The name of the painting. */
export const PAINTING = 'deep/island';

/**
 * canvas: fills the window; dark: of darkNow() in sunset.js. -> null where it cannot be shown, else {
 *   seen(numbers)   the window has another size (islandOn of way.js); resolves when the painting hangs, fails when it does not load
 *   draw({ camera (kit/pan.js), aside: [x, y] metres, seconds (null: nothing moves), marks (marks.js), dragon: { at, width, height, below, picture, fresh } or null })
 *   leave() }
 */
export async function createIslandScene(canvas, dark) {
    let stage = createStage(canvas, { patient: true });
    if (!stage) return null;
    const onScreen = fitted(canvas), shade = shadow();
    const hour = blendLight(dark, (name) => LIGHTS[name].place), lit = (share) => hour.map((part, i) => part + (SHINING[i] - part) * share), onDragon = lit(blend(dark, (name) => LIT[name]));
    stage.light(hour);
    let numbers = null, hanging = null, hung = false, ambient = null, there = new Set();

    async function hang() {
        const most = pixelsAcross(ISLAND.unit, canvas.clientWidth, canvas.clientHeight, sceneRatio());
        const [painting, relief] = await Promise.all([unpacked(artPath(PAINTING), most), fetch(numbersPath(PAINTING)).then((answer) => answer.json()).then((one) => ({ ...one, far: unpackFar(one) }))]);
        if (!stage) { letGo(painting); return; }
        stage.mesh('island', netMesh(ISLAND, relief), painting, { edges: true });
        const fine = await stage.ready();
        letGo(painting); // the graphics card has it now
        if (!stage) return;
        if (!fine) throw new Error('the island cannot be drawn in depth');
        hung = true;
        const { columns, rows, far } = relief, depth = (u, v) => far[Math.round(v * rows) * (columns + 1) + Math.round(u * columns)];
        ambient = hangInDepth(stage, AMBIENT_ISLAND[nameOf(dark)] ?? AMBIENT_ISLAND.day, { pointAt: (u, v, away) => placeOf(ISLAND, u, v, away), depth, across: ISLAND.unit[0] / ISLAND.away });
    }

    return {
        seen(next) {
            numbers = next;
            hanging ??= hang();
            return hanging;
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
            const { eye, window } = eyeOn(numbers, camera, aside, ...onScreen.size());
            stage.look(windowCamera({ eye, window, near: 200, far: 5000 }));
            stage.draw();
        },
        leave() {
            onScreen.leave();
            stage?.dispose();
            stage = null;
        },
    };
}
