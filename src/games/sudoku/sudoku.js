// "Sudoku" screen: a sheet of paper with the board, below it a stone for every number. One field is chosen, the child taps the number for it;
// then the next field that can be found is chosen by itself, any other can be tapped. A wrong number is not written down: the dragon says why it
// does not fit, and after the second time it shows the right one with its reason.
import '../../kit/weighed.css';
import './sudoku.css';
import { SUDOKU_TEXT as TEXT } from '../../data/sudoku.js';
import { emit } from '../../events.js';
import { answered } from '../counted.js';
import { reply } from '../../kit/reply.js';
import { again, arrive, hop, land } from '../../motion.js';
import { closed } from '../../storage/learned.js';
import { pick } from '../../tasks/chance.js';
import { everySecond } from '../../tasks/chapters.js';
import { tapOn } from '../hand.js';
import { chapterOf, clash, isWon, linesOf, neededOf, newRound, nextCell, reasonFor, toFill } from './rules.js';
import { plainOf, sumLines, wideOf } from './sums.js';

const SOLVED = 2000; // ms to look at a board that is done
const STEPS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
const SLABS = 4; // painted stones there are for the numbers

export function start(stage, { friend, grade, random, say, glad, nod, finish, teach }) {
    const round = newRound({ grade, random, closed: closed() }), all = toFill(round), counts = everySecond();
    let current = 0, filled = [], chosen = -1, missed = new Set(), slips = 0, told = false, busy = false, ruled = false; // missed: fields that were not right at the first try

    const root = document.createElement('div');
    root.className = 'sudoku';
    root.innerHTML = `
        <div class="sudoku-place"><div class="sudoku-sheet weighed"><div class="sudoku-board"></div></div></div>
        <div class="sudoku-keys"><button type="button" class="secondary sudoku-tip"></button></div>`;
    const $ = (selector) => root.querySelector(selector);
    const board = $('.sudoku-board'), keys = $('.sudoku-keys'), tip = $('.sudoku-tip');
    reply(tip);
    const now = () => round[current];
    const keyFor = (cell) => keys.querySelector(`[data-value="${now().solution[cell]}"]`);
    const after = (ms, work) => setTimeout(() => { if (root.isConnected) work(); }, ms); // the game may be closed meanwhile

    /** Why this field holds its number; null when that cannot be seen yet. */
    function whyOf(cell) {
        if (now().sums[cell]) return now().sums[cell].why;
        const reason = reasonFor(now().size, filled, cell);
        if (!reason) return null;
        const { value, by, line } = reason, others = Array.from({ length: now().size }, (_, at) => at + 1).filter((one) => one !== value);
        return by === 'only' ? TEXT.why.only(`${others.slice(0, -1).join(', ')} und ${others.at(-1)}`, value) : TEXT.why[by][line](value);
    }
    function question(cell) {
        const { sums, size } = now(), sum = sums[cell], reason = sum ? null : reasonFor(size, filled, cell);
        if (sum?.ask === 'sum') return TEXT.sum(plainOf(sum.text));
        if (sum) return sum.ask === 'gap' ? TEXT.gap : TEXT.unknown(plainOf(sum.text));
        return reason?.by === 'last' ? TEXT.last[reason.line] : TEXT.empty;
    }

    function draw() {
        const { size, sums, given } = now(), open = chosen >= 0 && filled[chosen] === null, lines = open && !sums[chosen] ? Object.values(linesOf(size, chosen)).flat() : [];
        [...board.children].forEach((field, cell) => {
            const value = filled[cell], sum = value === null ? sums[cell] : null;
            field.classList.toggle('chosen', open && cell === chosen);
            field.classList.toggle('near', lines.includes(cell));
            field.classList.toggle('own', given[cell] === null && value !== null);
            field.setAttribute('aria-label', `Reihe ${Math.floor(cell / size) + 1}, Feld ${(cell % size) + 1}: ${value ?? (sum ? plainOf(sum.text) : 'leer')}`);
            const text = value ?? sum?.text ?? '';
            if (field.dataset.text === String(text)) return;
            field.dataset.text = text;
            const lined = sum ? sumLines(text) : [String(text)];
            field.style.setProperty('--long', Math.max(...lined.map(wideOf)));
            field.dataset.lines = lined.length;
            field.innerHTML = sum ? `<small>${lined.join('<br>')}</small>` : `<b>${text}</b>`;
        });
        for (const key of keys.querySelectorAll('[data-value]')) key.classList.toggle('used', filled.filter((value) => value === Number(key.dataset.value)).length === size);
        tip.textContent = told ? TEXT.on : TEXT.tip;
        tip.classList.toggle('secondary', !told);
    }

    /** words: what is said before the question of this field; null: the bubble stays as it is */
    function choose(cell, words = '') {
        chosen = cell;
        told = false;
        draw();
        if (words === null) return;
        const rule = !ruled && !now().sums[cell]; // the first empty field of a round says how it is found
        ruled ||= rule;
        say(rule ? TEXT.first(now().size) : `${words}${question(cell)}`);
    }

    /** How it goes, on the board as it stands. */
    function steps() {
        const { sums } = now(), open = filled.flatMap((value, cell) => (value === null ? [cell] : []));
        const sum = open.find((cell) => sums[cell]), empty = open.find((cell) => !sums[cell]), list = [];
        if (busy || told) return list;
        if (sum !== undefined) {
            if (!sums[chosen]) choose(sum, null);
            list.push({ on: board.children[chosen], line: TEXT.steps.sum }, { on: keyFor(chosen), line: TEXT.steps.key, way: tapOn(keyFor(chosen)) });
        }
        if (empty !== undefined) list.push({ on: board.children[empty], line: TEXT.steps.empty });
        return list;
    }

    function show() {
        const { size, given, sums } = now();
        filled = given;
        missed = new Set();
        busy = false;
        root.style.setProperty('--size', size);
        root.style.setProperty('--high', size === 6 ? 2 : size / 2);
        root.dataset.size = size;
        board.innerHTML = given.map((value, cell) => `<button type="button" data-cell="${cell}" class="${[value === null ? '' : 'given', sums[cell] ? 'sum' : '',
            cell % size && cell % (size === 6 ? 3 : 2) === 0 ? 'left' : '', cell >= size && Math.floor(cell / size) % 2 === 0 ? 'top' : ''].join(' ')}"></button>`).join('');
        for (const key of keys.querySelectorAll('[data-value]')) key.remove();
        tip.insertAdjacentHTML('beforebegin', Array.from({ length: size }, (_, at) => `<button type="button" data-value="${at + 1}" data-slab="${(at % SLABS) + 1}">${at + 1}</button>`).join(''));
        choose(nextCell(now(), filled));
        arrive([...board.children].map((field) => field.firstElementChild), size);
    }

    function next() {
        current += 1;
        if (current < round.length) return show();
        const right = all - slips, won = isWon(right, all);
        finish(won, won ? TEXT.won(friend.name, right, all) : TEXT.lost(friend.name, right, all, neededOf(all)));
    }

    function write(cell) {
        filled = filled.with(cell, now().solution[cell]);
        draw();
        land(board.children[cell].firstElementChild);
    }
    /** Is the board full? Then it is looked at, and the next one comes. */
    function full() {
        if (filled.includes(null)) return false;
        busy = true;
        chosen = -1;
        draw();
        [...board.children].forEach((field, at) => hop(field.firstElementChild, { delay: at * 30 }));
        glad();
        say(TEXT.solved(round.length - current - 1));
        emit('sudoku:solved');
        after(SOLVED, next);
        return true;
    }
    function slip(cell) {
        if (!missed.has(cell)) slips += 1;
        missed.add(cell);
    }

    function enter(value) {
        if (busy) return;
        if (told) { onward(); return; }
        if (chosen < 0 || filled[chosen] !== null) { say(TEXT.choose); return; }
        const cell = chosen, { size, sums, solution } = now(), sum = sums[cell];
        if (value === solution[cell]) {
            teach.done();
            write(cell);
            nod();
            emit('sudoku:right');
            if (sum && !missed.has(cell) && counts(chapterOf(sum))) answered(chapterOf(sum), true); // the sums are small ones
            if (!full()) choose(nextCell(now(), filled), `${pick(random, TEXT.right)} `);
            return;
        }
        again(board.children[cell].firstElementChild);
        const line = clash(size, filled, cell, value), why = whyOf(cell), before = missed.has(cell);
        if (!sum && !line && !why) { // it may be guessed, it cannot be known: there is another field first
            say(TEXT.early);
            choose(nextCell(now(), filled), null);
            return;
        }
        if (sum && !before) answered(chapterOf(sum), false, plainOf(sum.text));
        slip(cell);
        if (before && why) { tell(cell, why); return; }
        if (line && !sum) {
            for (const one of linesOf(size, cell)[line]) if (filled[one] === value) again(board.children[one].firstElementChild);
            say(TEXT.there[line](value));
        } else if (sum) say(sum.ask === 'sum' ? TEXT.missed(plainOf(sum.text), value) : TEXT.missedGap(value));
        else say(TEXT.onlyHere[reasonFor(size, filled, cell).line]);
    }

    /** The right number with its reason; it stays to be read until the child goes on. */
    function tell(cell, why) {
        told = true;
        write(cell);
        say(why);
    }
    function onward() {
        told = false;
        if (!full()) choose(nextCell(now(), filled));
    }
    function hint() {
        if (busy) return;
        if (told) { onward(); return; }
        if (chosen < 0 || filled[chosen] !== null || !whyOf(chosen)) choose(nextCell(now(), filled), null);
        slip(chosen);
        say(whyOf(chosen));
    }

    board.addEventListener('click', (event) => {
        const cell = Number(event.target.closest('button')?.dataset.cell ?? -1);
        if (cell < 0 || busy) return;
        if (told) { told = false; if (full()) return; }
        if (filled[cell] !== null) { draw(); say(TEXT.given); } else choose(cell);
    });
    keys.addEventListener('click', (event) => {
        const key = event.target.closest('button');
        if (key === tip) hint(); else if (key) enter(Number(key.dataset.value));
    });
    root.addEventListener('keydown', (event) => {
        const { size } = now(), number = Number(event.key), step = STEPS[event.key];
        if (number >= 1 && number <= size) enter(number);
        if (!step) return;
        const at = Math.max(0, [...board.children].indexOf(document.activeElement)), x = (at % size) + step[0], y = Math.floor(at / size) + step[1];
        if (x >= 0 && x < size && y >= 0 && y < size) board.children[y * size + x].focus();
        event.preventDefault();
    });

    stage.append(root);
    show();
    teach.steps(steps);
}
