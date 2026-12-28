// "Drachensteine" screen: a board of stones. Tap a stone and then a neighbour (or push a stone towards one)
// to swap them; three or more stones of one class in a row or a column are collected.
// Nothing happens unseen: the two stones glide to each other's place (and back when that lays no line), and
// every group of stones lights up and is named on its own before it goes. The rule of the board stands above it
// all the time.
import '../../kit/weighed.css';
import './gems.css';
import { emit } from '../../events.js';
import { again, fly, hop } from '../../motion.js';
import { BOARDS, COLLECT, GOALS, NEEDED, TRIES, areNeighbours, goalMoves, goalsFor, hintFor, isCalm, isWon, newCells, reshuffled, swap } from './rules.js';
import { lights } from '../../kit/lights.js';
import { measureStones } from './fit.js';
import { boardRoom } from './room.js';
import { placeOf, roomOf } from './arches.js';
import { nameOfLines, nameOf as named } from './named.js';
import { dragOver } from '../hand.js';
import { zoomOf } from '../zoom.js';
import { boardOrder, fitted, newBoard, slabOf } from './stones.js';
import { closed } from '../../storage/learned.js';

const STEP = 420; // ms for stones to go and new ones to come
const GLIDE = 300; // ms for two stones to glide to each other's place
const NAMED = 1600; // ms a line stays lit, with what it is written above the board, before it goes
const NAMED_MORE = 1100; // the same for every further group, and for lines of stones that met while falling
const HINT_AFTER = 14000; // ms without a swap before a stone worth a look lights up
const PUSH = 16; // px a finger moves before a touch is a push towards the neighbour

export const options = { confirmLeave: true };

export function start(stage, { friend, grade, random, fresh, say, glad, finish, teach }) {
    let index = 0, turn = 0; // which board of the run, which goal on it
    const order = boardOrder(random, fresh, teach.active); // which of the grade's boards comes when
    let board = null, goals = [], cells = [], buttons = [];
    const FEW_TRIES = 3; // the tries are only shown once so few are left: before that nobody needs to count them
    let have = 0, tries = TRIES, reached = 0;
    let chosen = null, locked = false, hintTimer = 0, pushFrom = null;
    let hinted = null; // the stone that lit up for this goal; every goal gives one hint
    // The number to reach is said once: with the first goal whose line is not covered by a first play's and has room
    // for it (on a short phone the line holds two rows).
    let goalTold = false;

    const screen = document.createElement('div');
    screen.className = 'gems';
    screen.innerHTML = `
        <div class="gems-goal sheet weighed"><p class="gems-ask"></p><p class="gems-count"><span class="gems-hollows" role="img">${'<i></i>'.repeat(COLLECT)}</span><span class="gems-tries"></span></p><p class="gems-why" aria-live="polite"></p></div>
        <div class="gems-board"></div>`;
    const $ = (selector) => screen.querySelector(selector);
    const grid = $('.gems-board'), why = $('.gems-why'), hollows = [...$('.gems-hollows').children]; // every stone that counts lies in one of them
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const way = lights(BOARDS * GOALS, GOALS); // a string for each board
    grid.before(way.node);
    // The stones are as large as the screen allows (room.js). The room is measured without the board: what the
    // lines above it leave of the stage.
    function fitBoard() {
        if (!board || !screen.isConnected) return;
        grid.hidden = true;
        const free = stage.clientHeight - screen.offsetHeight - parseFloat(getComputedStyle(screen).rowGap || 0);
        grid.hidden = false;
        const { wide, high } = roomOf(board.size), { stone, gap } = boardRoom(wide, stage.closest('.game').clientWidth, free, high);
        grid.style.setProperty('--stone', `${stone}px`);
        grid.style.setProperty('--gap', `${gap}px`);
    }
    function layStones() {
        const { wide, high } = roomOf(board.size);
        for (const [name, value] of Object.entries({ size: board.size, wide, high })) grid.style.setProperty(`--${name}`, value);
        grid.dataset.mode = board.mode;
        grid.dataset.size = board.size;
        screen.dataset.gem = index % 3; // every board of a run hides dragon stones of its own colour
        buttons = Array.from({ length: board.size * board.size }, (_, cell) => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'gems-stone';
            button.dataset.cell = cell;
            const { x, y, tilt } = placeOf(cell, board.size);
            button.style.cssText = `--x:${x.toFixed(3)};--y:${y.toFixed(3)};--tilt:${tilt.toFixed(1)}deg`;
            return button;
        });
        grid.replaceChildren(...buttons);
        fitBoard();
    }

    // how the goal is called: the number, the number as a word in the dragon's language, or the kind of word
    const nameOf = (goal) => named(board, goal);
    const ASK = {
        words: (goal) => (board.by === 'article' ? `Sammle ${COLLECT} Wörter mit „${goal}“!` : `Sammle ${COLLECT} ${goal}!`),
        numbers: (goal) => `Sammle ${COLLECT} Steine, die ${nameOf(goal)} ergeben!`,
        sums: (goal) => `Lege Reihen, die ${goal} ergeben!`, // the rule under it says: three stones, together
        pairs: (goal) => `Verliebte Zahlen: immer ${goal} zusammen!`,
    };
    // what belongs together on this board: stands above it all the time, in two rows on the smallest screen
    const RULE = {
        words: () => (board.by === 'article' ? 'Drei mit demselben Artikel' : 'Drei derselben Wortart'),
        numbers: () => 'Drei gleiche Ergebnisse',
        sums: (goal) => `Drei Steine, zusammen ${goal}`,
        pairs: (goal) => `Zwei Steine, zusammen ${goal}`,
    };
    const WRONG = {
        words: 'Das gibt keine Dreierreihe. Welche drei Steine gehören zusammen?',
        numbers: 'Das gibt keine Dreierreihe. Welche drei Steine gehören zusammen?',
        sums: 'Das passt noch nicht. Welche drei Steine ergeben zusammen die Zahl?',
        pairs: 'Das passt noch nicht. Welche zwei Zahlen ergeben zusammen die Zahl oben?',
    };
    const after = (ms, work) => setTimeout(() => { if (screen.isConnected) work(); }, ms);
    const showCount = () => {
        hollows.forEach((hollow, i) => hollow.classList.toggle('full', i < have));
        $('.gems-hollows').setAttribute('aria-label', `${Math.min(have, COLLECT)} von ${COLLECT}`);
        $('.gems-tries').textContent = `noch ${tries} ${tries === 1 ? 'Zug' : 'Züge'}`;
        $('.gems-tries').classList.toggle('plenty', tries > FEW_TRIES); // its place stays: the hollows never move
    };

    function draw(fresh = []) {
        buttons.forEach((button, cell) => {
            button.textContent = cells[cell].text;
            button.dataset.slab = slabOf(cells[cell].text);
            button.classList.toggle('chosen', cell === chosen);
            button.classList.remove('gone', 'lit');
            button.classList.toggle('hint', cell === hinted);
            button.classList.toggle('fresh', fresh.includes(cell));
        });
        $('.gems-ask').textContent = ASK[board.mode](goals[turn]);
        why.textContent = RULE[board.mode](goals[turn]);
        why.classList.remove('named');
        showCount();
    }

    // One hint a goal: after a long pause a stone that can lay a line lights up, until stones move.
    // The game explains itself: what is collected, and one whole move that the hand shows on two stones.
    function explain() {
        teach.steps(() => {
            const move = goalMoves(cells, board, goals[turn])[0];
            return [
                { on: $('.gems-goal'), line: 'Auf dem Zettel steht, welche Steine wir sammeln.' },
                ...(move ? [{ on: buttons[move.a], line: board.mode === 'pairs' ? 'Schieb einen Stein zum Nachbarn, bis zwei verliebte Zahlen nebeneinander liegen.' : 'Schieb einen Stein zum Nachbarn, bis drei gleiche in einer Reihe liegen.', way: dragOver(buttons[move.a], buttons[move.b]) }] : []),
            ];
        });
    }
    // In the very first game the stone that is picked up is shown where it goes, and after a move that laid nothing the hand shows one that does.
    function showFirstMove() {
        if (!teach.active) return;
        const move = goalMoves(cells, board, goals[turn])[0];
        if (!move) return teach.point(null);
        const second = chosen === move.a || chosen === move.b;
        const [from, to] = (chosen === move.b ? [move.b, move.a] : [move.a, move.b]).map((cell) => buttons[cell]);
        if (second) teach.point(to); else teach.point(from, undefined, dragOver(from, to));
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
        way.set(index * GOALS + turn, wasReached ? 'lit' : 'low');
        if (wasReached) {
            reached += 1;
            emit('task:right', { chapter: board.chapter });
        }
        turn += 1;
        if (turn < GOALS) return startGoal(wasReached ? 'Geschafft! Jetzt sammeln wir etwas anderes.' : 'Fast! Jetzt sammeln wir etwas anderes.');
        index += 1;
        turn = 0;
        if (index < BOARDS) return startBoard(`Brett ${index + 1} von ${BOARDS}: neue Steine!`);
        clearTimeout(hintTimer);
        const won = isWon(reached);
        finish(won, won ? `Du hast ${reached} von ${BOARDS * GOALS} Mal genug Steine gesammelt! ${friend.name} freut sich riesig.`
            : `Du hast ${reached} von ${BOARDS * GOALS} Mal genug Steine gesammelt. ${friend.name} hat gern mit dir gespielt. Schaffst du ${NEEDED} Mal?`);
    }

    function startGoal(text, newBoard = false) {
        have = 0;
        tries = TRIES;
        chosen = null;
        hinted = null;
        const mixed = !isCalm(cells, board, goals[turn]);
        if (mixed) cells = reshuffled(random, cells, board, goals[turn]);
        const telling = newBoard && index > 0 && !goalTold && !teach.active && !mixed; // with a later board's short line: the line has two rows
        goalTold ||= telling;
        say([text, mixed ? 'Die Steine mischen sich neu.' : '', telling ? `Schaffst du ${NEEDED} von ${BOARDS * GOALS} Mal genug Steine?` : ''].filter(Boolean).join(' '));
        draw();
        explain();
        waitForHint();
    }

    function startBoard(text) {
        board = newBoard({ subject: friend.subject, grade, random, index: order[index], closed: closed() });
        layStones();
        // the writing of this board in one size that fits every stone; what fits at no size stays away
        grid.style.removeProperty('--stone-size');
        const measure = measureStones(buttons[0], board);
        board = fitted(board, measure.fits);
        const size = measure.size(board);
        if (size) grid.style.setProperty('--stone-size', `${size}px`);
        goals = goalsFor(random, board);
        cells = newCells(random, board, goals[0]);
        startGoal(text, true);
    }

    // Shows the steps of a swap one after the other. In a step every group goes on its own: it lights up and is
    // named, its stones go and are counted; then the next group. Only then the others fall and new ones come.
    function play(steps, done, own = true) {
        const [step, ...rest] = steps;
        if (!step) return done();
        const fall = () => after(STEP, () => {
            const before = cells;
            cells = step.cells;
            draw(cells.map((stone, cell) => (stone !== before[cell] ? cell : -1)).filter((cell) => cell >= 0));
            after(STEP, () => play(rest, done, false));
        });
        const go = ([group, ...others], first) => {
            if (!group) return fall();
            for (const cell of group.cells) { buttons[cell].classList.add('lit'); hop(buttons[cell], { high: 5 }); }
            why.textContent = nameOfLines(group.lines, cells, board);
            why.classList.add('named');
            after(own && first ? NAMED : NAMED_MORE, () => {
                for (const cell of group.cells) buttons[cell].classList.add('gone');
                if (own && group.laid === goals[turn]) { // counted as they go: a star takes them to their hollows
                    const hollow = hollows[Math.min(have, COLLECT - 1)];
                    have += group.cells.length;
                    showCount();
                    fly(buttons[group.cells[Math.floor(group.cells.length / 2)]], hollow, { due: false });
                }
                after(others.length ? STEP : 0, () => go(others, false));
            });
        };
        go(step.groups, true);
    }

    // The stones a and b glide to each other's place; with `back` they return, because the swap laid no line.
    // Without `back` the writings have changed places already: each stone starts where its writing came from.
    // -> ms it takes
    function glide(a, b, back) {
        if (still || !buttons[a].animate) return 0;
        const from = buttons[a].getBoundingClientRect(), to = buttons[b].getBoundingClientRect(), zoom = zoomOf(grid);
        const dx = (to.left - from.left) / zoom, dy = (to.top - from.top) / zoom;
        const time = back ? GLIDE * 2.4 : GLIDE;
        for (const [button, x, y] of [[buttons[a], dx, dy], [buttons[b], -dx, -dy]]) {
            const there = { transform: `translate(${x}px, ${y}px)` };
            button.classList.add('moving');
            button.animate(back ? [{ transform: 'none' }, { ...there, offset: 0.42 }, { ...there, offset: 0.58 }, { transform: 'none' }] : [there, { transform: 'none' }], { duration: time, easing: 'ease-in-out' })
                .finished.finally(() => button.classList.remove('moving'));
        }
        return time;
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
            showFirstMove();
            waitForHint();
        };
        if (!result.laid) {
            draw();
            say(WRONG[board.mode]);
            // there and back: the child sees that the two did change places, and that it laid nothing
            return after(glide(a, b, true), () => {
                again(buttons[a]);
                again(buttons[b]);
                after(STEP, finishTurn);
            });
        }
        if (hinted != null) hinted = 'given'; // the stones move: the lit stone has done its work
        const laidGoal = result.gained > 0;
        if (laidGoal) { teach.done(); glad(); }
        say(laidGoal ? `${result.gained} Steine gesammelt!` : `Eine Reihe – aber wir sammeln gerade ${nameOf(goal)}.`);
        // the two stones change places for all to see, then the lines light up and go
        [cells[a], cells[b]] = [cells[b], cells[a]];
        draw();
        after(glide(a, b, false), () => play(result.steps, () => {
            cells = result.cells;
            if (result.mixed && have < COLLECT && tries > 0) say('Die Steine mischen sich neu.');
            finishTurn();
        }));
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
    // the phone is turned: the whole game has a new size (the stage itself also changes with the board, so it is not watched)
    // The game's window outlives a round ("Nochmal"), and what watches it would keep the old round alive with it: the
    // lamps of this round are watched too, and when they are gone the watching ends.
    const sizes = new ResizeObserver(() => (screen.isConnected ? fitBoard() : sizes.disconnect()));
    sizes.observe(stage.closest('.game') ?? stage);
    sizes.observe(way.node);
    // what belongs together stands above the board all the time
    startBoard('');
    say(board.mode === 'pairs' ? 'Bring verliebte Zahlen zusammen!' : 'Bring drei in eine Reihe!');
}
