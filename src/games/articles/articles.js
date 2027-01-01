// "Wörter sortieren" screen: a meadow where the way forks into three. A word stands on the board in front, a sign at the end of each way:
// tap the right one. After every tap the right sign is shown, so a wrong tap still teaches; then the next word comes – after a wrong tap
// later, or on a tap. The dragon hops along the way to the sign that was tapped, and back to the fork for the next word.
// The meadow and where things stand in it: src/data/forkMeadow.js.
import './articles.css';
import { artUrl } from '../../art.js';
import { FORK_MEADOW } from '../../data/forkMeadow.js';
import { drawn, pictures } from '../../kit/appear.js';
import { placeDragon } from '../standing.js';
import { LEGS, walkBack, walkTo } from './fork.js';
import { SMALLEST, showFitted } from '../fit.js';
import { snowFor } from '../in-snow.js';
import { lights } from '../../kit/lights.js';
import { again, arrive, fly, hop, right as cheer } from '../../motion.js';
import { pause, READ_RIGHT, toRead } from '../../pause.js';
import { tapOn } from '../hand.js';
import { answered as counted } from '../counted.js';
import { WORDS, NEEDED, newRound, isRight, isWon } from './rules.js';

export const options = { ownDragon: '.sort-dragon', quiet: true };

const SHAPES = ['upright', 'across']; // of the window: each has its painting, and its places in it
// where a thing stands, for both shapes of window: the stylesheet takes the one that is shown
const stand = (thing, place) => SHAPES.forEach((shape) => {
    const [x, y] = place(FORK_MEADOW[shape]);
    thing.style.setProperty(`--${shape}-x`, x);
    thing.style.setProperty(`--${shape}-y`, y);
});
const longestWord = (text) => Math.max(...text.split(' ').map((word) => word.length));

export function start(stage, { friend, grade, random, fresh, say, finish, count, teach, onDragon = null, around }) {
    const { prompt, items, chapter = null } = newRound({ subject: friend.subject, grade, random, fresh });
    let current = 0;
    let right = 0;
    let locked = false;

    const board = document.createElement('div');
    board.className = 'sort';
    board.innerHTML = `
        <div class="sort-place"><div class="sort-bins"></div><div class="sort-dragon"></div><p class="sort-word"></p></div>`;
    const place = board.querySelector('.sort-place');
    for (const shape of SHAPES) {
        const { art, wide, high, start: home } = FORK_MEADOW[shape];
        place.style.setProperty(`--${shape}-art`, artUrl(art));
        place.style.setProperty(`--${shape}-ratio`, wide / high);
        place.style.setProperty(`--${shape}-start`, home[1]);
    }
    for (const [name, art] of [['sign', 'sort/sign'], ['board', 'sort/word']]) place.style.setProperty(`--${name}`, artUrl(art));
    const spot = board.querySelector('.sort-dragon');
    // The dragon goes to a sign (index), or home to the fork (null), along the way and round its bends. glad: it hops once more when it is there.
    let before = null, legs = []; // the sign it stands before; the pieces of its way it has not begun yet
    function go(index, glad = false) {
        legs.forEach(clearTimeout);
        const from = before, goes = parseFloat(getComputedStyle(spot).getPropertyValue('--goes')) * 1000 || 0;
        before = index;
        const ways = SHAPES.map((shape) => (index === null ? (from === null ? [] : walkBack(FORK_MEADOW[shape], from)) : walkTo(FORK_MEADOW[shape], index)));
        const leg = (nth) => SHAPES.forEach((shape, at) => {
            const [x, y] = ways[at][nth].at;
            spot.style.setProperty(`--${shape}-x`, x);
            spot.style.setProperty(`--${shape}-y`, y);
            spot.style.setProperty(`--${shape}-small`, ways[at][nth].small);
        });
        // where nothing moves by itself (--goes is 0) it stands there at once
        legs = !ways[0].length ? [] : goes ? Array.from({ length: LEGS }, (_, nth) => setTimeout(leg, goes * nth / LEGS, nth)) : [setTimeout(leg, 0, LEGS - 1)];
        spot.classList.toggle('glad', glad);
        spot.classList.remove('hops');
        spot.getBoundingClientRect(); // the hops begin anew
        spot.classList.add('hops');
    }
    stand(spot, (meadow) => meadow.start);
    spot.style.setProperty('--legs', LEGS);
    const way = lights(items.length); // a lamp for every word
    way.node.classList.add('sort-dots');
    count(way.node); // in the bubble's lower edge
    const word = board.querySelector('.sort-word');
    const bins = board.querySelector('.sort-bins');

    function show() {
        const item = items[current];
        way.now(current);
        showFitted(word, item.word);
        word.classList.remove('solved');
        bins.replaceChildren(...item.bins.map((_, index) => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'sort-bin';
            stand(button, (meadow) => meadow.ends[index]);
            return button;
        }));
        const texts = [...item.bins], write = (index, wide = false) => {
            const sign = bins.children[index];
            sign.classList.toggle('wide', wide);
            sign.style.setProperty('--len', Math.max(4, longestWord(texts[index])));
            return showFitted(sign, texts[index], SMALLEST, { inside: true }); // on the planks
        };
        const fits = texts.map((_, index) => write(index));
        // the second sign stands further away and is narrower: a word that has no room on it changes places with the shorter word of a near sign
        if (fits[1] === false) {
            const near = texts.length > 2 && texts[2].length < texts[0].length ? 2 : 0;
            [texts[1], texts[near]] = [texts[near], texts[1]];
            for (const index of [1, near]) fits[index] = write(index);
        }
        fits.forEach((fit, index) => { if (!fit) write(index, true); }); // "misunderstanding"
        arrive([...bins.children]);
        say(current === 0 ? `${prompt} Schaffst du ${NEEDED} von ${items.length}?` : `${prompt} (${current + 1} von ${items.length})`);
        teach.steps(() => [
            { on: word, line: 'Lies, was auf dem Brett steht.' },
            { line: 'Tippe das Schild an, zu dem es gehört.', way: tapOn(...bins.children) }, // one of them
        ]);
    }

    function answer(button) {
        const item = items[current];
        const correct = isRight(item, button.textContent);
        teach.done();
        if (correct) right += 1;
        counted(chapter, correct); // every word has one go
        way.set(current, correct ? 'lit' : 'low');
        button.classList.add('picked');
        const home = [...bins.children].find((each) => each.textContent === item.right);
        home.classList.add('right');
        // right: the bin hops and sends a star to the row; wrong: it shakes its head and the right one shows itself
        go([...bins.children].indexOf(button), correct);
        if (correct) { cheer(button); fly(button, way.lamp(current)); } else { again(button); hop(home, { delay: 250 }); }
        showFitted(word, item.solved);
        word.classList.add('solved');
        say(correct ? 'Richtig!' : item.why ?? 'Schau, so ist es richtig.');
        locked = true;
        pause(board, correct ? READ_RIGHT : toRead(item.why ?? ''), next);
    }

    function next() {
        locked = false;
        current += 1;
        if (current < items.length) { go(null); return show(); }
        const won = isWon(right);
        finish(won, won ? undefined : `${right} von ${WORDS} richtig. ${friend.name} hat gern mit dir gespielt. Schaffst du ${NEEDED}?`);
    }

    bins.addEventListener('click', (event) => {
        const button = event.target.closest('.sort-bin');
        if (button && !locked) answer(button);
    });

    stage.append(board);
    const dragon = placeDragon(spot, friend, { light: onDragon, place: around });
    const sizes = new ResizeObserver(() => dragon.fit());
    sizes.observe(spot);
    show();
    const across = place.clientWidth > place.clientHeight, hangSnow = snowFor(place, 'articles', across);
    return pictures([FORK_MEADOW[across ? 'across' : 'upright'].art, 'sort/sign', 'sort/word']).then(hangSnow).then(drawn); // the meadow is there with its signs when the game comes into sight
}
