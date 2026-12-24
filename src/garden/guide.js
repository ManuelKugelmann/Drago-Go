// The dragon that leads the child through the garden: it walks to the place that is spoken of, and what it says stands in a bubble
// over its head. Without a dragon of its own the child has Funkel, the little star.
import { drawFunkel } from '../adventure/funkel.js';
import { mountDragon } from '../dragons/canvas.js';
import { SCENE } from '../data/garden.js';

/** How high the dragon is and how wide its picture, in scene units; Funkel's size on the canvas, px; the bubble keeps so far from the edges, px. */
const TALL = 150, WIDE = 290, FUNKEL = 120, AIR = 10;
const WALK_MS = 1300;

const make = (tag, className) => Object.assign(document.createElement(tag), { className });

/** friend: a dragon or null. scene, viewport, unit(): of createStage(). below(): px of the screen the header takes. -> { stand(x, y), look(x), say(text, choices), cheer(), place(), stop() } */
export function createGuide({ scene, viewport, unit }, friend, below) {
    const node = make('div', 'garden-guide garden-dragon'), bubble = make('div', 'garden-bubble'), words = make('p', '');
    words.setAttribute('role', 'status');
    bubble.append(words);
    node.style.width = `calc(var(--unit) * ${WIDE})`;
    scene.append(node, bubble);
    let live = null, at = [0, 0], middle = 0, walking = 0;
    try { if (friend) live = mountDragon(node, friend, { growth: friend.growth, mood: 'happy', ground: true, lively: true }); } catch (error) { console.warn(error); }
    if (!live) {
        const star = Object.assign(make('canvas', 'garden-funkel'), { width: FUNKEL * 2, height: FUNKEL * 2 });
        drawFunkel(star.getContext('2d'), FUNKEL, FUNKEL, FUNKEL * 0.48);
        node.append(star);
    }
    /** The bubble stays on the screen when the place in the middle is the one spoken of; its tip points at the dragon. */
    function place() {
        const px = unit(), view = viewport.clientWidth, wide = SCENE.width * px, from = Math.max(0, Math.min(wide - view, middle * px - view / 2));
        const width = bubble.offsetWidth, left = Math.max(from + AIR, Math.min(from + view - width - AIR, at[0] * px - width / 2));
        const sky = viewport.clientHeight - SCENE.height * px, over = (at[1] - TALL * (live ? 1 : 0.8)) * px - bubble.offsetHeight - 10;
        bubble.style.left = `${left}px`;
        bubble.style.top = `${Math.max(below() + 4 - sky, over)}px`;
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
            node.style.transitionDuration = first ? '0s' : `${WALK_MS}ms`;
            at = [x, y];
            node.style.left = `${(x / SCENE.width) * 100}%`;
            node.style.top = `${(y / SCENE.height) * 100}%`;
            const arrive = () => { live?.set({ facing: towards > x ? 'right' : 'left' }); live?.action('stand'); };
            if (first || away <= 20) arrive(); else walking = setTimeout(arrive, WALK_MS);
            place();
        },
        /** choices: an element to choose from inside the bubble. */
        say(text, choices = null) {
            words.textContent = text;
            bubble.classList.toggle('garden-asks', Boolean(choices));
            bubble.replaceChildren(words, ...(choices ? [choices] : []));
            place();
        },
        cheer: () => live?.action('happy'),
        place,
        stop() { clearTimeout(walking); live?.destroy(); },
    };
}
