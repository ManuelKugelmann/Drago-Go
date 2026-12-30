// The question at a piece of rubble: the dragon that helps asks it, and the answers lie in the same bubble: a number is written with the keys below it, words are picked.
// A piece keeps its question until it is answered; after a wrong answer the right one is shown, and then another question comes, so nothing is won by trying them all. A number may be written a second time first.
import '../encounter/answers.css';
import '../base/world/bubbles.css';
import './clear.css';
import { topScreen } from '../back.js';
import { emit } from '../events.js';
import { element } from '../base/dom.js';
import { drawWritten, showSigns, writing } from '../encounter/written.js';
import { howMany } from '../games/how-many.js';
import { figureOf, helpOf } from '../kit/figure.js';
import { choice } from '../kit/reply.js';
import { seenOf } from '../kit/seen.js';
import { speaks } from '../kit/speaks.js';
import { fetchSome, isThere, pictureOf } from '../kit/task-picture.js';
import { again as shake, arrive, hop, right as cheer } from '../motion.js';
import { READ_MISSED, pause, toRead } from '../pause.js';
import { dayOf } from '../quests/rules.js';
import { asked, closed, practice } from '../storage/learned.js';
import { afterPress, blank, entryOf, fits, keyOf } from '../tasks/entry.js';
import { firstStep } from '../tasks/help.js';
import { picturesFor } from '../tasks/language.js';
import { drawQuestion } from './question.js';

const RIGHT_SHOWN = 650, EDGE = 8, NARROW = 220, TAIL = 12, ROUND = 12, KEPT = 24, LOOKED = 1500, MOUTH = 0.72; // ms; px, the third: the least width of a question; questions for which the numbers of answers are mixed; keys that are remembered; ms for a drawing
const LONG = 16; // letters
const AGAIN_FROM = 3; // so many answers to pick from: then a wrong one leaves a second try
let recent = []; // the last questions at any piece, so none comes twice in a row
let counts = [];

/** What the question is about, painted or drawn: it stays in sight until the next question. */
const seenIn = ({ task }, solved = false) => (task?.picture ? [pictureOf(task.picture)] : task?.seen ? [seenOf(task.seen, solved)] : []);

/** A question of a place whose answer is a number: it is written like that of a task. */
function asWritten({ text, answers, right, entry, how, signs = null, chapter = null }) {
    const task = { input: 'number', question: text, answer: entry ? entry.numbers.join(' ') : answers[right], chapter };
    task.entry = entry ?? entryOf(task);
    if (signs) task.entry = { ...task.entry, signs };
    task.hint = firstStep(how, task);
    return { task, entry: task.entry, answers: answers ?? [] };
}

/**
 * host: what it lies in. subject: of the dragon that asks; grade: the child's. onAnswer(id, right): at once, before it is shown.
 * own(id): another question than one of its subject, { text, answers, right, key, why: said after the answer, chapter: of the exercise book, typed: its answer is a number to be written, signs: keys beside the digits, [','] }, or null;
 *   instead of answers and right also { entry: how it is written (tasks/entry.js), shown: the whole sum, how: worked out, said after a miss, chapter }.
 * -> { open(id), at(), offer(text, ways, box): see there, place({ x, y, height }: the dragon on the screen, top: so far down hangs something), close(), drop() }; done(id): the right answer was seen
 */
export function createAsk({ host, subject, grade, own = null, onAnswer, done }) {
    const node = element('div', 'world-bubble clear-ask'), question = element('p', 'clear-question'), row = element('div', 'encounter-choices'), waiting = new Map(); // piece id -> its question
    const write = element('div', 'clear-write');
    write.innerHTML = writing();
    const board = write.querySelector('.encounter-entry');
    question.setAttribute('role', 'status');
    node.append(question, row, write);
    node.hidden = true;
    speaks(node, () => mouth);
    host.append(node);
    let at = null, locked = false, spot = null, written = null, mouth; // written: see tasks/entry.js; mouth: of the dragon beside the bubble, from its corner; undefined: the style sheet says it

    /** plain: nothing painted or drawn, where the bubble has no room for it */
    const draw = (id, plain) => {
        const other = own?.(id);
        if (other) return other.typed || other.entry ? { ...other, ...asWritten(other) } : other;
        if (!counts.length) counts = howMany(Math.random, ROUND);
        const about = asked(subject), shut = closed();
        fetchSome(picturesFor(about, grade)); // for the next questions
        const only = practice.take(about, grade, { random: Math.random, closed: shut });
        const next = drawQuestion({ subject: about, grade, random: Math.random, recent, closed: shut, many: counts.pop(), only, shown: plain ? undefined : isThere });
        recent = [...recent, next.key].slice(-KEPT);
        return next;
    };
    function show(id, plain = false) {
        const one = waiting.get(id) ?? waiting.set(id, draw(id, plain)).get(id);
        at = id;
        locked = false;
        const after = one.why ?? one.shown;
        question.replaceChildren(element('span', '', one.text), ...(after ? [element('span', one.why ? 'after why' : 'after', after)] : []), ...seenIn(one)); // both have their room from the start
        question.classList.toggle('long', one.text.length > LONG);
        question.classList.remove('answered');
        row.hidden = Boolean(one.entry);
        write.hidden = !one.entry;
        node.style.minHeight = '';
        write.classList.remove('answered');
        if (one.entry) begin(one.entry);
        const long = one.answers.some((text) => text.length > 9);
        row.replaceChildren(...(one.entry ? [] : one.answers).map((text, index) => {
            const button = element('button', long ? 'long' : '', text);
            button.type = 'button';
            button.addEventListener('click', (event) => { event.stopPropagation(); choose(index, button); });
            return button;
        }));
        node.hidden = false;
        for (const button of row.children) choice(button);
        arrive([...row.children]);
        place();
    }
    function begin(entry) {
        written = blank(entry);
        showSigns(write, entry);
        showWritten(entry);
    }
    const showWritten = (entry) => drawWritten(board, entry, written, { onPick(number) { if (!locked) { written = { ...written, at: number }; showWritten(entry); } } });
    function press(key) {
        const one = waiting.get(at);
        if (locked || !one?.entry) return;
        const next = afterPress(one.entry, written, key);
        if (next.ready) {
            const right = fits(one.task, next.texts);
            if (!right) shake(board);
            if (right || one.missed) return answer(right, board);
            one.missed = true; // the first time it is written once more
            help(one.task);
            return begin(one.entry);
        }
        written = next;
        showWritten(one.entry);
    }
    write.addEventListener('click', (event) => {
        event.stopPropagation();
        const key = event.target.closest('[data-key]')?.dataset.key;
        if (key) press(key);
    });
    const onKey = (event) => {
        if (node.hidden || event.ctrlKey || event.metaKey || event.altKey || !topScreen()?.contains(node)) return;
        const key = event.key === 'Enter' && event.target.closest?.('button') ? null : keyOf(event.key);
        if (key) press(key);
    };
    window.addEventListener('keydown', onKey);
    /** The first time a wrong one is only taken away, like at a task sheet; with two to pick from, the other one would be the answer. */
    function choose(index, button) {
        const one = waiting.get(at), right = index === one.right;
        if (locked) return;
        if (right || one.missed || one.answers.length < AGAIN_FROM) return answer(right, row.children[one.right], button);
        one.missed = true;
        button.disabled = true;
        shake(button);
        help(one.task ?? { hint: firstStep(one.how, { question: one.text, answer: one.answers[one.right] }) });
    }

    /** shown: where the right answer is seen; button: the one that was picked */
    function answer(right, shown, button = null) {
        if (locked) return;
        locked = true;
        const id = at, one = waiting.get(id);
        waiting.delete(id);
        if (one.entry) drawWritten(board, one.entry, { texts: one.entry.numbers, at: 0 }, { right: true, onPick() {} });
        shown.classList.add('right');
        for (const other of row.children) if (other !== shown) other.disabled = true;
        const chapter = one.task?.chapter ?? one.chapter, day = dayOf(Date.now());
        if (!right) practice.missed(chapter, day, one.task ?? null);
        else if (chapter) { practice.right(chapter, { first: !one.missed, day }); emit('task:right', { chapter }); }
        onAnswer(id, right);
        question.classList.toggle('answered', Boolean(one.why ?? one.shown));
        if (right) {
            cheer(shown);
            const go = () => { if (at === id) { close(); done(id); } };
            if (one.why) pause(host, READ_MISSED, go); else setTimeout(go, RIGHT_SHOWN);
            return;
        }
        if (button) shake(button);
        hop(shown);
        if (one.entry) { node.style.minHeight = `${node.offsetHeight}px`; write.classList.add('answered'); } // how it is worked out takes the place of the digits
        const drawn = one.how && explain([one.shown, one.how].filter(Boolean).join('\n'), one);
        pause(host, one.how || one.why ? toRead(one.how ?? one.why) + (drawn ? LOOKED : 0) : READ_MISSED, () => { if (at === id && node.isConnected) show(id); });
    }
    /** After the first miss: what helps, under the question, where there is room for it over the dragon. */
    function help(task) {
        const line = helpOf(task, 'clear-help'), was = node.classList.contains('beside');
        if (!line) return;
        question.append(line);
        place();
        if (!was && node.classList.contains('beside')) { line.remove(); place(); }
    }
    /** How it is worked out; with its drawing (tasks/figures.js) where there is room for it over the dragon, or in the place of the pebbles. -> is it drawn */
    function explain(words, one) {
        const why = element('span', 'after why', words), figure = one.task?.figure;
        question.replaceChildren(why, ...seenIn(one, true));
        question.classList.add('answered');
        const high = node.offsetHeight;
        if (figure) why.append(figureOf(figure));
        place();
        if (node.offsetHeight > high && node.classList.contains('beside')) { why.lastElementChild?.remove(); place(); }
        return why.childElementCount > 0;
    }
    /** Over the dragon's head; where there is no room, beside it. next.keep: [left, right] px of a thing that stays in sight beside it. */
    function place(next = spot, top = spot?.top ?? 0) {
        spot = next && { ...next, top };
        if (!spot || node.hidden) return;
        node.style.width = '';
        mouth = undefined;
        const { x, y, height, keep } = spot, wide = host.clientWidth, high = host.clientHeight, over = y - height - TAIL - node.offsetHeight, beside = over < top + EDGE;
        node.classList.toggle('beside', beside);
        let left = Math.max(EDGE, Math.min(wide - node.offsetWidth - EDGE, x - node.offsetWidth / 2)), down = over;
        if (beside) {
            const under = high - y - EDGE >= node.offsetHeight + EDGE; // under its feet, or at the other side of a low window
            if (!under && wide > high) {
                const right = x > wide / 2, room = keep ? (right ? keep[0] : wide - keep[1]) - 2 * EDGE : 0;
                if (room >= NARROW && room < node.offsetWidth) node.style.width = `${room}px`;
                left = right ? EDGE : wide - node.offsetWidth - EDGE;
                if (right ? left + node.offsetWidth < x : left > x) mouth = [x - left, y - MOUTH * height];
            }
            down = under ? y + EDGE : wide > high ? Math.max(top + EDGE, (high - node.offsetHeight) / 2) : top + EDGE;
        }
        if (mouth) mouth[1] -= down;
        node.style.left = `${left}px`;
        node.style.top = `${down}px`;
        node.style.setProperty('--tail', `${Math.max(16, Math.min(node.offsetWidth - 30, x - left - 7))}px`);
        // a picture that leaves no room for the dragon gives way to a question in words
        const one = waiting.get(at);
        if (beside && down < y && wide <= high && !locked && one && !one.missed && (one.task?.picture || one.task?.seen)) { waiting.delete(at); show(at, true); }
    }
    function close() { node.hidden = true; at = null; }
    /** Words in place of a question, and what can be done about them: [{ text, act }]. box: as for place(), with top. */
    function offer(text, ways, { top, ...box }) {
        at = null;
        question.replaceChildren(element('span', '', text));
        question.classList.add('long');
        question.classList.remove('answered');
        write.hidden = true;
        row.hidden = !ways.length;
        row.replaceChildren(...ways.map(({ text: label, act }) => {
            const button = Object.assign(element('button', '', label), { type: 'button' });
            button.addEventListener('click', (event) => { event.stopPropagation(); close(); act(); });
            return button;
        }));
        node.style.minHeight = '';
        node.hidden = false;
        for (const button of row.children) choice(button);
        place(box, top);
    }

    return { offer, open: show, at: () => at, place, close, drop() { close(); window.removeEventListener('keydown', onKey); node.remove(); } };
}
