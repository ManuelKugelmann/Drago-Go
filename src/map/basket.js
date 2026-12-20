// The berry basket shown on the map: a drawn basket that fills up, instead of a text label.
import { MAX_FOOD } from '../care/food.js';

/** Where up to nine berries lie in the basket, back row first. */
const SPOTS = [[20, 19], [29, 17], [38, 19], [16, 23], [25, 22], [34, 22], [42, 23], [21, 26], [37, 26]];

/** Pure: how many berries are drawn for count berries – none when empty, all nine when the basket is full. */
export function berriesDrawn(count) {
    const have = Math.max(0, Math.min(MAX_FOOD, Math.round(Number(count) || 0)));
    return have === 0 ? 0 : Math.max(1, Math.round((have / MAX_FOOD) * SPOTS.length));
}

/** Pure: the basket as SVG markup with the number on a wooden tag. */
export function basketSvg(count) {
    const have = Math.max(0, Math.round(Number(count) || 0));
    const berries = SPOTS.slice(0, berriesDrawn(have))
        .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.6" fill="#e8425a" stroke="#a3233b" stroke-width="1.2"/><circle cx="${x - 1.3}" cy="${y - 1.5}" r="1.1" fill="#fff" opacity=".8"/>`)
        .join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 84 56" width="84" height="56" aria-hidden="true">
<ellipse cx="29" cy="51" rx="24" ry="4" fill="rgb(20 30 20 / 0.35)"/>
<path d="M9 22c2-13 10-19 20-19s18 6 20 19" fill="none" stroke="#8a6238" stroke-width="3.5" stroke-linecap="round"/>
${berries}
<path d="M6 24h46l-5 22c-1 3-3 4-6 4H17c-3 0-5-1-6-4z" fill="#d9a441" stroke="#6b4522" stroke-width="2.5" stroke-linejoin="round"/>
<path d="M9 32h40M11 40h36M18 25l3 24M29 25v25M40 25l-3 24" stroke="#a9772a" stroke-width="2" fill="none"/>
<rect x="5" y="21" width="48" height="6" rx="3" fill="#e8bf63" stroke="#6b4522" stroke-width="2"/>
<rect x="50" y="26" width="32" height="24" rx="6" fill="#a8743f" stroke="#6b4522" stroke-width="2.5"/>
<text x="66" y="44" text-anchor="middle" font-size="18" font-weight="700" fill="#fff5d9" font-family="inherit">${have}</text>
</svg>`;
}
