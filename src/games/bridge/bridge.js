// "Buchstaben-Brücke" screen: a clue, a place for every letter of the word (some stand there already), and letter
// stones to tap for the empty places, in order.
// Each finished word lays a plank on the rope bridge over the gorge; a wrong stone wobbles and stays where it is.
import './bridge.css';
import { fitWords } from '../../fit-words.js';
import { again, arrive, land, right } from '../../motion.js';
import { WOBBLES_ALLOWED, isWon, newGame, newRound, stoneFor, tap } from './rules.js';

const PAUSE = 1300; // ms to read the finished word before the next one
const COUNTED = 12; // wobbles up to which the end names the number; more than that is not counted out to the child
const NO_TEACH = { active: false, point() {}, done() {} }; // without the shell (a preview page) nothing is taught
const ONE_ROW = 8; // stones that lie in one row when the phone is held sideways
const LONG_CLUE = 13; // letters from which a clue is a sentence or a long word and is set smaller
const SAG = 30; // the ropes hang through by so many hundredths of a plank's height; the planks hang with them (bridge.css)
// One rope as a path over the deck (100 by 100, whatever its size): the same curve goes on to both sides, out of the picture.
const rope = (y) => `M-100 ${y - 8 * SAG} Q50 ${y + 10 * SAG} 200 ${y - 8 * SAG}`;
const ROPES = `<svg class="bridge-ropes" viewBox="0 0 100 100" preserveAspectRatio="none">${[13, 87].map((y) => `<path d="${rope(y)}"/><path class="bridge-twist" d="${rope(y)}"/>`).join('')}</svg>`;

const element = (tag, className, text) => {
    const node = document.createElement(tag);
    node.className = className;
    if (text != null) node.textContent = text;
    return node;
};

export const options = { strips: true };

export function start(stage, { friend, grade, random, fresh, say, glad, nod, watch, finish, teach = NO_TEACH }) {
    let game = newGame(newRound({ subject: friend.subject, grade, random, fresh }));
    const total = game.round.words.length;
    let locked = false;
    let goalTold = false;

    const board = element('div', 'bridge');
    const stream = element('div', 'bridge-stream');
    stream.setAttribute('aria-hidden', 'true');
    const deck = stream.appendChild(element('div', 'bridge-deck'));
    deck.style.setProperty('--sag', `%`);
    const planks = Array.from({ length: total }, (_, index) => {
        const plank = deck.appendChild(element('span', 'bridge-plank'));
        plank.style.setProperty('--at', (index + 0.5) / total); // how far along the ropes it hangs
        return plank;
    });
    deck.insertAdjacentHTML('beforeend', ROPES);
    const clue = element('p', 'bridge-clue');
    const places = element('div', 'bridge-places sheet'); // the word that is being built stands on a sheet
    places.setAttribute('aria-live', 'polite');
    const stones = element('div', 'bridge-stones');
    board.append(stream, clue, places, stones);

    /** The places of the current word, one per letter. */
    let slots = [];

    function show() {
        const word = game.round.words[game.current];
        clue.textContent = word.clue;
        clue.classList.remove('solved');
        clue.classList.toggle('sentence', word.clue.length > LONG_CLUE);
        fitWords(clue); // where its slip has a fixed height (held sideways) a long clue is written smaller
        // a letter that is not asked for stands in its place from the start
        slots = [...word.answer].map((letter, index) => (word.gaps.includes(index) ? element('span', 'bridge-place') : element('span', 'bridge-place given', letter)));
        places.replaceChildren(...(word.lead ? [element('span', 'bridge-lead', word.lead)] : []), ...slots);
        stones.replaceChildren(...word.stones.map((letter, index) => {
            const stone = element('button', 'bridge-stone', letter);
            stone.type = 'button';
            stone.dataset.index = index;
            return stone;
        }));
        // held sideways more than eight stones lie in two rows of the same length (bridge.css)
        stones.style.setProperty('--per-row', word.stones.length > ONE_ROW ? Math.ceil(word.stones.length / 2) : word.stones.length);
        arrive([...stones.children]);
        // the number to keep to is said once, with the first word whose line is not the one of a first play
        say(goalTold || teach.active ? `${word.prompt} (${game.current + 1} von ${total})` : `${word.prompt} Schaffst du die Brücke mit höchstens ${WOBBLES_ALLOWED} Wacklern?`);
        goalTold ||= !teach.active;
        pointNext(slots.some((slot) => slot.classList.contains('given')) ? 'Tippe die fehlenden Buchstaben der Reihe nach an!' : 'Tippe die Buchstaben der Reihe nach an!');
    }

    // The first time: a ring on the stone that comes next, until the first plank lies.
    function pointNext(line) {
        if (!teach.active) return;
        const word = game.round.words[game.current];
        const wanted = stoneFor([...word.answer][word.gaps[game.laid]]);
        teach.point([...stones.children].find((stone) => !stone.disabled && stone.textContent === wanted) ?? null, line);
    }

    function next() {
        if (!board.isConnected) return; // the game was closed during the pause
        locked = false;
        if (!game.done) return show();
        const won = isWon(game);
        finish(won, won ? `Die Brücke steht! ${friend.name} läuft hinüber und freut sich.`
            : game.wobbles > COUNTED ? 'Die Brücke steht! Das hat ganz schön gewackelt. Probier es nochmal in Ruhe!'
                : `Die Brücke steht! Es hat ${game.wobbles}-mal gewackelt. ${friend.name} hat gern mit dir gebaut. Schaffst du es mit höchstens ${WOBBLES_ALLOWED} Wacklern?`);
    }

    stones.addEventListener('click', (event) => {
        const stone = event.target.closest('.bridge-stone');
        if (!stone || locked) return;
        const word = game.round.words[game.current], at = word?.gaps[game.laid]; // no word any more once the bridge stands
        const { state, result } = tap(game, Number(stone.dataset.index));
        game = state;
        if (result === 'none') return;
        if (result === 'wobble') {
            stone.classList.add('wobble'); // where nothing moves, it gets a rim (bridge.css)
            again(stone);
            return say('Der Stein wackelt. Probier einen anderen!');
        }
        stone.disabled = true;
        stone.classList.add('laid');
        const place = slots[at];
        place.textContent = [...word.answer][at];
        place.classList.add('filled');
        land(place);
        watch(place);
        if (result === 'letter') {
            say(`${word.prompt} (${game.current + 1} von ${total})`);
            return pointNext();
        }
        teach.done();
        const plank = planks[result === 'bridge' ? total - 1 : game.current - 1];
        plank.classList.add('laid');
        right(plank);
        if (result === 'bridge') glad(); else nod();
        clue.textContent = word.solved;
        clue.classList.remove('sentence');
        clue.classList.add('solved');
        fitWords(clue);
        say(result === 'bridge' ? 'Das letzte Brett liegt!' : 'Richtig! Ein Brett liegt.');
        locked = true;
        setTimeout(next, PAUSE);
    });

    stage.append(board);
    show();
}
