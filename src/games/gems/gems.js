// "Drachensteine" screen: a board of stones. Tap a stone and then a neighbour (or push a stone towards one)
// to swap them; three stones of one class in a line are collected.
import './gems.css';
import { dragonImage } from '../../dragons/canvas.js';
import { BOARDS, COLLECT, GOALS, NEEDED, TRIES, areNeighbours, goalMoves, goalsFor, hintFor, isCalm, isWon, newCells, reshuffled, swap } from './rules.js';
import { measureStones } from './fit.js';
import { fitted, newBoard } from './stones.js';

const STEP = 420; // ms for stones to go and new ones to come
const HINT_AFTER = 14000; // ms without a swap before a stone worth a look lights up
const PUSH = 16; // px a finger moves before a touch is a push towards the neighbour

export const options = { ownDragon: true, confirmLeave: true };

export function start(stage, { friend, grade, random, say, finish, teach }) {
    let index = 0, turn = 0; // which board of the run, which goal on it
    let board = null, goals = [], cells = [], buttons = [];
    let have = 0, tries = TRIES, reached = 0;
    let chosen = null, locked = false, hintTimer = 0, pushFrom = null;
    let hinted = null; // the stone that lit up for this goal; every goal gives one hint

    const screen = document.createElement('div');
    screen.className = 'gems';
    screen.innerHTML = `
        <div class="gems-top">
            <span class="gems-dragon"></span>
            <div class="gems-goal"><p class="gems-ask"></p><p class="gems-count"></p></div>
        </div>
        <div class="gems-dots" aria-hidden="true"></div>
        <div class="gems-board"></div>`;
    const $ = (selector) => screen.querySelector(selector);
    const grid = $('.gems-board');
    $('.gems-dragon').append(dragonImage(friend, 64, { growth: friend.growth, mood: 'happy' }));
    const dots = Array.from({ length: BOARDS * GOALS }, () => $('.gems-dots').appendChild(document.createElement('span')));
    function layStones() {
        grid.style.setProperty('--size', board.size);
        grid.dataset.mode = board.mode;
        grid.dataset.size = board.size;
        buttons = Array.from({ length: board.size * board.size }, (_, cell) => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'gems-stone';
            button.dataset.cell = cell;
            return button;
        });
        grid.replaceChildren(...buttons);
    }

    // how the goal is called: the number, the number as a word in the dragon's language, or the kind of word
    const nameOf = (goal) => board.classes.find((cls) => cls.value === goal)?.name ?? goal;
    const ASK = {
        words: (goal) => `Sammle ${COLLECT} ${goal}!`,
        numbers: (goal) => `Sammle ${COLLECT} Steine, die ${nameOf(goal)} ergeben!`,
        sums: (goal) => `Lege drei Steine in eine Reihe, die zusammen ${goal} ergeben!`,
    };
    const WRONG = {
        words: 'Das gibt keine Dreierreihe. Welche drei Steine gehören zusammen?',
        numbers: 'Das gibt keine Dreierreihe. Welche drei Steine gehören zusammen?',
        sums: 'Das passt noch nicht. Welche drei Steine ergeben zusammen die Zahl?',
    };
    const after = (ms, work) => setTimeout(() => { if (screen.isConnected) work(); }, ms);

    function draw(fresh = []) {
        buttons.forEach((button, cell) => {
            button.textContent = cells[cell].text;
            button.classList.toggle('chosen', cell === chosen);
            button.classList.remove('gone', 'no');
            button.classList.toggle('hint', cell === hinted);
            button.classList.toggle('fresh', fresh.includes(cell));
        });
        $('.gems-ask').textContent = ASK[board.mode](goals[turn]);
        $('.gems-count').textContent = `${Math.min(have, COLLECT)} von ${COLLECT} · noch ${tries} ${tries === 1 ? 'Zug' : 'Züge'}`;
    }

    // One hint a goal: after a long pause a stone that can lay a line lights up, until stones move.
    // The very first game shows one whole move: a ring on a stone, then on the neighbour it changes places with.
    // withLine: also say what to do (not right after the game said how a swap went).
    function showFirstMove(withLine = true) {
        if (!teach.active) return;
        const move = goalMoves(cells, board, goals[turn])[0];
        if (!move) return teach.point(null);
        const second = chosen === move.a || chosen === move.b;
        const line = second ? 'Jetzt tippe den Stein daneben an. Die zwei tauschen den Platz!' : 'Tippe den Stein mit dem Ring an.';
        teach.point(buttons[!second ? move.a : chosen === move.a ? move.b : move.a], withLine ? line : undefined);
    }

    function waitForHint() {
        clearTimeout(hintTimer);
        if (hinted === 'given') return;
        hintTimer = after(HINT_AFTER, () => {
            if (locked || hinted != null) return;
            hinted = hintFor(random, cells, board, goals[turn]);
            draw();
            say('Schau dir den leuchtenden Stein an. Wohin passt er?');
        });
    }

    function nextGoal(wasReached) {
        dots[index * GOALS + turn].className = wasReached ? 'right' : 'wrong';
        if (wasReached) reached += 1;
        turn += 1;
        if (turn < GOALS) return startGoal(wasReached ? 'Geschafft! Jetzt sammeln wir etwas anderes.' : 'Fast! Jetzt sammeln wir etwas anderes.');
        index += 1;
        turn = 0;
        if (index < BOARDS) return startBoard(`Brett ${index + 1} von ${BOARDS}: neue Steine!`);
        clearTimeout(hintTimer);
        const won = isWon(reached);
        finish(won, won ? `Du hast ${reached} von ${BOARDS * GOALS} Mal genug Steine gesammelt! ${friend.name} freut sich riesig.`
            : `Du hast ${reached} von ${BOARDS * GOALS} Mal genug Steine gesammelt. Ab ${NEEDED} Mal freut sich ${friend.name} riesig. Nochmal?`);
    }

    function startGoal(text) {
        have = 0;
        tries = TRIES;
        chosen = null;
        hinted = null;
        const mixed = !isCalm(cells, board, goals[turn]);
        if (mixed) cells = reshuffled(random, cells, board, goals[turn]);
        say(mixed ? `${text} Die Steine mischen sich neu.` : text);
        draw();
        showFirstMove();
        waitForHint();
    }

    function startBoard(text) {
        board = newBoard({ subject: friend.subject, grade, random, index });
        layStones();
        // the writing of this board in one size that fits every stone; what fits at no size stays away
        grid.style.removeProperty('--stone-size');
        const measure = measureStones(buttons[0]);
        board = fitted(board, measure.fits);
        const size = measure.size(board);
        if (size) grid.style.setProperty('--stone-size', `${size}px`);
        goals = goalsFor(random, board);
        cells = newCells(random, board, goals[0]);
        startGoal(text);
    }

    // Shows the steps of a swap one after the other: stones go, the others fall, new ones come.
    function play(steps, done) {
        const [step, ...rest] = steps;
        if (!step) return done();
        for (const cell of step.cleared) buttons[cell].classList.add('gone');
        after(STEP, () => {
            const before = cells;
            cells = step.cells;
            draw(cells.map((stone, cell) => (stone !== before[cell] ? cell : -1)).filter((cell) => cell >= 0));
            after(STEP, () => play(rest, done));
        });
    }

    function trySwap(a, b) {
        if (locked || !areNeighbours(a, b, board.size)) return;
        chosen = null;
        tries -= 1;
        const goal = goals[turn];
        const result = swap(random, cells, a, b, board, goal);
        locked = true;
        clearTimeout(hintTimer);
        const finishTurn = () => {
            locked = false;
            if (have >= COLLECT) return nextGoal(true);
            if (tries <= 0) return nextGoal(false);
            draw();
            showFirstMove(false);
            waitForHint();
        };
        if (!result.laid) {
            draw();
            buttons[a].classList.add('no');
            buttons[b].classList.add('no');
            say(WRONG[board.mode]);
            return after(STEP, finishTurn);
        }
        have += result.gained;
        if (hinted != null) hinted = 'given'; // the stones move: the lit stone has done its work
        const laidGoal = result.gained > 0;
        if (laidGoal) teach.done();
        say(laidGoal ? `${result.gained} Steine gesammelt!` : `Eine Reihe – aber wir sammeln gerade ${nameOf(goal)}.`);
        if (laidGoal) { $('.gems-dragon').classList.remove('glad'); void $('.gems-dragon').offsetWidth; $('.gems-dragon').classList.add('glad'); }
        // the two stones change places, then the lines go
        [cells[a], cells[b]] = [cells[b], cells[a]];
        draw();
        play(result.steps, () => {
            cells = result.cells;
            if (result.mixed && have < COLLECT && tries > 0) say('Die Steine mischen sich neu.');
            finishTurn();
        });
    }

    function tap(cell) {
        if (locked) return;
        if (chosen == null || !areNeighbours(chosen, cell, board.size)) {
            chosen = chosen === cell ? null : cell;
            draw();
            return showFirstMove();
        }
        trySwap(chosen, cell);
    }

    const cellOf = (event) => { const value = event.target.closest?.('.gems-stone')?.dataset.cell; return value == null ? null : Number(value); };
    grid.addEventListener('pointerdown', (event) => { const cell = cellOf(event); pushFrom = cell == null ? null : { cell, x: event.clientX, y: event.clientY }; });
    grid.addEventListener('pointermove', (event) => {
        if (!pushFrom || locked) return;
        const dx = event.clientX - pushFrom.x, dy = event.clientY - pushFrom.y;
        if (Math.hypot(dx, dy) < PUSH) return;
        const { cell } = pushFrom;
        pushFrom = null;
        const to = Math.abs(dx) > Math.abs(dy) ? cell + Math.sign(dx) : cell + Math.sign(dy) * board.size;
        if (to >= 0 && to < cells.length && areNeighbours(cell, to, board.size)) { chosen = null; trySwap(cell, to); }
    });
    for (const end of ['pointerup', 'pointercancel', 'pointerleave']) grid.addEventListener(end, () => { pushFrom = null; });
    grid.addEventListener('click', (event) => { const cell = cellOf(event); if (cell != null) tap(cell); });

    stage.append(screen);
    startBoard(`Brett 1 von ${BOARDS}. Tausche zwei Steine: Drei, die zusammengehören, kommen in eine Reihe!`);
}
