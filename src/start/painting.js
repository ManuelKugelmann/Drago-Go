// The painting of the hill, as the page itself shows it (start.css) until the hill in depth is there (hill.js), and two paintings in one.
import { artUrl } from '../art.js';
import { START_GLIMPSES } from '../data/glimpseStart.js';
import { pictures } from '../kit/appear.js';

const LAYERS = ['near', 'behind'];
const faded = (one, other, part) => `-webkit-cross-fade(${one}, ${other}, ${(part * 100).toFixed(1)}%)`;

/** screen: the start screen; arts, part: of hillAt() (between.js), art: the nearer one, for a browser that shows one picture at a time. Both layers come at once: a soft glimpse of them stands there until then (scripts/glimpse.py). */
export function hangHill(screen, { art, arts, part }) {
    const both = part > 0 && CSS.supports('background-image', faded('url(a)', 'url(b)', 0.5)), shown = both ? arts : [art];
    const painted = (url) => (both ? faded(url(arts[0]), url(arts[1]), part) : url(art)), glimpse = painted((name) => `url("${START_GLIMPSES[name]}")`);
    const hang = (urls) => screen.style.setProperty('--art', urls.join(', '));
    hang([glimpse]);
    pictures(shown.flatMap((name) => LAYERS.map((layer) => `deep/${name}-${layer}`))).then(() => hang([...LAYERS.map((layer) => painted((name) => artUrl(`deep/${name}-${layer}`))), glimpse]));
}

/** Two pictures of the same size, one going over into the other. part: how much of the second, 0 .. 1. -> a picture that can be let go like theirs (unpacked.js), and they are let go */
export function mixed(one, other, part) {
    const canvas = Object.assign(document.createElement('canvas'), { width: one.width, height: one.height }), ctx = canvas.getContext('2d');
    ctx.globalAlpha = 1 - part;
    ctx.drawImage(one, 0, 0);
    ctx.globalCompositeOperation = 'lighter'; // the sum of both shares, also where a layer is half clear
    ctx.globalAlpha = part;
    ctx.drawImage(other, 0, 0);
    for (const picture of [one, other]) picture.close?.();
    canvas.close = () => { canvas.width = canvas.height = 0; };
    return canvas;
}
