// "Zahlenweg" screen: stepping stones with numbers, lying in a pond as they please, seen from above. The child draws a way from the start
// to the goal by sliding a finger over the stones or tapping them one after the other; a stone already on the way
// takes the way back.
// Nothing happens unseen: a wrong way is named, then rolls back cell by cell; after the last try a right way is
// drawn cell by cell.
import './path.css';
import { LEG } from '../../data/legs.js';
import { answered as counted } from '../counted.js';
import { fitWords } from '../../fit-words.js';
import { lights } from '../../kit/lights.js';
import { reply } from '../../kit/reply.js';
import { again, arrive, count as countTo, fly, land, right } from '../../motion.js';
import { pause } from '../../pause.js';
import { dragOver } from '../hand.js';
import { BOARDS, COUNTED, GOAL_LINE, TRIES, drawnOut, fitsOn, isNextTo, isRight, isWon, lostLine, newRound, step, takenBack, tooMuchLine, totalOf, triesLine, whyWrong } from './rules.js';
import { closed } from '../../storage/learned.js';
import { whole } from '../../tasks/notation.js';
import { reachOf } from '../../tasks/reach.js';

const PAUSE = 1500; // ms to look at a checked way
const BACK = 110; // ms a cell when a wrong way rolls back
const DRAWN = 280; // ms a cell when a right way is shown
const SHOWN = 5000; // ms to look at the way shown; a tap goes on earlier

export const options = { water: true };

export function start(stage, { friend, grade, random, say, glad, watch, finish, teach, leg = false }) {
    const many = leg ? 1 : BOARDS; // as a leg of a way it is one board: found, the way goes on
    const round = newRound({ grade, random, many, most: reachOf(grade, closed()).most, closed: closed() }); // class 1 stays within the numbers it has had
    let current = 0, found = 0, tries = 0, way = [0], locked = false, drawing = false;
    let missed = false; // the line under the board says why the last way was wrong, until the next step
    let jumped = false; // the line above says "Nur zum Nachbarfeld!", until the next step

    const screen = document.createElement('div');
    screen.className = 'path';
    screen.innerHTML = `
        <span class="path-dots" role="img"></span>
        <div class="path-goal sheet">
            <p class="path-ask"></p>
            <p class="path-now"><span class="path-count"><b></b><i></i></span><span class="path-sum"><span>Jetzt: <b></b></span><span>·</span><span>Du brauchst: <i></i></span></span></p>
        </div>
        <div class="path-board"><svg class="path-line" aria-hidden="true"><path class="path-next" fill="none"/><polyline fill="none"/></svg></div>
        <p class="path-why sheet" aria-live="polite"></p>
        <button type="button" class="secondary path-again act">Von vorn</button>`;
    const $ = (selector) => screen.querySelector(selector);
    const tried = lights(many * TRIES, TRIES); // a string for every board, a lamp for every try
    $('.path-dots').append(tried.node);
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
        const { stones, near } = board.pond, head = way.at(-1);
        line.querySelector('polyline').setAttribute('points', way.map((cell) => stones[cell].join()).join(' '));
        // where the next step can go: a few lights on the water
        line.querySelector('path').setAttribute('d', head === board.goal ? '' : near[head].filter((cell) => !way.includes(cell) && fitsOn(board, way, cell)).map((cell) => `M${stones[head]}L${stones[cell]}`).join(''));
        // the number counts to its new value; the words around it stand
        const sums = board.target !== null, now = $(sums ? '.path-sum' : '.path-count');
        $('.path-sum').hidden = !sums;
        $('.path-count').hidden = sums;
        now.querySelector('i').textContent = sums ? whole(board.target) : way.length === 1 ? 'Stein' : 'Steine';
        const total = sums ? totalOf(board, way) : way.length;
        if (board.mode === 'below') now.querySelector('b').textContent = whole(total); // with its sign: a number below 0 does not count up
        else countTo(now.querySelector('b'), total, { ms: 300 });
    }

    const count = () => (leg ? LEG.path : `Weg ${current + 1} von ${BOARDS}`);

    // the ring is on the lamp of the try that is on now; what the lamps show is said in words as well
    function drawTries() {
        tried.now(tries < TRIES ? current * TRIES + tries : -1);
        $('.path-dots').setAttribute('aria-label', `${count()}. ${triesLine(TRIES - tries)}`);
    }

    function show() {
        const board = round[current];
        tries = 0;
        missed = jumped = false;
        way = [board.start];
        const { stones, box, looks } = board.pond;
        grid.style.setProperty('--box', box);
        $('.path-now').style.setProperty('--digits', Math.max(String(board.target ?? board.cells.length).length, board.mode === 'below' ? 3 : 0)); // below 0 the sum on the way has a sign and two digits
        line.setAttribute('viewBox', `0 0 ${box} ${box}`);
        cells = board.cells.map((cell, index) => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'path-cell';
            button.dataset.cell = index;
            button.dataset.step = looks[index];
            ['--x', '--y'].forEach((axis, n) => button.style.setProperty(axis, stones[index][n]));
            button.textContent = cell.text;
            if (index === board.goal) { button.classList.add('goal'); button.setAttribute('aria-label', `${cell.text}, Ziel`); }
            return button;
        });
        grid.replaceChildren(line, ...cells);
        arrive(cells, Math.round(box));
        $('.path-ask').textContent = board.prompt;
        fitWords($('.path-ask'));
        const first = current === 0;
        say(first && !leg ? `${count()}. ${GOAL_LINE}` : count());
        tell(first && !teach.active ? 'Bei den Seerosen wird dein Weg geprüft.' : '');
        teach.steps(() => [
            { on: $('.path-goal'), line: 'Auf dem Zettel steht, was dein Weg ergeben soll.' },
            { on: cells[board.start], line: 'Zieh von Stein zu Stein, immer zu einem Nachbarn.', way: dragOver(...board.solution.slice(0, 3).map((cell) => cells[cell])) },
            { on: cells[board.goal], line: 'Bei den Seerosen wird dein Weg geprüft.' },
        ]);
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
        if (current < many) return show();
        const won = isWon(found, leg ? many : undefined);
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
            if (tries < COUNTED) counted(board.chapter, true); // found at the first or second go: a lamp's worth in the exercise book
            for (let lamp = tries; lamp < TRIES; lamp += 1) tried.set(current * TRIES + lamp, 'lit'); // found: the rest of the string shines
            tried.now(-1);
            screen.classList.add('right');
            teach.done();
            // the stones of the way hop one after the other, the last one throws sparks and a star to the row of ways
            way.forEach((cell, index) => (index < way.length - 1 ? land : right)(cells[cell], { delay: Math.min(index * 60, 420) }));
            fly(cells[way.at(-1)], tried.lamp(current * TRIES + tries), { delay: Math.min(way.length * 60, 420) + 150 });
            glad();
            say('Richtig! Der Weg passt.');
            return after(PAUSE, next);
        }
        tried.set(current * TRIES + tries, 'low');
        if (!tries) counted(board.chapter, false); // the first way that does not fit: the dragons ask that chapter next
        tries += 1;
        drawTries();
        const { line: reason, cell } = whyWrong(board, way);
        tell(reason);
        if (cell != null) cells[cell].classList.add('off');
        again(cells[cell ?? way.at(-1)]);
        missed = true;
        screen.classList.add('wrong');
        const last = tries >= TRIES;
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
        const board = round[current];
        way = step(way, cell, board.pond, board);
        if (way === before) {
            if (tapped) { jumped = true; say(isNextTo(way.at(-1), cell, board.pond) ? tooMuchLine(board.most) : 'Nur zum Nachbarstein!'); }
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
    reply($('.path-again'));
    $('.path-again').addEventListener('click', () => { if (!locked) { way = [round[current].start]; draw(); } });

    stage.append(screen);
    show();
}
