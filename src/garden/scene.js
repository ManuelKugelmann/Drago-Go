// What stands in the garden as one SVG without a ground: what grows wild where nothing is restored yet, and every finished step
// in the look the child chose. The landscape behind it is drawn in landscape.js.
import { ROOM } from '../ambient/shine.js';
import { SCENE, STEPS } from '../data/garden.js';
import { GARDEN_ART } from '../data/gardenArt.js';
import { TUFTS, WILD } from '../data/gardenWild.js';
import { lookOf } from './rules.js';
import * as nestShapes from './shapes/nest.js';
import * as pondShapes from './shapes/pond.js';
import * as meadowShapes from './shapes/meadow.js';
import * as treeShapes from './shapes/tree.js';
import * as berryShapes from './shapes/berries.js';
import { SHADE, SHADOW, circle, each, line, shade } from './shapes/svg.js';

export const SHAPES = { ...nestShapes, ...pondShapes, ...meadowShapes, ...treeShapes, ...berryShapes };

/** Shapes that lie on the ground: they are drawn before everything that stands. */
const FLAT = new Set(['pond', 'lilies', 'path', 'stones', 'blanket', 'beds']);

const place = (step, inner) => `<g transform="translate(${step.at[0]} ${step.at[1]}) scale(${step.size})">${inner}</g>`;

const TUFT = 'grass';
export const wildPath = (name) => (name.includes('/') ? name : `sprites/${name}`);
export const WILD_PLANTS = [...new Set([...Object.values(WILD).flat().map(([name]) => name), TUFT])];

const picture = (href, x, y, size) => `<image href="${href}" x="${x}" y="${y}" width="${size}" height="${size}" preserveAspectRatio="xMidYMax"/>`; // a low one stands on the lower edge, too

// One wild plant on its shade: its picture, or a drawn tangle.
function plant([name, x, y, size, turned], wildArt) {
    const grown = wildArt ? picture(wildArt(name), -size / 2, -size, size)
        : each(5, (i, t) => line(`M${(t - 0.5) * size * 0.5} 0q${(i % 2 ? 1 : -1) * 8} ${-size * 0.3} ${(i % 2 ? -1 : 1) * 6} ${-size * (0.5 + (i % 3) * 0.1)}`, i % 2 ? '#5f8f52' : '#7aa35f', 5)) + circle(0, -size * 0.34, 7, '#8fb46a');
    return `<g transform="translate(${x} ${y})${turned ? ' scale(-1 1)' : ''}">${shade(0, -size * 0.03, size * 0.38, size * 0.08)}${grown}</g>`;
}

const tufts = (step, wildArt) => (wildArt ? (TUFTS[step.id] ?? []).map(([x, size]) => picture(wildArt(TUFT), x - size / 2, 5 - size, size)).join('') : '');

/** The shadows of a drawn thing; its painted picture has none. */
const shadowsOf = (svg) => (svg.match(/<ellipse[^>]*>/g) ?? []).filter((one) => one.includes(SHADOW)).join('');

/** A finished step in a look: painted when art, the address of its picture, is given, else drawn. */
export function thingSvg(step, look, art = '') {
    const drawn = SHAPES[step.shape](...look.colors);
    if (!art) return drawn;
    const [x, y, width, height] = GARDEN_ART[step.id];
    return `${shadowsOf(drawn)}<image href="${art}" x="${x}" y="${y}" width="${width}" height="${height}"/>`;
}

/**
 * Everything that stands in a garden ({ done }). wildArt(name): address of a painted plant for the wild places, null: it is not there now; thingArt(stepId, lookId):
 * address of a painted thing, or ''. Without them all is drawn.
 */
export function sceneSvg(garden, wildArt, thingArt = () => '') {
    const trunk = STEPS.find((step) => step.id === 'tree').at[1];
    const depthOf = (step) => (step.area === 'tree' ? trunk : step.at[1]); // what hangs in the tree is drawn after its crown
    const byDepth = (a, b) => a.depth - b.depth;
    const finished = STEPS.filter((step) => garden.done[step.id]);
    const started = new Set(finished.map((step) => step.area)); // an area is cleared with its first step
    const wild = Object.entries(WILD).flatMap(([area, plants]) => (started.has(area) ? [] : plants)).filter(([name]) => wildArt?.(name) !== null);
    const built = (step) => { const look = lookOf(garden, step.id); return place(step, thingSvg(step, look, thingArt(step.id, look.id)) + tufts(step, wildArt)); };
    const standing = [...finished.filter((step) => !FLAT.has(step.shape)).map((step) => ({ depth: depthOf(step), svg: built(step) })), ...wild.map((one) => ({ depth: one[2], svg: plant(one, wildArt) }))];
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SCENE.width} ${SCENE.height}" preserveAspectRatio="xMidYMid slice">${SHADE}`
        + finished.filter((step) => FLAT.has(step.shape)).map(built).join('') + standing.sort(byDepth).map((item) => item.svg).join('') + '</svg>';
}

const FLAME = [45, -70], SHINE = 120; // the light of the lantern: its middle, and how far it reaches
const CONE = 66; // half the size of what hangs there, for the light round it (ambient/shine.js)

const WINDOWS = [[-32, -38], [32, -38]], PANE = 8; // the round windows of the tree house (scripts/garden_things.py)

const glow = (id, colour, strong) => `<radialGradient id="${id}"><stop stop-color="${colour}" stop-opacity="${strong}"/><stop offset="0.3" stop-color="#ffd98a" stop-opacity="${strong * 0.42}"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient>`;
const litWindow = ([x, y], grows) => circle(x, y, PANE, '#f6cf86') + line(`M${x - PANE} ${y}h${2 * PANE}M${x} ${y - PANE}v${2 * PANE}`, '#5a3b28', 1.6) + circle(x, y, PANE * 4 * grows, 'url(#garden-window)');

/** What shines by itself: in the dark the lantern, and the windows of the tree house. air: { grows, much } of ambient/shine.js and round: the address of the light round a lamp that hangs. */
export function shiningSvg(garden, dark = false, { grows = 1, much = 1, round = null } = {}) {
    const lit = (id) => dark && garden.done[id] && STEPS.find((step) => step.id === id), lantern = lit('lantern'), house = lit('house');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SCENE.width} ${SCENE.height}" preserveAspectRatio="xMidYMid slice">`
        + (lantern ? glow('garden-glow', lookOf(garden, 'lantern').colors[0], 0.9) + place(lantern, (round ? `<image href="${round}" x="${FLAME[0] - CONE * ROOM * grows}" y="${FLAME[1] - CONE * ROOM * grows}" width="${2 * CONE * ROOM * grows}" height="${2 * CONE * ROOM * grows}" opacity="${0.8 * much}"/>` : '') + circle(...FLAME, SHINE * grows, 'url(#garden-glow)')) : '')
        + (house ? glow('garden-window', '#ffe2a0', 0.6) + place(house, WINDOWS.map((at) => litWindow(at, grows)).join('')) : '') + '</svg>';
}
