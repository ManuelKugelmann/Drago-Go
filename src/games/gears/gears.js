// "Räderwerk" screen: an old machine of wood on a wall in the cavern. The child says which way a wheel turns, closes a row of wheels, reckons how often the crank
// is turned or how heavy a sack must be, or hangs one on its hook; then the machine runs and does what it really does. When it is right, a little gate goes up.
import './gears.css';
import { artUrl } from '../../art.js';
import { GEARS_BEHIND, GEARS_TEXT as TEXT } from '../../data/gears.js';
import { emit } from '../../events.js';
import { lights } from '../../kit/lights.js';
import { again, arrive, fly } from '../../motion.js';
import { pause, toRead } from '../../pause.js';
import { closed } from '../../storage/learned.js';
import { pick, shuffled } from '../../tasks/chance.js';
import { chapterOf as chapterFor } from '../../tasks/chapters.js';
import { answered } from '../counted.js';
import { createPad } from '../pad.js';
import { build } from './machines.js';
import { WALL } from './places.js';
import { ALL, NEEDED, chapterOf, isRight, isWon, newRound } from './rules.js';
import { loadWood } from './wheel.js';
import { question, solution, whyNot } from './why.js';

const DIGITS = 3, SEEN = 1500, READ = 2400; // ms to see the open gate; and to read the sum that was right beside it
const LONG = 80; // letters: a word of praise and the sum fit into the bubble together
/** A sum is not broken before its sign, only before a plus, and „2-mal“ not at all. */
const held = (text) => text.replace(/ ([·:=]) (?=\d)/g, '\u00a0$1\u00a0').replace(/(\d)-mal/g, '$1\u2011mal');
const element = (tag, className) => Object.assign(document.createElement(tag), { className });

export const options = { stands: [{ on: '.gears-wall', x: 0.17, y: 0.01, high: 150 }] };

export async function start(stage, { friend, grade, random, fresh, say: tellIt, glad, nod, watch, finish, teach }) {
    const say = (text) => tellIt(held(text));
    const round = newRound({ grade, random, fresh, closed: closed() }), behind = shuffled(random, GEARS_BEHIND), lamps = lights(ALL);
    const root = element('div', 'gears'), room = element('div', 'gears-room'), wall = element('div', 'gears-wall'), below = element('div', 'gears-below');
    const pad = createPad(key), met = new Set();
    let current = 0, right = 0, misses = 0, busy = true, entry = '', machine = null, unit = 0;
    for (const name of ['wall', 'gate', 'beam', 'stand', 'pulley', 'crank']) root.style.setProperty(`--${name}`, artUrl(`gears/${name}`));
    root.style.setProperty('--cord', artUrl('school/rope'));
    room.append(wall);
    root.append(lamps.node, room, below);
    const wood = await loadWood();
    stage.append(root);

    const here = () => root.isConnected, may = () => !busy && here(), has = (id) => chapterFor(id, grade);
    /** It asks, it runs, or it tells what was right (gears.css: what can be touched looks so only while it asks). */
    const state = (now) => { busy = now !== 'asks'; root.dataset.state = now; };

    /** The wall is as large as its room; everything on it counts in hundredths of its width. */
    function lay() {
        unit = Math.min(room.clientWidth / WALL.wide, room.clientHeight / WALL.high);
        root.style.setProperty('--u', `${unit.toFixed(3)}px`);
        machine?.place(unit);
    }

    function show() {
        [misses, entry] = [0, ''];
        state('asks');
        machine = build(round[current], { random, wood, behind: behind[current], pad, wall, unit: () => unit, may, answer });
        wall.replaceChildren(machine.node);
        below.replaceChildren(machine.tray);
        machine.place(unit);
        lamps.now(current);
        const { kind } = round[current];
        say(question(round[current]));
        if (machine.tray !== pad) arrive([...machine.tray.children]);
        let known = teach.active && met.has(kind); // in a first round every kind explains itself once; the "?" shows it at any time
        teach.steps(() => { if (known || busy) { known = false; return []; } return machine.first().map((step) => ({ ...step, line: held(step.line) })); });
    }

    function key(pressed) {
        if (!may() || !machine.type) return;
        if (pressed === 'ok') { if (Number(entry)) answer(Number(entry)); return; }
        entry = (pressed === 'back' ? entry.slice(0, -1) : entry + pressed).replace(/^0+/, '').slice(0, DIGITS);
        machine.type(entry);
    }

    async function answer(given) {
        const task = round[current], good = isRight(task, given), { kind } = task;
        state('runs');
        teach.point(null);
        watch(wall);
        emit('gears:run');
        await machine.run(given);
        if (!here()) return;
        if (good) { solved(task); return; }
        misses += 1;
        if (misses === 1) answered(chapterOf(task, has), false);
        emit('gears:off');
        again(machine.gate.node.querySelector('.gears-gate'));
        lamps.set(current, 'low');
        machine.chalk();
        if (kind === 'way') { tell(TEXT.whyWay, () => tell(solution(task), next)); return; } // there is no other answer left to try
        if (misses < 2) tell(whyNot(task, given), retry); else tell(whyNot(task, given), showIt);
    }

    function tell(text, then) { state('tells'); say(text); pause(root, toRead(text), then); }

    async function retry() {
        state('runs');
        await machine.back();
        if (!here()) return;
        entry = '';
        state('asks');
        say(question(round[current]));
    }

    /** After a second miss the machine shows how it goes. */
    async function showIt() {
        const task = round[current];
        state('runs');
        await machine.back();
        machine.type?.(String(task.answer));
        say(solution(task));
        await machine.run(task.answer);
        if (!here()) return;
        machine.chalk();
        state('tells');
        pause(root, toRead(solution(task)), next);
    }

    function solved(task) {
        const first = misses === 0, praise = pick(random, TEXT.right), sum = solution(task);
        if (first) { right += 1; answered(chapterOf(task, has), true); }
        state('tells');
        met.add(task.kind);
        if (round.every(({ kind }) => met.has(kind))) teach.done();
        emit('gears:right');
        lamps.set(current, first ? 'lit' : 'low');
        fly(machine.gate.node.querySelector('.gears-behind'), lamps.lamp(current));
        machine.chalk();
        nod();
        glad();
        const plain = ['way', 'gap'].includes(task.kind);
        say(plain ? praise : praise.length + sum.length < LONG ? `${praise} ${sum}` : sum);
        pause(root, plain ? SEEN : READ, next);
    }

    function next() {
        current += 1;
        if (current < ALL) { show(); return; }
        const won = isWon(right);
        finish(won, won ? TEXT.won(friend.name, right, ALL) : TEXT.lost(friend.name, right, ALL, NEEDED));
    }

    const keys = (event) => {
        if (!here()) { window.removeEventListener('keydown', keys); return; }
        if (event.ctrlKey || event.metaKey || event.altKey || stage.hidden) return;
        const typed = /^\d$/.test(event.key) ? event.key : { Backspace: 'back', Enter: 'ok' }[event.key];
        if (machine.keys?.[event.key] && may()) answer(machine.keys[event.key]);
        else if (typed && machine.type && (typed !== 'ok' || entry)) { event.preventDefault(); key(typed); } // without a number, Enter is for the button that has the focus
    };
    window.addEventListener('keydown', keys);
    const sizes = new ResizeObserver(() => { if (here()) lay(); else sizes.disconnect(); });
    sizes.observe(room);
    lay();
    show();
}
