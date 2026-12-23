// "Was ist mehr?" screen: scales on the market place with a sum in each bowl. The child taps the one that is more; then the heavier
// bowl sinks, both values are shown and a line says why, so a wrong tap still teaches; then the next pair comes.
import './compare.css';
import { artUrl } from '../../art.js';
import { pause, READ_MISSED } from '../../pause.js';
import { PAIRS, NEEDED, newRound, isRight, isWon, reason } from './rules.js';

const READ = 1600; // ms to read the worked-out values of a right answer before the next pair

const LONG = 6; // characters of a sum that still fit on a stone in large writing

export const options = { grows: true };

export function start(stage, { friend, grade, random, say, finish }) {
    const pairs = newRound({ grade, random });
    let current = 0;
    let right = 0;
    let locked = false;

    const board = document.createElement('div');
    board.className = 'compare';
    for (const [name, thing] of [['post', 'scales-post'], ['beam', 'scales-beam'], ['bowl', 'scales-bowl'], ['weight', 'scoop-weight-1']]) board.style.setProperty(`--${name}`, artUrl(`things/${thing}`));
    board.innerHTML = `
        <div class="compare-scene">
            <i class="compare-post"></i>
            <div class="compare-beam">
                <button type="button" class="compare-term" data-side="left"></button>
                <button type="button" class="compare-term" data-side="right"></button>
            </div>
            <div class="compare-dots" aria-hidden="true"></div>
        </div>`;
    const beam = board.querySelector('.compare-beam');
    const term = (side) => board.querySelector(`[data-side="${side}"]`);
    const dots = Array.from({ length: PAIRS }, () => board.querySelector('.compare-dots').appendChild(document.createElement('span')));

    function show() {
        delete beam.dataset.heavy;
        for (const side of ['left', 'right']) {
            const element = term(side), { text } = pairs[current][side];
            element.classList.remove('larger', 'picked');
            element.innerHTML = '<span class="compare-stone"><span class="compare-text"></span><span class="compare-value"></span></span><i class="compare-rim"></i>'; // a new stone is laid in
            element.querySelector('.compare-text').textContent = text;
            element.querySelector('.compare-text').classList.toggle('long', text.length > LONG);
        }
        say(current === 0 ? `Was ist mehr? Tippe es an. Schaffst du ${NEEDED} von ${PAIRS}?` : `Was ist mehr? Tippe es an. (${current + 1} von ${PAIRS})`);
    }

    function answer(side) {
        const pair = pairs[current];
        const correct = isRight(pair, side);
        if (correct) right += 1;
        dots[current].className = correct ? 'right' : 'wrong';
        term(side).classList.add('picked');
        term(pair.larger).classList.add('larger');
        beam.dataset.heavy = pair.larger;
        for (const each of ['left', 'right']) {
            term(each).querySelector('.compare-value').textContent = pair[each].shown === null ? '' : `= ${pair[each].shown}`;
        }
        say(correct ? `Richtig! ${reason(pair)}` : reason(pair));
        locked = true;
        pause(board, correct ? READ : READ_MISSED, next);
    }

    function next() {
        locked = false;
        current += 1;
        if (current < PAIRS) return show();
        const won = isWon(right);
        finish(won, won ? undefined : `${right} von ${PAIRS} richtig. ${friend.name} hat gern mit dir gespielt. Schaffst du ${NEEDED}?`);
    }

    board.addEventListener('click', (event) => {
        const side = event.target.closest('.compare-term')?.dataset.side;
        if (side && !locked) answer(side);
    });

    stage.append(board);
    show();
}
