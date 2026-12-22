// Close up with one dragon: the camera flies into its cavern's world, the dragon comes to meet the child, says
// something in a bubble and shows what it would like in wish bubbles. What a wish does is up to the caller.
import './world.css';
import { WISH_LINES } from '../../data/wishes.js';
import { mountDragon } from '../../dragons/canvas.js';
import { element } from '../dom.js';
import { thingSvg } from '../things.js';
import { FLIGHT_SECONDS } from './flight.js';
import { createWorldStage } from './stage.js';

const LIVE_WIDTH = 450; // px the live dragon is painted at; more shows no more, its sheet is not finer
const BACK_SECONDS = 1.1;
const SWAY_SECONDS = 9; // the camera drifts slowly to and fro, so the depth is felt
const LIVE_ASPECT = 1.5;

const calm = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const pictureOf = (wish) => ({ berry: () => thingSvg('berry'), task: () => thingSvg('slate'), adventure: () => thingSvg('map'), game: () => thingSvg('toy', { game: wish.id }) })[wish.kind]();
const button = (className, label) => Object.assign(element('button', className), { type: 'button', ariaLabel: label });

/**
 * host: the screen it lies in. world: of data/worlds.js. friend, others: who comes and who lies in the nests behind.
 * look: { mood, growth } of the live dragon. head: what stands in the speech bubble above the words (name, growth bar).
 * onWish(wish), onLeave(): what happens on a tap.
 * -> { stand, say(text), wish(list), set(look), action(name), pause(on), leave() } or null where no world can be drawn.
 *    stand: an element that lies over the dragon on the screen (for berries and hearts). leave() resolves outside again.
 */
export async function openCloseup({ host, world, friend, others, look, head = [], onWish, onLeave }) {
    const node = element('div', 'world'), canvas = element('canvas', 'world-stage'), holder = element('div', 'world-live');
    const stand = element('div', 'world-stand'), bubble = element('div', 'world-bubble'), says = element('p', 'world-says'), row = element('div', 'world-wishes');
    const out = button('world-out', 'Zurück zur Höhle');
    out.dataset.wayOut = '';
    out.textContent = '‹';
    says.setAttribute('role', 'status');
    bubble.append(...head, says);
    holder.style.width = `${LIVE_WIDTH}px`;
    node.append(holder, canvas, stand, bubble, row, out);
    host.append(node);
    const stage = await createWorldStage(canvas, world).catch((error) => { console.warn(error); return null; });
    if (!stage) { node.remove(); return null; }

    const live = mountDragon(holder, friend, { ...look, ground: true });
    let at = 0, way = 1, frame = 0, last = performance.now(), paused = false, arrived = null;
    const place = () => {
        const { x, y, height } = stage.feet();
        const floor = parseFloat(holder.style.getPropertyValue('--dragon-floor')) / 100 || 0.91, tall = height / 0.85;
        stand.style.cssText = `left:${x - (tall * LIVE_ASPECT) / 2}px;top:${y - tall * floor}px;width:${tall * LIVE_ASPECT}px;height:${tall}px`;
        bubble.style.bottom = `${node.clientHeight - (y - height) + 12}px`;
        row.style.top = `${y + 14}px`;
    };
    const tick = (now) => {
        frame = requestAnimationFrame(tick);
        const seconds = Math.min(0.1, (now - last) / 1000);
        last = now;
        const goal = way > 0 ? 1 : 0;
        if (at !== goal) {
            at = calm() ? goal : Math.min(1, Math.max(0, at + (seconds * way) / (way > 0 ? FLIGHT_SECONDS : BACK_SECONDS)));
            if (at === goal) { place(); node.classList.toggle('world-there', at === 1); arrived?.(); arrived = null; }
        }
        const dragon = holder.querySelector('canvas'); // the drawn dragon may have taken the painted one's place
        stage.follow(dragon, parseFloat(holder.style.getPropertyValue('--dragon-floor')) / 100 || 0.91);
        stage.draw(at, calm() ? 0 : Math.sin((now / 1000 / SWAY_SECONDS) * Math.PI * 2));
    };
    const run = () => {
        cancelAnimationFrame(frame);
        last = performance.now();
        frame = paused || document.hidden ? 0 : requestAnimationFrame(tick);
    };
    const resized = new ResizeObserver(() => { if (at === 1) { stage.draw(at); place(); } });
    resized.observe(node);
    document.addEventListener('visibilitychange', run);
    out.addEventListener('click', onLeave);
    canvas.addEventListener('click', onLeave);
    stand.addEventListener('click', () => live.action('happy'));
    stage.others(others);
    run();
    await new Promise((done) => { arrived = done; });

    return {
        stand,
        say(text) { says.textContent = text; },
        wish(list) {
            row.replaceChildren(...list.map((wish) => {
                const one = button('world-wish', WISH_LINES[wish.id ?? wish.kind] ?? wish.name);
                one.innerHTML = pictureOf(wish);
                one.append(element('span', '', one.ariaLabel));
                one.addEventListener('click', () => onWish(wish, one));
                return one;
            }));
        },
        set(next) { live.set(next); },
        action(name) { live.action(name); },
        /** While a task or a game lies over the world nothing here moves. */
        pause(on) { paused = on; holder.hidden = on; run(); },
        async leave() {
            node.classList.remove('world-there');
            way = -1;
            await new Promise((done) => { arrived = done; });
            cancelAnimationFrame(frame);
            document.removeEventListener('visibilitychange', run);
            resized.disconnect();
            live.destroy();
            stage.leave();
            node.remove();
        },
    };
}
