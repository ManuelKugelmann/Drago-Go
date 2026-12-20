// Zahlenmauer screen: tap an empty brick, type its number. A wrong number costs nothing.
import './pyramid.css';
import { createPad } from '../pad.js';
import { newPyramid, nextBrick, isRight } from './rules.js';

const MAX_DIGITS = 4;
const key = ([row, index]) => `${row}-${index}`;

export function start(stage, { grade, random, say, finish, teach }) {
    const pyramid = newPyramid({ grade, random });
    const known = new Set(pyramid.given.map(key));
    let selected = null;
    let entry = '';

    const wall = document.createElement('div');
    wall.className = 'pyramid';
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

    function select(brick) {
        wall.querySelector('.selected')?.classList.remove('selected');
        selected = brick;
        entry = '';
        if (brick) brickAt(brick).classList.add('selected');
    }

    function showEntry() {
        brickAt(selected).textContent = entry;
    }

    function confirm() {
        if (!selected || entry === '') return;
        const element = brickAt(selected);
        if (!isRight(pyramid, selected, entry)) {
            entry = '';
            showEntry();
            element.classList.remove('wrong');
            void element.offsetWidth; // restart the animation
            element.classList.add('wrong');
            say('Noch nicht. Rechne nochmal nach!');
            return;
        }
        teach.done();
        known.add(key(selected));
        element.classList.remove('selected', 'wrong');
        element.classList.add('solved');
        element.disabled = true;
        const next = nextBrick(pyramid.size, known);
        if (!next) return finish(true);
        say('Richtig!');
        select(next);
    }

    wall.addEventListener('click', (event) => {
        const element = event.target.closest('.pyramid-brick:not(:disabled)');
        if (!element) return;
        if (selected) brickAt(selected).textContent = ''; // drop what was typed into the brick left behind
        select(element.dataset.brick.split('-').map(Number));
    });

    const pad = createPad((pressed) => {
        if (!selected) return;
        if (pressed === 'ok') return confirm();
        entry = pressed === 'back' ? entry.slice(0, -1) : (entry + pressed).slice(0, MAX_DIGITS);
        showEntry();
    });

    stage.append(wall, pad);
    say('Jeder Stein ist so viel wie die zwei Steine darunter zusammen.');
    select(nextBrick(pyramid.size, known));
    teach.point(brickAt(selected), 'Jeder Stein ist so viel wie die zwei darunter zusammen. Tippe die Zahl ein, dann ✓.');
}
