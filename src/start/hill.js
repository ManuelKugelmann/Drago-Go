// The hill of the start screen in depth: the painting lies on its own relief (scene3d/body.js), and the eye sways a little and follows the finger, so
// the hill with its way passes the valley behind it. The painting of the page stays underneath: it is seen until this is there, and where it cannot be.
import { hangInDepth } from '../ambient/deep.js';
import { topScreenLately } from '../back.js';
import { calm } from '../calm.js';
import { createLean } from '../encounter/lean.js';
import { createPacer } from '../games/pace.js';
import { bodyNumbers, bodyPictures, hangBody, letBodyGo } from '../scene3d/body.js';
import { fidelity } from '../fidelity.js';
import { createLoop } from '../loop.js';
import { fitted } from '../scene3d/fitted.js';
import { windowCamera } from '../scene3d/maths.js';
import { createPace } from '../scene3d/pace.js';
import { unpackLayer } from '../scene3d/relief.js';
import { livingAt } from '../scene3d/living.js';
import { createStage } from '../scene3d/stage.js';
import { mixed } from './painting.js';
import { EYE, acrossOf, depthAt, distanceAt, pointOn, shiftOf, windowOn } from './window.js';

const HELD = 150; // ms that the small things in the painting stand still between two pictures of theirs
const GAP = 30; // ms from picture to picture at least: it moves slowly
const ON_PURPOSE = 0.8; // a screen with 72 or 75 pictures a second shows every third one then, 42 ms apart: the judge of slow devices is told less
const LEAN = 0.14, RISE = 0.05, SWAY = 0.02, SWAY_SECONDS = 14; // how far the eye moves to a side (and up), as a share of what the screen shows
const EDGE = 4; // px: nothing that stands on the hill moves nearer to the edge of the screen
const WIDEST = 2.6; // a wider window does not make the eye move farther, world units

/** The two layers of the hill; between two paintings they are laid over each other. */
async function painted([one, other], part, relief, lives) {
    const [first, second] = await Promise.all([one, other].map((art, n) => art && bodyPictures(art, false, relief, lives && !n))); // what moves in them is the same for both
    if (!first || !second) return first;
    const near = mixed(first.near, second.near, part);
    await new Promise(requestAnimationFrame); // each takes a slow phone about a tenth of a second
    return { ...first, near, behind: mixed(first.behind, second.behind, part) };
}

/** screen: the start screen. art, arts, part, relief, top, season, sun: of hillAt() (between.js). dragon: the element the dragon stands in; things: what else stands on the hill. -> { rest(on): nothing moves while something else needs the phone, leave() }; null where it cannot be shown. It goes with its screen */
export async function createHill(screen, { art, arts = [art], part = 0, relief = art, top, season, sun = 1, dragon, things }) {
    if (calm() || fidelity() === 'light') return null;
    const lives = season !== 'winter'; // under snow no blade sways, and the picture of what moves was made of the summer's hill
    const [numbers, pictures] = await Promise.all([bodyNumbers(relief), painted(arts, part, relief, lives)]), canvas = document.createElement('canvas');
    canvas.className = 'start-hill';
    let stage = null;
    try { stage = numbers && pictures && screen.isConnected ? createStage(canvas) : null; } catch (error) { console.warn(error); }
    if (!stage) { if (pictures) letBodyGo(pictures); return null; }

    screen.prepend(canvas);
    const near = unpackLayer(numbers.near ?? numbers.behind), size = fitted(canvas), lean = createLean(), pacer = createPacer(), pace = createPace();
    const standing = [dragon, ...things];
    const ambient = hangInDepth(stage, art, { pointAt: (u, v, away) => pointOn(numbers, u, v, away), depth: (u, v) => depthAt(numbers, near, u, v), across: acrossOf(numbers) });
    let hung = null, stands = [], begun = 0, resting = false, drawnFor = null, before = null;

    function lay() {
        const { clientWidth: width, clientHeight: height } = canvas;
        if (!stage || !width || !height) return;
        const first = !hung, stand = parseFloat(getComputedStyle(screen).getPropertyValue('--stand')) || top; // where the page has it, by the shape of the window
        hung = windowOn(numbers, top / 100, width, height, stand / 100);
        if (first) {
            hangBody(stage, numbers, pictures, { hung: hung.hung, eye: EYE });
            letBodyGo(pictures); // the graphics card has them now: 20 MB the page need not hold a second time, here and behind every screen that opens over this one
        }
        for (const one of standing) one.style.translate = '';
        const { left, top: above } = canvas.getBoundingClientRect(), floor = parseFloat(dragon.style.getPropertyValue('--dragon-floor')) / 100 || 0.91;
        stands = standing.map((one) => {
            const box = (one.querySelector('img') ?? one).getBoundingClientRect(), whole = one.getBoundingClientRect(); // the sign with its name lies below a thing
            return { one, room: [Math.min(0, left + EDGE - whole.left), Math.max(0, left + width - EDGE - whole.right)], distance: distanceAt(numbers, near, top / 100, width, height, { x: box.left + box.width / 2 - left, y: box.top + box.height * (one === dragon ? floor : 1) - above }, stand / 100) };
        });
        drawnFor = null;
    }
    const watcher = new ResizeObserver(lay);

    function leave() {
        if (!stage) return;
        loop.stop();
        lean.stop();
        size.leave();
        watcher.disconnect();
        stage.dispose();
        stage = null;
        letBodyGo(pictures);
        canvas.remove();
        canvas.width = canvas.height = 0; // its room is given back at once, not when nobody remembers it any more
        for (const one of standing) one.style.translate = '';
    }

    const loop = createLoop((now, anew) => {
        if (!canvas.isConnected) return leave();
        if (anew) before = null;
        const seconds = pacer.due(now, GAP);
        if (seconds === null) return undefined;
        begun ||= now;
        const { window, unit, room } = hung, wide = Math.min(WIDEST, window.right - window.left), most = Math.min(1, room.aside / (wide * (LEAN + SWAY)));
        const aside = most * wide * (LEAN * lean.at(seconds) + SWAY * Math.sin(((now - begun) / 1000 / SWAY_SECONDS) * Math.PI * 2)), above = Math.max(-room.down, Math.min(room.up, wide * RISE * lean.up()));
        const beat = Math.floor(now / HELD);
        if (drawnFor !== null && drawnFor[2] === beat && Math.hypot(aside - drawnFor[0], above - drawnFor[1]) < unit * 0.2) { before = null; return GAP; } // less than anybody sees
        // only from picture to picture; what is found out here says nothing about the scenes, so their step of detail stays
        if (before !== null && pace.add((now - before) * ON_PURPOSE)) return leave();
        before = now;
        drawnFor = [aside, above, beat];
        size.fit();
        ambient((beat * HELD) / 1000);
        stage.alive(lives ? livingAt((beat * HELD) / 1000, { sun }) : null); // its river, its clouds and the blades on the hill, in the same beat
        stage.look(windowCamera({ eye: [aside, EYE[1] + above, EYE[2]], window, near: 0.1, far: 100 }));
        stage.draw();
        for (const { one, distance, room: [least, most] } of stands) one.style.translate = `${Math.max(least, Math.min(most, shiftOf(aside, distance) / unit)).toFixed(2)}px ${(-shiftOf(above, distance) / unit).toFixed(2)}px`; // with the ground under its feet
        return GAP;
    }, () => canvas.isConnected && (!hung || resting || document.hidden || topScreenLately()));

    canvas.addEventListener('webglcontextlost', leave);
    lay();
    [canvas, ...things].forEach((one) => watcher.observe(one)); // some of them come later
    loop.start();
    return { rest(on) { resting = on; }, leave };
}
