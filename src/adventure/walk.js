// The dragon's walk over a level, tile by tile: used in a place (adventure.js) and on the adventure's map (chooser.js).
const STEP = 0.17; // seconds per tile
const MAX_FRAME = 0.05;

/**
 * canvas: the level's picture; scene: of createScene (view.js).
 * at(): the tile the dragon is on; step(tile): it is on this tile from now on; draw(): draws the level;
 * rested(): it stands again (before what was to happen there); gap(ms): the time between two pictures of a walk;
 * onward(): asked at the end of a way: one more tile to go on to without a stop (a held arrow key), or null.
 * -> { go(way, goal, then, most), pose(), target(), busy(), face(side) }
 */
export function createWalk(canvas, scene, { at, step, draw, rested = () => {}, gap = () => {}, onward = () => null }) {
    let route = [], arrived = null, target = null;
    let from = { ...at() }, progress = 1, facing = 1, running = false, last = 0, pace = STEP; // pace: seconds per tile of the way it is on

    function frame(ms) {
        if (!canvas.isConnected) { running = false; return; }
        const dt = Math.min(MAX_FRAME, last ? (ms - last) / 1000 : 0);
        if (last) gap(ms - last);
        last = ms;
        if (progress >= 1 && route.length) {
            const next = route.shift(), here = at();
            from = { x: here.x, y: here.y };
            if (next.x !== here.x) facing = next.x > here.x ? 1 : -1;
            scene.walker?.go(here, next);
            step(next);
            progress = 0;
        }
        if (progress < 1) {
            const before = progress, here = at();
            progress = Math.min(1, progress + dt / pace);
            scene.walker?.went((progress - before) * Math.hypot(here.x - from.x, here.y - from.y));
        }
        if (progress >= 1 && !route.length) {
            const more = onward();
            if (more) route.push(more);
        }
        draw();
        if (progress < 1 || route.length) return requestAnimationFrame(frame);
        running = false;
        target = null;
        scene.walker?.stay();
        draw();
        rested();
        const then = arrived;
        arrived = null;
        then?.();
    }

    return {
        /** Walks `way` (tiles in order); goal: the tile that is marked meanwhile; then(): what happens on arrival; most: seconds the whole way may take, a long one is run. */
        go(way, goal, then = null, most = Infinity) {
            route = way;
            pace = Math.min(STEP, most / Math.max(1, way.length));
            target = way.length ? goal : null;
            arrived = then;
            if (running) return;
            running = true;
            last = 0;
            requestAnimationFrame(frame);
        },
        /** Where the dragon is drawn right now. */
        pose() {
            const here = at();
            return { x: from.x + (here.x - from.x) * progress, y: from.y + (here.y - from.y) * progress, hop: Math.sin(progress * Math.PI) * (pace / STEP), facing };
        },
        target: () => target,
        busy: () => running,
        /** It looks to this side (1 right, -1 left). */
        face(side) { facing = side; },
    };
}
