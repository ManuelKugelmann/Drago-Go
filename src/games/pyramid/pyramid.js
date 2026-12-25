// Zahlenmauer screen: tap an empty brick, type its number. A wrong number costs nothing:
// the two stones it hangs on light up and a line says which sum does not come out.
import './pyramid.css';
import { again, arrive, hop, right } from '../../motion.js';
import { createPad } from '../pad.js';
import { dragOver } from '../hand.js';
import { newPyramid, nextBrick, isRight, whyWrong } from './rules.js';

const MAX_DIGITS = 4;
const LAST_SEEN = 1300; // ms to see the finished wall
const key = ([row, index]) => `${row}-${index}`;

export function start(stage, { grade, random, fresh, say, glad, nod, watch, finish, teach }) {
    const pyramid = newPyramid({ grade, random, fresh });
    const known = new Set(pyramid.given.map(key));
    let selected = null;
    const typed = new Map(); // what stands in the open bricks, not confirmed yet

    const screen = document.createElement('div');
    screen.className = 'pyramid-game';
    screen.innerHTML = `
        <p class="pyramid-note sheet"><b class="pyramid-why" aria-live="polite"></b></p>
        <div class="pyramid"></div>`;
    const wall = screen.querySelector('.pyramid'), why = screen.querySelector('.pyramid-why');
    pyramid.bricks.forEach((values, row) => {
        const line = document.createElement('div');
        line.className = 'pyramid-row';
        values.forEach((value, index) => {
            const brick = document.createElement('button');
            brick.type = 'button';
            brick.className = 'pyramid-brick';
            brick.dataset.brick = key([row, index]);
            if (known.has(brick.dataset.brick)) {
                brick.textContent = value;
                brick.disabled = true;
            }
            line.append(brick);
        });
        wall.append(line);
    });
    const brickAt = (brick) => wall.querySelector(`[data-brick="${key(brick)}"]`);

    const entryOf = (brick) => typed.get(key(brick)) ?? '';

    function clearWhy() {
        why.textContent = '';
        for (const lit of wall.querySelectorAll('.look')) lit.classList.remove('look');
    }

    function select(brick) {
        wall.querySelector('.selected')?.classList.remove('selected');
        selected = brick;
        if (brick) brickAt(brick).classList.add('selected');
    }

    function enter(text) {
        typed.set(key(selected), text);
        brickAt(selected).textContent = text;
    }

    function confirm() {
        const entry = entryOf(selected);
        if (entry === '') return;
        clearWhy();
        const element = brickAt(selected);
        if (!isRight(pyramid, selected, entry)) {
            const { look, line, hint } = whyWrong(pyramid, known, selected, entry);
            enter('');
            why.textContent = line;
            for (const brick of look) brickAt(brick).classList.add('look');
            again(element);
            return say(hint);
        }
        teach.done();
        known.add(key(selected));
        element.classList.remove('selected');
        element.classList.add('solved');
        element.disabled = true;
        right(element);
        const next = nextBrick(pyramid.size, known);
        select(next);
        if (next) { nod(); return say('Richtig!'); }
        glad();
        [...wall.querySelectorAll('.pyramid-brick')].reverse().forEach((brick, index) => hop(brick, { delay: 250 + index * 45 })); // the whole wall, from the ground up
        say('Richtig! Die Mauer ist fertig.');
        setTimeout(() => { if (screen.isConnected) finish(true); }, LAST_SEEN);
    }

    wall.addEventListener('click', (event) => {
        const element = event.target.closest('.pyramid-brick:not(:disabled)');
        if (!element) return;
        clearWhy();
        select(element.dataset.brick.split('-').map(Number));
        watch(element);
    });

    const pad = createPad((pressed) => {
        if (!selected) return;
        if (pressed === 'ok') return confirm();
        clearWhy();
        const entry = entryOf(selected);
        enter(pressed === 'back' ? entry.slice(0, -1) : (entry + pressed).slice(0, MAX_DIGITS));
    });

    screen.append(pad);
    stage.append(screen);
    arrive([...wall.querySelectorAll('.pyramid-brick')].reverse()); // from the ground up
    say('Welche Zahl fehlt?');
    select(nextBrick(pyramid.size, known));
    const [row, index] = selected, below = [[row + 1, index], [row + 1, index + 1]].map(brickAt).filter(Boolean);
    teach.point(brickAt(selected), undefined, dragOver(...below, brickAt(selected))); // two stones carry the one above them
}
