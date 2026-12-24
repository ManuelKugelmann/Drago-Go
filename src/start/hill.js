// The hill of the start screen in depth: the painting lies on its own relief (scene3d/body.js), and the eye sways a little and follows the finger, so
// the hill with its way passes the valley behind it. The painting of the page stays underneath: it is seen until this is there, and where it cannot be.
import { topScreenLately } from '../back.js';
import { calm } from '../calm.js';
import { createLean } from '../encounter/lean.js';
import { createPacer } from '../games/pace.js';
import { bodyNumbers, bodyPictures, hangBody, letBodyGo } from '../scene3d/body.js';
import { fidelity } from '../fidelity.js';
import { fitted } from '../scene3d/fitted.js';
import { windowCamera } from '../scene3d/maths.js';
import { createPace } from '../scene3d/pace.js';
import { unpackLayer } from '../scene3d/relief.js';
import { createStage } from '../scene3d/stage.js';
import { EYE, distanceAt, shiftOf, windowOn } from './window.js';

const GAP = 30; // ms from picture to picture at least: it moves slowly
const LEAN = 0.09, SWAY = 0.03, SWAY_SECONDS = 14; // how far the eye moves to a side, as a share of what the screen shows
const WIDEST = 2.6; // a wider window does not make the eye move farther, world units
const SIDES = 0.25; // so much of the painting goes on past its edges

/** screen: the start screen. art, top: of data/hills.js. dragon: the element the dragon stands in. -> { rest(on) }: nothing moves while something else needs the phone; null where it cannot be shown. It goes with its screen */
export async function createHill(screen, { art, top, dragon }) {
    if (calm() || fidelity() === 'light') return null;
    const [numbers, pictures] = await Promise.all([bodyNumbers(art), bodyPictures(art)]), canvas = document.createElement('canvas');
    canvas.className = 'start-hill';
    let stage = null;
    try { stage = numbers && pictures && screen.isConnected ? createStage(canvas) : null; } catch (error) { console.warn(error); }
    if (!stage) { if (pictures) letBodyGo(pictures); return null; }

    screen.prepend(canvas);
    const near = unpackLayer(numbers.near), size = fitted(canvas), lean = createLean(), pacer = createPacer(), pace = createPace();
    let hung = null, feet = EYE[2], frame = 0, begun = 0, resting = false, drawnFor = null, before = null;

    function lay() {
        const { clientWidth: width, clientHeight: height } = canvas;
        if (!stage || !width || !height) return;
        const first = !hung;
        hung = windowOn(numbers, top / 100, width, height);
        if (first) hangBody(stage, numbers, pictures, { hung: hung.hung, eye: EYE, sides: SIDES, below: 0.1 });
        const floor = parseFloat(dragon.style.getPropertyValue('--dragon-floor')) / 100 || 0.91;
        feet = distanceAt(numbers, near, top / 100, width, height, dragon.offsetTop + dragon.offsetHeight * floor);
        drawnFor = null;
    }
    const watcher = new ResizeObserver(lay);

    function leave() {
        if (!stage) return;
        cancelAnimationFrame(frame);
        lean.stop();
        size.leave();
        watcher.disconnect();
        stage.dispose();
        stage = null;
        letBodyGo(pictures);
        canvas.remove();
        dragon.style.translate = '';
    }

    function tick(now) {
        if (!canvas.isConnected) return leave();
        frame = requestAnimationFrame(tick);
        if (!hung || resting || document.hidden || topScreenLately(now)) { before = null; return; }
        const seconds = pacer.due(now, GAP);
        if (seconds === null) return;
        begun ||= now;
        const { window, unit } = hung, wide = Math.min(WIDEST, window.right - window.left);
        const aside = wide * (LEAN * lean.at(seconds) + SWAY * Math.sin(((now - begun) / 1000 / SWAY_SECONDS) * Math.PI * 2));
        if (drawnFor !== null && Math.abs(aside - drawnFor) < unit * 0.2) { before = null; return; } // less than anybody sees
        // only from picture to picture; what is found out here says nothing about the scenes, so their step of detail stays
        if (before !== null && pace.add(now - before)) return leave();
        before = now;
        drawnFor = aside;
        size.fit();
        stage.look(windowCamera({ eye: [aside, EYE[1], EYE[2]], window, near: 0.1, far: 100 }));
        stage.draw();
        dragon.style.translate = `${(shiftOf(aside, feet) / unit).toFixed(2)}px 0`; // it stands on the hill
    }

    canvas.addEventListener('webglcontextlost', leave);
    lay();
    watcher.observe(canvas);
    frame = requestAnimationFrame(tick);
    return { rest(on) { resting = on; } };
}
