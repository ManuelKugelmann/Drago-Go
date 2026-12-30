// "Was ist mehr?" screen: scales on a market table in the town square with a sum in each bowl. The child taps the one that is more; then the heavier
// bowl sinks, both values are shown and a line says why, so a wrong tap still teaches; then the next pair comes.
import './compare.css';
import { artUrl } from '../../art.js';
import { answered } from '../counted.js';
import { lights } from '../../kit/lights.js';
import { createScales, fill } from '../../kit/scales.js';
import { pause, READ_MISSED } from '../../pause.js';
import { everySecond } from '../../tasks/chapters.js';
import { tapOn } from '../hand.js';
import { closed } from '../../storage/learned.js';
import { PAIRS, NEEDED, newRound, isRight, isWon, reason } from './rules.js';

const READ = 1600; // ms to read the worked-out values of a right answer before the next pair

const TILT = 9; // degrees
const LONG = 6, LONGER = 9; // characters of a sum that still fit on a stone in large writing, and in smaller

export const options = { stands: [{ on: '.compare', x: 0.12, y: 0.556, high: 168, part: 0.215, sideways: false }, { x: 0.25, y: 0.8, high: 220, sideways: true }] };

export function start(stage, { friend, grade, random, say, watch = () => {}, finish, teach }) {
    const pairs = newRound({ grade, random, closed: closed() }), counts = everySecond();
    let current = 0;
    let right = 0;
    let locked = false;

    const board = document.createElement('div');
    board.className = 'compare';
    for (const [name, thing] of [['table', 'stall-table'], ['goods', 'stall-goods']]) board.style.setProperty(`--${name}`, artUrl(`things/${thing}`));
    board.innerHTML = '<div class="compare-scene"><i class="compare-table"></i><i class="compare-goods"></i></div>';
    const scales = createScales({ tag: 'button' }), { beam } = scales, term = (side) => scales.bowls[side];
    for (const bowl of Object.values(scales.bowls)) { bowl.type = 'button'; bowl.classList.add('compare-term'); }
    board.querySelector('.compare-scene').append(scales.node);
    const way = lights(PAIRS);
    board.querySelector('.compare-scene').append(way.node);

    function show() {
        scales.tilt(0);
        way.now(current);
        for (const side of ['left', 'right']) {
            const element = term(side), { text } = pairs[current][side];
            element.classList.remove('larger', 'picked');
            const stone = Object.assign(document.createElement('span'), { className: 'compare-stone', innerHTML: '<span class="compare-text"></span><span class="compare-value"></span>' });
            fill(element, stone); // a new one is laid in
            element.querySelector('.compare-text').textContent = text;
            const { classList } = element.querySelector('.compare-text');
            classList.toggle('long', text.length > LONG);
            classList.toggle('longer', text.length > LONGER);
            classList.toggle('two-lines', text.includes('%')); // "50 %", and under it "von 168"
        }
        say(current === 0 ? `Was ist mehr? Schaffst du ${NEEDED} von ${PAIRS}?` : `Was ist mehr? (${current + 1} von ${PAIRS})`);
        teach.steps(() => [
            { on: beam, line: 'Zwei Steine liegen auf der Waage. Tippe den an, auf dem mehr steht.', way: tapOn(term('left'), term('right')) }, // one or the other
            { on: scales.post, line: 'Danach zeigt dir die Waage, was mehr ist.' },
        ]);
    }

    function answer(side) {
        const pair = pairs[current];
        const correct = isRight(pair, side);
        teach.done();
        if (correct) {
            right += 1;
            if (counts(pair.chapter)) answered(pair.chapter, true);
        } else answered(pair.chapter, false);
        way.set(current, correct ? 'lit' : 'low');
        term(side).classList.add('picked');
        term(pair.larger).classList.add('larger');
        scales.tilt(pair.larger === 'left' ? -TILT : TILT);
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
        const term = event.target.closest('.compare-term'), side = term?.dataset.side;
        if (side && !locked) { watch(term); answer(side); } // the dragon looks at the side that was chosen
    });

    stage.append(board);
    show();
}
