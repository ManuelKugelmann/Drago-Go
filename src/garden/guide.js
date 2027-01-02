// The dragon that leads the child through the garden: it walks to the place that is spoken of, and what it says stands in a bubble
// over its head.
import { heightsIn, mountDragon } from '../dragons/canvas.js';
import { SCENE } from '../data/garden.js';
import { speaks, tallIn } from '../kit/speaks.js';
import { bubbleLeft } from './view.js';

/** How high the dragon is and how wide its picture, in scene units; the bubble keeps so far from the edges, px. */
const TALL = 150, WIDE = 290, AIR = 10;
const WALKS = 1.3, FASTEST = 2.3, NEAR = 0.15, DEEP = 2; // seconds a way takes at least, and heights of the dragon it gets on in one at the most; no farther it only shifts; up and down on the screen is so much further on the lawn
const FACE = { half: 52, up: 122, down: 40 }; // of a dragon that stands at a place: so far to its sides, from so high above its feet to so high, scene units

const make = (tag, className) => Object.assign(document.createElement(tag), { className });

/** friend: a dragon with its growth; thrown: how much of its colours the meadow throws back on it (data/light.js); others: the places of those who stand there, too. scene, viewport, unit(): of createStage(). below(): px of the screen the header takes. -> { stand(x, y), look(x), say(text, choices), quiet(), feet(), cheer(), think(), place(), stop() } */
export function createGuide({ scene, viewport, unit }, friend, below, thrown, others = []) {
    const node = make('div', 'garden-guide garden-dragon'), bubble = make('div', 'garden-bubble'), words = make('p', ''), skin = make('div', 'garden-skin');
    words.setAttribute('role', 'status');
    bubble.append(words);
    const balloon = speaks(bubble);
    node.style.width = `calc(var(--unit) * ${WIDE})`;
    scene.append(node, bubble);
    scene.querySelector('.garden-things')?.before(skin); // what can be chosen in the garden lies over it
    let live = null, at = [0, 0], middle = 0, walking = 0;
    try { live = mountDragon(node, friend, { growth: friend.growth, mood: 'happy', ground: true, look: 'child', lively: true, place: { name: 'meadow', much: thrown } }); } catch (error) { console.warn(error); }
    live?.feel(skin, undefined, { quiet: () => bubble.hidden || bubble.classList.contains('garden-asks') }); // poked and stroked, but not while a riddle or a choice is open
    /** The bubble stays on the screen when the place in the middle is the one spoken of; its tip points at the dragon. */
    function place() {
        const px = unit(), view = viewport.clientWidth, wide = SCENE.width * px, from = Math.max(0, Math.min(wide - view, middle * px - view / 2));
        const width = bubble.offsetWidth, high = bubble.offsetHeight, sky = viewport.clientHeight - SCENE.height * px;
        const highest = below() + 4 - sky, usual = Math.max(highest, (at[1] - TALL * (live ? tallIn(node) : 0.8)) * px - high - 10);
        const near = others.filter(([, y]) => (y - FACE.up) * px < usual + high && (y - FACE.down) * px > usual).map(([x, y]) => ({ face: [(x - FACE.half) * px, (x + FACE.half) * px], over: (y - FACE.up) * px }));
        const left = bubbleLeft(at[0] * px, width, { from: from + AIR, to: from + view - AIR, faces: near.map(({ face }) => face) });
        const hidden = near.filter(({ face: [a, b] }) => a < left + width && b > left), top = Math.max(highest, Math.min(usual, ...hidden.map(({ over }) => over - high))); // no room aside: it rises over them
        bubble.style.left = `${left}px`;
        bubble.style.top = `${top}px`;
        bubble.style.setProperty('--tip', `${Math.max(22, Math.min(width - 22, at[0] * px - left))}px`);
    }
    return {
        /** Goes to a place in scene units and turns to x; the screen shows both of them. */
        stand([x, y], towards) {
            const first = !middle, px = unit(), from = first ? [x, y] : [node.offsetLeft / px, node.offsetTop / px], way = { x: x - from[0], z: (y - from[1]) * DEEP }; // where it is just now, also on its way
            const far = heightsIn(Math.hypot(way.x, way.z), WIDE), seconds = Math.max(WALKS, far / FASTEST), goes = far > NEAR;
            middle = (x + towards) / 2;
            clearTimeout(walking);
            if (goes) {
                live?.set({ facing: way.x > 0 ? 'right' : 'left', way });
                live?.setsOff(far, seconds, { soft: true });
            }
            at = [x, y];
            for (const { style } of [node, skin]) {
                style.transitionDuration = `${first ? 0 : seconds}s`;
                style.left = `${(x / SCENE.width) * 100}%`;
                style.top = `${(y / SCENE.height) * 100}%`;
            }
            const arrive = () => { live?.set({ facing: towards > x ? 'right' : 'left', way: null }); };
            if (goes) walking = setTimeout(arrive, seconds * 1000); else arrive();
            place();
        },
        /** choices: an element to choose from inside the bubble. */
        say(text, choices = null) {
            words.textContent = text;
            bubble.hidden = false;
            bubble.classList.toggle('garden-asks', Boolean(choices));
            bubble.replaceChildren(words, ...(choices ? [choices] : []));
            place();
        },
        quiet() { bubble.hidden = true; },
        /** Where it stands on the screen, px. */
        feet: () => ({ x: at[0] * unit() - viewport.scrollLeft, y: viewport.clientHeight + (at[1] - SCENE.height) * unit(), height: TALL * (live ? 1 : 0.8) * unit() }),
        cheer: () => live?.action('happy'),
        think: () => live?.action('think'),
        place,
        stop() { clearTimeout(walking); balloon.stop(); live?.destroy(); },
    };
}
