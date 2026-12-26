// Into a cavern and out again: the camera flies through the hollow world until the opening fills the window, then the cavern's own world opens (cavern.js).
import { calm } from '../../calm.js';
import { cameraBetween } from '../../kit/pan.js';
import { openCavern } from './cavern.js';

const APPROACH_SECONDS = 0.8;

/** The camera of the overview goes from one place to another. start, end: functions as in visitCavern(). */
export function flyBetween(overview, start, end) {
    if (calm()) { overview.fly(end()); return Promise.resolve(); }
    return new Promise((done) => {
        const since = performance.now();
        const step = (now) => {
            const t = Math.min(1, Math.max(0, now - since) / 1000 / APPROACH_SECONDS);
            overview.fly(cameraBetween(start(), end(), t));
            if (t < 1) requestAnimationFrame(step); else done();
        };
        requestAnimationFrame(step);
    });
}

/**
 * overview: createHollow() of hollow/hollow.js. from, to: cameras of kit/pan.js, functions: the window may have changed its shape meanwhile. The rest goes to openCavern().
 * -> what openCavern() gives, or null where the world cannot be drawn (the overview is back then).
 */
export async function visitCavern({ host, overview, from, to, ...cavern }) {
    const fly = (start, end) => flyBetween(overview, start, end);
    const near = await openCavern({ ...cavern, host, near: fly(from, to), onCover: () => host.classList.add('base-inside') });
    if (!near) { await fly(to, from); overview.fly(null); return null; }
    return {
        ...near,
        async leave() {
            overview.fly(to());
            host.classList.remove('base-inside');
            await near.leave();
            await fly(to, from);
            overview.fly(null);
        },
    };
}
