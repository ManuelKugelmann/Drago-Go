// "Satz-Baumeister" screen: a wall on a mountain meadow (public/art/wall/). The places of the sentence are stones of the wall, the
// loose words lie as slabs in the grass before it. A tap lays a slab into the next hole, a tap on a laid stone takes it back.
// A full wall is checked by itself; a wrong order says which word belongs elsewhere, and after the second one the game says so and
// shows the sentence with its rule, long enough to read. No stone is ever marked right or wrong.
import '../wall.css';
import './sentence.css';
import { tapOn } from '../hand.js';
import { artUrl } from '../../art.js';
import { drawn, pictures } from '../../kit/appear.js';
import { lights } from '../../kit/lights.js';
import { again, arrive, fly, land, right as cheer } from '../../motion.js';
import { pause, READ_MISSED } from '../../pause.js';
import { showFitted } from '../fit.js';
import { snowFor } from '../in-snow.js';
import { placeDragon } from '../standing.js';
import { answered as counted } from '../counted.js';
import { CHECKS, NEEDED, ROUND, isRight, isWon, mistake, newRound } from './rules.js';
import { END_MARK, endsFor, plainRows, stoneFor, wallFor } from './wall.js';

const READ = 1500; // ms to read a right sentence
const READ_A_TILE = 250; // ms more for every tile of a sentence the game had to show
const BACK = 1600; // ms a wrong order stays before the tiles go back
const PLACE = { upright: 'encounter-mountain', across: 'deep/mountain-wide-behind' }; // the meadow, by the shape of the window
const TURNS = [3, -3, 2, -2]; // degrees by which the slabs lie askew in the grass
const SLABS = 4; // public/art/wall/slab-1 … 4
const LONG_END = 2.6; // an end of a row that is longer than so many times its height is two stones
const LEAST = 14; // px: the smallest letters in a stone (a window narrower than any phone sets less, sentence.css)
const RIM = 8; // px of a stone's width that stay free of letters
const PLAIN = [[110, 66, 120, 80, 96], [70, 100, 84, 120, 64]]; // the stones of a row without words, as shares of its width

const capital = (text) => `${text.charAt(0).toUpperCase()}${text.slice(1)}`;
const element = (tag, className, text) => {
    const node = document.createElement(tag);
    node.className = className;
    if (text != null) node.textContent = text;
    return node;
};

export const options = { ownDragon: '.sentence-dragon', quiet: true };

export function start(stage, { friend, grade, random, fresh, say, finish, count: inBubble, teach, onDragon = null, around }) {
    const { sentences, chapter } = newRound({ subject: friend.subject, grade, random, fresh });
    let current = 0, right = 0, misses = 0, locked = false;
    let laid = []; // per place: the slab lying there, or null
    let shown = null; // the order the game shows, once the child's checks are used up
    let goalTold = false; // the number to reach is said once, with the first sentence whose line is not the one of a first play

    const board = element('div', 'sentence');
    board.innerHTML = `
        <div class="sentence-site wall-site">
            <div class="sentence-top"><div class="sentence-dragon"></div><p class="sentence-meaning"></p></div>
            <div class="sentence-line"></div>
            <div class="sentence-bank"></div>
        </div>`;
    const site = board.querySelector('.sentence-site');
    for (const [name, art] of Object.entries({ 'place-upright': PLACE.upright, 'place-across': PLACE.across, gap: 'wall/gap', board: 'sort/word', grass: 'wall/foot', top: 'wall/top' })) site.style.setProperty(`--${name}`, artUrl(art));
    const way = lights(sentences.length); // a lamp for every sentence
    way.node.classList.add('sentence-dots');
    inBubble(way.node); // in the bubble's lower edge
    const meaning = board.querySelector('.sentence-meaning');
    const line = board.querySelector('.sentence-line');
    const bank = board.querySelector('.sentence-bank');
    const spot = board.querySelector('.sentence-dragon');

    // a stone of the wall, wide px: plain, a hole, or one with a word
    let count = 0;
    function stone(tag, className, wide, high, text) {
        const node = element(tag, className, text);
        if (tag === 'button') node.type = 'button';
        node.style.width = `${wide}px`;
        node.style.setProperty('--stone', artUrl(stoneFor(wide, high, count % 2 === 1)));
        node.style.setProperty('--shade', 0.08 + ((count * 7) % 5) * 0.03); // no two neighbours of the same grey
        count += 1;
        return node;
    }
    const plain = (wide, high) => (wide > LONG_END * high ? [stone('span', 'sentence-stone', wide * 0.56, high), stone('span', 'sentence-stone', wide * 0.44, high)] : [stone('span', 'sentence-stone', wide, high)]);
    function plainRow(shares, wide, high) {
        const row = element('div', 'sentence-row plain'), whole = shares.reduce((sum, share) => sum + share);
        row.append(...shares.map((share) => stone('span', 'sentence-stone', (wide * share) / whole, high)));
        return row;
    }

    const leastLetters = () => Number(getComputedStyle(site).getPropertyValue('--letters-least')) || LEAST;
    // what the sentence means, on the board: in two lines at most
    function showMeaning() {
        const text = sentences[current]?.meaning; // after the last sentence the window may still change
        meaning.hidden = !text;
        if (text) showFitted(meaning, `„${text}“`, leastLetters());
    }

    // The wall as it stands: always as many rows as the window has room for (sentence.css). Rows of plain stones, and the rows of
    // the sentence between them: pinned words, laid words, holes, the end mark; plain stones at both ends of every row.
    function drawLine() {
        const sentence = sentences[current], wide = line.clientWidth;
        if (!sentence || !wide) return;
        const set = getComputedStyle(line), least = leastLetters(), high = parseFloat(set.getPropertyValue('--row-high')) || 48;
        const longest = Math.max(...[...sentence.fixed, ...sentence.loose].map((text) => text.length));
        const { rows, each } = wallFor(wide, longest, sentence.places, Number(set.getPropertyValue('--rows-most')) || 3);
        const texts = Array.from({ length: sentence.places }, (_, index) => (shown ? shown[index] : index < sentence.fixed.length ? sentence.fixed[index] : laid[index]?.textContent ?? null));
        const next = texts.indexOf(null);
        count = 0;
        const words = [];
        const place = (index) => {
            const text = texts[index];
            if (text == null) return stone('span', index === next ? 'sentence-place wall-gap next' : 'sentence-place wall-gap', each, high);
            const pinned = index < sentence.fixed.length;
            const button = stone('button', pinned ? 'sentence-tile pinned' : 'sentence-tile', each, high);
            button.dataset.place = index;
            button.disabled = pinned;
            words.push([button, index === 0 ? capital(text) : text]);
            return button;
        };
        const built = rows.map((places, index) => {
            const last = index === rows.length - 1, [left, rightEnd] = endsFor(wide, places, each, last, index);
            const row = element('div', 'sentence-row');
            row.append(...plain(left, high), ...places.map(place), ...(last ? [stone('span', 'sentence-end', END_MARK, high, sentence.end)] : []), ...plain(rightEnd, high));
            return row;
        });
        const [above, below] = plainRows(Number(set.getPropertyValue('--rows-all')) || rows.length, rows.length);
        const fill = (many, from) => Array.from({ length: many }, (_, index) => plainRow(PLAIN[(from + index) % PLAIN.length], wide, high));
        line.dataset.foot = below ? 'plain' : 'words'; // grass grows before plain stones only
        line.replaceChildren(...fill(above, 0), ...built, ...fill(below, above));
        for (const [button, text] of words) {
            showFitted(button, text, least); // several words are written in two lines, or smaller
            let size = parseFloat(getComputedStyle(button).fontSize);
            const widest = () => Math.max(...[...button.firstChild.children].map((word) => word.offsetWidth));
            while (widest() > button.clientWidth - RIM && size > least) button.style.fontSize = `${size -= 0.5}px`; // and one long word no wider than its stone
        }
    }

    function show() {
        const sentence = sentences[current];
        way.now(current);
        misses = 0;
        shown = null;
        laid = Array(sentence.places).fill(null);
        showMeaning();
        line.className = 'sentence-line';
        bank.replaceChildren(...sentence.loose.map((text, index) => {
            const slab = element('button', 'sentence-tile', text);
            slab.type = 'button';
            slab.style.setProperty('--slab-art', artUrl(`wall/slab-${(index % SLABS) + 1}`));
            slab.style.setProperty('--turn', `${TURNS[index % TURNS.length]}deg`);
            return slab;
        }));
        arrive([...bank.children]);
        drawLine();
        say(goalTold || teach.active ? `Baue den Satz! (${current + 1} von ${sentences.length})` : `Baue den Satz! Schaffst du ${NEEDED} von ${sentences.length}?`);
        goalTold ||= !teach.active;
        teach.steps(() => {
            const first = [...bank.children].find((each) => each.textContent === sentence.orders[0][sentence.fixed.length]);
            return [
                { on: line, line: 'In der Mauer fehlen noch Wörter.' },
                { on: first, line: 'Tippe die Steine an, in der Reihenfolge des Satzes.', way: tapOn(first) },
            ];
        });
    }

    function takeBack() {
        for (const button of bank.children) button.classList.remove('laid');
        laid.fill(null);
        line.className = 'sentence-line';
        drawLine();
        locked = false;
    }

    function solved(byChild) {
        const sentence = sentences[current];
        if (byChild) { right += 1; teach.done(); }
        if (byChild) counted(chapter, true); // laid by the child, within its checks
        way.set(current, byChild ? 'lit' : 'low');
        line.className = `sentence-line ${byChild ? 'right' : 'shown'}`;
        if (!byChild) shown = sentence.orders[0]; // a sentence the game shows is the first right order; the child's own order stays as laid
        drawLine();
        for (const button of bank.children) button.classList.add('laid');
        if (byChild) { cheer(line); fly(line, way.lamp(current)); }
        say(byChild ? 'Richtig gebaut!' : [`So heißt der Satz. ${sentence.hint}`, sentence.hint]);
        pause(board, byChild ? READ : READ_MISSED + READ_A_TILE * sentence.places, next);
    }

    // what is out of place in the child's own order, without marking a tile
    function hintFor(sentence, texts) {
        const { tile, after, place } = mistake(sentence, texts);
        if (!after) return `Der Satz fängt mit „${capital(tile)}“ an.`;
        return `„${tile}“ kommt gleich nach „${place === 1 ? capital(after) : after}“.`;
    }

    function check() {
        const sentence = sentences[current];
        const texts = [...sentence.fixed, ...laid.slice(sentence.fixed.length).map((button) => button.textContent)];
        locked = true;
        if (isRight(sentence, texts)) return solved(true);
        misses += 1;
        if (misses === 1) counted(chapter, false); // once for a sentence, however many checks follow
        again(line);
        if (misses >= CHECKS) {
            say('Das war knifflig. Ich zeige dir den Satz.');
            return setTimeout(() => { if (board.isConnected) solved(false); }, BACK);
        }
        const hint = hintFor(sentence, texts);
        say([`Noch nicht ganz. ${hint} Noch ein Versuch!`, `Noch nicht ganz. ${hint}`, hint]); // a low window has room for the hint alone
        setTimeout(() => { if (board.isConnected) takeBack(); }, BACK);
    }

    function next() {
        locked = false;
        current += 1;
        if (current < sentences.length) return show();
        const won = isWon(right);
        finish(won, won ? undefined : `${right} von ${ROUND} Sätzen richtig gebaut. ${friend.name} hat gern mit dir gespielt. Schaffst du ${NEEDED}?`);
    }

    bank.addEventListener('click', (event) => {
        const button = event.target.closest('.sentence-tile');
        if (!button || locked || button.classList.contains('laid')) return;
        const place = laid.findIndex((each, index) => index >= sentences[current].fixed.length && !each);
        if (place < 0) return;
        teach.point(null);
        laid[place] = button;
        button.classList.add('laid');
        drawLine();
        land(line.querySelector(`[data-place="${place}"]`));
        if (!laid.includes(null, sentences[current].fixed.length)) check();
    });

    line.addEventListener('click', (event) => {
        const button = event.target.closest('.sentence-tile');
        if (!button || locked || button.disabled) return;
        const place = Number(button.dataset.place);
        laid[place].classList.remove('laid');
        laid[place] = null;
        drawLine();
    });

    stage.append(board);
    const dragon = placeDragon(spot, friend, { view: 'side', light: onDragon, place: around });
    const sizeOf = () => `${line.clientWidth} ${line.clientHeight}`; // the height tells of other rows (sentence.css)
    let size = sizeOf();
    const sizes = new ResizeObserver(() => {
        dragon.fit();
        if (sizeOf() !== size) { size = sizeOf(); drawLine(); showMeaning(); }
    });
    sizes.observe(spot);
    sizes.observe(line);
    show();
    const across = site.clientWidth > site.clientHeight, hangSnow = snowFor(site, 'sentence', across);
    return pictures([PLACE[across ? 'across' : 'upright'], 'wall/stone-130', 'wall/gap', 'wall/slab-1']).then(hangSnow).then(drawn); // the meadow is there with its wall when the game comes into sight
}
