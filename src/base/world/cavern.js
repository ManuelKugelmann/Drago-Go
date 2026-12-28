// One cavern of the home, as large as the window: a hollow world with the dragons that live in it. Who is tapped comes to the front (partner.js) and
// goes back to its place afterwards. What a dragon or a thing does is up to the caller.
import './world.css';
import { calm } from '../../calm.js';
import { expectLive } from '../../dragons/canvas.js';
import { createPacer } from '../../games/pace.js';
import { createLean } from '../../encounter/lean.js';
import { createLoop } from '../../loop.js';
import { stepDown, stepsSoon } from '../../scene3d/fitted.js';
import { createPace } from '../../scene3d/pace.js';
import { asSignpost } from '../../signpost.js';
import { watchSpeed } from '../../speed.js';
import { element } from '../dom.js';
import { CLOSE, INSIDE, WAY_SECONDS, facingAt } from './flight.js';
import { createClearing } from './clearing.js';
import { groundSigns } from '../../kit/grounded.js';
import { dimmed, hourIn } from './hours.js';
import { createHomes } from './homes.js';
import { createPartner } from './partner.js';
import { looksFrom } from './room.js';
import { TALL } from './spots.js';
import { createWorldStage } from './stage.js';

const WATCHES = 1.62; // so far on its way to a bed (flight.js) the camera comes to look
const LIVE_WIDTH = 450; // CSS px of the live dragon that will come
const BACK_SECONDS = 0.8; // for each piece of the way back
const MAKES_ROOM = 2.5; // in this part of the way to the front (1 / so many) what lies behind it gets out of sight
const SWAY_SECONDS = 9; // the camera drifts slowly to and fro, so the depth is felt
const FLIGHT_GAP = 14, CALM_GAP = 30; // ms from picture to picture at least: while the camera flies, and afterwards, when it only drifts and the dragon is painted as seldom
const ON_PURPOSE = 0.58; // in the calm the judge of slow devices is told less: 33 to 42 ms are meant there, 50 are slow
const SIGNS_LIGHT = '--light-signs'; // kit/grounded.js
const FADE_MS = 300; // as .world in world.css

/**
 * host: the screen it lies in, sign: what hangs at its upper left. world: of data/worlds.js. time: 'day', 'dusk' or 'night'.
 * near: resolves when the camera has come up to the opening and the world may show. onCover(): from now on the world hides all that lies under it.
 * onPick(id): a dragon was tapped. onThing(id, button, from): a thing of the cavern (from: where a berry was let go that was taken out of the basket).
 * onLeave(): the way out was tapped, or the ground beside the dragon that has come; another dragon there comes in its place.
 * -> null where no world can be drawn, else {
 *    node,
 *    live(homes, things)   who lives here and what stands here (homes.js); buttonOf(id): the element over one of them
 *    open()                the world comes up
 *    come(guest)           a dragon comes to the front, or the camera goes to its bed: { friend, kind, look, onWish, stays } -> its partner (partner.js) when it is there, null where it cannot be shown
 *    back()                it goes back to its place; resolves when all of the cavern is in sight
 *    clear(options, make)  something lies about there: see clearing.js for the options, or egg.js if that is what makes it; null: no more. dim(share): so much of the light is there (1: all)
 *    look(time), pause(on) while a task or a game lies over the world nothing here moves
 *    leave()               resolves outside again; drop() takes everything away at once }
 */
export async function openCavern({ host, sign, world, name, time = 'day', near = null, onCover, onPick, onThing, onLeave }) {
    const node = element('div', 'world'), canvas = element('canvas', 'world-stage');
    const out = Object.assign(element('button', 'world-out', 'Zurück'), { type: 'button', ariaLabel: 'Zurück' });
    out.dataset.wayOut = '';
    asSignpost(out);
    node.setAttribute('role', 'group');
    node.setAttribute('aria-label', name);
    node.append(canvas, out);
    host.append(node);
    const head = () => Math.max(...[out, sign].map((one) => one.offsetTop + one.offsetHeight)); // so far down hangs something
    expectLive(LIVE_WIDTH);
    const stage = await createWorldStage(canvas, world, near).catch((error) => { console.warn(error); return null; });
    if (!stage) { node.remove(); return null; }

    const homes = createHomes({ node, stage, world, onPick, onThing }), light = () => { groundSigns(node, world.picture.art, hourIn(world, time)); sign.style.setProperty(SIGNS_LIGHT, node.style.getPropertyValue(SIGNS_LIGHT)); };
    let clearing = null, share = 1, hour = hourIn(world, time), at = 0, goal = INSIDE, last = performance.now(), paused = false, arrived = null, partner = null, guest = null, facing = 'right';
    const pacer = createPacer(), pace = createPace(), lean = createLean(), noteGap = watchSpeed('visit');
    // the page's own things show only where the camera rests
    const settle = () => {
        node.classList.toggle('world-inside', at === INSIDE);
        node.classList.toggle('world-there', at === CLOSE);
        if (at === INSIDE) { homes.place(); clearing?.place(); } else if (at === CLOSE) partner?.place();
    };
    const loop = createLoop((now, anew) => {
        const flies = at !== goal;
        if (pacer.due(now, flies ? FLIGHT_GAP : CALM_GAP) === null) return 0;
        if (anew) last = now;
        if (pace.add((now - last) * (flies ? 1 : ON_PURPOSE), stepsSoon())) stepDown();
        if (flies) noteGap(now - last);
        const seconds = Math.min(0.1, (now - last) / 1000), inward = goal > at;
        last = now;
        if (flies) {
            const step = calm() ? 1 : seconds / (inward ? WAY_SECONDS : BACK_SECONDS);
            at = inward ? Math.min(goal, at + step) : Math.max(goal, at - step);
        }
        if (partner) {
            const looks = guest.stays ? looksFrom(guest.home) : facingAt(guest.home, world.flight.front, at, inward);
            if (looks !== facing) { facing = looks; partner.set({ facing }); }
            partner.paint();
        }
        clearing?.paint(now, partner && !guest.stays ? Math.min(1, Math.max(0, (at - INSIDE) * MAKES_ROOM)) : 0);
        stage.draw(at, calm() ? [0, 0] : [lean.at(seconds) + 0.3 * Math.sin((now / 1000 / SWAY_SECONDS) * Math.PI * 2), lean.up()], { hour, seconds: calm() ? 0 : now / 1000, glows: partner?.glows() ?? [] });
        if (at === INSIDE && !flies) { homes.follow(); clearing?.follow(); }
        const lights = partner ? stage.lights() : [];
        if (lights.length) partner.set({ lights });
        if (flies && at === goal) { settle(); arrived?.(); arrived = null; }
        return at === goal ? CALM_GAP : 0;
    }, () => paused || document.hidden);
    // resolves when the camera comes to rest the next time; who waits already hears it then, too
    const arrival = () => new Promise((done) => { const before = arrived; arrived = () => { before?.(); done(); }; });
    /** The camera goes there; the page's things are away meanwhile. */
    const go = (to, stays = false) => {
        if (at === to) return Promise.resolve();
        goal = to;
        if (!stays) clearing?.rest();
        node.classList.remove('world-inside', 'world-there');
        stage.lay([]);
        loop.wake();
        return arrival();
    };
    /** Something happens in a bed: the camera comes nearer and looks (null: it goes back). Who asks there stays. */
    async function watch(home) {
        if (home) stage.comeTo(home);
        await go(home ? WATCHES : INSIDE, true);
        if (!home) stage.comeTo(null);
    }
    light();
    const resized = new ResizeObserver(() => { if (at === goal) { stage.draw(at, [0, 0], { hour }); settle(); } });
    resized.observe(node);
    out.addEventListener('click', onLeave);
    /** Beside the dragon that has come: another one is meant, or the child has done with this one. */
    function beside({ clientX, clientY }) {
        const { left, top } = node.getBoundingClientRect(), other = homes.at(clientX - left, clientY - top, CLOSE);
        if (other !== null && other !== guest?.id) onPick(other); else onLeave();
    }
    canvas.addEventListener('click', (event) => { if (partner) beside(event); else clearing?.rest(); });

    let dropped = false;
    const sendAway = () => { partner?.drop(); partner = null; stage.follow(null); stage.hide(null); guest = null; };
    function drop() {
        if (dropped) return;
        dropped = true;
        loop.stop();
        lean.stop();
        resized.disconnect();
        partner?.drop();
        clearing?.drop();
        stage.leave();
        sign.style.removeProperty(SIGNS_LIGHT); // it hangs on in the home, in the light there
        node.remove();
    }
    function pause(on) { paused = on; partner?.pause(on); clearing?.pause(on); if (!on) loop.wake(); }

    return {
        node,
        live: homes.live,
        buttonOf: homes.buttonOf,
        look(next) { time = next; hour = dimmed(hourIn(world, time), share); light(); },
        dim(next) { share = next; hour = dimmed(hourIn(world, time), share); },
        clear(options, make = createClearing) {
            clearing?.drop();
            clearing = options && make({ node, stage, homes, name: sign, head, watch, ...options });
            if (clearing && at === INSIDE) clearing.place();
            return clearing;
        },
        /** The world comes up; resolves when all of it is in sight, or at once with a dragon that is called meanwhile. */
        async open() {
            loop.start();
            node.classList.add('world-seen');
            const there = arrival();
            await Promise.allSettled(node.getAnimations().map((fade) => fade.finished));
            onCover?.();
            await there;
        },
        async come({ friend, kind, look, onWish, onTie, stays = false }) {
            clearing?.rest();
            if (partner) await go(INSIDE); // who was here goes home first
            sendAway();
            const home = homes.placeOf(friend.id) ?? { at: world.flight.front, tall: TALL, nest: null }, bow = homes.bowOf(friend.id, clearing?.solids() ?? []);
            partner = createPartner({ node, stage, sign, head, friend, kind, look, home, bow, stays, onWish, onTie, onBeside: beside });
            if (!partner) return null;
            guest = { id: friend.id, home, stays };
            facing = stays ? looksFrom(home) : facingAt(home, world.flight.front, INSIDE, true);
            partner.set({ facing });
            stage.hide(friend.id);
            await go(CLOSE);
            return partner;
        },
        async back() {
            await go(INSIDE);
            sendAway();
        },
        pause,
        async leave() {
            pause(false);
            await go(0);
            node.classList.remove('world-seen');
            await new Promise((done) => { setTimeout(done, FADE_MS); });
            drop();
        },
        drop,
    };
}
