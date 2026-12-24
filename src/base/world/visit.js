// A visit to one dragon: the home's camera comes up to its cavern, the cavern's world opens and the dragon comes to
// meet the child. Afterwards the way back, to the cavern where the dragon lives now.
import { calm } from '../../calm.js';
import { APPROACH_SECONDS, cameraBetween, cavernShot, overviewOn } from './approach.js';
import { openCloseup } from './closeup.js';


function fly(view, from, to) {
    if (calm()) { view.setCamera(to); return Promise.resolve(); }
    return new Promise((done) => {
        const start = performance.now();
        const step = (now) => {
            const t = Math.min(1, Math.max(0, now - start) / 1000 / APPROACH_SECONDS);
            view.setCamera(cameraBetween(from, to, t));
            if (t < 1) requestAnimationFrame(step); else done();
        };
        requestAnimationFrame(step);
    });
}

/**
 * host: the home's screen. view: its createHomeView(). room: the cavern of the layout. sizes(): what the home shows
 * now, in scene units: { wide, high, whole }. The rest goes to openCloseup().
 * -> what openCloseup() gives, with leave(roomNow); or null where the world cannot be drawn (the view is back then).
 */
export async function visitDragon({ host, view, room, sizes, ...closeup }) {
    const overview = view.camera(), shot = cavernShot(room, sizes().high);
    const near = await openCloseup({ ...closeup, host, near: fly(view, overview, shot), onCover: () => host.classList.add('base-inside') }); // nothing under it has to move while the camera flies on
    if (!near) {
        await fly(view, view.camera(), overview);
        view.free();
        return null;
    }
    return {
        ...near,
        async leave(roomNow = room) {
            const back = roomNow.id === room.id ? overview : overviewOn(roomNow, overview, sizes()), from = cavernShot(roomNow, sizes().high);
            view.setCamera(from);
            host.classList.remove('base-inside');
            await near.leave();
            await fly(view, from, back);
            view.free();
        },
    };
}
