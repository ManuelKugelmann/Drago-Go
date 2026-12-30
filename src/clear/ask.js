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
import { explained } from '../tasks/question.js';
import { workedOut } from '../tasks/why.js';
import { drawQuestion } from './question.js';
import { hangs, narrowed } from './where.js';

const RIGHT_SHOWN = 650, ROUND = 12, KEPT = 24, LOOKED = 1500; // ms; questions for which the numbers of answers are mixed; keys that are remembered; ms for a drawing
const LONG = 16, BROAD = 12; // letters: of a question; of a word that needs a row of its own on the smallest screens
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
 * sees(): the things on the screen the question is read from, or null: where the bubble would lie on one of them, it keeps only the question and a button until that is tapped; fold(): does so again.
 * -> { open(id), at(), fold(), offer(text, ways, box): see there, place(spot, top): the dragon on the screen (where.js), top: so far down hangs something), close(), drop() }; done(id): the right answer was seen
 */
export function createAsk({ host, subject, grade, own = null, sees = null, onAnswer, done }) {
    const node = element('div', 'world-bubble clear-ask'), question = element('p', 'clear-question'), row = element('div', 'encounter-choices'), waiting = new Map(); // piece id -> its question
    const write = element('div', 'clear-write');
    write.innerHTML = writing();
    const board = write.querySelector('.encounter-entry');
    const unfold = Object.assign(element('button', 'clear-open', 'Antworten'), { type: 'button' });
    unfold.addEventListener('click', (event) => { event.stopPropagation(); folded(false); });
    question.setAttribute('role', 'status');
    node.append(question, unfold, row, write);
    node.hidden = true;
    const drawn = speaks(node, () => mouth);
    choice(board);
    choice(unfold);
    host.append(node);
    let at = null, locked = false, spot = null, written = null, mouth; // written: see tasks/entry.js; mouth: of the dragon beside the bubble, from its corner; undefined: the style sheet says it

    /** plain: nothing painted or drawn, where the bubble has no room for it */
    const draw = (id, plain) => {
        const other = own?.(id);
        if (other) return { ...other, ...(other.typed || other.entry ? asWritten(other) : {}), text: explained(other.text) }; // its sums stay in one piece, those of a task do
        if (!counts.length) counts = howMany(Math.random, ROUND);
        const about = asked(subject), shut = closed();
        fetchSome(picturesFor(about, grade)); // for the next questions
        const only = practice.take(about, grade, { random: Math.random, closed: shut });
        const next = drawQuestion({ subject: about, grade, random: Math.random, recent, closed: shut, many: counts.pop(), only, shown: plain ? undefined : isThere });
        recent = [...recent, next.key].slice(-KEPT);
        return next;
    };
    const folded = (on) => { node.classList.toggle('folded', on); place(); };
    const covers = (thing) => { const own = node.getBoundingClientRect(), its = thing.getBoundingClientRect(); return own.top < its.bottom && own.bottom > its.top && own.left < its.right && own.right > its.left; };
    function fold() { if (!node.hidden && !locked && sees?.()?.some(covers)) folded(true); }
    function show(id, plain = false) {
        node.classList.remove('folded');
        const one = waiting.get(id) ?? waiting.set(id, draw(id, plain)).get(id);
        at = id;
        locked = false;
        const after = one.why ?? one.shown;
        question.replaceChildren(element('span', '', one.text), ...(after ? [element('span', one.why ? 'after why' : 'after', explained(after))] : []), ...seenIn(one)); // both have their room from the start
        question.classList.toggle('long', one.text.length > LONG);
        question.classList.remove('answered');
        row.hidden = Boolean(one.entry);
        write.hidden = !one.entry;
        node.style.minHeight = '';
        write.classList.remove('answered');
        if (one.entry) begin(one.entry);
        const long = one.answers.some((text) => text.length > 9);
        row.classList.toggle('broad', one.answers.some((text) => text.split(/\s/).some((word) => word.length > BROAD)));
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
        fold();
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
        if (node.classList.contains('folded')) folded(false);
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
        if (locked) return; // it is answered, and its question gone
        const one = waiting.get(at), right = index === one.right;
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
        node.classList.remove('folded');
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
        const drawn = one.how && explain(workedOut(one), one);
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
        const why = element('span', 'after why', explained(words)), figure = one.task?.figure;
        question.replaceChildren(why, ...seenIn(one, true));
        question.classList.add('answered');
        const high = node.offsetHeight;
        if (figure) why.append(figureOf(figure));
        place();
        if (node.offsetHeight > high && node.classList.contains('beside')) { why.lastElementChild?.remove(); place(); }
        return why.childElementCount > 0;
    }
    /** Over the dragon's head; where there is no room, beside it (where.js). */
    function place(next = spot, top = spot?.top ?? 0) {
        spot = next && { ...next, top };
        if (!spot || node.hidden) return;
        node.style.width = '';
        const room = { wide: host.clientWidth, high: host.clientHeight, top }, size = () => ({ wide: node.offsetWidth, high: node.offsetHeight });
        const narrow = narrowed(spot, room, size()), { x, y } = spot;
        if (narrow) node.style.width = `${narrow}px`;
        const { left, down, beside, ...tail } = hangs(spot, room, size());
        mouth = tail.mouth;
        node.classList.toggle('beside', beside);
        node.style.left = `${left}px`;
        node.style.top = `${down}px`;
        node.style.setProperty('--tail', `${Math.max(16, Math.min(node.offsetWidth - 30, x - left - 7))}px`);
        if (mouth) drawn.again(); // the bubble may hang where it was while the dragon has gone somewhere else
        // a picture that leaves no room for the dragon gives way to a question in words
        const one = waiting.get(at);
        if (beside && down < y && room.wide <= room.high && !locked && one && !one.missed && (one.task?.picture || one.task?.seen)) { waiting.delete(at); show(at, true); }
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

    return { offer, open: show, at: () => at, fold, place, close, drop() { close(); window.removeEventListener('keydown', onKey); node.remove(); } };
}
