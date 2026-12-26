// "Zahlennester" screen: a board of nests, eggs with numbers. The child taps a cell and then an egg; a nest that is full tells at
// once whether it comes to its number, and a number that lies twice in a row or column is shown. A tip lays the
// next egg; with few tips the round is won.
import '../../kit/weighed.css';
import './nests.css';
import { again, arrive, hop, land } from '../../motion.js';
import { artPath } from '../../art.js';
import { emit } from '../../events.js';
import { NESTS_TEXT as TEXT } from '../../data/nests.js';
import { closed } from '../../storage/learned.js';
import { pick } from '../../tasks/chance.js';
import { labelOf, nestsSvg, summed, written } from './draw.js';
import { placeOf, roomOf } from './lie.js';
import { tapOn } from '../hand.js';
import { TIPS, isSolved, isWon, laid, newRound, resultOf, stateOf, tintsOf, tipFor, twice } from './rules.js';

const SOLVED = 2000; // ms to look at a board that is done
const NO_TEACH = { active: false, point() {}, done() {} };

export function start(stage, { friend, grade, random, say, glad, nod, finish, teach = NO_TEACH }) {
    const round = newRound({ grade, random, closed: closed() });
    let current = 0, filled = [], fixed = new Set(), chosen = null, tips = 0, busy = false;

    const root = document.createElement('div');
    root.className = 'nests';
    root.innerHTML = `
        <p class="nests-rule sheet weighed"></p>
        <div class="nests-place"><div class="nests-board"><div class="nests-ground"></div><div class="nests-cells"></div></div></div>
        <p class="nests-why sheet weighed" aria-live="polite"></p>
        <div class="nests-eggs"></div>
        <div class="nests-foot"><button type="button" class="secondary act nests-out">Ei heraus</button><button type="button" class="secondary act nests-tip"><span></span><span></span></button></div>`;
    const $ = (selector) => root.querySelector(selector);
    const ground = $('.nests-ground'), cells = $('.nests-cells'), eggs = $('.nests-eggs'), why = $('.nests-why');
    const after = (ms, work) => setTimeout(() => { if (root.isConnected) work(); }, ms); // the game may be closed meanwhile
    const board = () => round[current];
    const text = (value) => written(value, board().fractions);
    const nestOf = (cell) => board().nests.findIndex((nest) => nest.cells.includes(cell));
    const eggFor = (cell) => eggs.querySelector(`[data-value="${board().solution[cell]}"]`);
    const eggIn = (cell) => cells.children[cell].querySelector('b');

    const wish = (nest) => (nest.kind === 'open' ? TEXT.fixed : TEXT.wants[nest.kind](text(nest.target)));
    const tipWords = (left) => (left > 0 ? `Tipp (noch ${left})` : 'Tipp');
    $('.nests-tip span').textContent = tipWords(TIPS); // unseen: the room of the longest words
    const tipLine = () => { $('.nests-tip span:last-child').textContent = tipWords(TIPS - tips); };

    function draw() {
        const { size, nests } = board(), double = twice(size, filled);
        [...cells.children].forEach((button, cell) => {
            const value = filled[cell];
            button.classList.toggle('chosen', cell === chosen);
            button.classList.toggle('twice', double.has(cell) && !fixed.has(cell));
            button.classList.toggle('fixed', fixed.has(cell));
            const egg = button.querySelector('b');
            if (egg.textContent !== (value === null ? '' : text(value))) egg.textContent = value === null ? '' : text(value);
            button.setAttribute('aria-label', `Reihe ${Math.floor(cell / size) + 1}, Feld ${(cell % size) + 1}: ${value === null ? 'leer' : text(value)}. ${wish(nests[nestOf(cell)])}`);
        });
        nests.forEach((nest, index) => {
            const group = ground.querySelector(`[data-nest="${index}"]`), state = nest.kind === 'open' ? 'open' : stateOf(nest, filled);
            group.classList.toggle('right', state === 'right' && !nest.cells.some((cell) => double.has(cell)));
            group.classList.toggle('wrong', state === 'wrong');
            group.classList.toggle('chosen', chosen !== null && nest.cells.includes(chosen));
        });
    }

    function show() {
        const { size, numbers, nests, fractions } = board();
        filled = laid(board());
        fixed = new Set(filled.flatMap((value, cell) => (value === null ? [] : [cell])));
        chosen = null;
        busy = false;

        const { wide, high } = roomOf(size);
        for (const [name, value] of Object.entries({ size, wide, high })) root.style.setProperty(`--${name}`, value);
        const lies = (cell) => placeOf((cell % size) + 0.5, Math.floor(cell / size) + 0.5, size); // the middle of a cell
        ground.innerHTML = nestsSvg(board(), tintsOf(board()), (piece) => artPath(`boards/${piece}`));
        const first = new Map(nests.filter(({ kind }) => kind !== 'open').map((nest) => [Math.min(...nest.cells), labelOf(nest, board())]));
        cells.innerHTML = filled.map((_, cell) => `<button type="button" data-cell="${cell}" style="--x:${lies(cell)[0]};--y:${lies(cell)[1]}">${first.has(cell) ? `<span>${first.get(cell).sign ? `<i>${first.get(cell).sign}</i>` : ''}${first.get(cell).number}</span>` : ''}<b></b></button>`).join('');
        eggs.style.setProperty('--count', numbers.length);
        const sorted = numbers.toSorted((a, b) => a - b);
        eggs.innerHTML = `${sorted.map((value) => `<button type="button" data-value="${value}"><b>${written(value, fractions)}</b></button>`).join('')}`;
        why.textContent = '';
        tipLine();
        draw();
        arrive([...fixed].map(eggIn)); // the eggs that lie there already, then the ones to lay
        arrive([...eggs.children]);
        say(current === 0 ? `${TEXT.board(1, round.length)}. ${TEXT.goal(TIPS)}` : TEXT.board(current + 1, round.length));
        const easy = tipFor(board(), filled);
        if (current === 0) teach.point(cells.children[easy], undefined, tapOn(cells.children[easy], eggFor(easy)));
    }

    function choose(cell) {
        chosen = cell;
        const nest = board().nests[nestOf(cell)];
        why.textContent = fixed.has(cell) ? TEXT.fixed : wish(nest);
        if (teach.active) teach.point(eggs, undefined, tapOn(eggFor(cell)));
        draw();
    }

    function next() {
        current += 1;
        if (current < round.length) return show();
        const won = isWon(tips);
        finish(won, won ? TEXT.won(friend.name, tips) : TEXT.lost(friend.name, tips, TIPS));
    }

    // An egg lies in a cell: is something twice, is the nest full, is the board done?
    function weigh(cell) {
        const { size, fractions } = board(), nest = board().nests[nestOf(cell)], state = stateOf(nest, filled);
        land(eggIn(cell));
        if (isSolved(board(), filled)) {
            busy = true;
            chosen = null;
            teach.done();
            draw();

            filled.forEach((_, each) => hop(eggIn(each), { delay: each * 45 })); // all eggs hop, one after the other
            glad();
            why.textContent = '';
            say(pick(random, TEXT.solved));
            emit('nests:solved');
            return after(SOLVED, next);
        }
        if (twice(size, filled).has(cell)) { why.textContent = TEXT.twice(text(filled[cell])); again(eggIn(cell)); }
        else if (state === 'wrong') {
            again(eggIn(cell));
            const values = nest.cells.map((one) => filled[one]);
            why.textContent = TEXT.off(summed(nest.kind, values, resultOf(nest.kind, values), fractions), text(nest.target));
        } else if (state === 'right') {
            why.textContent = pick(random, TEXT.right);
            nod();
            teach.done();
            emit('nests:right');
        } else why.textContent = wish(nest);
        // on to the next empty cell of the nest
        chosen = nest.cells.find((one) => filled[one] === null) ?? cell;
        draw();
    }

    cells.addEventListener('click', (event) => {
        const button = event.target.closest('button');
        if (button && !busy) choose(Number(button.dataset.cell));
    });
    /** Whether an egg may be laid into or taken out of the chosen cell now; says why not. */
    function mayChange() {
        if (busy) return false;
        if (chosen === null) say(TEXT.choose);
        else if (fixed.has(chosen)) why.textContent = TEXT.fixed;
        else return true;
        return false;
    }
    eggs.addEventListener('click', (event) => {
        const button = event.target.closest('button');
        if (!button || !mayChange()) return;
        filled = filled.with(chosen, Number(button.dataset.value));
        weigh(chosen);
    });
    $('.nests-out').addEventListener('click', () => {
        if (!mayChange()) return;
        filled = filled.with(chosen, null);
        why.textContent = wish(board().nests[nestOf(chosen)]);
        draw();
    });
    $('.nests-tip').addEventListener('click', () => {
        const cell = tipFor(board(), filled);
        if (busy || cell < 0) return;
        tips += 1;
        tipLine();
        filled = filled.with(cell, board().solution[cell]);
        fixed.add(cell);
        weigh(cell);
        if (busy) return;
        chosen = cell;
        why.textContent = TEXT.tip(text(filled[cell]));
        draw();
    });

    stage.parentElement.classList.add('nests-room'); // stays while the end is shown
    $('.nests-rule').textContent = TEXT.rule;
    stage.append(root);
    show();
}
