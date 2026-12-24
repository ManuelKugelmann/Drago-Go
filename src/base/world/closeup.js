// Close up with one dragon: the camera flies into its cavern's world, the dragon comes to meet the child, says
// something in a bubble and shows what it would like in wish bubbles. What a wish does is up to the caller.
import { calm } from '../../calm.js';
import './world.css';
import { expectLive, mountDragon } from '../../dragons/canvas.js';
import { speak } from '../../dragons/speech.js';
import { asSignpost } from '../../signpost.js';
import { watchSpeed } from '../../speed.js';
import { createPacer } from '../../games/pace.js';
import { createLoop } from '../../loop.js';
import { sceneRatio, stepDown, stepsSoon } from '../../scene3d/fitted.js';
import { createPace } from '../../scene3d/pace.js';
import { element } from '../dom.js';
import { isLow } from '../../encounter/frame.js';
import { conditionRow } from '../condition.js';
import { growthBar } from '../growthBar.js';
import { besideTop, fitWords, wishBubbles } from './bubbles.js';
import { FLIGHT_SECONDS, facingAt } from './flight.js';
import { createWorldStage } from './stage.js';

const LIVE_WIDTH = 450, LIVE_PIXELS = 900; // CSS px of the live dragon before its size is known, and the pixels it is painted with at most; more shows no more, its sheet is not finer
const BACK_SECONDS = 1.1;
const SWAY_SECONDS = 9; // the camera drifts slowly to and fro, so the depth is felt
const LIVE_ASPECT = 1.5;
const EDGE = 8; // px that stay free around the bubbles
const FLIGHT_GAP = 14, CALM_GAP = 30; // ms from picture to picture at least: while the camera flies, and afterwards, when it only drifts and the dragon is painted as seldom
const ON_PURPOSE = 0.58; // in the calm the judge of slow devices is told less: 33 to 42 ms are meant there, 50 are slow
const NARROW = 190; // px a bubble needs, so that its lines do not break after every word
const WIDE = 0.9; // how far it opens its mouth for a berry
const FADE_MS = 300; // as .world in world.css
const SUN = { day: 1, dusk: 0.65, night: 0.35 }; // how full the magic sun is

const button = (className, label) => Object.assign(element('button', className), { type: 'button', ariaLabel: label });

/**
 * host: the screen it lies in. world: of data/worlds.js. friend, others: who comes and who lies in the nests behind.
 * kind: what sort of dragon it is, in words. look: { mood, growth } of the live dragon. time: 'day', 'dusk' or 'night'.
 * near: resolves when the camera has come up to the cavern and its world may show. onCover(): from now on the world hides all that lies under it.
 * onWish(wish, button, from), onLeave(): what happens on a tap (from: bubbles.js).
 * -> { node, stand, say(text) (with its mouth full; it speaks with the next show()), show({ resident, line, look, wishes, time }), action(name), pause(on), leave(), drop() }
 *    or null where no world can be drawn. stand: an element that lies over the dragon on the screen (for berries and
 *    hearts). leave() resolves outside again; drop() takes everything away at once.
 */
export async function openCloseup({ host, world, friend, kind, others, look, time = 'day', near = null, onCover, onWish, onLeave }) {
    const node = element('div', 'world'), canvas = element('canvas', 'world-stage'), holder = element('div', 'world-live');
    const stand = element('div', 'world-stand'), bubble = element('div', 'world-bubble'), says = element('p', 'world-says'), row = element('div', 'world-wishes');
    const out = button('world-out', 'Zurück');
    out.dataset.wayOut = '';
    out.textContent = 'Zurück';
    asSignpost(out);
    says.setAttribute('role', 'status');
    const name = element('h3', '', friend.name), growth = growthBar((text) => { says.textContent = text; speak(live, text); }), condition = conditionRow();
    name.append(' ', element('small', '', kind));
    bubble.append(name, condition.about, growth.node, condition.node, says);
    holder.style.width = `${LIVE_WIDTH}px`;
    node.append(holder, canvas, stand, bubble, row, out);
    host.append(node);
    expectLive(LIVE_WIDTH);
    const stage = await createWorldStage(canvas, world, near).catch((error) => { console.warn(error); return null; });
    // Painted as large as it is seen when the camera has arrived, no larger: a phone on its side shows it small.
    const sizeLive = () => { holder.style.width = `${Math.min(Math.round(LIVE_PIXELS / sceneRatio()), Math.ceil((stage.feet(1).height / 0.85) * LIVE_ASPECT))}px`; };
    if (stage) sizeLive();
    let live = null;
    try { live = stage && mountDragon(holder, friend, { ...look, ground: true, look: 'child', lively: true, sun: stage.sun }); } catch (error) { console.warn(error); }
    if (!live) { stage?.leave(); node.remove(); return null; }

    let sun = SUN[time];
    let facing = 'right';
    let at = 0, way = 1, last = performance.now(), paused = false, arrived = null;
    const place = () => {
        const { x, y, height } = stage.feet();
        const floor = parseFloat(holder.style.getPropertyValue('--dragon-floor')) / 100 || 0.91, tall = height / 0.85;
        stand.style.cssText = `left:${x - (tall * LIVE_ASPECT) / 2}px;top:${y - tall * floor}px;width:${tall * LIVE_ASPECT}px;height:${tall}px`;
        // over its head and below its feet, but never under the way out and never off a small screen
        fitWords(row);
        const top = out.offsetTop + out.offsetHeight + EDGE;
        const low = isLow(node.clientWidth, node.clientHeight);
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
            stage.lay(row.children);
            return;
        }
        bubble.style.width = bubble.style.left = row.style.left = '';
        bubble.style.top = `${Math.max(top, y - height - 12 - bubble.offsetHeight)}px`;
        row.style.top = `${Math.min(y + 14, node.clientHeight - row.offsetHeight - EDGE)}px`;
        stage.lay(row.children);
    };
    const pacer = createPacer(), pace = createPace(), noteGap = watchSpeed('visit');
    const loop = createLoop((now, anew) => {
        const goal = way > 0 ? 1 : 0, flies = at !== goal;
        if (pacer.due(now, flies ? FLIGHT_GAP : CALM_GAP) === null) return 0;
        if (anew) last = now;
        if (pace.add((now - last) * (flies ? 1 : ON_PURPOSE), stepsSoon())) stepDown();
        if (flies) noteGap(now - last);
        const seconds = Math.min(0.1, (now - last) / 1000);
        last = now;
        if (flies) {
            at = calm() ? goal : Math.min(1, Math.max(0, at + (seconds * way) / (way > 0 ? FLIGHT_SECONDS : BACK_SECONDS)));
            if (at === goal) { place(); node.classList.toggle('world-there', at === 1); arrived?.(); arrived = null; }
        }
        const looks = facingAt(world.flight, at, way > 0);
        if (looks !== facing) { facing = looks; live.set({ facing }); }
        const dragon = holder.querySelector('canvas'); // the drawn dragon may have taken the painted one's place
        stage.follow(dragon, parseFloat(holder.style.getPropertyValue('--dragon-floor')) / 100 || 0.91);
        stage.draw(at, calm() ? 0 : Math.sin((now / 1000 / SWAY_SECONDS) * Math.PI * 2), { sun, seconds: calm() ? 0 : now / 1000, glows: live.glows?.() ?? [] });
        const lights = stage.lights();
        if (lights.length) live.set({ lights });
        return at === goal ? CALM_GAP : 0;
    }, () => paused || document.hidden);
    const resized = new ResizeObserver(() => { if (at === 1) { stage.draw(at, 0, { sun }); sizeLive(); place(); } });
    for (const each of [node, bubble, row]) resized.observe(each); // longer words make a taller bubble
    out.addEventListener('click', onLeave);
    canvas.addEventListener('click', onLeave);
    stand.addEventListener('click', () => live.action('happy'));
    stage.others(others);
    loop.start();
    const arrival = new Promise((done) => { arrived = done; });
    node.classList.add('world-seen');
    await Promise.allSettled(node.getAnimations().map((fade) => fade.finished));
    onCover?.();
    await arrival;

    let dropped = false, spoken = null; // spoken: the line it said last
    const drop = () => {
        if (dropped) return;
        dropped = true;
        loop.stop();
        resized.disconnect();
        live.destroy();
        stage.leave();
        node.remove();
    };
    const pause = (on) => { paused = on; holder.hidden = on; if (!on) loop.wake(); };
    return {
        node,
        stand,
        say(text) { says.textContent = text; spoken = null; },
        show({ resident, line, look: next, wishes, time: hour }) {
            sun = SUN[hour];
            live.set(next);
            growth.show(resident, condition.show(resident, Date.now()));
            says.textContent = line;
            if (line !== spoken) speak(live, spoken = line);
            row.replaceChildren(...wishBubbles(wishes, onWish, { screen: node, dragon: stand, mouth: (open) => live.set({ mouth: open ? WIDE : null }) }));
            if (at === 1) place();
        },
        action(what) { live.action(what); },
        /** While a task or a game lies over the world nothing here moves. */
        pause,
        async leave() {
            pause(false);
            node.classList.remove('world-there');
            way = -1;
            loop.wake();
            await new Promise((done) => { arrived = done; });
            node.classList.remove('world-seen');
            await new Promise((done) => { setTimeout(done, FADE_MS); });
            drop();
        },
        drop,
    };
}
