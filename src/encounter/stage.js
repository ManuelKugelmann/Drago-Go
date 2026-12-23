// The meeting place in depth: the painting on floor and far wall, cards that stand at their own distances, and the live
// dragon among them. The view never turns; the eye only moves a little to the sides, so near things pass far ones.
import { artPath } from '../art.js';
import { LIGHTS } from '../data/light.js';
import { PLACES, STAGE } from '../data/meetings.js';
import { SCENES } from '../data/scenes.js';
import { fidelity, lighten } from '../fidelity.js';
import { watchSpeed } from '../speed.js';
import { project, windowCamera } from '../scene3d/maths.js';
import { fitted } from '../scene3d/fitted.js';
import { createPace, visit } from '../scene3d/pace.js';
import { createStage } from '../scene3d/stage.js';
import { TALL, betweenFrames } from './frame.js';
import { calm } from '../calm.js';
import { createLean } from './lean.js';
import { facingOn } from '../scene3d/facing.js';
import { hopAt, secondsOf } from './way.js';
import { letGo, sizeOf, unpacked } from '../unpacked.js';

const LIVE_ASPECT = 1.5, FIGURE = 0.85; // the live dragon's canvas, and how much of its height the dragon fills
const RESIZE_SECONDS = 0.4;
const PEEP = { seconds: 3.4, deep: 0.55 }; // how it bobs up and down behind something, world units
const BEHIND = 0.3, ASIDE = 0.35; // where it hides, seen from the thing
const HAZE = { from: -4, most: 0.35 }; // far things are paler

const loadPicture = (name) => unpacked(artPath(name)).catch(() => null);
const shapeOf = (picture) => { const [wide, tall] = sizeOf(picture); return wide / tall; };

// A soft shadow under a card, so it stands on the floor instead of hanging in front of it.
function shadowPicture() {
    const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d');
    canvas.width = canvas.height = 64;
    const tone = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    tone.addColorStop(0, 'rgb(20 30 30 / 0.5)');
    tone.addColorStop(1, 'rgb(20 30 30 / 0)');
    ctx.fillStyle = tone;
    ctx.fillRect(0, 0, 64, 64);
    return canvas;
}

/**
 * canvas: where it is drawn. id: of data/scenes.js. frame: of frame.js. light: of LIGHTS. lost(): the phone cannot show it any longer.
 * -> null where there is no WebGL or no painting, else {
 *   show(dragon, floor)     dragon(): the live dragon's canvas now; floor: the floor in it (0 top .. 1 bottom)
 *   stand(spot, peeps)      puts the dragon there at once
 *   go(spot, turn)          it hops there; turn(facing) with every way it has to look. Resolves when it is there.
 *   fit(frame)              the place lies differently on the screen, e.g. because a task has come up
 *   painted(now)            to be called whenever the dragon has painted itself: draws the picture
 *   moving()                it is on its way
 *   where()                 the dragon on the screen: { x, y of its feet, height }, px
 *   leave()
 * }
 */
export async function createMeetingStage(canvas, { id, frame, light = LIGHTS.day, bare, lost }) {
    const scene = SCENES[id], place = PLACES[id];
    if (!scene?.art || visit.tooSlow) return null;
    const cards = [...place.hides, ...place.cards], names = [...new Set([scene.art, ...cards.map((card) => card.art), light.lamps].filter(Boolean))];
    const pictures = new Map(await Promise.all(names.map(async (name) => [name, await loadPicture(name)])));
    const painting = pictures.get(scene.art);
    let stage = null;
    try { stage = painting && createStage(canvas); } catch (error) { console.warn(error); }
    if (!stage) return null;
    stage.light(light.place);

    // The painting hangs so that its floor begins where the far wall stands.
    const [, up, back] = STAGE.eye, line = up - (up * back) / (back - STAGE.wall);
    const high = (STAGE.tallest - line) / scene.floor, wide = high * shapeOf(painting);
    // It is thrown on from where the eye rests. On the floor it reaches down to STAGE.lowest, however little of it is ground.
    const drawn = (stretch) => ({
        view: windowCamera({ eye: STAGE.eye, window: { left: -wide / 2, right: wide / 2, top: line + scene.floor * high * stretch, bottom: line - (1 - scene.floor) * high * stretch }, near: 0.1, far: 100 }),
        sheet: { width: 2, height: 2, floor: 0.5, lineY: 0 },
        fade: 1,
    });
    const W = 40, near = back - 0.4;
    stage.surface('floor', [[-W, 0, near], [W, 0, near], [-W, 0, STAGE.wall], [W, 0, STAGE.wall]], painting, drawn(Math.max(1, (line - STAGE.lowest) / ((1 - scene.floor) * high))));
    stage.surface('wall', [[-W, 0, STAGE.wall], [W, 0, STAGE.wall], [-W, 30, STAGE.wall], [W, 30, STAGE.wall]], painting, drawn(1));

    // Lamps lie on the far wall as the painting does, and go on mirrored like it.
    const lamps = pictures.get(light.lamps), deep = (back - STAGE.wall) / back;
    if (lamps) for (const side of [-1, 0, 1]) stage.sheet(`lamps${side}`, { at: [side * wide * deep, 0, STAGE.wall], width: (side ? -1 : 1) * wide * deep, height: high * deep, below: 1 - scene.floor, picture: lamps, onTop: true, glow: 1 });

    const air = [1, 3, 5].map((i) => parseInt(scene.sky[1].slice(i, i + 2), 16) / 255), shadow = shadowPicture();
    const seen = (card) => pictures.get(card.art); // a card whose picture is missing is simply not there
    function placeCards(window) {
        for (const [index, card] of cards.entries()) {
            const picture = seen(card);
            if (!picture) continue;
            const width = card.height * shapeOf(picture), reach = (back - card.z) / back;
            const x = card.seam ? card.seam * (wide / 2) * reach : card.side ? (card.side < 0 ? window.left : window.right) * reach - card.side * width * 0.3 : card.x;
            const pale = card.z < HAZE.from ? Math.min(HAZE.most, (HAZE.from - card.z) * 0.08) : 0;
            stage.sheet(`shadow${index}`, { at: [x, 0, card.z - 0.02], width: width * 1.05, height: 0.36, below: 0.5, picture: shadow, onTop: true });
            stage.sheet(`card${index}`, { at: [x, 0, card.z], width, height: card.height, below: card.below ?? 0.03, picture, onTop: true, haze: [...air, pale] });
        }
    }

    const spots = {
        front: [0, 0, 0],
        far: STAGE.far,
        ...Object.fromEntries(place.hides.map((card, i) => [`hide${i}`, [card.x - Math.sign(card.x) * ASIDE, 0, card.z - BEHIND]])),
    };
    const lean = createLean(), pace = createPace(), noteGap = watchSpeed('meet'), size = fitted(canvas);
    let dragon = null, below = 0.09, facing = 'right';
    let at = spots.front, walk = null, peeps = false, peepsSince = 0;
    let shown = frame, change = null, drawnAt = 0;
    placeCards(frame.window);

    const settled = () => { const done = walk?.done; walk = null; done?.(); };
    function moveDragon(now) {
        if (walk) {
            walk.since ??= now;
            const t = Math.min(1, (now - walk.since) / 1000 / walk.seconds);
            at = hopAt(walk.from, walk.to, t);
            if (t === 1) settled();
        }
        const bob = peeps && !walk && !calm() ? ((Math.cos(((now - peepsSince) / 1000 / PEEP.seconds) * Math.PI * 2) + 1) / 2) * PEEP.deep : 0;
        return [at[0], at[1] - bob, at[2]];
    }

    function leave() {
        if (!stage) return;
        settled();
        lean.stop();
        size.leave();
        stage.dispose();
        stage = null;
        pictures.forEach(letGo);
    }
    canvas.addEventListener('webglcontextlost', () => { if (stage) { leave(); lost(); } });

    return {
        show(canvasNow, floor) { dragon = canvasNow; below = 1 - floor; },
        stand(spot, waits = false) { settled(); at = spots[spot]; peeps = waits; peepsSince = performance.now(); },
        go(spot, { turn, peeps: waits = false }) {
            settled();
            const to = spots[spot], from = [at[0], 0, at[2]];
            facing = facingOn(from, to, facing);
            turn(facing);
            peeps = false;
            return new Promise((done) => {
                // where little movement is wanted it is simply there
                walk = { from, to, seconds: calm() ? 0.01 : secondsOf(from, to), done: () => {
                    // where it waits or talks it looks to the middle of the place
                    facing = to[0] > 0.1 ? 'left' : 'right';
                    turn(facing);
                    peeps = waits;
                    peepsSince = performance.now();
                    done();
                } };
            });
        },
        fit(next) { change = { from: shown, to: next, since: null }; placeCards(next.window); },
        painted(now = performance.now()) {
            if (!stage || document.hidden) return;
            const gap = now - drawnAt;
            if (drawnAt) noteGap(gap);
            if (drawnAt && pace.add(gap)) {
                // first with less in it; flat only where that does not help
                if (fidelity() === 'light') { visit.tooSlow = true; leave(); lost(); return; }
                lighten();
            }
            drawnAt = now;
            if (change) {
                change.since ??= now;
                const t = Math.min(1, (now - change.since) / 1000 / RESIZE_SECONDS);
                shown = betweenFrames(change.from, change.to, t);
                if (t === 1) change = null;
            }
            size.fit();
            const aside = lean.at(Math.min(0.1, gap / 1000)) * STAGE.lean * (shown.window.right - shown.window.left);
            const view = windowCamera({ eye: [bare() ? 0 : aside, up, back], window: shown.window, near: 0.1, far: 100 });
            const spot = moveDragon(now);
            const live = dragon?.(); // the drawn dragon may have taken the painted one's place
            if (live?.width) {
                const tall = TALL / FIGURE;
                stage.sheet('dragon', { at: spot, width: tall * LIVE_ASPECT, height: tall, below, picture: live, onTop: true, always: true, light: (bare() ? LIGHTS.day : light).dragon });
                stage.repaint('dragon');
            }
            stage.look(view);
            stage.draw(bare());
        },
        moving: () => !!walk,
        where() {
            // as it will be once the place has moved to its new frame, and with the eye in the middle
            const rest = windowCamera({ eye: STAGE.eye, window: change?.to.window ?? shown.window, near: 0.1, far: 100 });
            const feet = project(rest, at), head = project(rest, [at[0], at[1] + TALL, at[2]]);
            const y = (value) => ((1 - value) / 2) * canvas.clientHeight;
            return { x: ((feet.x + 1) / 2) * canvas.clientWidth, y: y(feet.y), height: y(feet.y) - y(head.y) };
        },
        leave,
    };
}
