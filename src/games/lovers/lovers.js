// "Verliebte Zahlen" screen: a heart with the target, twelve number stones in an old garden wall; tap two that make the target together.
// A lamp for every try that may go wrong: one goes out when two stones do not fit.
import './lovers.css';
import { again, arrive, hop, land, right as cheer } from '../../motion.js';
import { newRound, chapterOf, choose, isPair, isReckoned, isWon, saidOf, sumOf, WRONG_ALLOWED } from './rules.js';
import { LOVERS_TEXT } from '../../data/lovers.js';
import { answered as counted } from '../counted.js';
import { closed } from '../../storage/learned.js';
import { tapOn } from '../hand.js';
import { snowFor } from '../in-snow.js';
import { pictures } from '../../kit/appear.js';
import { lights } from '../../kit/lights.js';
import { strewnStyle } from '../../space/strewn.js';

const PAUSE = 1300; // ms to see the cleared board before the next one
const NO_TEACH = { active: false, steps() {}, point() {}, done() {} };

export const options = { strips: true, stands: [{ on: '.lovers-stones', x: 0.15, y: -0.19, high: 150 }] };

export function start(stage, { friend, grade, random, fresh, say, glad, nod, watch, finish, teach = NO_TEACH }) {
    let game = newRound({ grade, random, fresh, closed: closed() });
    let picked = null; // index of the stone tapped first
    let locked = false;

    const root = document.createElement('div');
    root.className = 'lovers';
    root.innerHTML = '<p class="lovers-heart"><span></span></p><p class="lovers-misses" role="img" aria-live="polite"></p><div class="lovers-stones"></div>';
    const heart = root.querySelector('.lovers-heart span'), stones = root.querySelector('.lovers-stones'), misses = root.querySelector('.lovers-misses');
    const tries = lights(WRONG_ALLOWED), hangSnow = snowFor(root, 'lovers', false);
    misses.append(tries.node);
    function showTries() {
        const left = Math.max(0, WRONG_ALLOWED - game.wrong);
        tries.all(Array.from({ length: WRONG_ALLOWED }, (_, index) => (index < left ? 'lit' : '')));
        misses.setAttribute('aria-label', LOVERS_TEXT.tries(left));
    }
    const board = () => game.boards[game.current];
    const fumbled = new Set(); // stones of this board that were in a pair that did not fit: what is found with them later was not at the first go
    const stone = (index) => stones.children[index];

    function show() {
        const { heart: target, texts, writes } = board();
        heart.textContent = target;
        stones.classList.toggle('long', Boolean(writes)); // fractions, comma numbers, percent: smaller writing (lovers.css)
        if (game.current > 0) hop(heart.parentElement); // a new target on the second board: the heart hops, so the change is seen
        stones.replaceChildren(...texts.map((text, index) => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'lovers-stone';
            button.dataset.index = index;
            button.style.cssText = strewnStyle(index, 4);
            button.textContent = text;
            return button;
        }));
        arrive([...stones.children]);
        picked = null;
        const which = `(${game.current + 1} von ${game.boards.length})`;
        say([`${LOVERS_TEXT.ask(target)} ${which}`, `${LOVERS_TEXT.askShort(target)} ${which}`]);
        const lines = LOVERS_TEXT.steps(target);
        teach.steps(() => {
            const one = board().stones.findIndex((_, index) => !game.gone.includes(index) && partnerOf(index) >= 0); // a stone that still has its partner
            return [
                { on: heart.parentElement, line: lines[0] },
                ...(one < 0 ? [] : [{ on: stone(one), line: lines[1], way: tapOn(stone(one), stone(partnerOf(one))) }]),
            ];
        });
    }

    function next() {
        if (!root.isConnected) return; // the game was closed during the pause
        locked = false;
        if (!game.done) return show();
        const won = isWon(game);
        finish(won, won ? LOVERS_TEXT.won(friend.name) : [LOVERS_TEXT.again(game.wrong, WRONG_ALLOWED, friend.name), LOVERS_TEXT.againShort(game.wrong, WRONG_ALLOWED)]);
    }

    /** The first stone still there that is in love with this one. */
    const partnerOf = (index) => board().stones.findIndex((_, other) => isPair(board(), index, other) && !game.gone.includes(other));

    function shake(button) {
        button.classList.remove('picked');
        button.classList.add('wobble'); // where nothing moves, its frame is dimmed (lovers.css)
        again(button);
    }

    stones.addEventListener('click', (event) => {
        const button = event.target.closest('.lovers-stone');
        if (!button || locked || button.disabled) return;
        const index = Number(button.dataset.index), { heart: target, texts } = board();
        if (picked === null || picked === index) { // first stone, or the same again: take it back
            picked = picked === index ? null : index;
            button.classList.toggle('picked', picked === index);
            button.classList.remove('wobble');
            if (picked === index) { land(button); watch(button); }
            const line = picked === null ? LOVERS_TEXT.ask(target) : LOVERS_TEXT.partner(texts[index], target);
            if (teach.active) teach.point(picked === null ? null : stone(partnerOf(index)), line); else say(line);
            return;
        }
        const first = picked, said = saidOf(board(), first, index), chapter = chapterOf(board()), sum = sumOf(board(), first), fresh = !fumbled.has(first) && !fumbled.has(index), reckoned = isReckoned(game);
        const { state, result } = choose(game, first, index);
        game = state;
        picked = null;
        if (result === 'none') return;
        // of the exercise book: a pair found at the first go, or its first miss; a pair to know by heart (30 + ? = 100) comes back with a dragon after a miss
        if (fresh && (reckoned || result === 'wrong')) counted(chapter, result !== 'wrong', sum);
        if (result === 'wrong') { fumbled.add(first); fumbled.add(index); } else if (result !== 'pair') fumbled.clear(); // the next board has stones of its own
        if (result === 'wrong') {
            shake(stone(first));
            shake(button);
            showTries();
            return say(LOVERS_TEXT.wrong(said.first, said.second, said.sum));
        }
        teach.done();
        for (const each of [stone(first), button]) {
            each.disabled = true;
            each.classList.remove('picked', 'wobble');
            each.classList.add('paired');
            cheer(each);
        }
        if (result === 'pair') nod(); else glad();
        say(LOVERS_TEXT.right(said.first, said.second, target));
        if (result === 'pair') return;
        locked = true;
        setTimeout(next, PAUSE);
    });

    stage.append(root);
    showTries(); // what is counted is in sight from the start
    show();
    return pictures(['boards/garden-wall', 'boards/garden-wall-top']).then(hangSnow); // the wall is there when the game comes into sight
}
