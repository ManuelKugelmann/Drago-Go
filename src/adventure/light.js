// The light in a level: the hour outside, the dimness of a cave, and pools of light around the dragon and all that glows.
// It is painted small and laid over the finished picture, which it multiplies. How strong it is: src/data/light.js.
import { ADVENTURE_LIGHTS, LIGHTS, NIGHTS } from '../data/light.js';
import { blend, blendLight } from '../map/three/sunlit.js';

const COARSE = 8; // CSS px to one of its points: light has no edges

const named = (theme, time) => ADVENTURE_LIGHTS[theme === 'cave' ? 'cave' : theme === 'snow' && time === 'dusk' ? 'snowDusk' : time];
const DAY = { dark: [1, 1, 1], pool: { reach: ADVENTURE_LIGHTS.dusk.pool.reach, color: [1, 1, 1] } }; // full day as a light that changes nothing, for what lies between it and dusk
/** dark: of darkNow() in sunset.js, or 'day', 'dusk', 'night'. -> { dark, pool }, gliding from one hour to the next, or null where it is full day. Pure. */
export function lightOf(theme, dark) {
    const light = (theme === 'cave' ? blend : blendLight)(dark, (time) => named(theme, time) ?? DAY);
    return light === DAY ? null : light;
}

/** Where a task of a level is asked and at which hour (home/task.js; time: of darkNow(), or a name): in the painted place that looks like it. A cave has no hour, its light is always the same. Pure. */
export const taskPlace = (island, time) => ({ scene: island.meets, time: island.theme === 'cave' ? 'day' : time });

/** What a painting of the adventure throws back on the dragon that walks in it (options.place of mountDragon): name as in data/surroundings.js; a cave does at every hour. dark: of darkNow() in sunset.js, or a name. Pure. */
export const thrownBack = (name, theme, dark) => ({ name, much: theme === 'cave' ? 1 : blend(dark, (time) => LIGHTS[time].thrown) });

/**
 * How much of its own colour a level loses at that hour, 0..1, before the dark is laid over it: by night as much as the painted places do
 * (data/light.js). A cave keeps its colours. around: the rock around a desert and its air lose most of it, as sand does everywhere,
 * or they would turn olive under the blue; the oasis itself keeps its green. Pure.
 */
export const fadeOf = (theme, dark, around = false) => blend(dark, (time) => (theme === 'cave' || time !== 'night' ? 0 : around && theme === 'desert' ? NIGHTS.sand[3] : LIGHTS.night.place[3]));

/** What the things to tap keep of their colour where the place loses ade: as much more as in a painted place by night. */
export const KEPT = LIGHTS.night.things[3] / LIGHTS.night.place[3];

/** A colour [r, g, b] that has lost that share of its own colour. Pure. */
export function faded(color, fade) {
    const grey = color[0] * 0.3 + color[1] * 0.59 + color[2] * 0.11; // as the stage weighs them (scene3d/stage.js, lit)
    return color.map((part) => part + (grey - part) * fade);
}

/** The light on its way to another one, share 0..1. light: of lightOf, null is full day. Pure. */
export function lightTowards(light, later, share) {
    const mix = (from, to) => to.map((part, n) => from[n] + (part - from[n]) * share), white = [1, 1, 1];
    return { dark: mix(light?.dark ?? white, later.dark), pool: { reach: later.pool.reach, color: mix(light?.pool.color ?? white, later.pool.color) } };
}

/** What glows in a level, for good: -> [{ kind, x, y: in tiles, reach: how far, in tiles, color }]. Pure. */
export const glowsOf = (pieces) => pieces.flatMap((piece) => {
    const glow = ADVENTURE_LIGHTS.glows[piece.kind];
    return glow ? [{ kind: piece.kind, x: piece.x, y: piece.y, ...glow }] : [];
});

const css = (color, share = 1) => `rgb(${color.map((part) => Math.round(part * 255)).join(' ')} / ${share})`;

function pool(ctx, x, y, reach, color) {
    const light = ctx.createRadialGradient(x, y, 0, x, y, reach);
    for (const [at, share] of [[0, 1], [0.35, 0.86], [0.7, 0.34], [1, 0]]) light.addColorStop(at, css(color, share));
    ctx.fillStyle = light;
    ctx.fillRect(x - reach, y - reach, reach * 2, reach * 2);
}

// Where a pool of light lies when the level is seen from above.
const fromAbove = ({ cameraX, cameraY, tile: T }) => ({ x, y, reach }) => ({ x: (x + 0.5) * T - cameraX, y: (y + 0.5) * T - cameraY, reach: reach * T, flat: 1 });

/**
 * Lays the light over a scene of scene.js that has just been drawn. dragon: { x, y } in tiles.
 * place({ x, y, reach } in tiles) -> { x, y, reach in CSS px of the picture, flat: its height by its width }
 */
export function drawLight(scene, canvas, dragon, place = fromAbove(scene)) {
    const { light, glows } = scene;
    if (!light) return;
    const small = scene.shade ??= document.createElement('canvas');
    small.width = Math.ceil(scene.width / COARSE);
    small.height = Math.ceil(scene.height / COARSE);
    const ctx = small.getContext('2d');
    ctx.fillStyle = css(light.dark);
    ctx.fillRect(0, 0, small.width, small.height);
    // where two pools meet, the brighter one counts
    ctx.globalCompositeOperation = 'lighten';
    for (const glow of [...glows, { ...dragon, ...light.pool }]) {
        const { x, y, reach, flat } = place(glow);
        if (!(reach > 0)) continue; // behind the eye: at a slant that is what lies below the lower edge of a long level
        ctx.setTransform(1 / COARSE, 0, 0, flat / COARSE, x / COARSE, y / COARSE);
        pool(ctx, 0, 0, reach, glow.color);
    }
    const over = canvas.getContext('2d');
    over.save();
    over.setTransform(1, 0, 0, 1, 0, 0);
    over.globalCompositeOperation = 'multiply';
    over.imageSmoothingQuality = 'high';
    over.drawImage(small, 0, 0, small.width * COARSE * scene.ratio, small.height * COARSE * scene.ratio);
    over.restore();
}
