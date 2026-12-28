// "Bahnhof": the way to the market. On a platform in the lake the child reads clock and board, reckons what the tickets cost and how many sparks the train needs; then it gets in. One question at every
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
import { letFall } from '../encounter/falling.js';
import { createLean } from '../encounter/lean.js';
import { weathered } from '../encounter/light.js';
import { emit } from '../events.js';
import { createLearner } from '../home/learner.js';
import { appear, pictures } from '../kit/appear.js';
import { hazeOver } from '../kit/haze.js';
import { addressIn, hangUp } from '../kit/snowy.js';
import { isWinter, winterLight } from '../kit/winter.js';
import { createLoop } from '../loop.js';
import { daytime } from '../map/life.js';
import { skyOutside } from '../map/outdoors.js';
import { arrive } from '../motion.js';
import { hangLights } from '../parallax/light.js';
import { dayOf } from '../quests/rules.js';
import { asSignpost, lightSigns } from '../signpost.js';
import { closed } from '../storage/learned.js';
import { createBoard, createClock } from './board.js';
import { STOPS, newJourney } from './journey.js';
import { COMES, GOES, THINGS, boarding, coming, eyeAt, going, hillsAt, layoutOf, lineAt } from './layout.js';

const HILLS = { art: 'builder/back-forest', near: 'station/water-near', wide: 1904, high: 1408, horizon: 1019 }; // the lake of the forest land (scripts/build-builder-lands.py), and how it goes on towards the child (scripts/paint-near-lake.py)
const TICKET_MS = 1500, SPARKS_MS = 1900, ABOARD_MS = 1700, BOARD_SECONDS = 1.1, BACK_SECONDS = 1.6, STILL_MS = 66, ASIDE = 0.09, SPARKS = 26; // ASIDE: metres the eye moves when the child looks aside
const soft = (t) => t * t * (3 - 2 * t);

/** friend: the dragon that comes along, with its `growth`, or null; grade: the child's. Resolves when the train has left, or the child goes back, with { there: whether it goes to the market, dealt: right answers } */
export async function openStation({ friend, grade }) {
    const learned = await createLearner(friend), journey = newJourney({ random: Math.random, grade, closed: closed() });
    return new Promise((done) => {
        const screen = element('div', 'market station'), hills = element('div', 'station-hills'), world = element('div', 'station-world'), front = element('div', 'station-front');
        const header = element('header', 'market-header top-signs'), title = element('h2', 'hanging-sign', STATION.name), back = Object.assign(element('button', 'market-close secondary', 'Zurück'), { type: 'button' });
        const says = element('p', 'world-bubble market-says', ''), ticket = element('p', 'station-ticket');
        screen.setAttribute('role', 'dialog');
        screen.setAttribute('aria-modal', 'true');
        screen.setAttribute('aria-labelledby', 'station-title');
        title.id = 'station-title';
        says.hidden = ticket.hidden = true;
        header.append(title, back);
        asSignpost(back);
        const time = daytime(new Date().getHours()), sky = skyOutside(), light = weathered(isWinter(sky) ? winterLight(time) : LIGHTS[time], sky);
        lightSigns(screen, time);
        hangLights(screen, { place: light.place, dragon: light.dragon, things: light.things });
        screen.dataset.time = time;

        const lies = isWinter(sky), haze = hazeOver(sky, HILLS.horizon / HILLS.high), painted = [[HILLS.art, 'market-layer', lies && 'far'], [HILLS.near, 'station-near', false]].map(([art, name, how]) => {
            const layer = Object.assign(element('img', name), { alt: '' });
            hills.append(layer);
            return hangUp(layer, art, how);
        });
        if (haze) hills.append(haze);
        const comes = TRAINS[dayOf(Date.now()) % TRAINS.length], sizes = { ...THINGS, train: { ...THINGS.train, wide: comes.wide, high: comes.high } };
        const spot = element('div', 'station-thing station-dragon'), train = element('div', 'station-thing station-train');
        train.append(...[['mirror', ''], ['mirror station-glow', '-glow'], ['engine', ''], ['glow', '-glow']].map(([name, part]) => Object.assign(element('img', `station-${name}`), { src: artPath(`station/${comes.art}${part}`), alt: '' })));
        const things = { platform: element('div', 'station-thing station-platform'), clock: createClock(journey.now), board: createBoard(journey, picked, isWinter(sky)), dragon: spot, rails: element('div', 'station-thing station-rails'), train };
        world.append(...Object.values(things));
        if (lies) painted.push(Promise.resolve(addressIn('market/platform', 'thing')).then((address) => { things.platform.style.backgroundImage = `url(${address})`; }));
        screen.append(hills, world, front, header, says, ticket);
        document.body.append(screen);
        const live = friend ? mountDragon(spot, friend, { mood: 'curious', growth: friend.growth, ground: true, facing: 'right', look: 'child', place: { name: 'river', much: LIGHTS[time].thrown } }) : null;

        // ---------- the stops ----------
        let stop = 0, turn = 0, dealt = 0, last = '', question = null, over = false;
        const ask = createAsk({ host: screen, subject: 'maths', grade, onAnswer: answered, done: solved, own() {
            for (let i = 0; i < 8; i++) { question = journey.ask(STOPS[stop]); if (question.key !== last) break; }
            last = question.key;
            return question;
        } });
        const go = () => ask.open((turn += 1)), later = (ms, next) => setTimeout(() => { if (!over) next(); }, ms);
        /** A line of the board is as good as the answer that says the same. */
        function picked(text) { [...screen.querySelectorAll('.clear-ask .encounter-choices button')].find((button) => button.textContent === text)?.click(); }
        function answered(_, right) {
            live?.action(right ? 'happy' : 'think');
            if (!right) return;
            dealt += 1;
            learned();
        }
        function solved() { [ticketTaken, trainFilled][stop - 1]?.() ?? then(); }
        function then() { stop += 1; go(); }
        function ticketTaken() {
            ticket.textContent = `${STATION.board}\n${question.shown.split('= ').at(-1)}`;
            ticket.hidden = false;
            arrive([ticket]);
            later(TICKET_MS, () => { ticket.hidden = true; emit('station:comes'); move.train('comes'); move.back(); });
            later(TICKET_MS + (calm() ? 0 : COMES * 1000), then);
            return true;
        }
        /** The sparks fly into the train, it begins to shine, and all get in. */
        function trainFilled() {
            emit('station:sparks');
            screen.classList.add('filled');
            sparks();
            later(SPARKS_MS, () => { says.textContent = STATION.aboard; says.hidden = false; aboard = clock; live?.set({ facing: 'left' }); });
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
        let place = null, sent = null, since = 0, aboard = null, wide = 0, clock = 0; // sent: 'comes' or 'goes', since: when, s; aboard: when the dragon got in
        const eye = { back: 0, from: null };
        const move = {
            train(what) { sent = what; since = clock; },
            back() { eye.from = clock; },
        };
        const stopMoving = hangAmbient(hills, HILLS.art, { size: [HILLS.wide, HILLS.high] }), dry = letFall(front, sky, () => topScreenLately() !== screen);
        function lay() {
            wide = screen.clientWidth;
            place = layoutOf(wide, screen.clientHeight);
            screen.classList.toggle('across', place.across);
            const { x, y, width, height } = hillsAt(place, wide, HILLS);
            hills.style.cssText = `left:${x}px;top:${y}px;width:${width}px;height:${height}px`;
            screen.style.setProperty('--metre', `${place.unit}px`);
            for (const [id, { wide: across, high }] of Object.entries(sizes)) things[id].style.cssText += `;width:${across * place.unit}px;height:${high * place.unit}px`;
            shown = null;
        }
        let shown = null;
        const lean = createLean();
        function paint(seconds) {
            const away = eye.from === null ? 0 : calm() ? 1 : Math.min(1, (clock - eye.from) / BACK_SECONDS), rolls = clock - since;
            const aside = lean.at(seconds) * ASIDE, off = sent === 'comes' ? (calm() ? 0 : coming(rolls)) : sent === 'goes' ? going(rolls) : 60, hops = aboard === null ? 0 : Math.min(1, (clock - aboard) / BOARD_SECONDS), key = `${away} ${aside.toFixed(3)} ${off} ${hops}`;
            if (key === shown) return STILL_MS;
            shown = key;
            const at = eyeAt(place, { back: soft(away), x: aside }), lower = lineAt(place, soft(away)) - place.horizon;
            const rolled = { ...sizes.train, x: sizes.train.x + off };
            for (const [id, thing] of Object.entries(sizes)) {
                const { x, y, scale } = at(id === 'train' ? rolled : id === 'dragon' && hops ? boarding(thing, { seat: comes.seat, train: rolled }, hops) : thing);
                things[id].style.transform = `translate(${(x - (thing.wide * scale) / 2).toFixed(1)}px, ${(y - thing.high * scale).toFixed(1)}px) scale(${(scale / place.unit).toFixed(4)})`;
            }
            train.hidden = !sent;
            world.style.setProperty('--dragon-over', hops ? 1 : 0);
            hills.style.translate = `${(-aside * place.unit * 0.12).toFixed(1)}px ${lower.toFixed(1)}px`;
            return 0;
        }
        let was = performance.now();
        const loop = createLoop((at) => { const seconds = Math.min(0.1, (at - was) / 1000); was = at; clock += seconds; return paint(seconds); }, () => topScreenLately() !== screen);
        const watcher = new ResizeObserver(() => { lay(); loop.wake(); });
        lay();
        paint(0);
        watcher.observe(screen);
        go();
        appear(screen, Promise.all([...painted, pictures(['market/platform', 'market/board', 'market/clock-face', `station/${comes.art}`])])).then(() => { if (!over) loop.start(); });

        function leave(there) {
            if (over) return;
            over = true;
            dry();
            watcher.disconnect();
            stopMoving();
            loop.stop();
            lean.stop();
            ask.drop();
            live?.destroy();
            screen.remove();
            done({ there, dealt });
        }
        back.addEventListener('click', () => leave(false));
    });
}
