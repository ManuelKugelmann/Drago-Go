// "Drachensteine" screen: a board of stones. Tap a stone and then a neighbour (or push a stone towards one)
// to swap them; three stones of one class in a line are collected.
import './gems.css';
import { dragonImage } from '../../dragons/canvas.js';
import { BOARDS, COLLECT, GOALS, NEEDED, SIZE, TRIES, areNeighbours, goalMoves, goalsFor, hintFor, isWon, newCells, reshuffled, swap } from './rules.js';
import { newClasses } from './stones.js';

const STEP = 420; // ms for stones to go and new ones to come
const HINT_AFTER = 14000; // ms without a swap before a stone worth a look lights up
const PUSH = 16; // px a finger moves before a touch is a push towards the neighbour

export function start(stage, { friend, grade, random, say, finish }) {
    let board = 0, turn = 0; // which board of the run, which goal on it
    let made = null, goals = [], cells = [];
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
    grid.style.setProperty('--size', SIZE);
    $('.gems-dragon').append(dragonImage(friend, 64, { growth: friend.growth, mood: 'happy' }));
    const dots = Array.from({ length: BOARDS * GOALS }, () => $('.gems-dots').appendChild(document.createElement('span')));
    const buttons = Array.from({ length: SIZE * SIZE }, (_, cell) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'gems-stone';
        button.dataset.cell = cell;
        return grid.appendChild(button);
    });

    const goalClass = () => made.classes.find((cls) => cls.value === goals[turn]);
    const askText = () => (made.mode === 'words' ? `Sammle ${COLLECT} ${goalClass().name}!` : `Sammle ${COLLECT} Steine, die ${goalClass().name} ergeben!`);
    const after = (ms, work) => setTimeout(() => { if (screen.isConnected) work(); }, ms);

    function draw(fresh = []) {
        buttons.forEach((button, cell) => {
            button.textContent = cells[cell].text;
            button.classList.toggle('long', cells[cell].text.length > 4);
            button.classList.toggle('longer', cells[cell].text.length > 6);
            button.classList.toggle('chosen', cell === chosen);
            button.classList.remove('gone', 'no');
            button.classList.toggle('hint', cell === hinted);
            button.classList.toggle('fresh', fresh.includes(cell));
        });
        $('.gems-ask').textContent = askText();
        $('.gems-count').textContent = `${Math.min(have, COLLECT)} von ${COLLECT} · noch ${tries} ${tries === 1 ? 'Zug' : 'Züge'}`;
    }

    // One hint a goal: after a long pause a stone that can lay a line lights up, until stones move.
    function waitForHint() {
        clearTimeout(hintTimer);
        if (hinted === 'given') return;
        hintTimer = after(HINT_AFTER, () => {
            if (locked || hinted != null) return;
            hinted = hintFor(random, cells, goals[turn]);
            draw();
            say('Schau dir den leuchtenden Stein an. Wohin passt er?');
        });
    }

    function nextGoal(wasReached) {
        dots[board * GOALS + turn].className = wasReached ? 'right' : 'wrong';
        if (wasReached) reached += 1;
        turn += 1;
        if (turn < GOALS) return startGoal(wasReached ? 'Geschafft! Jetzt sammeln wir etwas anderes.' : 'Fast! Jetzt sammeln wir etwas anderes.');
        board += 1;
        turn = 0;
        if (board < BOARDS) return startBoard(`Brett ${board + 1} von ${BOARDS}: neue Steine!`);
        clearTimeout(hintTimer);
        const won = isWon(reached);
        finish(won, won ? `${reached} von ${BOARDS * GOALS} Sammlungen geschafft! ${friend.name} freut sich riesig.`
            : `${reached} von ${BOARDS * GOALS} Sammlungen geschafft. Ab ${NEEDED} freut sich ${friend.name} riesig. Nochmal?`);
    }

    function startGoal(text) {
        have = 0;
        tries = TRIES;
        chosen = null;
        hinted = null;
        const mixed = goalMoves(cells, goals[turn]).length === 0;
        if (mixed) cells = reshuffled(random, cells, made.classes, goals[turn]);
        say(mixed ? `${text} Die Steine mischen sich neu.` : text);
        draw();
        waitForHint();
    }

    function startBoard(text) {
        made = newClasses({ subject: friend.subject, grade, random });
        goals = goalsFor(random, made.classes);
        cells = newCells(random, made.classes, goals[0]);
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
        if (locked || !areNeighbours(a, b)) return;
        chosen = null;
        tries -= 1;
        const goal = goals[turn];
        const result = swap(random, cells, a, b, made.classes, goal);
        locked = true;
        clearTimeout(hintTimer);
        const finishTurn = () => {
            locked = false;
            if (have >= COLLECT) return nextGoal(true);
            if (tries <= 0) return nextGoal(false);
            draw();
            waitForHint();
        };
        if (!result.laid) {
            draw();
            buttons[a].classList.add('no');
            buttons[b].classList.add('no');
            say('Das gibt keine Dreierreihe. Welche drei Steine gehören zusammen?');
            return after(STEP, finishTurn);
        }
        have += result.gained;
        if (hinted != null) hinted = 'given'; // the stones move: the lit stone has done its work
        const laidGoal = result.gained > 0;
        say(laidGoal ? `${result.gained} Steine gesammelt!` : `Eine Reihe – aber wir sammeln gerade ${goalClass().name}.`);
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
        if (chosen == null || !areNeighbours(chosen, cell)) {
            chosen = chosen === cell ? null : cell;
            return draw();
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
        const to = Math.abs(dx) > Math.abs(dy) ? cell + Math.sign(dx) : cell + Math.sign(dy) * SIZE;
        if (to >= 0 && to < SIZE * SIZE && areNeighbours(cell, to)) { chosen = null; trySwap(cell, to); }
    });
    for (const end of ['pointerup', 'pointercancel', 'pointerleave']) grid.addEventListener(end, () => { pushFrom = null; });
    grid.addEventListener('click', (event) => { const cell = cellOf(event); if (cell != null) tap(cell); });

    stage.append(screen);
    startBoard(`Brett 1 von ${BOARDS}. Tausche zwei Steine: Drei, die zusammengehören, kommen in eine Reihe!`);
}
