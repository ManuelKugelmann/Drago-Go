// One cavern of the home: a hollow world with the dragons that live in it. It is larger than the window: a finger moves it and brings it nearer (looking.js). Who is tapped comes to the
// front (partner.js) and goes back to its place afterwards. What a dragon or a thing does is up to the caller.
import './world.css';
import { calm } from '../../calm.js';
import { createPacer } from '../../games/pace.js';
import { createLean } from '../../encounter/lean.js';
import { createLoop } from '../../loop.js';
import { stepDown, stepsSoon } from '../../scene3d/fitted.js';
import { createPace } from '../../scene3d/pace.js';
import { asSignpost } from '../../signpost.js';
import { watchSpeed } from '../../speed.js';
import { element } from '../dom.js';
import { CLOSE, INSIDE, WAY_SECONDS, facingAt, wayOn } from './flight.js';
import { headingOf } from '../../scene3d/facing.js';
import { createClearing } from './clearing.js';
import { gripPicture } from '../../kit/grip.js';
import { groundSigns } from '../../kit/grounded.js';
import { cameraBetween, gripped, pointAt, shiftOf, within } from '../../kit/pan.js';
import { sharesOf } from '../hollow/lamps.js';
import { dimmed, hourIn, withLantern } from './hours.js';
import { createHelper } from './helper.js';
import { createStroll } from './stroll.js';
import { createHomes } from './homes.js';
import { atRest } from '../../scene3d/crop.js';
import { goesOn, leaning, movedTo, onward, spanOf } from './looking.js';
import { createPartner } from './partner.js';
import { METRE, looksFrom } from './room.js';
import { TALL } from './spots.js';
import { createWorldStage } from './stage.js';

const WATCHES = 1.62; // so far on its way to a bed (flight.js) the camera comes to look
const BACK_SECONDS = 0.8; // for each piece of the way back
const MAKES_ROOM = 2.5; // in this part of the way to the front (1 / so many) what lies behind it gets out of sight
const SWAY_SECONDS = 9; // the camera drifts slowly to and fro, so the depth is felt
const FLIGHT_GAP = 14, CALM_GAP = 30; // ms from picture to picture at least: while the camera flies, and afterwards, when it only drifts and the dragon is painted as seldom
const LOOKS_BACK = 500, GLIDES = { least: 450, most: 1100, far: 1 }, LAYERS = '.world-homes, .world-things'; // ms the view takes back to the middle, and to where the child has tapped (most: so many windows far); what of the page goes along with the picture
const ON_PURPOSE = 0.58; // in the calm the judge of slow devices is told less: 33 to 42 ms are meant there, 50 are slow
const IN_SIGHT = 0.34; // so far from the middle of the window, a share of its width, a dragon may stop that walks there
const LOWEST = 0.95; // of the window's height: lower than that a finger means the floor just above
const SIGNS_LIGHT = '--light-signs'; // kit/grounded.js
const FADE_MS = 300; // as .world in world.css
const SEEN_MS = 1500; // so long the one that came out of its egg is waited for at the most, until it is painted anew

/**
 * host: the screen it lies in, sign: what hangs at its upper left. world: of data/worlds.js. dark: how dark it is outside, of darkNow() in sunset.js.
 * near: resolves when the camera has come up to the opening and the world may show. onCover(): from now on the world hides all that lies under it.
 * onPick(id): a dragon was tapped. onThing(id, button, from): a thing of the cavern (from: where a berry was let go that was taken out of the basket).
 * onLook(): the child has moved the view. walker(): { friend, look } who walks where the child taps the floor (rooms with `walks` in data/worlds.js), or null: nobody can just now.
 * onLeave(): the way out was tapped, or the ground beside the dragon that has come; another dragon there comes in its place.
 * -> null where no world can be drawn, else {
 *    node,
 *    live(homes, things)   who lives here and what stands here (homes.js); buttonOf(id): the element over one of them
 *    open()                the world comes up
 *    come(guest)           a dragon comes to the front, or the camera goes to its bed: { friend, kind, look, onWish, stays, from: where it stands just now, fresh out of its egg } -> its partner (partner.js) when it is there, null where it cannot be shown
 *    back()                it goes back to its place; resolves when all of the cavern is in sight
 *    clear(options, make)  something lies about there: see clearing.js for the options, or egg.js if that is what makes it; null: no more. dim(share): so much of the light is there (1: all)
 *    helps()               the id of who helps there just now, or null (helper.js)
 *    goesOn()              whether there is more of it than the window shows
 *    look(dark), pause(on) while a task or a game lies over the world nothing here moves
 *    leave()               resolves outside again; drop() takes everything away at once }
 */
export async function openCavern({ host, sign, world, name, dark = 0, near = null, onCover, onPick, onThing, onLook, onLeave, walker = () => null }) {
    const node = element('div', 'world'), canvas = element('canvas', 'world-stage');
    const out = Object.assign(element('button', 'world-out', 'Zurück'), { type: 'button', ariaLabel: 'Zurück' });
    out.dataset.wayOut = '';
    asSignpost(out);
    node.setAttribute('role', 'group');
    node.setAttribute('aria-label', name);
    node.append(canvas, out);
    host.append(node);
    const head = () => Math.max(...[out, sign].map((one) => one.offsetTop + one.offsetHeight)); // so far down hangs something
    const stage = await createWorldStage(canvas, world, near).catch((error) => { console.warn(error); return null; });
    if (!stage) { node.remove(); return null; }

    const size = () => [node.clientWidth, node.clientHeight], span = () => spanOf(stage.flight(), ...size(), world.ends);
    let look = null, glide = null, moved = 0; // where the child looks (null: all as at rest), on its way by itself (to: null is the middle), when it was moved last
    /** What the page has laid over the picture goes along with it. */
    function shift(to = look) {
        for (const layer of node.querySelectorAll(LAYERS)) Object.assign(layer.style, to ? { transformOrigin: `${-layer.offsetLeft}px ${-layer.offsetTop}px`, transform: shiftOf(to, ...size()) } : { transformOrigin: '', transform: '' });
    }
    /** work() measures the page as it lies at rest. */
    const level = (work) => { shift(null); work(); shift(); };
    const homes = createHomes({ node, stage, world, level, onPick, onThing }), helper = createHelper({ node, stage, homes }), stroll = createStroll({ world, stage, homes, helper }), light = () => { groundSigns(node, world.picture.art, hourIn(world, dark)); sign.style.setProperty(SIGNS_LIGHT, node.style.getPropertyValue(SIGNS_LIGHT)); };
    let clearing = null, share = 1, lamp = null, hour = hourIn(world, dark), at = 0, goal = INSIDE, last = performance.now(), paused = false, arrived = null, partner = null, guest = null, facing = 'right';
    const hourNow = () => withLantern(dimmed(hourIn(world, dark), share), lamp, dark);
    const pacer = createPacer(), pace = createPace(), lean = createLean(), noteGap = watchSpeed('visit');
    // the page's own things show only where the camera rests
    const settle = () => {
        node.classList.toggle('world-inside', at === INSIDE);
        node.classList.toggle('world-there', at === CLOSE);
        if (at === INSIDE) { homes.place(); clearing?.place(); } else if (at === CLOSE) partner?.place();
    };
    const loop = createLoop((now, anew) => {
        const flies = at !== goal, looks = glide || now - moved < 200 || helper.moves();
        if (pacer.due(now, flies || looks ? FLIGHT_GAP : CALM_GAP) === null) return 0;
        if (anew) last = now;
        if (pace.add((now - last) * (flies ? 1 : ON_PURPOSE), stepsSoon())) stepDown();
        if (flies) noteGap(now - last);
        const seconds = Math.min(0.1, (now - last) / 1000), inward = goal > at;
        last = now;
        if (flies) {
            const step = calm() ? 1 : seconds / (inward ? WAY_SECONDS : BACK_SECONDS);
            at = inward ? Math.min(goal, at + step) : Math.max(goal, at - step);
        }
        if (look && (goal !== INSIDE || clearing?.asks()) && !(glide && !glide.to)) glide = { from: look, to: null, since: now, lasts: LOOKS_BACK }; // where something happens is the middle
        if (glide) {
            const t = calm() ? 1 : Math.min(1, (now - glide.since) / glide.lasts);
            look = t < 1 ? cameraBetween(glide.from, glide.to ?? atRest(span()), t) : glide.to;
            if (t === 1) glide = null;
            shift();
        }
        if (partner) {
            const looks = guest.stays ? looksFrom(guest.home) : facingAt(guest.home, world.flight.front, at, inward);
            if (looks !== facing) { facing = looks; partner.set({ facing }); }
            const way = guest.stays ? null : wayOn(guest.home, world.flight.front, at, inward, guest.bow), heads = headingOf(way);
            if (heads !== guest.heads) { guest.heads = heads; partner.set({ way }); }
            partner.paint(at);
        }
        clearing?.paint(now, partner && !guest.stays ? Math.min(1, Math.max(0, (at - INSIDE) * MAKES_ROOM)) : 0);
        helper.paint(now);
        if (!flies) homes.stir(now);
        stage.draw(at, calm() ? [0, 0] : [leaning(span(), look, lean.at(seconds) + 0.3 * Math.sin((now / 1000 / SWAY_SECONDS) * Math.PI * 2)), lean.up()], { look, hour, seconds: calm() ? 0 : now / 1000, glows: partner?.glows() ?? [] });
        if (at === INSIDE && !flies) { homes.follow(); clearing?.follow(); }
        const lights = partner ? stage.lights() : [];
        if (lights.length) partner.set({ lights });
        if (flies && at === goal) { settle(); arrived?.(); arrived = null; }
        return at === goal && !looks ? CALM_GAP : 0;
    }, () => paused || document.hidden);
    // resolves when the camera comes to rest the next time; who waits already hears it then, too
    const arrival = () => new Promise((done) => { const before = arrived; arrived = () => { before?.(); done(); }; });
    /** Resolves as soon as the one that comes to the front is painted, or after a moment without. */
    const seenHere = () => new Promise((done) => { const until = performance.now() + SEEN_MS, look = () => { if (partner.painted() || performance.now() > until) done(); else requestAnimationFrame(look); }; look(); });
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
    const resized = new ResizeObserver(() => { look = glide = null; shift(); if (at === goal) { stage.draw(at, [0, 0], { hour }); settle(); } });
    resized.observe(node);
    out.addEventListener('click', onLeave);
    /** Beside the dragon that has come: another one is meant, or the child has done with this one. */
    function beside({ clientX, clientY }) {
        const { left, top } = node.getBoundingClientRect(), other = homes.at(clientX - left, clientY - top, CLOSE);
        if (other !== null && other !== guest?.id) onPick(other); else onLeave();
    }
    const mayLook = () => at === INSIDE && goal === INSIDE && !clearing?.asks();
    /** As in a game to point and click in: near the edge of the window the view goes on to that side, and on the floor a dragon walks to where the child has tapped. */
    function goThere({ clientX, clientY }) {
        const box = node.getBoundingClientRect(), [width, height] = size(), here = look ?? atRest(span()), tap = [clientX - box.left, Math.min(height * LOWEST, clientY - box.top)];
        const on = onward(span(), here, tap[0], width, height), xOf = (at) => stage.seen({ at, tall: TALL }, INSIDE).x, lookTo = (at) => on ?? movedTo(span(), here, xOf(at), width, height);
        const seen = (at) => { const { x, zoom } = lookTo(at) ?? here; return Math.abs(xOf(at) - x) * zoom < width * IN_SIGHT; };
        const goal = stroll.to(walker, (x, y = tap[1]) => stage.groundAt(...pointAt(here, [x, y], width, height)), tap[0], width, { more: clearing?.solids(), seen }), next = goal ? lookTo(goal) : on;
        if (next) glide = { from: here, to: next, since: performance.now(), lasts: GLIDES.least + (GLIDES.most - GLIDES.least) * Math.min(GLIDES.far, (Math.abs(next.x - here.x) * here.zoom) / width) };
        if (next || goal) { onLook?.(); loop.wake(); }
    }
    canvas.addEventListener('click', (event) => {
        if (partner) { beside(event); return; }
        const free = mayLook();
        if (free && stroll.out() && helper.hit(event)) { onPick(helper.who()); return; }
        if (helper.meant(event)) return;
        if (!free || !stroll.out()) clearing?.rest(); // who is out for a walk stays
        if (free) goThere(event);
    });

    const lookAt = (next) => { look = next; glide = null; moved = performance.now(); shift(); loop.wake(); };
    const letGrip = gripPicture(node, {
        may: mayLook,
        move(from, to, times) { lookAt(gripped(span(), look ?? atRest(span()), from, to, times, ...size())); onLook?.(); },
    });
    // with the keys one comes to things that are out of the window
    node.addEventListener('focusin', ({ target }) => {
        if (!target.matches(':focus-visible') || !target.closest(LAYERS) || at !== INSIDE || goal !== INSIDE) return;
        node.scrollTo(0, 0);
        const here = look ?? atRest(span()), box = target.getBoundingClientRect(), all = node.getBoundingClientRect(), [width, height] = size(), px = box.left + box.width / 2 - all.left, py = box.top + box.height / 2 - all.top;
        if (px > box.width / 2 && px < width - box.width / 2 && py > 0 && py < height) return;
        const [x, y] = pointAt(here, [px, py], width, height);
        lookAt(within(span(), { ...here, x, y }, width, height));
    });

    let dropped = false;
    const sendAway = () => { partner?.drop(); partner = null; stage.follow(null); stage.hide(null); guest = null; };
    function drop() {
        if (dropped) return;
        dropped = true;
        loop.stop();
        letGrip();
        lean.stop();
        resized.disconnect();
        partner?.drop();
        clearing?.drop();
        helper.drop();
        homes.leave();
        stage.leave();
        sign.style.removeProperty(SIGNS_LIGHT); // it hangs on in the home, in the light there
        node.remove();
    }
    function pause(on) { paused = on; partner?.pause(on); clearing?.pause(on); helper.pause(on); if (!on) loop.wake(); }

    return {
        node,
        live: homes.live,
        buttonOf: homes.buttonOf,
        goesOn: () => goesOn(span()),
        look(next) { dark = next; hour = hourNow(); light(); },
        dim(next) { share = next; hour = hourNow(); },
        /** The lantern that stands here burns in that colour (the light comes from behind its glass, else it would bleach it), '#rrggbb'; null: none does. */
        lantern(tint) { const spot = tint && stage.stands.lantern; lamp = spot ? { at: [spot.at[0], spot.at[1] + spot.tall / 2, spot.at[2] - spot.tall * 0.3], color: sharesOf(tint) } : null; hour = hourNow(); },
        clear(options, make = createClearing) {
            clearing?.drop();
            stroll.ends();
            clearing = options && make({ node, stage, homes, helper, front: world.flight.front, name: sign, head, watch, ...options });
            if (clearing && at === INSIDE) clearing.place();
            shift();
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
        async come({ friend, kind, look, onWish, onTie, stays = false, from = null }) {
            const stands = from ? { at: from, tall: METRE } : helper.holds(friend.id); // it is not at its place: just out of the egg, or helping
            clearing?.rest();
            stroll.ends();
            if (partner) await go(INSIDE); // who was here goes home first
            sendAway();
            const own = homes.placeOf(friend.id) ?? { at: world.flight.front, tall: TALL, nest: null }, home = stands ? { ...stands, nest: null } : own, bow = homes.bowOf(friend.id, clearing?.solids() ?? [], home);
            partner = createPartner({ node, stage, sign, head, friend, kind, look, home, bow, stays, onWish, onTie, onBeside: beside });
            const taken = () => { if (from) this.clear(null); else helper.drop(); };
            if (!partner) { if (stands) taken(); return null; }
            guest = { id: friend.id, home, stays, bow, heads: null };
            facing = stays ? looksFrom(home) : facingAt(home, world.flight.front, INSIDE, true);
            partner.set({ facing });
            stage.hide(friend.id);
            if (stands) { await seenHere(); taken(); } // until its own picture is there, the one that stood there stands in its place
            await go(CLOSE);
            if (stands) { Object.assign(guest, { home: own, bow: homes.bowOf(friend.id) }); partner.livesAt(guest.home, guest.bow); }
            return partner;
        },
        async back() {
            await go(INSIDE);
            sendAway();
        },
        pause,
        helps: helper.who,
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
