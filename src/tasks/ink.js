// What every figure under an explanation is made of: SVG text for lines of ink, words, and steps that come one after the other. Pure.
export const WIDE = 240, EDGE = 2;
export const at = (value) => Math.round(value * 10) / 10;
/** name: a class in kit/figure.css; words stand in the middle of x, 'side' ones begin and 'end' ones end there. */
export const text = (x, y, words, name = '') => `<text x="${at(x)}" y="${at(y)}"${name && ` class="${name}"`}>${words}</text>`;
export const path = (d, name = '') => `<path${name && ` class="${name}"`} d="${d}"/>`;
/** larger: by how much it is shown larger than it is drawn */
export const svg = (wide, high, inside, larger = 1) => `<svg class="figure" style="--wide:${at(wide * larger)}" viewBox="0 0 ${at(wide)} ${at(high)}" aria-hidden="true">${inside}</svg>`;
export const step = (inside, index) => `<g class="step" style="--step:${index}">${inside}</g>`;
