// The landscape round the garden: painted layers behind and in front of the lawn that move at their own speed. Pure.
// Lengths are scene units (data/garden.js). The lawn with its wall is the ground everything stands on (speed 1).
import { backdropOf } from '../data/backdrops.js';
import { SCENE } from '../data/garden.js';
import { circle, each, ellipse, line, rect } from './shapes/svg.js';

export const BACKDROP = backdropOf('garden');
/** Behind the wall, far to near: `top` and `height` of the layer, its picture (public/art/), or those that stand at its left and right end. */
export const BEHIND = [
    { id: 'sky', art: BACKDROP.far, speed: 0.1, top: 0, height: 400 },
    { id: 'walls', ends: BACKDROP.walls, speed: 0.42, top: -210, height: 478 },
    { id: 'trees', art: 'garden/trees', speed: 0.74, top: -68, height: 336 },
];

export const FRONT_SPEED = 1.3;
/** Plants right in front of the eye, cut off by the lower edge: x of the middle in the front layer, visible height. */
export const PLANTS = [
    { art: 'garden/plant-1', x: 14, height: 170 },
    { art: 'garden/plant-4', x: 565, height: 96 },
    { art: 'garden/plant-3', x: 1062, height: 92, turned: true },
    { art: 'garden/plant-2', x: 1306, height: 118 },
    { art: 'garden/plant-1', x: 1650, height: 104, turned: true },
    { art: 'garden/plant-3', x: 2190, height: 165 },
];
/** And while snow lies. */
export const WINTER_PLANTS = [
    { art: 'adventure/snow-bush', x: 20, height: 128 },
    { art: 'adventure/snow-rock', x: 600, height: 62 },
    { art: 'adventure/snow-bush', x: 1070, height: 86, turned: true },
    { art: 'adventure/snow-fir-2', x: 1306, height: 128 },
    { art: 'adventure/snow-bush', x: 1660, height: 92 },
    { art: 'adventure/snow-fir', x: 2196, height: 168 },
];
export const PLANT_SUNK = 0.14; // share of a plant that lies below the lower edge

const { width, height, horizon } = SCENE;
const svg = (top, high, inner) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 ${top} ${width} ${high}" preserveAspectRatio="xMinYMid slice" aria-hidden="true">${inner}</svg>`;

const SUMMER = { trees: ['#5f9f5a', '#4f8f52'], grass: ['#a9d77a', '#6fb35a'], blades: '#5fa351' };
const WINTER = { trees: ['#e6edf4', '#d3deea'], grass: ['#f6f8fb', '#cbd8e8'], blades: '#a9b9ca' };

/** The layers drawn by code, for when a picture is missing: { sky, trees, lawn } */
export function drawnLayers(winter = false) {
    const { trees, grass, blades } = winter ? WINTER : SUMMER;
    const box = Object.fromEntries(BEHIND.map((layer) => [layer.id, [layer.top, layer.height]])), { haze, rock, light } = BACKDROP.drawn;
    return {
        sky: svg(...box.sky, rect(0, 0, width, 400, haze) + each(5, (i) => ellipse(i * 450, 60 + (i % 2) * 40, 210, 330, rock, ' opacity="0.55"')) + each(4, (i) => ellipse(225 + i * 450, 260, 90, 190, light, ' opacity="0.8"'))),
        trees: svg(...box.trees, each(19, (i) => rect(34 + i * 96, horizon - 24, 12, 50, '#7a5a3a') + circle(40 + i * 96, horizon - 42 - (i % 3) * 16, 46 + (i % 4) * 8, trees[(i + 1) % 2]))),
        lawn: svg(0, height, '<defs><linearGradient id="garden-grass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + grass[0] + '"/><stop offset="1" stop-color="' + grass[1] + '"/></linearGradient></defs>'
            + rect(0, horizon + 4, width, 26, '#c9bfae') + each(37, (i) => rect(i * 50 - (i % 2) * 12, horizon + 4 + (i % 2) * 13, 46, 11, i % 3 ? '#b9ae9c' : '#d6cdbd', 3))
            + rect(0, horizon + 28, width, height - horizon - 28, 'url(#garden-grass)')
            + each(60, (i) => line(`M${(i * 173) % width} ${horizon + 60 + ((i * 97) % (height - horizon - 80))}l-4 -12m4 12l5 -11`, blades, 2.5, ' opacity="0.6"'))),
    };
}
