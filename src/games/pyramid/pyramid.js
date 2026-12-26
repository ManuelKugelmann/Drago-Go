// Zahlenmauer screen: a wall of hewn stones in a field (public/art/wall/). Where a stone is missing there is a hole; a tap chooses one,
// the number is typed on the stones that lie before the wall. A wrong number costs nothing: the two stones it hangs on light up and
// the dragon, who stands on a step of the wall, says which sum does not come out.
import '../wall.css';
import './pyramid.css';
import { artUrl } from '../../art.js';
import { drawn, pictures } from '../../kit/appear.js';
import { again, arrive, hop, right } from '../../motion.js';
import { createPad } from '../pad.js';
import { dragOver } from '../hand.js';
import { placeDragon } from '../standing.js';
import { newPyramid, nextBrick, isRight, whyWrong } from './rules.js';

const MAX_DIGITS = 4;
const LAST_SEEN = 1300; // ms to see the finished wall
const PLACE = { upright: 'deep/field-behind', near: 'deep/field-near', across: 'deep/field-wide-behind' }; // the field, by the shape of the window
const STONES = ['wall/stone-170', 'wall/stone-130b', 'wall/stone-170b', 'wall/stone-130']; // no two neighbours are the same stone
const SLABS = 4; // public/art/wall/slab-1 … 4
const TURNS = [1.5, -1, 0.5, -1.5, 1]; // degrees by which the stones with the digits lie askew in the grass
const ASKS = 'Welche Zahl fehlt?';
const key = ([row, index]) => `${row}-${index}`;

export const options = { ownDragon: true, quiet: true, place: PLACE.upright }; // behind the end of the round; a wide window gets the wide one (ACROSS in ../place.js)

export function start(stage, { friend, grade, random, fresh, say, finish, teach }) {
    const pyramid = newPyramid({ grade, random, fresh });
    const known = new Set(pyramid.given.map(key));
    let selected = null;
    let told = false; // the dragon has just said why a number did not fit
    const typed = new Map(); // what stands in the open bricks, not confirmed yet

    const screen = document.createElement('div');
    screen.className = 'pyramid-game';
    screen.innerHTML = `
        <div class="pyramid-site wall-site">
            <div class="pyramid-stand"><div class="pyramid-dragon"></div><div class="pyramid"></div></div>
        </div>`;
    const site = screen.querySelector('.pyramid-site'), wall = screen.querySelector('.pyramid'), spot = screen.querySelector('.pyramid-dragon');
    site.style.setProperty('--size', pyramid.size);
    for (const [name, art] of Object.entries({ 'place-upright': PLACE.upright, 'place-near': PLACE.near, 'place-across': PLACE.across, gap: 'wall/gap', grass: 'wall/foot', top: 'wall/top' })) site.style.setProperty(`--${name}`, artUrl(art));
    pyramid.bricks.forEach((values, row) => {
        const line = document.createElement('div');
        line.className = 'pyramid-row';
        line.style.setProperty('--row', row);
        values.forEach((value, index) => {
            const brick = document.createElement('button');
            brick.type = 'button';
            brick.className = 'pyramid-brick wall-gap';
            brick.dataset.brick = key([row, index]);
            brick.style.setProperty('--stone', artUrl(STONES[(row + index * 2) % STONES.length]));
            if (known.has(brick.dataset.brick)) {
                brick.textContent = value;
                brick.disabled = true;
                brick.classList.remove('wall-gap');
            }
            line.append(brick);
        });
        wall.append(line);
    });
    const brickAt = (brick) => wall.querySelector(`[data-brick="${key(brick)}"]`);

    const entryOf = (brick) => typed.get(key(brick)) ?? '';

    // the reason for a wrong number goes when the child goes on: the stones are dark again, and the dragon asks again
    function clearWhy() {
        for (const stone of wall.querySelectorAll('.look')) stone.classList.remove('look');
        if (told) say(ASKS);
        told = false;
    }

    function select(brick) {
        wall.querySelector('.selected')?.classList.remove('selected', 'next');
        selected = brick;
        if (brick) brickAt(brick).classList.add('selected', 'next');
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
            const { look, line } = whyWrong(pyramid, known, selected, entry);
            enter('');
            for (const brick of look) brickAt(brick).classList.add('look');
            again(element);
            told = true;
            return say(line);
        }
        teach.done();
        known.add(key(selected));
        element.classList.remove('selected', 'next', 'wall-gap'); // the stone is in the wall now
        element.classList.add('solved');
        element.disabled = true;
        right(element);
        const next = nextBrick(pyramid.size, known);
        select(next);
        if (next) return say('Richtig!');
        [...wall.querySelectorAll('.pyramid-brick')].reverse().forEach((brick, index) => hop(brick, { delay: 250 + index * 45 })); // the whole wall, from the ground up
        say('Richtig! Die Mauer ist fertig.');
        setTimeout(() => { if (screen.isConnected) finish(true); }, LAST_SEEN);
    }

    wall.addEventListener('click', (event) => {
        const element = event.target.closest('.pyramid-brick:not(:disabled)');
        if (!element) return;
        clearWhy();
        select(element.dataset.brick.split('-').map(Number));
    });

    const pad = createPad((pressed) => {
        if (!selected) return;
        if (pressed === 'ok') return confirm();
        clearWhy();
        const entry = entryOf(selected);
        enter(pressed === 'back' ? entry.slice(0, -1) : (entry + pressed).slice(0, MAX_DIGITS));
    });
    [...pad.children].forEach((button, index) => { // every key is a stone: a slab in the grass, or a hewn stone of a second small wall (pyramid.css)
        button.style.setProperty('--slab-art', artUrl(`wall/slab-${((index * 3 + Math.floor(index / 3)) % SLABS) + 1}`));
        button.style.setProperty('--stone', artUrl(STONES[index % STONES.length]));
        button.style.setProperty('--turn', `${TURNS[index % TURNS.length]}deg`);
    });

    site.append(pad);
    stage.append(screen);
    const dragon = placeDragon(spot, friend, 'side');
    new ResizeObserver(() => dragon.fit()).observe(spot);
    arrive([...wall.querySelectorAll('.pyramid-brick')].reverse()); // from the ground up
    say(ASKS);
    select(nextBrick(pyramid.size, known));
    const [row, index] = selected, below = [[row + 1, index], [row + 1, index + 1]].map(brickAt).filter(Boolean);
    teach.point(brickAt(selected), undefined, dragOver(...below, brickAt(selected))); // two stones carry the one above them
    return pictures([PLACE[site.clientWidth > site.clientHeight ? 'across' : 'upright'], STONES[0], 'wall/gap', 'wall/slab-1']).then(drawn); // the field is there with its wall when the game comes into sight
}
