// The dragon that has come to the child: painted alive, with a bubble in which it speaks and the things it would like before it. Where it stands
// and what the camera does is up to the cavern (cavern.js).
import { mountDragon } from '../../dragons/canvas.js';
import { speak } from '../../dragons/speech.js';
import { isLow } from '../../encounter/frame.js';
import { sceneRatio } from '../../scene3d/fitted.js';
import { conditionRow } from '../condition.js';
import { element } from '../dom.js';
import { growthBar } from '../growthBar.js';
import { PROPOSE } from '../../data/wishes.js';
import { besideTop, fillWishes, fitWords } from './bubbles.js';
import { CLOSE } from './flight.js';

const LIVE_WIDTH = 450, LIVE_PIXELS = 900; // CSS px of the live dragon before its size is known, and the pixels it is painted with at most; more shows no more, its sheet is not finer
const LIVE_ASPECT = 1.5, FIGURE = 0.85, FLOOR = 0.91; // of its canvas; how much of the height the dragon fills, and where its feet are until it says so itself
const EDGE = 8; // px that stay free around the bubbles
const NARROW = 190; // px a bubble needs, so that its lines do not break after every word
const WIDE = 0.9; // how far it opens its mouth for a berry

/**
 * node: the cavern's element, stage: its stage, out: its way out. friend, kind: who it is, and what sort of dragon in words. look: { mood, growth, fed }.
 * home: its place in the cavern (room.js), bow: how it comes from there (flight.js). onWish(wish, button, from) (from: bubbles.js).
 * -> null where it cannot be shown, else { stand (an element over the dragon on the screen, for berries and hearts), place() (once the camera is there),
 *    paint() (the stage gets its newest picture), set(look), glows(), say(text) (with its mouth full; it speaks with the next show()), show({ resident, line, look, wishes, games }) (games: [{ id, name }] the child can propose),
 *    action(name), pause(on), drop() }
 */
export function createPartner({ node, stage, out, friend, kind, look, home, bow, onWish }) {
    const holder = element('div', 'world-live'), stand = element('div', 'world-stand'), bubble = element('div', 'world-bubble'), says = element('p', 'world-says'), row = element('div', 'world-wishes');
    says.setAttribute('role', 'status');
    let live = null, spoken = null; // spoken: the line it said last
    const name = element('h3', '', friend.name), growth = growthBar((text) => { says.textContent = text; speak(live, text); }), condition = conditionRow();
    name.append(' ', element('small', '', kind));
    bubble.append(name, condition.about, growth.node, condition.node, says);
    // painted as large as it is seen when the camera has arrived, no larger: a phone on its side shows it small
    const size = () => { holder.style.width = `${Math.min(LIVE_WIDTH * 2, Math.round(LIVE_PIXELS / sceneRatio()), Math.ceil((stage.feet(CLOSE).height / FIGURE) * LIVE_ASPECT))}px`; };
    node.prepend(holder);
    size();
    try { live = mountDragon(holder, friend, { ...look, ground: true, look: 'child', lively: true, sun: stage.sun }); } catch (error) { console.warn(error); }
    if (!live) { holder.remove(); return null; }
    node.append(stand, bubble, row);

    const floor = () => parseFloat(holder.style.getPropertyValue('--dragon-floor')) / 100 || FLOOR;
    function place() {
        const { x, y, height } = stage.feet(CLOSE), tall = height / FIGURE;
        stand.style.cssText = `left:${x - (tall * LIVE_ASPECT) / 2}px;top:${y - tall * floor()}px;width:${tall * LIVE_ASPECT}px;height:${tall}px`;
        // over its head and below its feet, but never under the way out and never off a small screen
        fitWords(row);
        const top = out.offsetTop + out.offsetHeight + EDGE, low = isLow(node.clientWidth, node.clientHeight);
        node.classList.toggle('world-low', low);
        if (low) { // a phone on its side: the bubble before it, the wishes behind it
            const beside = height * 0.75, middle = (each) => `${Math.max(EDGE, (node.clientHeight - each.offsetHeight) / 2)}px`;
            const right = x - beside, besideOut = right - out.offsetLeft - out.offsetWidth - EDGE, under = besideOut < NARROW; // too narrow beside the way out: under it
            bubble.style.width = `${Math.min(300, under ? right - EDGE : besideOut)}px`;
            bubble.style.left = `${right - bubble.offsetWidth / 2}px`;
            row.style.left = `${x + beside}px`;
            fitWords(row);
            bubble.style.top = under ? `max(${top}px, ${middle(bubble)})` : middle(bubble);
            row.style.top = `${besideTop(row, y, node.clientHeight)}px`;
        } else {
            bubble.style.width = bubble.style.left = row.style.left = '';
            bubble.style.top = `${Math.max(top, y - height - 12 - bubble.offsetHeight)}px`;
            row.style.top = `${Math.min(y + 14, node.clientHeight - row.offsetHeight - EDGE)}px`;
        }
        stage.lay(row.children, CLOSE);
    }
    const resized = new ResizeObserver(() => { if (node.classList.contains('world-there')) place(); });
    for (const each of [bubble, row]) resized.observe(each); // longer words make a taller bubble
    stand.addEventListener('click', () => live.action('happy'));

    return {
        stand,
        place() { size(); place(); },
        paint() { stage.follow(holder.querySelector('canvas'), floor(), home, bow); }, // the drawn dragon may have taken the painted one's place
        set(next) { live.set(next); },
        glows: () => live.glows?.() ?? [],
        say(text) { says.textContent = text; spoken = null; },
        show({ resident, line, look: next, wishes, games }) {
            live.set(next);
            growth.show(resident, condition.show(resident, Date.now()));
            says.textContent = line;
            if (line !== spoken) speak(live, spoken = line);
            const settle = () => { if (node.classList.contains('world-there')) place(); };
            fillWishes(row, wishes, games, onWish, { screen: node, dragon: stand, mouth: (open) => live.set({ mouth: open ? WIDE : null }) }, (open) => {
                says.textContent = open ? PROPOSE : line;
                if (open) speak(live, spoken = PROPOSE);
                settle();
            });
            settle();
        },
        action(what) { live.action(what); },
        pause(on) { holder.hidden = on; },
        drop() {
            resized.disconnect();
            live.destroy();
            for (const each of [holder, stand, bubble, row]) each.remove();
        },
    };
}
