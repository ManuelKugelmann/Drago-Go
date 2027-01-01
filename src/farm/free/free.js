// The free field: the child lays out its farm by hand. A sample (?field): everything grows at once, and it has a store of its own; the farm of the game (../farm.js) stays as it is.
// One finger moves the view, two bring it nearer. With the shovel in the hand one finger draws a bed, moves it, turns it, makes it larger; the dragon asks how large it is before it is dug.
import '../farm.css';
import './free.css';
import { artPath } from '../../art.js';
import { topScreenLately } from '../../back.js';
import { element } from '../../base/dom.js';
import { standAt, wayRound } from '../../care/around.js';
import { FIRST, MOST_PLOTS, caught, cornersOf, drawn, fits, freeId, placed, validPlots, within } from '../../care/plots.js';
import { createAsk } from '../../clear/ask.js';
import { thingPicture } from '../../clear/material.js';
import { CROPS, SEED_PAGES } from '../../data/crops.js';
import { FREE } from '../../data/freeField.js';
import { LIGHTS } from '../../data/light.js';
import { mountDragon } from '../../dragons/canvas.js';
import { helper } from '../../greeter.js';
import { appear } from '../../kit/appear.js';
import { gripPicture } from '../../kit/grip.js';
import { createLoop } from '../../loop.js';
import { blendLight } from '../../map/three/sunlit.js';
import { cornersOf as pageCorners, turnPage } from '../../page-turn.js';
import { canvasWide } from '../../scene3d/hillside.js';
import { asSignpost, lightSigns } from '../../signpost.js';
import { load, update } from '../../storage/storage.js';
import { darkNow } from '../../sunset.js';
import { natureQuestion } from '../../tasks/nature.js';
import { digSum, sowSum, waterSum } from '../../tasks/plotSums.js';
import { showWork } from '../effects.js';
import { DOWN, broughtTo, farthest, gripped, heldView } from './eye.js';
import { flagOf } from './meshes.js';
import { createFreeField } from './place.js';

const GLIDES_MS = 700, FEET = { upright: [0.5, 0.66], wide: [0.5, 0.74], low: [0.27, 0.66] }, LOW = 480; // the eye goes along with the dragon; there in the window it stands when it asks something: the question hangs over it, in a low window beside it, and the bed lies before it
const PACE = 2.3, REACH = 30, EDGE = 46, SHIFTS = 0.006, STILL_MS = 66, QUICK_MS = 16; // metres a second; px round a peg the finger finds it; px from the window's edge the view goes along, and how much of it each picture
const NEXT = { bare: 'sown', sown: 'leaves', leaves: 'tall', tall: 'ripe', ripe: 'bare' }; // what a right answer makes of a bed
const SEED = [{ id: 'a', crop: 'carrot', stage: 'ripe' }, { id: 'b', crop: 'wheat', stage: 'tall' }, { id: 'c', crop: null, stage: 'bare' }]; // a field that was never laid out
const KEY = 'freeField';
const seenNature = []; // questions asked lately

/** grade: of the child; without one, as it is stored. */
export async function openFreeField({ grade: asked = 0 } = {}) {
    const [stored, friend, grade] = await Promise.all([load(KEY, null), helper(), asked || load('grade', 3)]), first = FIRST.filter(({ id }) => SEED.some((one) => one.id === id));
    let plots = validPlots(stored?.plots ?? first), grows = new Map((stored?.grows ?? SEED).filter(({ id }) => plots.some((plot) => plot.id === id)).map((one) => [one.id, one])), dug = stored?.dug ?? 0;

    return new Promise((done) => {
        const screen = element('div', 'farm deep free'), canvas = element('canvas', 'farm-place'), spot = element('div', 'farm-dragon'), header = element('header', 'farm-header'), title = element('h2', 'hanging-sign', FREE.name), back = element('button', 'farm-close secondary', 'Zurück');
        const tool = element('button', 'free-tool'), name = element('span', '', FREE.dig), long = element('span', 'free-metres'), deep = element('span', 'free-metres'), seeds = element('div', 'world-bubble clear-ask farm-seeds free-seeds');
        back.type = tool.type = 'button';
        screen.setAttribute('role', 'dialog');
        screen.setAttribute('aria-modal', 'true');
        screen.setAttribute('aria-labelledby', title.id = 'farm-title');
        tool.append(Object.assign(element('img', ''), { src: artPath('land/shovel'), alt: '' }), name);
        header.append(title, back);
        asSignpost(back);
        long.hidden = deep.hidden = seeds.hidden = true;
        const dark = darkNow(), light = blendLight(dark, (one) => LIGHTS[one]);
        lightSigns(screen, dark);
        screen.append(canvas, spot, long, deep, tool, header, seeds);
        document.body.append(screen);

        const size = () => [screen.clientWidth, screen.clientHeight], aspect = () => size()[0] / size()[1];
        let place = null, live = null, loop = null, over = false, at = heldView({ x: -0.6, z: -0.6, far: Math.min(24, farthest(aspect())) }, aspect());
        let digs = false, chosen = null, act = null, ours = false, fresh = null, stands = [-1, 2.6], walk = null, glide = null, asked = null; // digs: the shovel is in the hand; chosen: id of the bed with the string round it; act: what the finger does; ours: the finger that is or was down last is for the beds, so the view does not glide on with it; fresh: a bed that is drawn but not dug yet; asked: the bed the dragon stands at
        const fingers = new Map(), crops = new Map(); // what is down; bed -> what is to be sown
        const plotOf = (id) => (fresh?.id === id ? fresh : plots.find((plot) => plot.id === id));
        const ask = createAsk({ host: screen, subject: friend.subject ?? 'maths', grade, own: questionOf, onAnswer: (id, right) => { if (right) work(id); else live?.action('think'); }, done: (id) => { if (!digs) goOn(id); } });

        function questionOf(id) {
            const plot = plotOf(id), { stage, crop } = grows.get(id) ?? { stage: 'new' };
            if (stage === 'new') return digSum(plot, grade, dug);
            if (stage === 'bare') return sowSum(plot, crops.get(id), grade);
            if (stage === 'sown') return waterSum(plot, crop, grade);
            const { question, answer, choices, why, chapter } = natureQuestion({ work: stage === 'ripe' ? 'harvest' : 'clear', grade, random: Math.random, seen: seenNature });
            return { text: question, answers: choices, right: choices.indexOf(answer), key: question, why, chapter };
        }
        const keep = () => update(KEY, null, () => ({ plots, grows: [...grows.values()], dug })).catch((error) => console.warn(error));
        const stateOf = (id) => { const { crop, stage } = grows.get(id) ?? { crop: null, stage: 'bare' }; return { crop: stage === 'bare' ? null : crop, stage, dry: ['bare', 'sown', 'tall'].includes(stage) }; };
        const show = (id, now = false) => place?.bed(plotOf(id), stateOf(id), now);

        /** The answer was right. */
        function work(id) {
            live?.action('happy');
            if (fresh?.id === id) { plots = [...plots, fresh]; fresh = null; dug += 1; grows.set(id, { id, crop: null, stage: 'bare' }); choose(null); hold(false); } else {
                const { stage, crop } = grows.get(id), next = NEXT[stage], box = boxOf(id);
                if (stage === 'ripe') showWork(screen, 'harvest', box, { art: CROPS[crop].fruit, many: 3, to: { x: size()[0] / 2, y: size()[1] + 30 } });
                if (stage === 'leaves') showWork(screen, 'weed', box);
                grows.set(id, { id, crop: next === 'bare' ? null : crops.get(id) ?? crop, stage: next });
                crops.delete(id);
            }
            keep();
            show(id, true);
        }
        function boxOf(id) { const all = cornersOf(plotOf(id)).map((one) => place.pointOf(one)), xs = all.map(({ x }) => x), ys = all.map(({ y }) => y); return { x: Math.min(...xs), y: Math.min(...ys), width: Math.max(...xs) - Math.min(...xs), height: Math.max(...ys) - Math.min(...ys) }; }
        const mouth = () => { const { x, y, unit } = place.pointOf(stands); return { x, y, height: place.tall() * unit, top: 84 }; };
        const say = (text, ways = []) => { seeds.hidden = true; ask.offer(text, ways, mouth()); live?.action('talk', { seconds: 1.4 }); };

        /** The eye goes to where the dragon will stand. */
        function follow(to) { const [wide, high] = size(), from = at, [across, down] = FEET[high <= LOW ? 'low' : wide > high ? 'wide' : 'upright']; glide = { from, to: broughtTo(at, to, [wide * across, high * down], [wide, high]), since: performance.now() }; }
        /** The dragon walks to a place of the field, round the beds. asks: the eye goes along, for something will be asked there */
        function goTo(to, asks = false) {
            walk?.done();
            if (asks) follow(to);
            return new Promise((resolve) => { const way = wayRound(plots, stands, to); walk = { way, n: 0, done: () => { walk = null; live?.set({ way: null }); resolve(); } }; if (way.length < 2 || Math.hypot(to[0] - stands[0], to[1] - stands[1]) < 0.05) walk.done(); });
        }
        function onward(seconds) {
            if (!walk) return;
            let left = PACE * seconds;
            while (left > 0 && walk) {
                const next = walk.way[walk.n + 1], [dx, dz] = [next[0] - stands[0], next[1] - stands[1]], far = Math.hypot(dx, dz), part = Math.min(far, left);
                if (walk.heads !== walk.n) { walk.heads = walk.n; live?.set({ way: { x: dx, z: dz } }); }
                if (far) stands = [stands[0] + (dx / far) * part, stands[1] + (dz / far) * part];
                live?.went(part / place.tall(), false);
                left -= part || left;
                if (far - part < 1e-6) { walk.n += 1; if (walk.n + 1 >= walk.way.length) walk.done(); }
            }
            place.dragon(stands);
        }
        async function goOn(id) {
            const { stage } = grows.get(id) ?? {};
            if (stage && stage !== 'bare') tapped(id); else if (stage) offerSeeds(id);
        }
        async function tapped(id) {
            ask.close();
            seeds.hidden = true;
            asked = id;
            await goTo(standAt(plots, plotOf(id), stands), true);
            if (asked !== id || over || digs) return;
            if (stateOf(id).stage === 'bare' && !crops.has(id)) return offerSeeds(id);
            ask.place(mouth());
            ask.open(id);
        }
        let page = 0;
        function offerSeeds(id) {
            asked = id;
            const row = element('div', 'farm-seed-row'), asks = element('p', 'clear-question'), fill = () => row.replaceChildren(...SEED_PAGES[page].map((crop) => {
                const { name: called, fruit, sign = fruit } = CROPS[crop], one = element('button', 'farm-choice');
                one.type = 'button';
                one.append(thingPicture(sign), element('span', '', called));
                one.addEventListener('click', () => { crops.set(id, crop); seeds.hidden = true; ask.place(mouth()); ask.open(id); });
                return one;
            }));
            asks.append(element('span', '', FREE.seeds));
            seeds.replaceChildren(asks, row);
            const corners = pageCorners(seeds, (forward) => { const next = page + (forward ? 1 : -1); if (SEED_PAGES[next]) turnPage(row, forward, () => { page = next; fill(); corners(page, SEED_PAGES.length); }); });
            fill();
            corners(page, SEED_PAGES.length);
            seeds.hidden = false;
        }

        /** The shovel goes into the hand or back into the ground. */
        function hold(on) {
            digs = on;
            tool.classList.toggle('held', on);
            name.textContent = on ? FREE.done : FREE.dig;
            if (!on) { if (fresh) fresh = null; choose(null); }
        }
        function choose(id) { chosen = id; draw(); }
        /** The string round the bed that is drawn or moved, and its metres. */
        function draw() {
            const plot = chosen ? act?.plot ?? plotOf(chosen) : null;
            place?.string(plot, plots);
            long.hidden = deep.hidden = !plot;
            if (!plot) return;
            long.textContent = `${plot.wide}\u00a0m`;
            deep.textContent = `${plot.deep}\u00a0m`;
            measure();
        }
        function measure() {
            const plot = chosen ? act?.plot ?? plotOf(chosen) : null;
            if (!plot || !place) return;
            const [backLeft, , front, left] = cornersOf(plot, 0.34), middle = (a, b) => place.pointOf([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], 0.3);
            for (const [node, { x, y }] of [[long, middle(front, left)], [deep, middle(backLeft, left)]]) node.style.translate = `${Math.round(x)}px ${Math.round(y)}px`;
        }
        tool.addEventListener('click', () => {
            if (digs) { hold(false); ask.close(); return; }
            if (plots.length >= MOST_PLOTS) return say(FREE.full);
            walk?.done();
            asked = null;
            hold(true);
            say(FREE.draw);
        });

        // one finger with the shovel: what it does depends on where it comes down
        const px = (event) => { const box = screen.getBoundingClientRect(); return [event.clientX - box.left, event.clientY - box.top]; };
        function begins(from) {
            const on = place.groundAt(from), near = ([x, z], up) => { const one = place.pointOf([x, z], up); return Math.hypot(one.x - from[0], one.y - from[1]); };
            const plot = chosen && plotOf(chosen);
            if (plot) {
                if (near(flagOf(plot), 0.6) < REACH * 1.2) return { kind: 'turn', plot, was: plot };
                const all = cornersOf(plot), i = all.reduce((best, one, n) => (near(one, 0.3) < near(all[best], 0.3) ? n : best), 0);
                if (near(all[i], 0.3) < REACH) return { kind: 'size', plot, was: plot, fixed: all[(i + 2) % 4] };
                if (within(plot, on)) return { kind: 'move', plot, was: plot, by: [on[0] - plot.x, on[1] - plot.z] };
            }
            const hit = plots.find((one) => within(one, on, 0.1));
            if (hit) return { kind: 'move', plot: hit, was: hit, by: [on[0] - hit.x, on[1] - hit.z], takes: hit.id };
            return plots.length < MOST_PLOTS ? { kind: 'draw', from: on, plot: null } : null;
        }
        /** A corner is pulled: the other one stays, whichever way the bed is turned. */
        function pulled({ was, fixed }, [x, z]) {
            const angle = (was.turn * Math.PI) / 180, [cos, sin] = [Math.cos(angle), Math.sin(angle)], [dx, dz] = [x - fixed[0], z - fixed[1]], u = dx * cos + dz * sin, v = dz * cos - dx * sin;
            const { wide, deep: down } = caught({ ...was, wide: Math.abs(u), deep: Math.abs(v) }), [a, b] = [(Math.sign(u) || 1) * wide / 2, (Math.sign(v) || 1) * down / 2];
            return { ...was, wide, deep: down, x: fixed[0] + a * cos - b * sin, z: fixed[1] + a * sin + b * cos };
        }
        function goes(to) {
            const on = place.groundAt(to), before = act.plot;
            act.moved = true;
            if (act.kind === 'draw') { act.plot = drawn(freeId(plots), act.from, on); if (fresh && fresh.id !== act.plot.id) fresh = null; chosen = act.plot.id; }
            if (act.kind === 'move') { if (act.takes) { chosen = act.takes; act.takes = null; } act.plot = caught({ ...act.was, x: on[0] - act.by[0], z: on[1] - act.by[1] }); }
            if (act.kind === 'size') act.plot = pulled(act, on);
            if (act.kind === 'turn') act.plot = caught({ ...act.was, turn: (Math.atan2(on[1] - act.was.z, on[0] - act.was.x) * 180) / Math.PI });
            if (JSON.stringify(before) === JSON.stringify(act.plot)) return;
            ask.close();
            if (act.kind !== 'draw' && act.plot.id !== fresh?.id) place.bed(act.plot, stateOf(act.plot.id));
            draw();
        }
        function ends() {
            const { kind, plot, was, moved, takes } = act;
            act = null;
            if (!moved) { if (takes) { choose(takes); asksAbout(takes); } return; }
            const others = plots.filter(({ id }) => id !== plot.id), lies = fits(others, plot) ? plot : placed(others, plot);
            if (!lies) { if (was) { if (was.id !== fresh?.id) place.bed(was, stateOf(was.id)); } else choose(null); draw(); return say(FREE.full); }
            if (kind === 'draw' || plot.id === fresh?.id) { fresh = lies; choose(lies.id); return digAt(lies.id); }
            plots = plots.map((one) => (one.id === lies.id ? lies : one));
            place.bed(lies, stateOf(lies.id));
            choose(lies.id);
            keep();
            if (within(lies, stands, 0.25)) goTo(standAt(plots, lies, stands)); // it does not stay in the middle of it
            if (lies !== plot) say(FREE.tight);
        }
        async function digAt(id) {
            asked = id;
            const [x, z] = standAt(plots, fresh, stands);
            await goTo([x, z], true);
            if (over || asked !== id || fresh?.id !== id || act) return;
            ask.place(mouth());
            ask.open(id);
        }
        async function asksAbout(id) {
            asked = id;
            await goTo(standAt(plots, plotOf(id), stands));
            if (over || asked !== id || chosen !== id || act) return;
            say(FREE.chosen, [{ text: FREE.away, act: () => { plots = plots.filter((one) => one.id !== id); grows.delete(id); place.away(id); choose(null); keep(); } }, { text: FREE.keep, act: () => {} }]);
        }

        canvas.addEventListener('pointerdown', (event) => {
            if (event.pointerType === 'mouse' && event.button) return;
            fingers.set(event.pointerId, px(event));
            glide = null;
            ours = false;
            if (!digs || !place) return;
            if (fingers.size === 1) ours = Boolean(act = begins(px(event)));
            else if (act) { const { was } = act; act = null; if (was && was.id !== fresh?.id) place.bed(was, stateOf(was.id)); draw(); } // the second finger: it is the view that is wanted
        });
        canvas.addEventListener('pointermove', (event) => {
            const from = fingers.get(event.pointerId);
            if (!from) return;
            const to = px(event);
            if (act && (act.moved || Math.hypot(to[0] - from[0], to[1] - from[1]) > 8)) { act.last = to; goes(to); }
        });
        for (const end of ['pointerup', 'pointercancel']) canvas.addEventListener(end, (event) => { if (fingers.delete(event.pointerId) && act && !fingers.size) ends(); });
        const letGrip = gripPicture(canvas, { move(from, to, times) { if (ours) return; at = gripped(at, from, to, times, size()); seen(); }, may: () => Boolean(place) });
        canvas.addEventListener('click', (event) => {
            if (!place || digs) return;
            const on = place.groundAt(px(event)), hit = plots.find((plot) => within(plot, on, 0.15));
            if (hit) return tapped(hit.id);
            ask.close();
            seeds.hidden = true;
            asked = null;
            goTo([Math.max(-6.8, Math.min(6.8, on[0])), Math.max(-7.8, Math.min(8.5, on[1]))]); // point and click: it goes there
        });
        function seen() {
            place.look(at);
            const { unit } = place.pointOf(stands);
            spot.style.width = `${canvasWide(place.tall() * unit)}px`;
            measure();
            if (ask.at() || !screen.querySelector('.clear-ask:not(.farm-seeds)').hidden) ask.place(mouth());
        }
        let before = performance.now(), measured = 0;
        function painted(now = performance.now()) {
            if (!place) return STILL_MS;
            const seconds = Math.min(0.1, (now - before) / 1000);
            before = now;
            onward(seconds);
            if (glide) {
                const t = Math.min(1, (now - glide.since) / GLIDES_MS), part = t * t * (3 - 2 * t), { from, to } = glide;
                at = Object.fromEntries(Object.keys(at).map((one) => [one, from[one] + (to[one] - from[one]) * Math.max(0, part)]));
                if (t === 1) glide = null;
                seen();
            }
            if (act?.last && act.moved) { // near the edge the view goes along
                const [wide, high] = size(), [x, y] = act.last, push = (one, all) => (one < EDGE ? one - EDGE : one > all - EDGE ? one - all + EDGE : 0), [dx, dy] = [push(x, wide), push(y, high)];
                if (dx || dy) { at = heldView({ ...at, x: at.x + dx * SHIFTS, z: at.z + dy * SHIFTS }, aspect()); place.look(at); goes(act.last); measure(); }
            }
            if (walk && now - measured > 200) { measured = now; spot.style.width = `${canvasWide(place.tall() * place.pointOf(stands).unit)}px`; }
            place.painted(now);
            return walk || glide || act || place.moves() || fingers.size ? QUICK_MS : STILL_MS;
        }

        const ready = createFreeField(canvas, { light, lost: () => { place = null; } }).then((made) => {
            if (over) return made?.leave();
            place = made;
            if (!place) return;
            place.show(() => spot.querySelector('canvas'), parseFloat(getComputedStyle(spot).getPropertyValue('--dragon-floor')) / 100 || 0.91);
            place.dragon(stands);
            for (const { id } of plots) show(id);
            seen();
            place.painted();
        }).catch((error) => console.warn(error));
        try { live = mountDragon(spot, friend, { mood: 'happy', growth: friend.growth, ground: true, look: 'child', above: () => DOWN, place: { name: 'meadow', much: light.thrown } }); } catch (error) { console.warn(error); }
        loop = createLoop((now) => painted(now), () => topScreenLately() !== screen);
        loop.start();
        appear(screen, ready).then(() => { if (!over && place) say(FREE.start); });
        const watcher = new ResizeObserver(() => { if (place) { at = heldView(at, aspect()); seen(); } });
        watcher.observe(screen);
        back.addEventListener('click', () => { over = true; watcher.disconnect(); letGrip(); loop.stop(); ask.drop(); live?.destroy(); place?.leave(); screen.remove(); done(); });
    });
}
