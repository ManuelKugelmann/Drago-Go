// The dragon that leads the child through the garden: it walks to the place that is spoken of, and what it says stands in a bubble
// over its head. Without a dragon of its own the child has Funkel, the little star.
import { drawFunkel } from '../adventure/funkel.js';
import { mountDragon } from '../dragons/canvas.js';
import { SCENE } from '../data/garden.js';
import { bubbleLeft } from './view.js';

/** How high the dragon is and how wide its picture, in scene units; Funkel's size on the canvas, px; the bubble keeps so far from the edges, px. */
const TALL = 150, WIDE = 290, FUNKEL = 120, AIR = 10;
const WALK_MS = 1300;
const FACE = { half: 52, up: 122, down: 40 }; // of a dragon that stands at a place: so far to its sides, from so high above its feet to so high, scene units

const make = (tag, className) => Object.assign(document.createElement(tag), { className });

/** friend: a dragon or null; thrown: how much of its colours the meadow throws back on it (data/light.js); others: the places of those who stand there, too. scene, viewport, unit(): of createStage(). below(): px of the screen the header takes. -> { stand(x, y), look(x), say(text, choices), quiet(), feet(), cheer(), think(), place(), stop() } */
export function createGuide({ scene, viewport, unit }, friend, below, thrown, others = []) {
    const node = make('div', 'garden-guide garden-dragon'), bubble = make('div', 'garden-bubble'), words = make('p', ''), skin = make('div', 'garden-skin');
    words.setAttribute('role', 'status');
    bubble.append(words);
    node.style.width = `calc(var(--unit) * ${WIDE})`;
    scene.append(node, bubble);
    scene.querySelector('.garden-things')?.before(skin); // what can be chosen in the garden lies over it
    let live = null, at = [0, 0], middle = 0, walking = 0;
    try { if (friend) live = mountDragon(node, friend, { growth: friend.growth, mood: 'happy', ground: true, lively: true, place: { name: 'meadow', much: thrown } }); } catch (error) { console.warn(error); }
    if (!live) {
        const star = Object.assign(make('canvas', 'garden-funkel'), { width: FUNKEL * 2, height: FUNKEL * 2 });
        drawFunkel(star.getContext('2d'), FUNKEL, FUNKEL, FUNKEL * 0.48);
        node.append(star);
    }
    live?.feel(skin, undefined, { quiet: () => bubble.hidden || bubble.classList.contains('garden-asks') }); // poked and stroked, but not while a riddle or a choice is open
    /** The bubble stays on the screen when the place in the middle is the one spoken of; its tip points at the dragon. */
    function place() {
        const px = unit(), view = viewport.clientWidth, wide = SCENE.width * px, from = Math.max(0, Math.min(wide - view, middle * px - view / 2));
        const width = bubble.offsetWidth, high = bubble.offsetHeight, sky = viewport.clientHeight - SCENE.height * px;
        const highest = below() + 4 - sky, usual = Math.max(highest, (at[1] - TALL * (live ? 1 : 0.8)) * px - high - 10);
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
            const away = Math.abs(x - at[0]), first = !middle;
            middle = (x + towards) / 2;
            clearTimeout(walking);
            if (live && !first && away > 20) {
                live.set({ facing: x > at[0] ? 'right' : 'left' });
                live.action('walk');
            }
            at = [x, y];
            for (const { style } of [node, skin]) {
                style.transitionDuration = first ? '0s' : `${WALK_MS}ms`;
                style.left = `${(x / SCENE.width) * 100}%`;
                style.top = `${(y / SCENE.height) * 100}%`;
            }
            const arrive = () => { live?.set({ facing: towards > x ? 'right' : 'left' }); live?.action('stand'); };
            if (first || away <= 20) arrive(); else walking = setTimeout(arrive, WALK_MS);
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
        stop() { clearTimeout(walking); live?.destroy(); },
    };
}
