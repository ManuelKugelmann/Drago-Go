// Things of the page that stand in a scene instead of lying over it: where the page has put a button with a drawing, the thing itself stands on
// the ground of the scene, with its shadow and in its light. The button stays, unseen, as what is touched, and its word.
import { calm } from '../calm.js';
import { drawnPicture } from './drawn.js';
import { formOfPicture } from './form.js';
import { groundAt, project } from './maths.js';
import { shadowSheet } from './shadow.js';

const HIGH = 288; // px of a thing's picture
const HOP = { every: 5.2, apart: 1.1, seconds: 0.5, high: 0.14 }; // now and then each of them hops, one after the other; its own heights
const DOWN = 0.12; // so much flatter while a finger is on it

const spring = (t) => Math.sin(Math.PI * t);

/** stage: of stage.js. canvas: where it draws. sun(): where the light comes from, as in shine.js. */
export function createProps(stage, canvas, sun) {
    const pictures = new Map(); // drawing -> what became of it, { picture, below, form }
    let things = [];

    function pictureOf(svg) {
        const drawing = svg.outerHTML;
        if (!pictures.has(drawing)) {
            const made = {};
            pictures.set(drawing, made);
            drawnPicture(svg, HIGH).then((drawn) => Object.assign(made, drawn, { form: formOfPicture(drawn.picture) })).catch((error) => console.warn(error)); // then the page's own drawing stays
        }
        return pictures.get(drawing);
    }

    return {
        /** buttons: of the page, each with one svg in it; view: the camera as it stands when nothing moves. To be called whenever the page has moved them. */
        lay(buttons, view) {
            const screen = canvas.getBoundingClientRect(), before = things;
            const at = (x, y) => [((x - screen.left) / screen.width) * 2 - 1, 1 - ((y - screen.top) / screen.height) * 2];
            things = [...buttons].map((button, index) => {
                button.classList.add('in-scene'); // it hops here, not on the page
                const svg = button.querySelector('svg'), box = svg.getBoundingClientRect(), { y, height } = svg.viewBox.baseVal;
                const foot = box.height ? groundAt(view, ...at(box.left + box.width / 2, box.top + box.height * (-y / height))) : null;
                if (!foot) return null;
                const here = project(view, foot), above = project(view, [foot[0], 1, foot[2]]), unit = ((above.y - here.y) / 2) * screen.height; // px of one unit there
                return { button, index, foot, height: box.height / unit, width: box.width / unit, since: before.find((one) => one?.button === button)?.since ?? null };
            });
            for (const one of before) if (one && !things.some((each) => each?.index === one.index)) for (const key of ['prop', 'shadow']) stage.remove(`${key}-${one.index}`);
        },
        draw(now) {
            for (const one of things) {
                if (!one?.button.isConnected) continue;
                const made = pictureOf(one.button.querySelector('svg')); // the basket changes with every berry
                one.button.classList.toggle('stands', Boolean(made.picture));
                if (!made.picture) continue;
                one.since ??= now;
                const seconds = (now - one.since) / 1000, turn = (seconds - one.index * HOP.apart) % HOP.every, hop = !calm() && seconds > one.index * HOP.apart && turn < HOP.seconds ? spring(turn / HOP.seconds) : 0;
                const flat = one.button.matches(':active') ? DOWN : 0, up = hop * HOP.high * one.height, size = { width: one.width * made.grows[0] * (1 + flat * 0.6 - hop * 0.04), height: one.height * made.grows[1] * (1 - flat + hop * 0.05) };
                stage.sheet(`shadow-${one.index}`, { ...shadowSheet({ at: one.foot, width: one.width * 0.86, height: one.height, sun: sun(), up }), over: true, always: true });
                stage.sheet(`prop-${one.index}`, { at: [one.foot[0], up, one.foot[2]], ...size, below: made.below, picture: made.picture, form: made.form, onTop: true, over: true, always: true });
            }
        },
    };
}
