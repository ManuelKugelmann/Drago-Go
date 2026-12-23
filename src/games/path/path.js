// "Zahlenweg" screen: stepping stones with numbers in a pond, seen from above. The child draws a way from the start
// to the goal by sliding a finger over the stones or tapping them one after the other; a stone already on the way
// takes the way back.
// Nothing happens unseen: a wrong way is named, then rolls back cell by cell; after the last try a right way is
// drawn cell by cell.
import './path.css';
import { fitWords } from '../../fit-words.js';
import { again, arrive, count as countTo, fly, land, right } from '../../motion.js';
import { pause } from '../../pause.js';
import { BOARDS, GOAL_LINE, TRIES, drawnOut, isRight, isWon, lostLine, newRound, step, stepKind, takenBack, totalOf, triesLine, whyWrong } from './rules.js';

const PAUSE = 1500; // ms to look at a checked way
const BACK = 110; // ms a cell when a wrong way rolls back
const DRAWN = 280; // ms a cell when a right way is shown
const SHOWN = 5000; // ms to look at the way shown; a tap goes on earlier

const PAW = '<svg viewBox="0 0 20 20" aria-hidden="true"><ellipse cx="10" cy="13.5" rx="5.2" ry="4.5"/><circle cx="3.6" cy="8.4" r="2"/><circle cx="7.8" cy="4.6" r="2.1"/><circle cx="12.2" cy="4.6" r="2.1"/><circle cx="16.4" cy="8.4" r="2"/></svg>';

export const options = { grows: true };

export function start(stage, { friend, grade, random, say, glad, watch, finish, teach }) {
    const round = newRound({ grade, random });
    let current = 0, found = 0, tries = 0, way = [0], locked = false, drawing = false;
    let missed = false; // the line under the board says why the last way was wrong, until the next step
    let jumped = false; // the line above says "Nur zum Nachbarfeld!", until the next step

    const screen = document.createElement('div');
    screen.className = 'path';
    screen.innerHTML = `
        <div class="path-dots" aria-hidden="true"></div>
        <p class="path-ask"></p>
        <p class="path-now"><span class="path-count"><b></b><i></i></span><span class="path-sum"><span>Jetzt: <b></b></span><span>·</span><span>Du brauchst: <i></i></span></span></p>
        <div class="path-board"><svg class="path-line" aria-hidden="true"><polyline fill="none"/></svg></div>
        <p class="path-why" aria-live="polite"></p>
        <div class="path-foot">
            <span class="path-tries" role="img">${PAW.repeat(TRIES)}</span>
            <button type="button" class="secondary path-again">Von vorn</button>
        </div>`;
    const $ = (selector) => screen.querySelector(selector);
    const dots = Array.from({ length: BOARDS }, () => $('.path-dots').appendChild(document.createElement('span')));
    const grid = $('.path-board'), line = $('.path-line'), why = $('.path-why');
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let cells = [];
    // the line under the stones has a fixed height: what is too long for it is written smaller
    const tell = (text) => { why.textContent = text; fitWords(why); };

    function draw() {
        const board = round[current];
        if (way.length > 1) teach.point(null); // the first step is taken: the ring has done its work
        cells.forEach((cell, index) => {
            cell.classList.toggle('on', way.includes(index));
            cell.classList.toggle('head', way.at(-1) === index);
        });
        line.querySelector('polyline').setAttribute('points', way.map((cell) => `${(cell % board.size) + 0.5},${Math.floor(cell / board.size) + 0.5}`).join(' '));
        // the number counts to its new value; the words around it stand
        const sums = board.mode !== 'multiples', now = $(sums ? '.path-sum' : '.path-count');
        $('.path-sum').hidden = !sums;
        $('.path-count').hidden = sums;
        now.querySelector('i').textContent = sums ? board.target : way.length === 1 ? 'Stein' : 'Steine';
        countTo(now.querySelector('b'), sums ? totalOf(board, way) : way.length, { ms: 300 });
    }

    function drawTries() {
        [...$('.path-tries').children].forEach((paw, index) => paw.classList.toggle('used', index >= TRIES - tries));
        $('.path-tries').setAttribute('aria-label', triesLine(TRIES - tries));
    }

    const count = () => `Weg ${current + 1} von ${BOARDS}`;

    function show() {
        const board = round[current];
        tries = 0;
        missed = jumped = false;
        way = [board.start];
        grid.style.setProperty('--size', board.size);
        $('.path-now').style.setProperty('--digits', String(board.target ?? board.cells.length).length);
        line.setAttribute('viewBox', `0 0 ${board.size} ${board.size}`);
        cells = board.cells.map((cell, index) => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'path-cell';
            button.dataset.cell = index;
            button.dataset.step = stepKind(index, board.size);
            button.textContent = cell.text;

            if (index === board.goal) { button.classList.add('goal'); button.setAttribute('aria-label', `${cell.text}, Ziel`); }
            return button;
        });
        grid.replaceChildren(line, ...cells);
        arrive(cells, board.size);
        $('.path-ask').textContent = board.prompt;
        const first = current === 0;
        say(first ? `${count()}. ${GOAL_LINE}` : count());
        // the first time the teaching line covers the other one, so the goal stands here as well
        tell(first ? `Bei den Seerosen wird dein Weg geprüft.${teach.active ? ` ${GOAL_LINE}` : ''}` : '');
        teach.point(cells[board.start], 'Zieh mit dem Finger von Stein zu Stein, bis zum Stein mit den Seerosen.');
        draw();
        drawTries();
    }

    const after = (ms, work) => setTimeout(() => { if (screen.isConnected) work(); }, ms); // the game may be closed meanwhile

    // Shows one way after the other, then goes on.
    function play(ways, ms, done) {
        const [first, ...rest] = still ? ways.slice(-1) : ways;
        if (!first) return done();
        way = first;
        draw();
        after(still ? 0 : ms, () => play(still ? [] : rest, ms, done));
    }

    function unlock() {
        locked = false;
        screen.classList.remove('right', 'wrong', 'shown');
    }

    function next() {
        unlock();
        current += 1;
        if (current < BOARDS) return show();
        const won = isWon(found);
        finish(won, won ? undefined : lostLine(found, friend.name));
    }

    function showSolution() {
        screen.classList.replace('wrong', 'shown');
        tell(''); // the reason was about the child's own way, not about this one
        say('Schau: So geht ein Weg.');
        play(drawnOut(round[current].solution), DRAWN, () => {
            say('Tippe, dann geht es weiter.');
            pause(screen, SHOWN, next);
        });
    }

    function check() {
        const board = round[current];
        locked = true;
        drawing = false;
        if (isRight(board, way)) {
            found += 1;
            dots[current].className = 'right';
            screen.classList.add('right');
            teach.done();
            // the stones of the way hop one after the other, the last one throws sparks and a star to the row of ways
            way.forEach((cell, index) => (index < way.length - 1 ? land : right)(cells[cell], { delay: Math.min(index * 60, 420) }));
            fly(cells[way.at(-1)], dots[current], { delay: Math.min(way.length * 60, 420) + 150 });
            glad();
            say('Richtig! Der Weg passt.');
            return after(PAUSE, next);
        }
        tries += 1;
        drawTries();
        const { line: reason, cell } = whyWrong(board, way);
        tell(reason);
        if (cell != null) cells[cell].classList.add('off');
        again(cells[cell ?? way.at(-1)]);
        missed = true;
        screen.classList.add('wrong');
        const last = tries >= TRIES;
        if (last) dots[current].className = 'wrong';
        say(last ? 'Fast! Gleich siehst du einen Weg.' : 'Fast! Probier einen anderen Weg!');
        after(PAUSE, () => play(takenBack(way), BACK, last ? showSolution : unlock));
    }

    // The child goes on: what was said about the last way or the last tap has done its work.
    function clearLines() {
        if (missed) {
            tell('');
            grid.querySelector('.off')?.classList.remove('off');
        }
        if (missed || jumped) say(count());
        missed = jumped = false;
    }

    // tapped: the cell was touched on its own, not passed while sliding
    function reach(cell, tapped) {
        if (locked || cell == null) return;
        const before = way;
        way = step(way, cell, round[current].size);
        if (way === before) {
            if (tapped) { jumped = true; say('Nur zum Nachbarstein!'); }
            return;
        }
        if (way.length !== before.length) clearLines();
        draw();
        if (way.length > before.length) { land(cells[cell]); watch(cells[cell]); }
        if (way.at(-1) === round[current].goal) check();
    }
    const cellAt = (event) => document.elementFromPoint(event.clientX, event.clientY)?.closest?.('.path-cell')?.dataset.cell;
    const numberOf = (value) => (value == null ? null : Number(value));

    grid.addEventListener('pointerdown', (event) => { drawing = true; reach(numberOf(cellAt(event)), true); });
    grid.addEventListener('pointermove', (event) => { if (drawing) reach(numberOf(cellAt(event))); });
    for (const end of ['pointerup', 'pointercancel', 'pointerleave']) grid.addEventListener(end, () => { drawing = false; });
    // keyboard and switch access: a pressed cell is a step as well (a tap was already taken by pointerdown)
    grid.addEventListener('click', (event) => reach(numberOf(event.target.closest('.path-cell')?.dataset.cell), true));
    $('.path-again').addEventListener('click', () => { if (!locked) { way = [round[current].start]; draw(); } });

    stage.append(screen);
    show();
}
