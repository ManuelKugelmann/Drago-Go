// A page of an exercise book on the wall of the first questions (asking.js): ruled lines with a box before each, which a tap ticks. The school (school.js), the class (grade.js)
// and how far it has come (topics.js) are asked on it.
import './page.css';
import { kitMark } from '../kit/kit.js';
import { wall } from './asking.js';
import { columnsFor } from './grade-value.js';

/** The page and the board in the grass that leads on, as html. numbered: it is one of several */
export const pageOn = (heading = '', { numbered = false } = {}) => `${wall(`<div class="page"><h3>${heading}</h3><div class="page-lines"></div>${numbered ? '<small class="page-number"></small>' : ''}</div>`)}
    <div class="asking-foot"><button type="button" class="subjects-done">Weiter</button></div>`;

/** A line as html. name, value: the data attribute it carries; pressed: 'true' ticked, 'mixed' hatched, 'false' empty; words: html */
export const pageLine = (name, value, pressed, words) => `<button type="button" class="page-line" data-${name}="${value}" aria-pressed="${pressed}"><span class="page-box">${kitMark('tick', '✓')}</span><span>${words}</span></button>`;

/** Rules the page: equal shares, whatever is written in them. */
export function rule(lines, rows, columns) {
    lines.style.gridTemplate = `repeat(${rows}, minmax(0, 1fr)) / repeat(${columns}, minmax(0, 1fr))`;
}

const FEWEST = 5; // the page is ruled for so many lines at least: few of them are not spread over all of it
const TICK_MS = 260; // so long the tick is seen before a tap leads on

/**
 * One question whose answers stand on the lines of a page, one of them ticked. lines: [{ value, words: html }]; now: the value that is ticked already, or null; back: whether the way out goes back;
 * direct: a tap answers, otherwise the board under the page does; missing: what is said when nothing is ticked yet. -> the value, or null for the way back
 */
export function askLine(scene, { title, hint, heading, lines, now, back = false, direct = false, missing }) {
    let chosen = now, leave = null;
    const world = scene.ask({ title, hint, world: pageOn(heading), back: back ? () => leave(null) : null }), sheet = world.querySelector('.page-lines'), board = world.querySelector('.subjects-done');
    sheet.classList.add('classes');
    sheet.innerHTML = lines.map(({ value, words }) => pageLine('answer', value, value === now, words)).join('');
    board.style.visibility = direct ? 'hidden' : '';
    const fold = new ResizeObserver(() => {
        const high = sheet.clientHeight, columns = columnsFor(lines.length, high), rows = Math.ceil(lines.length / columns);
        sheet.classList.toggle('many', columns > 2);
        rule(sheet, columns > 1 || columnsFor(FEWEST, high) > 1 ? rows : Math.max(rows, FEWEST), columns);
    });
    fold.observe(sheet);
    (sheet.querySelector('[aria-pressed="true"]') ?? sheet.firstElementChild).focus({ preventScroll: true });
    return new Promise((resolve) => {
        leave = resolve;
        world.addEventListener('click', (event) => {
            const line = event.target.closest('[data-answer]');
            if (world.dataset.done) return;
            if (line) {
                if (chosen === null) scene.say(hint);
                chosen = lines[[...sheet.children].indexOf(line)].value;
                for (const each of sheet.children) each.setAttribute('aria-pressed', each === line);
            }
            if (line ? !direct : !event.target.closest('.subjects-done')) return;
            if (chosen === null) return scene.say(missing);
            world.dataset.done = 'yes';
            setTimeout(() => resolve(chosen), line ? TICK_MS : 0);
        });
    }).finally(() => fold.disconnect());
}
