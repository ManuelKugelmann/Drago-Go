// "Zahlenweg" screen: a board of number cells. The child draws a way from the start to the goal by sliding a
// finger over the cells or tapping them one after the other; a cell already on the way takes the way back.
import './path.css';
import { BOARDS, NEEDED, TRIES, isRight, isWon, newRound, step, totalOf } from './rules.js';

const PAUSE = 1500; // ms to look at a checked way

export function start(stage, { friend, grade, random, say, finish, teach }) {
    const round = newRound({ grade, random });
    let current = 0, found = 0, tries = 0, way = [0], locked = false, drawing = false;

    const screen = document.createElement('div');
    screen.className = 'path';
    screen.innerHTML = `
        <div class="path-dots" aria-hidden="true"></div>
        <p class="path-ask"></p>
        <p class="path-now"></p>
        <div class="path-board"><svg class="path-line" aria-hidden="true"><polyline fill="none"/></svg></div>
        <button type="button" class="secondary path-again">Von vorn</button>`;
    const $ = (selector) => screen.querySelector(selector);
    const dots = Array.from({ length: BOARDS }, () => $('.path-dots').appendChild(document.createElement('span')));
    const grid = $('.path-board'), line = $('.path-line');
    let cells = [];

    function draw(shown = way) {
        const board = round[current];
        if (shown.length > 1) teach.point(null); // the first step is taken: the ring has done its work
        cells.forEach((cell, index) => {
            cell.classList.toggle('on', shown.includes(index));
            cell.classList.toggle('head', shown.at(-1) === index);
        });
        line.querySelector('polyline').setAttribute('points', shown.map((cell) => `${(cell % board.size) + 0.5},${Math.floor(cell / board.size) + 0.5}`).join(' '));
        $('.path-now').textContent = board.mode === 'multiples' ? `${shown.length} Felder` : `Jetzt: ${totalOf(board, shown)} · Du brauchst: ${board.target}`;
    }

    function show() {
        const board = round[current];
        tries = 0;
        way = [board.start];
        grid.style.setProperty('--size', board.size);
        line.setAttribute('viewBox', `0 0 ${board.size} ${board.size}`);
        cells = board.cells.map((cell, index) => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'path-cell';
            button.dataset.cell = index;
            button.textContent = cell.text;
            if (index === board.start) button.classList.add('start');
            if (index === board.goal) button.classList.add('goal');
            return button;
        });
        grid.replaceChildren(line, ...cells);
        $('.path-ask').textContent = board.prompt;
        say(`Weg ${current + 1} von ${BOARDS}`);
        teach.point(cells[board.start], 'Zieh mit dem Finger von Zahl zu Zahl, vom gelben bis zum grünen Feld.');
        draw();
    }

    function after(work) {
        locked = true;
        setTimeout(() => {
            if (!screen.isConnected) return; // the game was closed during the pause
            locked = false;
            screen.classList.remove('right', 'wrong', 'shown');
            work();
        }, PAUSE);
    }

    function next(wasFound) {
        if (wasFound) found += 1;
        dots[current].className = wasFound ? 'right' : 'wrong';
        after(() => {
            current += 1;
            if (current < BOARDS) return show();
            const won = isWon(found);
            finish(won, won ? undefined : `${found} von ${BOARDS} Wegen gefunden. Ab ${NEEDED} freut sich ${friend.name}. Nochmal?`);
        });
    }

    function check() {
        const board = round[current];
        if (isRight(board, way)) {
            screen.classList.add('right');
            teach.done();
            say('Richtig! Der Weg passt.');
            return next(true);
        }
        tries += 1;
        const why = board.mode === 'multiples' ? `Da war eine Zahl dabei, die nicht in die ${board.factor}er-Reihe gehört.` : `Das sind ${totalOf(board, way)}, nicht ${board.target}.`;
        if (tries >= TRIES) {
            screen.classList.add('shown');
            say(`${why} Schau: So geht ein Weg.`);
            way = board.solution;
            draw();
            return next(false);
        }
        screen.classList.add('wrong');
        say(`${why} Probier einen anderen Weg!`);
        after(() => { way = [board.start]; draw(); }); // the way springs back
    }

    function reach(cell) {
        if (locked || cell == null) return;
        const before = way;
        way = step(way, cell, round[current].size);
        if (way === before) return;
        draw();
        if (way.at(-1) === round[current].goal) check();
    }
    const cellAt = (event) => document.elementFromPoint(event.clientX, event.clientY)?.closest?.('.path-cell')?.dataset.cell;
    const numberOf = (value) => (value == null ? null : Number(value));

    grid.addEventListener('pointerdown', (event) => { drawing = true; reach(numberOf(cellAt(event))); });
    grid.addEventListener('pointermove', (event) => { if (drawing) reach(numberOf(cellAt(event))); });
    for (const end of ['pointerup', 'pointercancel', 'pointerleave']) grid.addEventListener(end, () => { drawing = false; });
    // keyboard and switch access: a pressed cell is a step as well (a tap was already taken by pointerdown)
    grid.addEventListener('click', (event) => reach(numberOf(event.target.closest('.path-cell')?.dataset.cell)));
    $('.path-again').addEventListener('click', () => { if (!locked) { way = [round[current].start]; draw(); } });

    stage.append(screen);
    show();
}
