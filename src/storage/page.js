// A page of an exercise book on the wall of the first questions (asking.js): ruled lines with a box before each, which a tap ticks. The class (grade.js)
// and how far it has come (topics.js) are asked on it.
import './page.css';
import { kitMark } from '../kit/kit.js';
import { wall } from './asking.js';

/** The page and the board in the grass that leads on, as html. numbered: it is one of several */
export const pageOn = (heading = '', { numbered = false } = {}) => `${wall(`<div class="page"><h3>${heading}</h3><div class="page-lines"></div>${numbered ? '<small class="page-number"></small>' : ''}</div>`)}
    <div class="asking-foot"><button type="button" class="subjects-done">Weiter</button></div>`;

/** A line as html. name, value: the data attribute it carries; pressed: 'true' ticked, 'mixed' hatched, 'false' empty; words: html */
export const pageLine = (name, value, pressed, words) => `<button type="button" class="page-line" data-${name}="${value}" aria-pressed="${pressed}"><span class="page-box">${kitMark('tick', '✓')}</span><span>${words}</span></button>`;

/** Rules the page: equal shares, whatever is written in them. */
export function rule(lines, rows, columns) {
    lines.style.gridTemplate = `repeat(${rows}, minmax(0, 1fr)) / repeat(${columns}, minmax(0, 1fr))`;
}
