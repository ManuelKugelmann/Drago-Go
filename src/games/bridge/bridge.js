// "Buchstaben-Brücke" screen: a gorge with a rope bridge (public/art/bridge/, src/data/gorge.js). The planks of the bridge are the letters
// of the word that the box above asks for; some of them are missing. The letters float on the lake below as pieces of wood: tap them
// for the missing planks, in the word's order. When the word is whole the dragon runs across, and a lamp is lit; a wrong piece wobbles
// and stays where it is.
import './bridge.css';
import { tapOn } from '../hand.js';
import { artUrl } from '../../art.js';
import { GORGE } from '../../data/gorge.js';
import { answered as counted } from '../counted.js';
import { drawn, pictures } from '../../kit/appear.js';
import { lights } from '../../kit/lights.js';
import { pictureOf } from '../../kit/task-picture.js';
import { LIGHTS } from '../../data/light.js';
import { again, arrive, fly, land, right } from '../../motion.js';
import { blendLight } from '../../map/three/sunlit.js';
import { sunIn } from '../../parallax/valleySun.js';
import { showFitted } from '../fit.js';
import { placeDragon } from '../standing.js';
import { COUNTED_WOBBLES, WOBBLES_ALLOWED, isWon, newGame, newRound, stoneFor, tap } from './rules.js';
import { endPlanks, perRow, rowsFor } from './span.js';

const PAUSE = 1300; // ms to read the finished word before the next one; the dragon crosses meanwhile
const COUNTED = 12; // wobbles up to which the end names the number; more than that is not counted out to the child
const NO_TEACH = { active: false, point() {}, done() {} }; // without the shell (a preview page) nothing is taught
const TURNS = [4, -3, 2, -5, 3, -2]; // degrees by which the pieces of wood lie askew in the water
const PICTURES = { far: 'bridge/far', 'rock-left': 'bridge/left', 'rock-right': 'bridge/right', plank: 'bridge/plank', drift: 'bridge/drift', water: 'bridge/water' };

// The ropes, on a deck of 100 by 100 whatever its size (bridge.css: 46 px high, hanging through by 23 px): hand rope and foot rope
// behind the planks, with the cords between them, and one rope before them. A curve from side to side that hangs through by `dip`.
const rope = (y, dip) => `M0 ${y} Q50 ${y + 2 * dip} 100 ${y}`;
const HAND = [-44.6, 34.8], FOOT = [20.6, 50], FRONT = [80, 50];
const along = ([y, dip], t) => y + 4 * dip * t * (1 - t);
const twisted = (d, thin = '') => ['bridge-rim', 'bridge-rope', 'bridge-twist'].map((layer) => `<path class="${layer} ${thin}" d="${d}"/>`).join(''); // dark rim, hemp, and the strands that wind round it
const cords = Array.from({ length: 9 }, (_, i) => (i + 1) / 10).map((t) => twisted(`M${100 * t} ${along(HAND, t)} V${along(FOOT, t)}`, 'thin')).join('');
const ropes = (inner) => `<svg class="bridge-ropes" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${inner}</svg>`;

const element = (tag, className, text) => {
    const node = document.createElement(tag);
    node.className = className;
    if (text != null) node.textContent = text;
    return node;
};

export const options = { ownDragon: true, quiet: true, water: true };

export function start(stage, { friend, grade, random, fresh, say, finish, count, teach = NO_TEACH, onDragon = null, around, time = 0 }) {
    let game = newGame(newRound({ subject: friend.subject, grade, random, fresh }));
    const total = game.round.words.length;
    let locked = false;
    let goalTold = false;
    let shown = null; // the word whose planks hang there
    let wobbled = 0; // so many wrong pieces were tapped for it

    const board = element('div', 'bridge');
    const way = lights(total); // a lamp for every word
    way.node.classList.add('bridge-lamps');
    const gorge = element('div', 'bridge-gorge');
    for (const [name, value] of Object.entries({ high: GORGE.high, 'deck-at': GORGE.deck, 'left-wide': GORGE.left.wide, 'left-end': GORGE.left.end, 'right-wide': GORGE.right.wide, 'right-end': GORGE.right.end, shore: GORGE.shore, aside: GORGE.aside, 'far-wide': GORGE.far[0], 'far-high': GORGE.far[1] })) gorge.style.setProperty(`--${name}`, value);
    for (const [name, art] of Object.entries(PICTURES)) gorge.style.setProperty(`--${name}`, artUrl(art));
    const clue = element('p', 'bridge-clue');
    const deck = element('div', 'bridge-deck');
    deck.innerHTML = `${ropes(twisted(rope(...HAND)) + twisted(rope(...FOOT)) + cords)}<div class="bridge-planks" aria-live="polite"></div>${ropes(twisted(rope(...FRONT)))}`;
    const planks = deck.querySelector('.bridge-planks');
    const spot = element('div', 'bridge-dragon');
    const stones = element('div', 'bridge-stones');
    for (const [shape, across] of [['upright', false], ['across', true]]) stones.style.setProperty(`--rows-${shape}`, rowsFor(game.round.words, across));
    count(way.node); // in the bubble's lower edge
    const far = element('div', 'bridge-far'); // lies on the far land as large as that: by night its sun shines on
    sunIn(PICTURES.far, GORGE.sun, blendLight(time, (name) => LIGHTS[name]).magic).then((light) => light && far.append(light), (error) => console.warn(error));
    gorge.append(far, clue, deck, spot, stones);
    board.append(gorge);

    /** The places of the current word, one per letter. */
    let slots = [];
    let ends = '';

    // The planks of the word hang in the middle; as many without a letter at both ends as the width between the rocks asks for.
    function lay() {
        if (!shown || !deck.clientWidth) return;
        const [before, after] = endPlanks(deck.clientWidth, slots.length, Boolean(shown.lead));
        if (ends === `${before} ${after}` && slots[0].isConnected) return;
        ends = `${before} ${after}`;
        const many = before + slots.length + after;
        const blank = () => element('span', 'bridge-plank');
        const all = [...Array.from({ length: before }, blank), ...slots, ...Array.from({ length: after }, blank)];
        all.forEach((plank, index) => plank.style.setProperty('--at', (index + 0.5) / many)); // how far along the ropes it hangs
        deck.style.setProperty('--many', many);
        const lead = shown.lead ? element('span', 'bridge-lead', shown.lead) : null; // the article, on the planks before the word
        lead?.style.setProperty('--at', before / 2 / many);
        lead?.style.setProperty('--share', before / many);
        planks.replaceChildren(...all, ...(lead ? [lead] : []));
    }

    function show() {
        const word = shown = game.round.words[game.current];
        wobbled = 0;
        way.now(game.current);
        showFitted(clue, word.clue);
        clue.classList.remove('solved');
        if (word.picture) { // the painted thing in place of the words, once it has come: without it the words stay
            const picture = pictureOf(word.picture);
            picture.addEventListener('load', () => { if (shown === word && !clue.classList.contains('solved')) clue.replaceChildren(picture); });
        }
        spot.classList.toggle('turned', spot.classList.contains('over')); // it looks at the bridge it is going to cross
        // a letter that is not asked for is a plank from the start
        slots = [...word.answer].map((letter, index) => (word.gaps.includes(index) ? element('span', 'bridge-place') : element('span', 'bridge-place given', letter)));
        ends = '';
        lay();
        stones.replaceChildren(...word.stones.map((letter, index) => {
            const stone = element('button', 'bridge-stone', letter);
            stone.type = 'button';
            stone.dataset.index = index;
            stone.style.setProperty('--turn', `${TURNS[index % TURNS.length]}deg`);
            return stone;
        }));
        for (const [shape, across] of [['upright', false], ['across', true]]) stones.style.setProperty(`--per-row-${shape}`, perRow(word.stones.length, across));
        arrive([...stones.children]);
        // the number to keep to is said once, with the first word whose line is not the one of a first play
        say(goalTold || teach.active ? `${word.prompt} (${game.current + 1} von ${total})` : `${word.prompt} Schaffst du es mit ${WOBBLES_ALLOWED} Wacklern?`);
        goalTold ||= !teach.active;
        teach.steps(() => {
            const stone = game.round.words[game.current] && nextStone(); // between two words nothing is asked
            return stone ? [
                { on: clue, line: 'Hier steht, welches Wort die Brücke braucht.' }, // in words, or as a painted thing
                { on: planks, line: 'Wo ein Brett fehlt, fehlt ein Buchstabe.' },
                { on: stone, line: 'Tippe die Bretter an, eins nach dem anderen.', way: tapOn(stone) },
            ] : [];
        });
    }

    /** The piece that comes next. */
    function nextStone() {
        const word = game.round.words[game.current];
        const wanted = stoneFor([...word.answer][word.gaps[game.laid]]);
        return [...stones.children].find((stone) => !stone.disabled && stone.textContent === wanted) ?? null;
    }
    // The first time: a ring on the piece that comes next, until the first bridge holds.
    function pointNext() {
        if (teach.active) teach.point(nextStone());
    }

    // The dragon hops over the bridge to the other rock.
    function cross() {
        spot.classList.toggle('over');
        spot.classList.remove('hops');
        spot.getBoundingClientRect(); // the hops begin anew
        spot.classList.add('hops');
    }

    function next() {
        if (!board.isConnected) return; // the game was closed during the pause
        locked = false;
        if (!game.done) return show();
        const won = isWon(game);
        finish(won, won ? `Geschafft! ${friend.name} ist über alle Brücken gelaufen und freut sich.`
            : game.wobbles > COUNTED ? 'Geschafft! Das hat ganz schön gewackelt. Probier es nochmal in Ruhe!'
                : [`Geschafft! Es hat ${game.wobbles}-mal gewackelt. ${friend.name} hat gern mit dir gebaut. Schaffst du es mit ${WOBBLES_ALLOWED} Wacklern?`,
                    `Geschafft! Es hat ${game.wobbles}-mal gewackelt. Schaffst du es mit ${WOBBLES_ALLOWED} Wacklern?`]); // the shorter one where the bubble is low
    }

    stones.addEventListener('click', (event) => {
        const stone = event.target.closest('.bridge-stone');
        if (!stone || locked) return;
        const word = game.round.words[game.current], at = word?.gaps[game.laid], index = game.current; // no word any more once all bridges hold
        const { state, result } = tap(game, Number(stone.dataset.index));
        game = state;
        if (result === 'none') return;
        if (result === 'wobble') {
            if (!wobbled) counted(word.chapter, false); // the first wrong piece of a word: the dragons ask that chapter next
            wobbled += 1;
            stone.classList.add('wobble'); // where nothing moves, it gets a rim (bridge.css)
            again(stone);
            return say('Das Brett wackelt. Probier ein anderes!');
        }
        stone.disabled = true;
        stone.classList.add('laid');
        const place = slots[at];
        place.textContent = [...word.answer][at];
        place.classList.add('filled');
        land(place);
        if (result === 'letter') {
            say(`${word.prompt} (${index + 1} von ${total})`);
            return pointNext();
        }
        teach.done();
        way.set(index, wobbled ? 'low' : 'lit');
        if (wobbled <= COUNTED_WOBBLES) counted(word.chapter, true);
        right(clue);
        fly(clue, way.lamp(index));
        showFitted(clue, word.solved);
        clue.classList.add('solved');
        cross();
        say(result === 'bridge' ? 'Die letzte Brücke hält!' : 'Richtig! Die Brücke hält.');
        locked = true;
        setTimeout(next, PAUSE);
    });

    stage.append(board);
    const dragon = placeDragon(spot, friend, { view: 'side', light: onDragon, place: around });
    const sizes = new ResizeObserver(() => { dragon.fit(); lay(); });
    sizes.observe(spot);
    sizes.observe(deck);
    show();
    return pictures([...Object.values(PICTURES), ...game.round.words.flatMap((word) => word.picture ?? [])]).then(drawn); // the gorge is there with its bridge when the game comes into sight, and what its riddles show
}
