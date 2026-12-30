// "Rechen-Trio" screen: number stones in the niches of an old wall. Tap a stone and then a neighbour (or push a stone
// towards one) to swap them; three stones that hang together and make a sum are collected, and new ones grow in on the spot.
// Nothing happens unseen: the two stones glide to each other's place (and back when that makes no sum), and every sum
// lights up and floats up written out on its own before its stones go. Nothing can be lost: there is no count of
// moves, and after a long look a stone worth moving lights up.
import './trio.css';
import { answered } from '../counted.js';
import { again, fly, hop } from '../../motion.js';
import { lights } from '../../kit/lights.js';
import { boardRoom } from '../gems/room.js';
import { zoomOf } from '../zoom.js';
import { dragOver } from '../hand.js';
import { closed } from '../../storage/learned.js';
import { nearest } from './near.js';
import { GOAL, SIZE, areNeighbours, boardsFor, cellsOf, grown, hintFor, newBoard, onStone, placeOf, readAs, swap, towards, written } from './rules.js';

const STEP = 420; // ms for stones to go and new ones to grow
const GLIDE = 300; // ms for two stones to glide to each other's place
const NEAR = 1600; // ms two stones stay where they make no sum, while the game says what the three there would make
const NAMED = 1500; // ms a sum stays lit and written out before its stones go
const NAMED_MORE = 1100; // the same for every further sum of one swap
const HINT_AFTER = 14000; // ms without a swap before a stone worth moving lights up; as long again, and its neighbour too
const PITCH = 0.92; // from row to row, in stones and gaps: a row lies a little between the stones of the row above (as in scripts/paint-wall.py)
const PUSH = 16; // px a finger moves before a touch is a push towards the neighbour

const ASK = { plus: 'Finde Plus-Aufgaben!', minus: 'Finde Minus-Aufgaben!', times: 'Finde Mal-Aufgaben!', divide: 'Finde Geteilt-Aufgaben!' };
const AT_ONCE = ['', '', 'Zwei Aufgaben auf einmal!', 'Drei Aufgaben auf einmal!'];

export const options = { confirmLeave: true, stands: [{ x: 0.2, y: 0.88, high: 165, sideways: true, under: '.trio .lights' }] };

export function start(stage, { friend, grade, random, say, glad, watch = () => {}, finish, teach }) {
    const boards = boardsFor(grade, closed());
    let index = 0, board = boards[0], values = [], have = 0;
    let chosen = null, locked = false, pushFrom = null;
    let hintTimer = 0, hinted = null, hint = []; // the swap the hint is about, and its stones that are lit so far

    const screen = document.createElement('div');
    screen.className = 'trio';
    screen.innerHTML = `
        <div class="trio-words">
            <p class="trio-ask"></p>
            <p class="trio-rule"></p>
            <p class="trio-count"></p>
        </div>
        <div class="trio-field"><div class="trio-board"></div><p class="trio-sum" aria-live="polite" hidden></p></div>`;
    const $ = (selector) => screen.querySelector(selector);
    const grid = $('.trio-board'), sum = $('.trio-sum');
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const way = lights(boards.length * GOAL, GOAL); // a string for each board
    $('.trio-field').before(way.node);
    const buttons = Array.from({ length: SIZE * SIZE }, (_, cell) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'trio-stone';
        button.dataset.cell = cell;
        button.classList.toggle('between', placeOf(cell).x % 1 > 0); // half a stone further to the right
        return button;
    });
    grid.style.setProperty('--size', SIZE);
    grid.style.setProperty('--pitch', PITCH);
    grid.replaceChildren(...buttons);

    // The stones are as large as the screen allows. The room is measured without the board: what the lines above it
    // leave of the stage.
    function fitBoard() {
        grid.hidden = true;
        const free = stage.clientHeight - screen.offsetHeight - parseFloat(getComputedStyle(screen).rowGap || 0);
        grid.hidden = false;
        const { stone, gap } = boardRoom(SIZE + 0.5, stage.closest('.game').clientWidth, free, 1 + (SIZE - 1) * PITCH);
        grid.style.setProperty('--stone', `${stone}px`);
        grid.style.setProperty('--gap', `${gap}px`);
    }

    const after = (ms, work) => setTimeout(() => { if (screen.isConnected) work(); }, ms);

    function draw(fresh = []) {
        grid.classList.toggle('wide', board.writes === 'log');
        buttons.forEach((button, cell) => {
            button.textContent = onStone(board, values[cell]);
            button.dataset.look = 1 + ((Math.abs(values[cell]) >> 1) % 3); // a number keeps its stone wherever it goes
            button.classList.toggle('chosen', cell === chosen);
            button.classList.remove('gone', 'lit');
            button.classList.toggle('hint', hint.includes(cell));
            button.classList.toggle('fresh', fresh.includes(cell));
        });
        $('.trio-ask').textContent = ASK[readAs(board)];
        $('.trio-rule').textContent = written(board); // what counts on this board, as an example
        $('.trio-count').textContent = `${Math.min(have, GOAL)} von ${GOAL}`;
    }

    // The game explains itself: what counts on this board, and one whole swap that the hand shows on two stones.
    function explain() {
        teach.steps(() => {
            const move = hintFor(values, board, () => 0);
            return [
                { on: $('.trio-rule'), line: 'Drei Steine in einer Reihe sollen eine Aufgabe sein, so wie hier.' },
                ...(move ? [{ on: buttons[move.from], line: 'Schieb einen Stein zu seinem Nachbarn: Die zwei tauschen den Platz.', way: dragOver(buttons[move.from], buttons[move.to]) }] : []),
            ];
        });
    }
    // In the very first game the stone that is picked up is shown where it goes, and after a swap that made nothing the hand shows one that does.
    function showFirstMove() {
        if (!teach.active) return;
        const move = hintFor(values, board, () => 0);
        if (!move) return teach.point(null);
        const second = chosen === move.from || chosen === move.to;
        const [from, to] = (chosen === move.to ? [move.to, move.from] : [move.from, move.to]).map((cell) => buttons[cell]);
        if (second) teach.point(to); else teach.point(from, undefined, dragOver(from, to));
    }

    // After a long look a stone worth moving lights up; after as long again the neighbour it changes places with.
    function waitForHint() {
        clearTimeout(hintTimer);
        if (hint.length > 1) return;
        hintTimer = after(HINT_AFTER, () => {
            if (locked) return;
            hinted ??= hintFor(values, board, random);
            if (!hinted) return;
            hint = hint.length ? [hinted.from, hinted.to] : [hinted.from];
            draw();
            say(hint.length > 1 ? 'Tausche die zwei leuchtenden Steine!' : 'Schau dir den leuchtenden Stein an. Wohin passt er?');
            waitForHint();
        });
    }

    function startBoard(line) {
        board = boards[index];
        values = newBoard(board, random);
        have = 0;
        chosen = null;
        hinted = null;
        hint = [];
        draw(values.map((_, cell) => cell));
        fitBoard();
        say(line);
        explain();
        waitForHint();
    }

    function boardDone() {
        index += 1;
        if (index >= boards.length) return finish(true, `${boards.length * GOAL} Aufgaben gefunden! ${friend.name} freut sich.`);
        startBoard('Super! Jetzt neue Steine.');
    }

    // The sum written out floats up from the middle of its three stones.
    function float(text, cells) {
        const field = sum.parentElement.getBoundingClientRect(), zoom = zoomOf(grid);
        const boxes = cells.map((cell) => buttons[cell].getBoundingClientRect());
        const x = (boxes.reduce((all, box) => all + box.left + box.width / 2, 0) / boxes.length - field.left) / zoom;
        const y = (Math.min(...boxes.map((box) => box.top)) - field.top) / zoom;
        sum.textContent = text;
        sum.hidden = false;
        const half = sum.offsetWidth / 2;
        sum.style.left = `${Math.min(field.width / zoom - half - 2, Math.max(half + 2, x))}px`;
        sum.style.top = `${Math.max(sum.offsetHeight, y)}px`; // above its stones, so their numbers stay readable
        sum.classList.remove('up');
        void sum.offsetWidth;
        sum.classList.add('up');
    }

    // One sum after the other lights up, is written out and goes; a stone two sums share stays until the last of them.
    function play(sums, done, first = true) {
        if (!sums.length) { sum.hidden = true; return done(); }
        const [now, ...rest] = sums;
        for (const cell of now.cells) { buttons[cell].classList.add('lit'); hop(buttons[cell], { high: 5 }); }
        float(written(board, now), now.cells);
        if (have < GOAL) {
            const lamp = index * GOAL + have;
            way.set(lamp, 'lit');
            fly(buttons[now.cells[Math.floor(now.cells.length / 2)]], way.lamp(lamp), { delay: 250 }); // a star takes the sum to its lamp
        }
        have += 1;
        if (have <= GOAL && have % 2 === 0) answered(`math:${board.chapter ?? board.kind}`, true); // two that are found count like one that is reckoned
        $('.trio-count').textContent = `${Math.min(have, GOAL)} von ${GOAL}`;
        after(first ? NAMED : NAMED_MORE, () => {
            for (const cell of now.cells) if (!rest.some((later) => later.cells.includes(cell))) buttons[cell].classList.add('gone');
            after(rest.length ? STEP / 2 : STEP, () => play(rest, done, false));
        });
    }

    // Without `back` the numbers have changed places already: each stone starts where its number came from.
    // back: the ms they stay there before they go back, else nothing. -> ms it takes
    function glide(a, b, back) {
        if (still || !buttons[a].animate) return 0;
        const from = buttons[a].getBoundingClientRect(), to = buttons[b].getBoundingClientRect(), zoom = zoomOf(grid);
        const dx = (to.left - from.left) / zoom, dy = (to.top - from.top) / zoom;
        const time = back ? GLIDE * 2 + back : GLIDE, part = GLIDE / time;
        for (const [button, x, y] of [[buttons[a], dx, dy], [buttons[b], -dx, -dy]]) {
            const there = { transform: `translate(${x}px, ${y}px)` };
            button.classList.add('moving');
            button.animate(back ? [{ transform: 'none' }, { ...there, offset: part }, { ...there, offset: 1 - part }, { transform: 'none' }] : [there, { transform: 'none' }], { duration: time, easing: 'ease-in-out' })
                .finished.finally(() => button.classList.remove('moving'));
        }
        return time;
    }

    function trySwap(a, b) {
        if (locked) return;
        const result = swap(values, board.kind, a, b);
        if (!result) return;
        chosen = null;
        locked = true;
        clearTimeout(hintTimer);
        const goOn = () => {
            locked = false;
            draw();
            showFirstMove();
            waitForHint();
        };
        if (!result.sums.length) {
            draw();
            // there and back: the child sees that the two did change places, and what the three stones there would make
            const near = nearest(result.values, board, [a, b]), marked = (near?.cells ?? []).map((cell) => buttons[cell === a ? b : cell === b ? a : cell]);
            const told = near && `${near.sum}, nicht\u00a0${near.not}.`;
            say(near ? [`${told} Welche drei passen zusammen?`, told] : 'Das ergibt keine Aufgabe. Welche drei passen zusammen?');
            if (teach.active) teach.point(null); // only the three are marked now
            for (const button of marked) button.classList.add('near');
            return after(glide(a, b, near ? NEAR : GLIDE * 0.4) || (near ? NEAR : 0), () => {
                for (const button of marked) button.classList.remove('near');
                again(buttons[a]);
                again(buttons[b]);
                after(STEP, goOn);
            });
        }
        teach.done();
        hinted = null;
        hint = [];
        values = result.values;
        draw();
        glad();
        say(result.sums.length === 1 ? `Ja! ${written(board, result.sums[0])}` : AT_ONCE[result.sums.length] ?? 'So viele Aufgaben auf einmal!');
        after(glide(a, b, false), () => play(result.sums.slice(0, GOAL - have), () => {
            if (have >= GOAL) { locked = false; return boardDone(); }
            const gone = cellsOf(result.sums);
            const next = grown(values, gone, board, random);
            values = next ?? newBoard(board, random);
            draw(next ? gone : values.map((_, cell) => cell));
            if (!next) say('Neue Steine!');
            after(STEP, goOn);
        }));
    }

    function tap(cell) {
        if (locked) return;
        if (chosen == null || !areNeighbours(chosen, cell)) {
            chosen = chosen === cell ? null : cell;
            draw();
            return showFirstMove();
        }
        trySwap(chosen, cell);
    }

    const cellOf = (event) => { const value = event.target.closest?.('.trio-stone')?.dataset.cell; return value == null ? null : Number(value); };
    grid.addEventListener('pointerdown', (event) => { const cell = cellOf(event); pushFrom = cell == null ? null : { cell, x: event.clientX, y: event.clientY }; if (cell != null) watch(event.target.closest('.trio-stone')); }); // the dragon looks at the stone that is touched
    grid.addEventListener('pointermove', (event) => {
        if (!pushFrom || locked) return;
        const dx = event.clientX - pushFrom.x, dy = event.clientY - pushFrom.y;
        if (Math.hypot(dx, dy) < PUSH) return;
        const { cell } = pushFrom;
        pushFrom = null;
        const to = towards(cell, dx, dy);
        if (to != null) { chosen = null; trySwap(cell, to); }
    });
    for (const end of ['pointerup', 'pointercancel', 'pointerleave']) grid.addEventListener(end, () => { pushFrom = null; });
    grid.addEventListener('click', (event) => { const cell = cellOf(event); if (cell != null) tap(cell); });
    // on a keyboard the arrows walk from stone to stone; Enter or the space bar is the tap
    grid.addEventListener('keydown', (event) => {
        const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -SIZE, ArrowDown: SIZE }[event.key], cell = cellOf(event);
        if (!step || cell == null) return;
        const to = cell + step;
        if (to >= 0 && to < values.length && areNeighbours(cell, to)) { buttons[to].focus(); event.preventDefault(); }
    });

    stage.append(screen);
    // The phone is turned: the whole game has a new size. The game's window outlives a round ("Nochmal"), and what
    // watches it would keep this round alive with it: the lamps of this round are watched too, and when they are gone
    // the watching ends, and the wait for a hint with it.
    const sizes = new ResizeObserver(() => {
        if (screen.isConnected) return fitBoard();
        sizes.disconnect();
        clearTimeout(hintTimer);
    });
    sizes.observe(stage.closest('.game') ?? stage);
    sizes.observe(way.node);
    startBoard('Drei Steine, eine Aufgabe!');
}
