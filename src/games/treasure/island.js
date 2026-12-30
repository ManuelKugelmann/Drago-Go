// "Schatzkarte": an old sheet of paper with an island drawn on it, as SVG markup: ink over washes, small painted trees for the woods. Where what lies: country.js.
import { artPath } from '../../art.js';
import { country } from './country.js';
import { ink } from './ink.js';
import { ribbon } from './lines.js';
import { shore } from './shore.js';

const OVER = 9; // px the ragged edge of the sheet reaches over the picture
const PEBBLE = 25; // px: pebbles hold the sheet down at its corners, clear of the crossings
const TREES = { firs: ['sprites/tree-afar-fir', 'sprites/tree-afar-spruce'], leafy: ['sprites/tree-afar-oak', 'sprites/tree-afar-linden'] };
const COAST = [4, 8]; // px off the shore: the lines that follow it on the water
const FOLD = 11; // px to both sides of a crease
const FLOOR = 0.62; // of a tree's height: so wide the ground is dark round its foot
const RIVER = [1.2, 5.5]; // px wide at its source and at the sea

/** A pebble on every corner of the sheet, each a little different and with its shade on the paper. */
const pebbles = (width, height) => [[-3, -2, 2, 1], [width + 1, 0, 4, 0.9], [-1, height, 5, 0.86], [width + 2, height + 1, 1, 1.06]].map(([x, y, stone, size]) => {
    const wide = PEBBLE * size;
    return `<ellipse class="treasure-shade" cx="${x + 2.5}" cy="${y + 4}" rx="${wide * 0.5}" ry="${wide * 0.36}"/><image href="${artPath(`things/stone-${stone}`)}" x="${x - wide / 2}" y="${y - wide / 2}" width="${wide}" height="${wide}"/>`;
}).join('');

/** The sheet was folded and carried about: soft creases, light on one side and dark on the other. */
const folds = (width, height) => {
    const crease = (id, turned) => `<linearGradient id="${id}"${turned ? ' x2="0" y2="1"' : ''}><stop offset="0" stop-color="#4c3826" stop-opacity="0"/><stop offset="0.47" stop-color="#4c3826" stop-opacity="0.2"/><stop offset="0.5" stop-color="#fffae6" stop-opacity="0.42"/><stop offset="0.56" stop-color="#fffae6" stop-opacity="0.16"/><stop offset="1" stop-color="#fffae6" stop-opacity="0"/></linearGradient>`;
    return `<defs>${crease('treasure-fold', false)}${crease('treasure-bend', true)}</defs><rect fill="url(#treasure-fold)" x="${width / 2 - FOLD}" width="${2 * FOLD}" height="${height}"/><rect fill="url(#treasure-bend)" y="${height / 2 - FOLD}" width="${width}" height="${2 * FOLD}"/>`;
};

/** Washes that run out towards the foot of what is drawn, and the soft shade on the ground round trees and grass. */
const FADING = { rock: '#cfae7c', green: '#b9c07e', sand: '#fbf0cf', shade: '#4a3e28' }, THIN = { shade: 0.36 };
const fades = `${Object.entries(FADING).map(([tone, color]) => `<linearGradient id="treasure-wash-${tone}" x2="0" y2="1">${[[0.5, 1], [1, 0]].map(([at, much]) => `<stop offset="${at}" stop-color="${color}" stop-opacity="${much * (THIN[tone] ?? 1)}"/>`).join('')}</linearGradient>`).join('')}<radialGradient id="treasure-floor">${[[0, 0.62], [0.5, 0.42], [1, 0]].map(([at, much]) => `<stop offset="${at}" stop-color="#6d8148" stop-opacity="${much}"/>`).join('')}</radialGradient>`;

/** squares: as for country(). The colours below the paintings show where these do not load (treasure.css). */
export function island(width, height, squares) {
    const outline = shore(width, height), { meadows, heights, things, trees, river } = country(width, height, squares);
    const tile = (id, art, size) => `<pattern id="${id}" width="${size}" height="${size}" patternUnits="userSpaceOnUse"><image href="${artPath(art)}" width="${size}" height="${size}"/></pattern>`;
    const washes = (name, paths) => `<g class="${name}">${paths.map((d) => `<path d="${d}"/>`).join('')}</g>`;
    return `<defs>${tile('treasure-sand', 'adventure/ground-island-low', 300)}${tile('treasure-meadow', 'adventure/ground-island-floor', 260)}${fades}<clipPath id="treasure-land"><path d="${outline}"/></clipPath></defs>`
        + `<rect class="treasure-paper" width="${width}" height="${height}" rx="6"/><image href="${artPath('boards/sheet')}" x="${-OVER}" y="${-OVER}" width="${width + 2 * OVER}" height="${height + 2 * OVER}" preserveAspectRatio="none"/>`
        + [24, 15, 7].map((wide) => `<path class="treasure-sea" stroke-width="${wide}" d="${outline}"/>`).join('') + COAST.map((out) => `<path class="treasure-coast" d="${shore(width, height, out)}"/>`).join('')
        + `<path class="treasure-ground" d="${outline}"/><path class="treasure-sand" fill="url(#treasure-sand)" d="${outline}"/>`
        + `<g clip-path="url(#treasure-land)">${washes('treasure-meadows', meadows)}${washes('treasure-heights', heights)}<g class="treasure-floors">${trees.map(({ x, y, high }) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(high * FLOOR).toFixed(1)}"/>`).join('')}</g>`
        + `${river ? `<path class="treasure-river" d="${ribbon(river, ...RIVER)}"/>` : ''}</g>`
        + `<g class="treasure-drawn">${things.map(({ kind, n, x, y, size }) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${size.toFixed(2)})">${ink(kind, n)}</g>`).join('')}</g>`
        + `<g class="treasure-woods">${trees.map(({ kind, n, x, y, high }) => `<image href="${artPath(TREES[kind][n])}" x="${(x - high / 2).toFixed(1)}" y="${(y - high * 0.62).toFixed(1)}" width="${high.toFixed(1)}" height="${high.toFixed(1)}"/>`).join('')}</g>`
        + `<path class="treasure-shore" d="${outline}"/>${folds(width, height)}` + pebbles(width, height);
}
