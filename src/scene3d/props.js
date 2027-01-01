// Things of the page that stand in a scene instead of lying over it: where the page has put a button with a drawing, the thing itself stands on
// the ground of the scene, with its shadow and in its light. The button stays, unseen, as what is touched, and its word.
import { calm } from '../calm.js';
import { drawnPicture } from './drawn.js';
import { footShadow } from './footshadow.js';
import { formOfPicture } from './form.js';
import { LOWER, shadeOf } from './lying.js';
import { groundAt, project } from './maths.js';
import { shadowSheet } from './shadow.js';
import { slabMesh } from './slab.js';

const HIGH = 288; // px of a thing's picture
const STIRS = { every: 5.2, apart: 1.1, seconds: 0.5, taller: 0.07, slimmer: 0.04 }; // now and then each of them stretches a little, one after the other; it never leaves the ground
const ROUND = { shade: 1.4, before: 0.3 }; // where its outline gives none: a round one, firm, as the things are heavy and stand near by; so much of it lies before the foot
const STONE = { wide: 1.45, sunk: 0.55 }; // what lies under a thing where there is no ground: so many times as wide as it; so much of its front lies in the water
const NOTHING = { positions: [], uvs: [] };
const SHINING = [1, 1, 1]; // what burns is seen in its own colours, whatever the light of the place
const DOWN = 0.12; // so much flatter while a finger is on it
const ROOM = 4; // px a thing and its word keep to the edge of the screen while the eye leans
const COMES = { apart: 0.09, seconds: 0.34 }; // they come in one after the other, growing out of the ground

const spring = (t) => Math.sin(Math.PI * t);
/** From 0 to 1 and a little over it before. */
const springsUp = (t) => (t >= 1 ? 1 : 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2);

const KEPT = 24; // drawings whose pictures are kept for the next place: a basket with every number of berries, the things of the home
const pictures = new Map(); // drawing -> what became of it, { picture, below, grows, form, lies: it is several pieces on the ground, shines: it burns }
let line = Promise.resolve();
/** work() in a turn of the page of its own, after those asked for before: three drawings made into pictures at once make the page stand still */
const inTurn = (work) => { const mine = line.then(() => new Promise((next) => { setTimeout(next, 0); })).then(work); line = mine.catch(() => {}); return mine; };

function pictureOf(svg) {
    const drawing = svg.outerHTML, known = pictures.get(drawing);
    if (known) { pictures.delete(drawing); pictures.set(drawing, known); } // the one not asked for longest is the first to go
    else {
        const made = { lies: 'lies' in svg.dataset, shines: 'shines' in svg.dataset };
        pictures.set(drawing, made);
        if (pictures.size > KEPT) pictures.delete(pictures.keys().next().value);
        drawnPicture(svg, HIGH).then((drawn) => inTurn(() => Object.assign(made, drawn, { form: formOfPicture(drawn.picture) }))).catch((error) => { pictures.delete(drawing); console.warn(error); }); // then the page's own drawing stays
    }
    return pictures.get(drawing);
}

/** stood: how the page itself shifts a button onto its place (in a cavern by half its width and its height), as the browser works out its `translate`: two plain values, no `calc` with a share in it, as that has spaces of its own; x, y: px it goes from there. -> a `translate` with both: what is touched stays where the thing is painted */
function shifted(stood, x, y) {
    const [across = '0px', down = '0px'] = stood && stood !== 'none' ? stood.split(' ') : [];
    return `calc(${across} + ${x}px) calc(${down} + ${y}px)`;
}

/** stage: of stage.js. canvas: where it draws. sun(): where the light comes from, as in shine.js. light(keeps): the light on the things themselves, as stage.light() takes it, for one that has only so much of it where it stands; without it the light of the place.
 * footing: where the ground carries nothing (water), the flat stone that lies under each of them, { picture, form, shape, top, eye } (slab.js).
 * dark: the tone of their shadows (shadow.js). */
export function createProps(stage, canvas, sun, light = () => null, footing = null, dark = undefined) {
    let things = [], taken = false; // taken: one of them was taken away since the last picture

    // Its upper side lies level with the ground of the page, so the thing stands on it; it is laid once.
    function layStone(one, x) {
        const key = `${x.toFixed(3)} ${one.foot[2].toFixed(3)} ${one.width.toFixed(3)}`;
        if (one.stone === key) return;
        one.stone = key;
        const { mesh, high } = slabMesh({ eye: footing.eye, at: [x, one.foot[2]], wide: one.width * STONE.wide, shape: footing.shape, top: footing.top });
        for (let i = 1; i < mesh.positions.length; i += 3) mesh.positions[i] -= high * STONE.sunk;
        stage.mesh(`footing-${one.index}`, mesh, footing.picture, { edges: true, front: true, shape: footing.form });
    }

    return {
        /** buttons: of the page, each with one svg in it; view: the camera as it stands when nothing moves. To be called whenever the page has moved them.
         * feet: Map button -> { at: the point of the scene its thing stands on, hangs: it hangs there, over no ground that shows its shadow, 'flat': against a wall that does, aside: it may be out of the window, keeps: so much of the light reaches it, 1 without, haze: the air before it, as for stage.sheet }; the others stand on the level ground where the page has them. */
        lay(buttons, view, feet = null) {
            for (const one of things) if (one?.off) one.button.style.translate = '';
            // screen: where the canvas is seen just now; near: so many times larger than it lies on the page (a place that was brought nearer, kit/nearer.js); lies: its size on the page, px
            const screen = canvas.getBoundingClientRect(), near = screen.width / (canvas.clientWidth || screen.width) || 1, lies = { width: screen.width / near, height: screen.height / near }, before = things;
            const at = (x, y) => [((x - screen.left) / screen.width) * 2 - 1, 1 - ((y - screen.top) / screen.height) * 2];
            things = [...buttons].map((button, index) => {
                button.classList.add('in-scene'); // it stirs here, not on the page
                const svg = button.querySelector('svg'), box = svg.getBoundingClientRect(), { y, height } = svg.viewBox.baseVal;
                const own = feet?.get(button), foot = own?.at ?? (box.height ? groundAt(view, ...at(box.left + box.width / 2, box.top + box.height * (-y / height))) : null);
                if (!foot) return null;
                const here = project(view, foot), above = project(view, [foot[0], foot[1] + 1, foot[2]]), unit = ((above.y - here.y) / 2) * lies.height; // px of one unit there
                const word = button.textContent; // the page makes its buttons anew after every tap; what stood there before does not come again
                // room: how far it may go to the left and to the right with a leaning eye before its word would leave the screen, px
                const whole = button.getBoundingClientRect(), room = own?.aside ? [-Infinity, Infinity] : [Math.min(0, ROOM - (whole.left - screen.left) / near), Math.max(0, (screen.right - whole.right) / near - ROOM)];
                return { button, index, word, foot, hangs: own?.hangs ?? false, keeps: own?.keeps, haze: own?.haze, rest: here, screen: lies, room, unit, slip: 0, stood: getComputedStyle(button).translate, off: '', height: box.height / near / unit, width: box.width / near / unit, since: before.find((one) => one?.index === index && one.word === word)?.since ?? null };
            });
            for (const one of before) if (one && !things.some((each) => each?.index === one.index)) { taken = true; for (const key of ['prop', 'shadow']) stage.remove(`${key}-${one.index}`); if (footing) stage.mesh(`footing-${one.index}`, NOTHING, footing.picture); }
        },
        /**
         * The camera has moved a little since it stood as lay() had it (somebody leans): the buttons and their words go along with their things.
         * A thing at the edge of the screen stays inside it with its word: from there on the thing slips over the ground instead (in the next picture).
         */
        follow(view) {
            for (const one of things) {
                if (!one?.button.isConnected) continue;
                const { x, y } = project(view, one.foot), goes = ((x - one.rest.x) * one.screen.width) / 2, held = Math.max(one.room[0], Math.min(one.room[1], goes));
                const off = shifted(one.stood, Math.round(held * 2) / 2, Math.round((one.rest.y - y) * one.screen.height) / 2);
                one.slip = Math.round(((held - goes) / one.unit) * 1000) / 1000;
                if (off !== one.off) one.button.style.translate = one.off = off;
            }
        },
        /** -> whether one of them looks different from the last time (it comes, stirs, is pressed, has its picture now): then the scene is to be painted */
        draw(now) {
            let moved = taken;
            taken = false;
            for (const one of things) {
                if (!one?.button.isConnected) continue;
                const made = pictureOf(one.button.querySelector('svg')); // the basket changes with every berry
                one.button.classList.toggle('stands', Boolean(made.picture));
                if (!made.picture) continue;
                one.since ??= now;
                const seconds = (now - one.since) / 1000, turn = (seconds - one.index * STIRS.apart) % STIRS.every, stirs = !calm() && seconds > one.index * STIRS.apart && turn < STIRS.seconds ? spring(turn / STIRS.seconds) : 0;
                const come = calm() ? 1 : springsUp(Math.max(0.02, (seconds - one.index * COMES.apart) / COMES.seconds)), flat = one.button.matches(':active') ? DOWN : 0, size = { width: one.width * made.grows[0] * (1 + flat * 0.6 - stirs * STIRS.slimmer) * come, height: one.height * made.grows[1] * (1 - flat + stirs * STIRS.taller) * come };
                const seen = one.seen;
                if (seen && seen.picture === made.picture && seen.stirs === stirs && seen.come === come && seen.flat === flat && seen.slip === one.slip) continue; // it stands as it stood
                one.seen = { picture: made.picture, stirs, come, flat, slip: one.slip };
                moved = true;
                const x = one.foot[0] + one.slip;
                if (footing) layStone(one, x);
                if (made.lies || one.hangs === 'flat') stage.sheet(`shadow-${one.index}`, { at: [x + (made.lies ? 0 : LOWER * size.width), one.foot[1] - LOWER * size.height, one.foot[2]], ...size, below: made.below, picture: shadeOf(made.picture, dark), onTop: true, over: true, always: true });
                else if (!one.hangs) {
                    const own = footShadow({ picture: made.picture, at: [x, one.foot[1], one.foot[2]], ...size, below: made.below, sun: sun(), tone: dark });
                    const round = own ? null : shadowSheet({ at: [x, one.foot[1], one.foot[2]], width: one.width * 0.86 * come, height: one.height, sun: sun(), shade: ROUND.shade, tone: dark });
                    stage.sheet(`shadow-${one.index}`, { ...(own ?? { ...round, at: [round.at[0], one.foot[1], round.at[2]], below: ROUND.before }), over: true, always: true });
                }
                stage.sheet(`prop-${one.index}`, { at: [x, one.foot[1], one.foot[2]], ...size, below: made.below, picture: made.picture, form: made.form, light: made.shines ? SHINING : light(one.keeps), haze: one.haze, onTop: true, over: true, always: true });
            }
            return moved;
        },
    };
}
