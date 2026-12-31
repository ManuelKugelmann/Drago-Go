// The dragon that has come to the child: painted alive, with a bubble in which it speaks and the things it would like before it. Where it stands
// and what the camera does is up to the cavern (cavern.js).
import { mountDragon } from '../../dragons/canvas.js';
import { extentsOf } from '../../dragons/extents.js';
import { speak } from '../../dragons/speech.js';
import { touched } from '../../dragons/touched.js';
import { isLow } from '../../encounter/frame.js';
import { sceneRatio } from '../../scene3d/fitted.js';
import { showSleep } from '../../kit/zzz.js';
import { speaks } from '../../kit/speaks.js';
import { element } from '../dom.js';
import { createStatus } from '../status.js';
import { PROPOSE } from '../../data/wishes.js';
import { besideTop, fillWishes, fitWords } from './bubbles.js';
import { LEVEL } from '../../dragons/form/eye.js';
import { CLOSE, dragonOn, lookedDown } from './flight.js';
import { looksFrom } from './room.js';

const LIVE_WIDTH = 450, LIVE_PIXELS = 1300; // CSS px of the live dragon before its size is known, and the pixels it is painted with at most: as many as the scene shows of it on a phone that shows all there is
const LIVE_ASPECT = 1.5, FIGURE = 0.85, FLOOR = 0.91; // of its canvas; how much of the height the dragon fills, and where its feet are until it says so itself
const NEAR = 14; // px: a finger that misses it by so much still means it
const EDGE = 8; // px that stay free around the bubbles
const MOUTH = [0.6, 0.72], IN_BED = [0.7, 0.55], BESIDE = 0.75; // where its mouth is, as shares of how far it reaches ahead and how tall it is, standing and lying; from its feet to what stands beside it, in heights of a dragon
const WIDE = 0.9; // how far it opens its mouth for a berry

/**
 * node: the cavern's element, stage: its stage, sign: its sign, head(): how far down it and the way out hang, px. friend, kind: who it is, and what sort of dragon in words. look: { mood, growth, fed }.
 * home: its place in the cavern (room.js), bow: how it comes from there (flight.js), or it stays there: it is in bed. onWish(wish, button, from) (from: bubbles.js).
 * onTie(): its ribbon was tapped -> whether it wears one now. onBeside(event): a finger means what is beside the dragon.
 * -> null where it cannot be shown, else { stand (an element over the dragon on the screen, for berries and hearts), place() (once the camera is there),
 *    paint(at) (the stage gets its newest picture; at: how far the camera is, flight.js), set(look), glows(), say(text) (with its mouth full; it speaks with the next show()), show({ resident, line, look, asleep, wishes, games }) (games: [{ id, name }] the child can propose),
 *    action(name, how), pause(on), drop() }
 */
export function createPartner({ node, stage, sign, head, friend, kind, look, home, bow, stays = false, onWish, onTie, onBeside }) {
    const holder = element('div', 'world-live'), stand = element('div', 'world-stand'), bubble = element('div', 'world-bubble'), says = element('p', 'world-says'), row = element('div', 'world-wishes');
    says.setAttribute('role', 'status');
    row.classList.toggle('at-bed', stays);
    let live = null, spoken = null, looks = look, lies = stays, was = null, above; // spoken: the line it said last; was: where it was in the last picture; above: from how high it is seen now
    /** Its feet on the screen, and how far it reaches from there in px: as large as it is at its age. */
    const seen = () => { const { x, y, height } = stage.feet(CLOSE), { ahead, tall } = extentsOf(looks.growth, lies ? 'lie' : 'stand'); return { x, y, height, ahead: ahead * height, tall: tall * height }; };
    bubble.append(says);
    speaks(bubble, () => {
        const { x, y, ahead, tall } = seen(), [far, high] = stays ? IN_BED : MOUTH, way = stays && looksFrom(home) === 'left' ? -1 : 1;
        return [x + way * far * ahead - bubble.offsetLeft + bubble.offsetWidth / 2, y - high * tall - bubble.offsetTop]; // the bubble is laid by its middle
    });
    // painted as large as it is seen when the camera has arrived, no larger: a phone on its side shows it small
    const size = () => { holder.style.width = `${Math.min(LIVE_WIDTH * 2, Math.round(LIVE_PIXELS / sceneRatio()), Math.ceil((stage.feet(CLOSE).height / FIGURE) * LIVE_ASPECT))}px`; };
    node.prepend(holder);
    size();
    try { live = mountDragon(holder, friend, { ...look, ground: true, look: 'child', lively: true, inScene: true, sun: stage.sun, place: stage.place, above: () => above }); } catch (error) { console.warn(error); }
    if (!live) { holder.remove(); return null; }
    node.append(stand, bubble, row);
    const status = createStatus({ sign, kind, tell: (text) => { says.textContent = text; speak(live, text); }, friend, onTie });

    const floor = () => parseFloat(holder.style.getPropertyValue('--dragon-floor')) / 100 || FLOOR;
    function place() {
        const { x, y, height, tall: high } = seen(), tall = height / FIGURE;
        stand.style.cssText = `left:${x - (tall * LIVE_ASPECT) / 2}px;top:${y - tall * floor()}px;width:${tall * LIVE_ASPECT}px;height:${tall}px`;
        // over its head and below its feet, but never under the sign and never off a small screen
        fitWords(row);
        const top = head() + EDGE, low = isLow(node.clientWidth, node.clientHeight);
        node.classList.toggle('world-low', low);
        const beside = height * BESIDE, right = x - beside;
        if (low) { // a phone on its side: the bubble before it
            bubble.style.width = `${Math.min(300, right - EDGE)}px`;
            bubble.style.left = `${right - bubble.offsetWidth / 2}px`;
            bubble.style.top = `${Math.max(top, (node.clientHeight - bubble.offsetHeight) / 2)}px`;
        } else {
            bubble.style.width = bubble.style.left = '';
            bubble.style.top = `${Math.max(top, y - high - 12 - bubble.offsetHeight)}px`;
        }
        if (low && !stays) { // and the wishes behind it, where the ground is free: behind a bed there may be a wall
            row.style.left = `${x + beside}px`;
            fitWords(row);
            row.style.top = `${besideTop(row, y, node.clientHeight)}px`;
        } else {
            row.style.left = '';
            row.style.top = `${Math.min(y + 14, node.clientHeight - row.offsetHeight - EDGE)}px`;
        }
        stage.lay(row.children, CLOSE);
    }
    const resized = new ResizeObserver(() => { if (node.classList.contains('world-there')) place(); });
    for (const each of [bubble, row]) resized.observe(each); // longer words make a taller bubble
    stand.addEventListener('click', (event) => {
        const picture = holder.querySelector('canvas');
        if (picture && live.tapped() && !touched(picture, stand.getBoundingClientRect(), event.clientX, event.clientY, NEAR)) onBeside(event);
    });
    live.feel(stand, () => { const { left, top } = node.getBoundingClientRect(), { x, y, height } = stage.feet(CLOSE); return { x: left + x, y: top + y, height }; }, { quiet: () => !node.classList.contains('world-there') });

    return {
        stand,
        place() { size(); place(); },
        painted: () => Boolean(live.head()),
        /** Another place is its own from now on: that is where it goes back to. */
        livesAt(place, way) { [home, bow] = [place, way]; },
        paint(at) {
            stage.follow(holder.querySelector('canvas'), floor(), home, bow, stays); // the drawn dragon may have taken the painted one's place
            const here = stays ? null : dragonOn(home, stage.front, at, bow), far = here && was ? Math.hypot(here.at[0] - was.at[0], here.at[2] - was.at[2]) : 0;
            if (far) live.went(far / here.tall, here.leaps);
            was = here;
            if (here && stage.eye()) above = lookedDown(stage.eye(), here.at, at, LEVEL);
        },
        set(next) { looks = { ...looks, ...next }; live.set(next); },
        glows: () => live.glows?.() ?? [],
        say(text) { says.textContent = text; spoken = null; },
        show({ resident, line, look: next, asleep = false, wishes, games }) {
            looks = { ...looks, ...next };
            lies = asleep || stays;
            live.set(next);
            showSleep(stand, asleep, home.at[0] > 0);
            status.show(resident);
            says.textContent = line;
            if (line !== spoken) speak(live, spoken = line);
            const settle = () => { if (node.classList.contains('world-there')) place(); };
            fillWishes(row, wishes, games, onWish, { screen: node, dragon: stand, poses: true, mouth: (open) => live.set({ mouth: open ? WIDE : null }) }, (open) => {
                says.textContent = open ? PROPOSE : line;
                if (open) speak(live, spoken = PROPOSE);
                settle();
            });
            settle();
        },
        action(what, how) { live.action(what, how); },
        pause(on) { holder.hidden = on; },
        drop() {
            resized.disconnect();
            live.destroy();
            status.drop();
            for (const each of [holder, stand, bubble, row]) each.remove();
        },
    };
}
