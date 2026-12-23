// "Wörter sortieren" screen: a word, three bins, tap the right one. After every tap the right bin
// is shown, so a wrong tap still teaches; then the next word comes – after a wrong tap later, or on a tap.
import './articles.css';
import { showFitted } from '../fit.js';
import { pause, READ_RIGHT, READ_MISSED } from '../../pause.js';
import { WORDS, NEEDED, newRound, isRight, isWon } from './rules.js';

export const options = { grows: true };

export function start(stage, { friend, grade, random, say, finish }) {
    const { prompt, items } = newRound({ subject: friend.subject, grade, random });
    let current = 0;
    let right = 0;
    let locked = false;

    const board = document.createElement('div');
    board.className = 'sort';
    board.innerHTML = `
        <div class="sort-dots" aria-hidden="true"></div>
        <p class="sort-word"></p>
        <div class="sort-bins"></div>`;
    const dots = Array.from({ length: items.length }, () => board.querySelector('.sort-dots').appendChild(document.createElement('span')));
    const word = board.querySelector('.sort-word');
    const bins = board.querySelector('.sort-bins');

    function show() {
        const item = items[current];
        showFitted(word, item.word);
        word.classList.remove('solved');
        bins.replaceChildren(...item.bins.map((text) => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'sort-bin';
            button.textContent = text;
            return button;
        }));
        say(current === 0 ? `${prompt} Schaffst du ${NEEDED} von ${items.length}?` : `${prompt} (${current + 1} von ${items.length})`);
    }

    function answer(button) {
        const item = items[current];
        const correct = isRight(item, button.textContent);
        if (correct) right += 1;
        dots[current].className = correct ? 'right' : 'wrong';
        button.classList.add('picked');
        [...bins.children].find((each) => each.textContent === item.right).classList.add('right');
        showFitted(word, item.solved);
        word.classList.add('solved');
        say(correct ? `Richtig!${item.why ? ` ${item.why}` : ''}` : item.why ?? 'Schau, so ist es richtig.');
        locked = true;
        pause(board, correct ? READ_RIGHT : READ_MISSED, next);
    }

    function next() {
        locked = false;
        current += 1;
        if (current < items.length) return show();
        const won = isWon(right);
        finish(won, won ? undefined : `${right} von ${WORDS} richtig. ${friend.name} hat gern mit dir gespielt. Schaffst du ${NEEDED}?`);
    }

    bins.addEventListener('click', (event) => {
        const button = event.target.closest('.sort-bin');
        if (button && !locked) answer(button);
    });

    stage.append(board);
    show();
}
