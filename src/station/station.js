// "Bahnhof": the way to the market. On a platform in the dragons' cavern the child reads clock and board, reckons what the tickets cost and how many sparks the train needs; then it gets in. One question at every
// stop, of its grade (journey.js); a miss is explained and another one comes, the train waits. The place: layout.js, board.js, station.css.
import '../market/market.css';
import './station.css';
import { hangAmbient } from '../ambient/hang.js';
import { artPath } from '../art.js';
import { topScreenLately } from '../back.js';
import { element } from '../base/dom.js';
import { calm } from '../calm.js';
import { createAsk } from '../clear/ask.js';
import { LIGHTS } from '../data/light.js';
import { STATION, TRAINS } from '../data/station.js';
import { mountDragon } from '../dragons/canvas.js';
import { createLean } from '../encounter/lean.js';
import { emit } from '../events.js';
import { helper } from '../greeter.js';
import { createLearner } from '../home/learner.js';
import { appear, pictures } from '../kit/appear.js';
import { glanceAt } from '../kit/glances.js';
import { gripPicture } from '../kit/grip.js';
import { createNearer } from '../kit/nearer.js';
import { edgeAt } from '../kit/pan.js';
import { speaks } from '../kit/speaks.js';
import { createLoop } from '../loop.js';
import { blendLight, nameOf } from '../map/three/sunlit.js';
import { darkNow } from '../sunset.js';
import { arrive } from '../motion.js';
import { hangLights } from '../parallax/light.js';
import { dayOf } from '../quests/rules.js';
import { asSignpost, lightSigns } from '../signpost.js';
import { closed } from '../storage/learned.js';
import { createBoard, createClock } from './board.js';
import { newJourney, stopsOf } from './journey.js';
import { COMES, FREIGHT, GOES, THINGS, along, alongTakes, boarding, coming, engineOf, eyeAt, farOf, going, handed, hillsAt, layoutOf, lineAt, wagonsOf } from './layout.js';

const HILLS = { art: 'deep/nests-wide-behind', near: 'station/cavern-near', wide: 2048, high: 1344, horizon: 800 }; // the cavern the dragons sleep in, and how its floor goes on towards the child (scripts/paint-station-floor.py)
const COUNTED_MS = 700, TICKET_MS = 1500, SPARKS_MS = 1900, ABOARD_MS = 1700, BOARD_SECONDS = 1.1, BACK_SECONDS = 1.6, STEP = 0.5, STILL_MS = 66, ASIDE = 0.09, SPARKS = 26; // STEP: so much of the window the eye goes on with a tap near its edge; ASIDE: metres the eye moves when the child looks aside
const soft = (t) => t * t * (3 - 2 * t);

/** friend: the dragon that comes along, with its `growth`, or null: then another one does (greeter.js), and nothing is counted for it; grade: the child's; load: how many things are on the shopping list. Resolves when the train has left, or the child goes back, with { there: whether it goes to the market, dealt: right answers } */
export async function openStation({ friend, grade, load = 0 }) {
    const [learned, helps] = await Promise.all([createLearner(friend), friend ?? helper()]), journey = newJourney({ random: Math.random, grade, closed: closed(), load }), stops = stopsOf(load);
    return new Promise((done) => {
        const screen = element('div', 'market station'), hills = element('div', 'station-hills'), world = element('div', 'station-world');
        const header = element('header', 'market-header top-signs'), title = element('h2', 'hanging-sign', STATION.name), back = Object.assign(element('button', 'market-close secondary', 'Zurück'), { type: 'button' });
        const says = element('p', 'world-bubble market-says', ''), ticket = element('p', 'station-ticket');
        screen.setAttribute('role', 'dialog');
        screen.setAttribute('aria-modal', 'true');
        screen.setAttribute('aria-labelledby', 'station-title');
        title.id = 'station-title';
        says.hidden = ticket.hidden = true;
        header.append(title, back);
        let afar = false; // the eye goes along the wagons, and whoever speaks is out of sight
        speaks(says, () => (afar ? null : undefined));
        asSignpost(back);
        const dark = darkNow(), time = nameOf(dark), light = blendLight(dark, (name) => LIGHTS[name]);
        lightSigns(screen, dark);
        hangLights(screen, { place: light.place, dragon: light.dragon, things: light.things });
        screen.dataset.time = time;

        hills.append(...[[HILLS.art, 'market-layer'], [HILLS.near, 'station-near']].map(([art, name]) => Object.assign(element('img', name), { src: artPath(art), alt: '' })));
        const comes = TRAINS[dayOf(Date.now()) % TRAINS.length], freight = Object.fromEntries(FREIGHT.map(({ art, shape, ...at }) => [`freight-${art}`, { ...at, y: 0, high: at.wide / shape }])), sizes = { ...THINGS, ...freight, train: engineOf(comes) }, wagons = wagonsOf(comes, journey.wagons);
        const spot = element('div', 'station-thing station-dragon'), train = element('div', 'station-thing station-train');
        const part = (name, ending) => Object.assign(element('img', `station-${name}`), { src: artPath(`station/${comes.art}${ending}`), alt: '' });
        const counts = wagons.map((_, i) => element('b', 'station-count', String(i + 1))), hung = wagons.map(({ x, wide: across, high }, i) => {
            const wagon = element('div', 'station-wagon');
            wagon.style.cssText = `--x:${x};--wide:${across};--high:${high}`;
            wagon.append(part('engine', '-wagon'), counts[i]);
            return wagon;
        });
        train.append(...hung.reverse(), part('engine', ''), part('glow', '-glow'));
        const waits = Object.fromEntries(FREIGHT.map(({ art }) => { const one = element('div', 'station-thing station-freight'); one.append(Object.assign(element('img'), { src: artPath(`things/supply-${art}`), alt: '' })); return [`freight-${art}`, one]; }));
        const things = { platform: element('div', 'station-thing station-platform'), under: element('div', 'station-thing station-under'), ...waits, clock: createClock(journey.now), board: createBoard(journey, picked), dragon: spot, beam: element('div', 'station-thing station-beam'), train };
        world.append(...Object.values(things));
        const scene = createNearer(hills, world);
        screen.append(scene.node, header, says, ticket);
        document.body.append(screen);
        let above; // from how high the dragon is seen, as in the last picture
        const live = mountDragon(spot, helps, { mood: 'curious', growth: helps.growth, ground: true, facing: 'right', look: 'child', above: () => above, place: { name: 'river', much: light.thrown } });

        // ---------- the stops ----------
        let stop = 0, turn = 0, dealt = 0, last = '', question = null, over = false;
        const ask = createAsk({ host: screen, subject: 'maths', grade, onAnswer: answered, done: solved, own() {
            for (let i = 0; i < 8; i++) { question = journey.ask(stops[stop]); if (question.key !== last) break; }
            last = question.key;
            return question;
        } });
        const go = () => ask.open((turn += 1)), later = (ms, next) => setTimeout(() => { if (!over) next(); }, ms);
        /** A line of the board is as good as the answer that says the same. */
        const choices = () => [...screen.querySelectorAll('.clear-ask .encounter-choices button')];
        function picked(text) { choices().find((button) => button.textContent === text)?.click(); }
        function answered(_, right) {
            live.action(right ? 'happy' : 'think');
            if (!right) return;
            dealt += 1;
            learned();
        }
        function solved() { [ticketTaken, trainFilled][stop - 1]?.() ?? then(); }
        function then() { stop += 1; go(); }
        /** The ticket is printed, or the wagons are ordered; then the train comes. */
        function ticketTaken() {
            if (load) { trainComes(0); return true; }
            ticket.textContent = (question.ticket ?? [STATION.board, question.shown.split('= ').at(-1)]).join('\n');
            ticket.hidden = false;
            arrive([ticket]);
            trainComes(TICKET_MS);
            return true;
        }
        function trainComes(ms) {
            const stands = ms + (calm() ? 0 : COMES * 1000);
            later(ms, () => { ticket.hidden = true; emit('station:comes'); move.train('comes'); move.back(); });
            later(stands, () => { glance(); return load ? count() : then(); });
        }
        /** The eye goes along the wagons and back, and they are counted. */
        function count() {
            const far = move.along(), takes = alongTakes(far) * 1000;
            afar = far > 0;
            counts.forEach((one, i) => later((takes * 0.62 * (i + 0.6)) / counts.length, () => { one.classList.add('told'); arrive([one]); emit('kitchen:right'); }));
            says.textContent = STATION.wagons(wagons.length);
            later(takes * 0.62, () => { says.hidden = false; });
            later(takes + COUNTED_MS, () => { says.hidden = true; afar = false; then(); });
        }
        /** The sparks fly into the train, it begins to shine, and all get in. */
        function trainFilled() {
            rest();
            emit('station:sparks');
            screen.classList.add('filled');
            sparks();
            later(SPARKS_MS, () => { says.textContent = STATION.aboard; says.hidden = false; aboard = clock; live.set({ facing: 'backLeft' }); });
            later(SPARKS_MS + ABOARD_MS, () => { emit('station:goes'); says.hidden = true; move.train('goes'); });
            later(SPARKS_MS + ABOARD_MS + (calm() ? 0 : GOES * 1000), () => leave(true));
            return true;
        }
        function sparks() {
            if (calm()) return;
            const to = train.getBoundingClientRect(), from = [screen.clientWidth * (place.across ? 0.76 : 0.5), screen.clientHeight * 0.86];
            for (let i = 0; i < SPARKS; i++) {
                const one = element('i', 'station-spark'), wide = 9 + Math.random() * 17;
                const end = [Math.min(screen.clientWidth, to.left + to.width * (0.3 + Math.random() * 0.4)), to.top + to.height * (0.3 + Math.random() * 0.2)], side = (Math.random() - 0.5) * 220;
                one.style.width = one.style.height = `${wide}px`;
                screen.append(one);
                const at = (x, y, scale, opacity) => ({ transform: `translate(${x - wide / 2}px, ${y - wide / 2}px) scale(${scale})`, opacity });
                one.animate([at(from[0] + side, from[1], 0.4, 0), at(from[0] + side * 1.4, (from[1] + end[1]) / 2, 1, 1), at(end[0], end[1], 0.6, 0.9), at(end[0], end[1], 0.2, 0)], { duration: 1100, delay: i * 34, easing: 'ease-in-out', fill: 'both' }).finished.then(() => one.remove(), () => one.remove());
            }
        }

        // ---------- the place ----------
        let place = null, sent = null, since = 0, aboard = null, wide = 0, clock = 0, walks = null, spare = 0; // sent: 'comes' or 'goes', since: when, s; aboard: when the dragon got in; walks: { from: when the eye began to go along the train, far: metres }; spare: px of the hills beside the window
        const eye = { back: 0, from: null, hand: 0, to: 0, left: null }; // hand: metres it was drawn aside, left: when it began to go from there by itself, to: so many metres
        const handOf = () => (eye.left === null ? eye.hand : eye.hand + (eye.to - eye.hand) * (soft(calm() ? 1 : Math.min(1, (clock - eye.left) / BACK_SECONDS))));
        /** Something happens at the middle of the platform: the eye goes back there. */
        function rest() { scene.rest(); if (eye.left === null || eye.to) looksTo(0); }
        const looksTo = (to) => Object.assign(eye, { hand: handOf(), to, left: clock });
        const mayLook = () => !over && !walks && sent !== 'goes' && aboard === null;
        const letGrip = gripPicture(scene.node, {
            may: mayLook,
            move(from, to, times) {
                if (scene.move(from, to, times)) return;
                Object.assign(eye, { hand: handed(handOf(), to[0] - from[0], place), left: null });
                loop.wake();
            },
        });
        // a tap near the window's edge: the eye goes on there; a line of the board is for answering while answers are on offer
        scene.node.addEventListener('click', ({ target, clientX }) => {
            const side = edgeAt(clientX - screen.getBoundingClientRect().left, wide);
            if (!side || !mayLook() || scene.on() || (things.board.contains(target) ? choices().length : target.closest('button'))) return;
            looksTo(handed(handOf(), -side * STEP * wide, place));
            loop.wake();
        });
        const move = {
            train(what) { sent = what; since = clock; },
            back() { eye.from = clock; rest(); },
            along() {
                rest();
                const { scale, x } = eyeAt(place, { back: 1 })({ x: 0, y: 0, z: sizes.train.z }), last = wagons.at(-1);
                walks = { from: clock, far: farOf(sizes.train.x - sizes.train.wide / 2 + last.x + last.wide, (wide * (place.across ? 0.94 : 0.97) - x) / scale) };
                return walks.far;
            },
        };
        const stopMoving = hangAmbient(hills, HILLS.art, { size: [HILLS.wide, HILLS.high] });
        function lay() {
            wide = screen.clientWidth;
            place = layoutOf(wide, screen.clientHeight);
            screen.classList.toggle('across', place.across);
            const { x, y, width, height } = hillsAt(place, wide, screen.clientHeight, HILLS);
            spare = Math.max(0, -x - 2);
            hills.style.cssText = `left:${x}px;top:${y}px;width:${width}px;height:${height}px`;
            screen.style.setProperty('--metre', `${place.unit}px`);
            for (const [id, { wide: across, high }] of Object.entries(sizes)) things[id].style.cssText += `;width:${across * place.unit}px;height:${high * place.unit}px`;
            shown = null;
        }
        let shown = null;
        const lean = createLean();
        function paint(seconds) {
            const away = eye.from === null ? 0 : calm() ? 1 : Math.min(1, (clock - eye.from) / BACK_SECONDS), rolls = clock - since;
            const aside = handOf() + lean.at(seconds) * ASIDE + (walks ? along(clock - walks.from, walks.far) : 0), off = sent === 'comes' ? (calm() ? 0 : coming(rolls)) : sent === 'goes' ? going(rolls) : 60, hops = aboard === null ? 0 : Math.min(1, (clock - aboard) / BOARD_SECONDS), key = `${away} ${aside.toFixed(3)} ${off} ${hops}`;
            if (key === shown) return STILL_MS;
            shown = key;
            const at = eyeAt(place, { back: soft(away), x: aside }), lower = lineAt(place, soft(away)) - place.horizon;
            const rolled = { ...sizes.train, x: sizes.train.x + off };
            for (const [id, thing] of Object.entries(sizes)) {
                const { x, y, scale, above: high } = at(id === 'train' ? rolled : id === 'dragon' && hops ? boarding(thing, { seat: comes.seat, train: rolled }, hops) : thing);
                if (id === 'dragon') above = high;
                things[id].style.transform = `translate(${(x - (thing.wide * scale) / 2).toFixed(1)}px, ${(y - thing.high * scale).toFixed(1)}px) scale(${(scale / place.unit).toFixed(4)})`;
            }
            train.hidden = !sent;
            world.style.setProperty('--dragon-over', hops ? 1 : 0);
            hills.style.translate = `${Math.max(-spare, Math.min(spare, -aside * place.unit * 0.12)).toFixed(1)}px ${lower.toFixed(1)}px`;
            return 0;
        }
        let was = performance.now();
        const loop = createLoop((at) => { const seconds = Math.min(0.1, (at - was) / 1000); was = at; clock += seconds; return paint(seconds); }, () => topScreenLately() !== screen);
        const glance = () => glanceAt(live, spot, [things.clock, things.board, things.train, ...Object.values(waits)]); // the train only while it is there
        const watcher = new ResizeObserver(() => { lay(); paint(0); glance(); loop.wake(); });
        lay();
        paint(0);
        glance();
        watcher.observe(screen);
        go();
        appear(screen, pictures(['market/platform', 'station/foot', 'market/board', 'market/clock-face', `station/${comes.art}`, `station/${comes.art}-wagon`, HILLS.art, HILLS.near])).then(() => { if (!over) loop.start(); });

        function leave(there) {
            if (over) return;
            over = true;
            letGrip();
            watcher.disconnect();
            stopMoving();
            loop.stop();
            lean.stop();
            ask.drop();
            live.destroy();
            screen.remove();
            done({ there, dealt });
        }
        back.addEventListener('click', () => leave(false));
    });
}
