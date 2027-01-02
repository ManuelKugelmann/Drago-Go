// "Wanderkarte" screen: a hiking map lies on the moss. The dragon says where to go, the child taps that place, and both walk there along the way, from crossing to crossing as far as the market.
import '../../kit/weighed.css';
import './hike.css';
import { artUrl } from '../../art.js';
import { element } from '../../base/dom.js';
import { calm } from '../../calm.js';
import { ENDS, HIKE_TEXT as TEXT, SIGNS, hikeChapter } from '../../data/hike.js';
import { emit } from '../../events.js';
import { answered } from '../counted.js';
import { lights } from '../../kit/lights.js';
import { again, fly } from '../../motion.js';
import { pause, toRead } from '../../pause.js';
import { closed } from '../../storage/learned.js';
import { pick } from '../../tasks/chance.js';
import { chapterOf } from '../../tasks/chapters.js';
import { whole } from '../../tasks/notation.js';
import { boxOf } from '../zoom.js';
import { edgeOf } from './land.js';
import { newHike, signAt, whyNot } from './rules.js';
import { barOf, loadSigns, paintMap, picturesOf, sizeOf } from './sheet.js';

const STEP_MS = 850, SEEN_MS = 700; // walking one way; standing there before it goes on
const TRIES = 2;                    // the second miss shows the place
const NEAR = 0.6;                   // units: a tap farther from every crossing means none
const SMALL = 0.8, AGAIN = 6;       // a map that gets less than this of the size it could have is drawn anew, for the window as it lies now; so often a way of the right length is looked for

export async function start(stage, { friend, grade, random, say, glad, nod, finish, teach, count, leg }) {
    const root = element('div', 'hike'), sheet = element('div', 'hike-sheet weighed'), place = element('div', 'hike-place'), canvas = element('canvas', 'hike-map'), spots = element('div', 'hike-spots');
    const self = element('i', 'hike-self'), ring = element('i', 'hike-ring'), legend = element('ul', 'hike-legend'), scale = element('p', 'hike-scale'), bar = element('span', 'hike-bar');
    sheet.style.setProperty('--sheet', artUrl('boards/sheet'));
    ring.hidden = true;
    place.append(canvas, spots, ring, self);
    sheet.append(place, legend, scale);
    root.append(sheet);
    stage.append(root);

    const sizeNow = () => sizeOf({ width: place.clientWidth, height: place.clientHeight });
    const newMap = () => newHike({ random, grade, subject: friend.subject, closed: closed(), size: sizeNow(), leg });
    const german = (sign) => (SIGNS[sign] ?? ENDS[sign]).german[0];
    let hike = newMap(), { land, tasks, band, counts } = hike, buttons = new Map();
    const { needed, tasks: { length: many } } = hike, lamps = lights(many);
    count(lamps.node);

    let current = 0, misses = 0, right = 0, at = hike.home, busy = true, laid = null;
    const here = () => root.isConnected, onSheet = (id) => laid.at(land.nodes.get(id)), named = () => [...hike.seats.keys()].map((id) => signAt(hike, id));
    const buttonsNow = () => new Map([...land.nodes.keys()].map((id) => {
        const sign = signAt(hike, id), button = Object.assign(element('button', 'hike-spot'), { type: 'button' });
        button.setAttribute('aria-label', sign ? german(sign) : TEXT.crossing);
        Object.assign(button.dataset, { spot: id, ...(sign ? { sign } : {}) });
        button.addEventListener('click', () => tapped(id));
        return [id, button];
    }));
    /** What lies on the sheet besides the picture of the map: the crossings to tap, what its signs mean, how long its ways are. */
    function setOut() {
        buttons = buttonsNow();
        spots.replaceChildren(...buttons.values());
        legend.replaceChildren(...named().map((sign) => { const row = element('li'), mark = element('i'); mark.style.backgroundImage = artUrl(`hike/${sign}`); row.append(mark, element('span', '', german(sign))); return row; }));
        scale.hidden = !counts && !band.lines;
        scale.replaceChildren(
            ...(counts?.unit === 'steps' ? [element('span', '', TEXT.counts)] : counts ? [bar, ...(counts.scale ? [element('span', '', TEXT.scale(counts.scale))] : [])] : []),
            ...(band.lines ? [element('span', 'hike-lines', TEXT.lines(band.lines))] : []),
        );
    }
    setOut();

    let pictures = await loadSigns(picturesOf(named()));
    if (!here()) return pictures.leave();
    const put = (node, [x, y]) => { node.style.left = `${x}px`; node.style.top = `${y}px`; };
    function lay() {
        if (!here()) { sizes.disconnect(); pictures.leave(); return; }
        if (!place.clientWidth) return;
        laid = paintMap(canvas, hike, { width: place.clientWidth, height: place.clientHeight, pictures, letters: TEXT.letters[band.language], font: getComputedStyle(root).fontFamily });
        root.style.setProperty('--u', `${laid.unit}px`);
        for (const [id, button] of buttons) put(button, onSheet(id));
        put(self, onSheet(at));
        if (counts && counts.unit !== 'steps') measure(counts.scale ? { per: counts.per / counts.metres, unit: 'cm' } : { per: counts.per, unit: 'm' });
    }
    /** The bar below the map: as long as it says, light and dark by turns. */
    function measure({ per, unit }) {
        const { parts, width } = barOf(per, laid.unit);
        bar.style.width = `${width}px`;
        bar.replaceChildren(...parts.map((part, i) => { const mark = element('b', '', i < parts.length - 1 ? whole(part) : `${whole(part)}\u00a0${unit}`); mark.style.left = `${(i / (parts.length - 1)) * 100}%`; return mark; }));
    }
    /** Whether the window lies the other way now (the phone was turned): the map is far smaller than it could be. */
    function lost() {
        const now = sizeNow();
        return place.clientWidth > 0 && Math.min(now.wide / land.wide, now.high / land.high) < SMALL;
    }
    /** A map of the window's shape, with as much of the way as is left. */
    async function drawAnew() {
        let next = null;
        for (let i = 0; !next && i < AGAIN; i++) { const one = newMap(); if (one.tasks.length >= many - current) next = one; }
        if (!next) return;
        const old = pictures, fresh = await loadSigns(picturesOf([...next.seats.keys()].map((id) => signAt(next, id))));
        if (!here()) return fresh.leave();
        const gone = next.tasks.length - (many - current); // so much of the new way is behind them already
        hike = next;
        ({ land, band, counts } = next);
        tasks = [...Array(current).fill(null), ...next.tasks.slice(gone)];
        at = next.tasks[gone].from;
        pictures = fresh;
        old.leave();
        setOut();
        lay();
    }
    const sizes = new ResizeObserver(() => { lay(); if (!busy && lost()) ask(); });
    sizes.observe(place);
    lay();

    // a finger means the crossing it is nearest to, or whose sign it touches
    place.addEventListener('pointerdown', (event) => {
        if (event.target.closest('.hike-spot')) return;
        const box = place.getBoundingClientRect(), x = ((event.clientX - box.left) / box.width) * place.clientWidth, y = ((event.clientY - box.top) / box.height) * place.clientHeight;
        const far = (id) => Math.min(...[land.nodes.get(id), hike.seats.get(id)].filter(Boolean).map((one) => { const [px, py] = laid.at(one); return Math.hypot(px - x, py - y); }));
        const [id, gap] = [...buttons.keys()].map((one) => [one, far(one)]).sort((a, b) => a[1] - b[1])[0];
        if (gap < laid.unit * NEAR) tapped(id);
    });

    /** Along the way to a neighbour. */
    async function walk(to) {
        const { way } = edgeOf(land, at, to), points = (way.to === to ? way.points : way.points.toReversed()).map(laid.at), [x, y] = points.at(-1);
        at = to;
        put(self, [x, y]);
        if (!calm()) await self.animate(points.map(([px, py]) => ({ transform: `translate(${px - x}px, ${py - y}px)` })), { duration: STEP_MS, easing: 'ease-in-out' }).finished.catch(() => {});
    }
    async function walkOn(task) {
        for (const id of task.spot.path) { if (!here()) return false; await walk(id); }
        return here();
    }

    function mark(id, kind) { ring.hidden = false; ring.className = `hike-ring ${kind}`; put(ring, onSheet(id)); }
    function tell(text, then) { busy = true; say(text); pause(root, toRead(text), then); }
    function ask() {
        const says = () => { if (!here()) return; busy = false; ring.hidden = true; say(tasks[current].text); };
        if (!lost()) return says();
        busy = true;
        drawAnew().then(says);
    }

    async function tapped(id) {
        const task = tasks[current], chapter = hikeChapter(task.kind, (id) => chapterOf(id, grade));
        if (busy || !here()) return;
        teach.point(null);
        if (id !== task.to) {
            const { text, counts } = whyNot(hike, task, id);
            mark(id, 'off');
            again(ring);
            if (!counts) return tell(text, ask);
            misses += 1;
            if (misses === 1) answered(chapter, false);
            emit('gears:off');
            lamps.set(current, 'low');
            return tell(text, misses < TRIES ? ask : show);
        }
        busy = true;
        mark(id, 'right');
        emit('gears:right');
        nod();
        if (!misses) { right += 1; answered(chapter, true); }
        lamps.set(current, misses ? 'low' : 'lit');
        fly(ring, lamps.lamp(current));
        say(pick(random, TEXT.right));
        if (await walkOn(task)) pause(root, SEEN_MS, next);
    }
    /** After a second miss the dragon goes ahead. */
    async function show() {
        mark(tasks[current].to, 'right');
        say(TEXT.look);
        if (await walkOn(tasks[current])) pause(root, SEEN_MS, next);
    }
    function next() {
        current += 1;
        misses = 0;
        if (current < many) { lamps.now(current); if (current === 2) teach.done(); return ask(); }
        glad();
        const won = right >= needed;
        finish(won, won ? TEXT.won(friend.name, right, many) : TEXT.lost(friend.name, right, many, needed));
    }
    lamps.now(0);
    ask();
    const middle = (node) => () => { const box = boxOf(node); return { points: [[box.left + box.width / 2, box.top + box.height / 2]], taps: false }; };
    teach.steps(() => (busy ? [] : [
        { on: null, line: TEXT.steps.map, way: middle(self) },
        ...(band.kinds.some((kind) => kind.startsWith('way') || kind === 'told') ? [{ on: null, line: TEXT.steps.rose }] : []),
        ...(counts ? [{ on: counts.scale ? scale : null, line: counts.scale ? TEXT.steps.scale : TEXT.steps.numbers }] : []),
        ...(band.lines ? [{ on: scale, line: TEXT.steps.lines }] : []),
        ...(band.kinds.includes('slope') || band.kinds.includes('mean') ? [{ on: null, line: TEXT.steps.rise }] : []),
        ...['angle', 'mean'].filter((kind) => band.kinds.includes(kind)).map((kind) => ({ on: null, line: TEXT.steps[kind] })),
        ...(band.kinds.includes('sign') ? [{ on: legend, line: TEXT.steps.legend }] : []),
        { on: null, line: TEXT.steps.tap },
        { on: null, line: tasks[current].text },
    ]));
}
