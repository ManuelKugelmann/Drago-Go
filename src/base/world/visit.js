// Into a cavern and out again: the overview comes nearer until the opening fills the window, then its world opens (cavern.js).
import { calm } from '../../calm.js';
import { cameraBetween, transformOf } from '../rock.js';
import { openCavern } from './cavern.js';

const APPROACH_SECONDS = 0.8;

/**
 * overview: the element with the rock in it. from, to: cameras of base/rock.js, functions: the window may have changed its shape meanwhile. The rest goes to openCavern().
 * -> what openCavern() gives, or null where the world cannot be drawn (the overview is back then).
 */
export async function visitCavern({ host, overview, from, to, ...cavern }) {
    const put = (camera) => { overview.style.transform = transformOf(camera, host.clientWidth, host.clientHeight); };
    function fly(start, end) {
        if (calm()) { put(end()); return Promise.resolve(); }
        return new Promise((done) => {
            const since = performance.now();
            const step = (now) => {
                const t = Math.min(1, Math.max(0, now - since) / 1000 / APPROACH_SECONDS);
                put(cameraBetween(start(), end(), t));
                if (t < 1) requestAnimationFrame(step); else done();
            };
            requestAnimationFrame(step);
        });
    }
    const rest = () => { overview.style.transform = overview.style.willChange = ''; host.classList.remove('base-flying'); };
    const setOff = () => { overview.style.willChange = 'transform'; host.classList.add('base-flying'); }; // scaled as painted, not painted anew at every size
    setOff();
    const near = await openCavern({ ...cavern, host, near: fly(from, to), onCover: () => host.classList.add('base-inside') });
    if (!near) { await fly(to, from); rest(); return null; }
    return {
        ...near,
        async leave() {
            put(to());
            host.classList.remove('base-inside');
            await near.leave();
            await fly(to, from);
            rest();
        },
    };
}
