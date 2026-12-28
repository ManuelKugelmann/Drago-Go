// "Wanderkarte" screen: a hiking map lies on the moss. The dragon says where to go, the child taps that place, and both walk there along the way, from crossing to crossing as far as the market.
import '../../kit/weighed.css';
import './hike.css';
import { artUrl } from '../../art.js';
import { element } from '../../base/dom.js';
import { calm } from '../../calm.js';
import { ENDS, HIKE_CHAPTERS, HIKE_TEXT as TEXT, SIGNS, WOODS } from '../../data/hike.js';
import { mountDragon } from '../../dragons/canvas.js';
import { emit } from '../../events.js';
import { lights } from '../../kit/lights.js';
import { again, fly } from '../../motion.js';
import { pause, toRead } from '../../pause.js';
import { closed } from '../../storage/learned.js';
import { pick } from '../../tasks/chance.js';
import { edgeOf } from './land.js';
import { longWords, newHike, restAt, signAt, whyNot } from './rules.js';
import { fitOf, loadSigns, paintMap } from './sheet.js';

const STEP_MS = 950, ASIDE_MS = 320, SEEN_MS = 500; // walking one way; a step off it or back; standing there before it goes on
const TRIES = 2;                    // the second miss shows the place
const NEAR = 0.6;                   // units: a tap farther from every crossing means none

export async function start(stage, { friend, grade, random, say, glad, nod, finish, teach, count, leg, speaker, around }) {
    const root = element('div', 'hike'), sheet = element('div', 'hike-sheet weighed'), place = element('div', 'hike-place'), canvas = element('canvas', 'hike-map'), spots = element('div', 'hike-spots');
    const self = element('div', 'hike-self'), dot = element('i', 'hike-dot'), ring = element('i', 'hike-ring'), legend = element('ul', 'hike-legend'), scale = element('p', 'hike-scale');
    sheet.style.setProperty('--sheet', artUrl('boards/sheet'));
    ring.hidden = true;
    place.append(canvas, spots, dot, ring, self);
    sheet.append(place, legend, scale);
    root.append(sheet);
    stage.append(root);

    const hike = newHike({ random, grade, subject: friend.subject, closed: closed(), fit: fitOf({ width: place.clientWidth, height: place.clientHeight }), leg }), { land, tasks, band } = hike;
    const names = [...hike.seats.keys()].map((id) => signAt(hike, id)), german = (sign) => (SIGNS[sign] ?? ENDS[sign]).german[0];
    const lamps = lights(tasks.length);
    count(lamps.node);
    legend.append(...names.map((sign) => { const row = element('li'), mark = element('i'); mark.style.backgroundImage = artUrl(`hike/${sign}`); row.append(mark, element('span', '', german(sign))); return row; }));
    const strokes = band.strokes && band.kinds.some((kind) => kind === 'far' || kind === 'pace');
    scale.hidden = !strokes && !band.lines;
    if (strokes) scale.append(element('i', 'hike-stroke'), hike.scale ? TEXT.scale(hike.scale) : TEXT.stroke(longWords(hike.metres, hike.grade)));
    if (band.lines) scale.append(element('i', 'hike-line'), TEXT.lines(band.lines));

    let current = 0, misses = 0, right = 0, at = hike.home, busy = true, laid = null;
    const here = () => root.isConnected, onSheet = (id) => laid.at(land.nodes.get(id));
    const buttons = new Map([...land.nodes.keys()].map((id) => {
        const sign = signAt(hike, id), button = Object.assign(element('button', 'hike-spot'), { type: 'button' });
        button.setAttribute('aria-label', sign ? german(sign) : TEXT.crossing);
        Object.assign(button.dataset, { spot: id, ...(sign ? { sign } : {}) });
        button.addEventListener('click', () => tapped(id));
        return [id, button];
    }));
    spots.append(...buttons.values());

    const pictures = await loadSigns([...names.map((sign) => `hike/${sign}`), ...Object.values(WOODS)]);
    if (!here()) return pictures.leave();
    const put = (node, [x, y]) => { node.style.left = `${x}px`; node.style.top = `${y}px`; };
    function lay() {
        if (!here()) { sizes.disconnect(); pictures.leave(); live?.destroy(); return; }
        if (!place.clientWidth) return;
        laid = paintMap(canvas, hike, { width: place.clientWidth, height: place.clientHeight, pictures, letters: TEXT.letters[band.language] });
        root.style.setProperty('--u', `${laid.unit}px`);
        for (const [id, button] of buttons) put(button, onSheet(id));
        put(dot, onSheet(at));
        put(self, laid.at(restAt(hike, at)));
    }
    const sizes = new ResizeObserver(lay);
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

    /** From where it stands along these px; it looks where it goes: up the map one sees its back. */
    async function moves(points, ms) {
        const [x, y] = points.at(-1), [fromX, fromY] = points[0], far = Math.hypot(x - fromX, y - fromY) || 1, up = (fromY - y) / far, side = x < fromX ? 'Left' : 'Right';
        live?.set({ facing: Math.abs(up) < 0.45 ? side.toLowerCase() : up > 0 ? (up > 0.9 ? 'back' : `back${side}`) : up < -0.9 ? 'front' : side.toLowerCase() });
        put(self, [x, y]);
        if (!calm()) await self.animate(points.map(([px, py]) => ({ transform: `translate(${px - x}px, ${py - y}px)` })), { duration: ms }).finished.catch(() => {});
    }
    async function walkOn(task) {
        live?.action('walk');
        await moves([laid.at(restAt(hike, at)), onSheet(at)], ASIDE_MS);
        for (const id of task.spot.path) {
            if (!here()) return false;
            const { way } = edgeOf(land, at, id);
            at = id;
            await moves((way.to === id ? way.points : way.points.toReversed()).map(laid.at), STEP_MS);
        }
        if (!here()) return false;
        put(dot, onSheet(at));
        await moves([onSheet(at), laid.at(restAt(hike, at))], ASIDE_MS);
        live?.action('stand');
        live?.set({ facing: 'front' });
        return here();
    }

    function mark(id, kind) { ring.hidden = false; ring.className = `hike-ring ${kind}`; put(ring, onSheet(id)); }
    function tell(text, then) { busy = true; say(text); pause(root, toRead(text), then); }
    function ask() { busy = false; ring.hidden = true; say(tasks[current].text); }

    async function tapped(id) {
        const task = tasks[current];
        if (busy || !here()) return;
        teach.point(null);
        if (id !== task.to) {
            const { text, counts } = whyNot(hike, task, id);
            mark(id, 'off');
            again(ring);
            if (!counts) return tell(text, ask);
            misses += 1;
            emit('gears:off');
            lamps.set(current, 'low');
            return tell(text, misses < TRIES ? ask : show);
        }
        busy = true;
        mark(id, 'right');
        emit('gears:right');
        nod();
        if (!misses) { right += 1; const chapter = HIKE_CHAPTERS[task.kind]; if (chapter) emit('task:right', { chapter }); }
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
        if (current < tasks.length) { lamps.now(current); if (current === 2) teach.done(); return ask(); }
        glad();
        const won = right >= hike.needed;
        finish(won, won ? TEXT.won(friend.name, right, tasks.length) : TEXT.lost(friend.name, right, tasks.length, hike.needed));
    }
    let live = null;
    try { live = mountDragon(self, friend, { mood: 'curious', growth: friend.growth, ground: true, look: 'child', facing: 'front', place: around }); speaker?.(live); } catch (error) { console.warn(error); self.classList.add('unseen'); }
    lamps.now(0);
    ask();
    const middle = (node) => () => { const box = node.getBoundingClientRect(); return { points: [[box.x + box.width / 2, box.y + box.height / 2]], taps: false }; };
    teach.steps(() => (busy ? [] : [
        { on: null, line: TEXT.steps.map, way: middle(dot) },
        ...(band.kinds.some((kind) => kind.startsWith('way') || kind === 'told') ? [{ on: null, line: TEXT.steps.rose }] : []),
        ...(strokes ? [{ on: scale, line: TEXT.steps.strokes }] : []),
        ...(band.lines ? [{ on: scale, line: TEXT.steps.lines }] : []),
        ...(band.kinds.includes('sign') ? [{ on: legend, line: TEXT.steps.legend }] : []),
        { on: null, line: TEXT.steps.tap },
        { on: null, line: tasks[current].text },
    ]));
}
