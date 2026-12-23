// "Was ist mehr?" screen: two terms, tap the larger one. After every tap both values are shown and a line
// says why the larger one is more, so a wrong tap still teaches; then the next pair comes.
import './compare.css';
import { pause, READ_MISSED } from '../../pause.js';
import { PAIRS, NEEDED, newRound, isRight, isWon, reason } from './rules.js';

const READ = 1600; // ms to read the worked-out values of a right answer before the next pair

export const options = { grows: true };

export function start(stage, { friend, grade, random, say, finish }) {
    const pairs = newRound({ grade, random });
    let current = 0;
    let right = 0;
    let locked = false;

    const board = document.createElement('div');
    board.className = 'compare';
    board.innerHTML = `
        <div class="compare-dots" aria-hidden="true"></div>
        <button type="button" class="compare-term" data-side="left"><span class="compare-text"></span><span class="compare-value"></span></button>
        <p class="compare-or">oder</p>
        <button type="button" class="compare-term" data-side="right"><span class="compare-text"></span><span class="compare-value"></span></button>`;
    const term = (side) => board.querySelector(`[data-side="${side}"]`);
    const dots = Array.from({ length: PAIRS }, () => board.querySelector('.compare-dots').appendChild(document.createElement('span')));

    function show() {
        for (const side of ['left', 'right']) {
            const element = term(side);
            element.classList.remove('larger', 'picked');
            element.querySelector('.compare-text').textContent = pairs[current][side].text;
            element.querySelector('.compare-value').textContent = '';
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
