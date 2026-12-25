// What stands in the garden as one SVG without a ground: weeds where nothing is restored yet, and every finished step
// in the look the child chose. The landscape behind it is drawn in landscape.js.
import { SCENE, STEPS } from '../data/garden.js';
import { GARDEN_ART } from '../data/gardenArt.js';
import { lookOf } from './rules.js';
import * as nestShapes from './shapes/nest.js';
import * as pondShapes from './shapes/pond.js';
import * as meadowShapes from './shapes/meadow.js';
import * as treeShapes from './shapes/tree.js';
import * as berryShapes from './shapes/berries.js';
import { SHADOW, circle, each, ellipse, line, path } from './shapes/svg.js';

export const SHAPES = { ...nestShapes, ...pondShapes, ...meadowShapes, ...treeShapes, ...berryShapes };

/** Shapes that lie on the ground: they are drawn before everything that stands. */
const FLAT = new Set(['pond', 'lilies', 'path', 'stones', 'blanket', 'beds']);

const place = (step, inner) => `<g transform="translate(${step.at[0]} ${step.at[1]}) scale(${step.size})">${inner}</g>`;

// Overgrown places in painted plants: [picture, x, size], back to front.
const WILD = [['bush', 4, 92], ['grass', -34, 66], ['reeds', 30, 74], ['grass', 14, 58]];
export const WILD_PLANTS = [...new Set(WILD.map(([name]) => name))];

// A tangle of weeds where an area is still wild.
function weeds(step, cleared, wildArt) {
    const painted = (turn) => ellipse(0, 4, 54, 11, 'rgb(20 50 30 / 0.25)') + WILD.slice(turn % 2).map(([name, x, size]) => `<image href="${wildArt(name)}" x="${x - size / 2}" y="${8 - size}" width="${size}" height="${size}"/>`).join('');
    const tangle = cleared ? '' : wildArt ? painted(step.at[0] / 10) : ellipse(0, 4, 50, 12, 'rgb(20 50 30 / 0.25)')
        + each(9, (i, t) => line(`M${-40 + t * 80} 4q${(i % 2 ? 1 : -1) * 14} ${-22 - (i % 3) * 12} ${(i % 2 ? -1 : 1) * 8} ${-40 - (i % 4) * 9}`, i % 2 ? '#5f8f52' : '#7aa35f', 5))
        + each(5, (i, t) => circle(-30 + t * 60, -22 - (i % 2) * 14, 7, '#8fb46a'));
    return place({ ...step, size: 1 }, tangle);
}

/** The shadows of a drawn thing; its painted picture has none. */
const shadowsOf = (svg) => (svg.match(/<ellipse[^>]*>/g) ?? []).filter((one) => one.includes(SHADOW)).join('');

/** A finished step in a look: painted when art, the address of its picture, is given, else drawn. */
export function thingSvg(step, look, art = '') {
    const drawn = SHAPES[step.shape](...look.colors);
    if (!art) return drawn;
    const [x, y, width, height] = GARDEN_ART[step.id];
    return `${shadowsOf(drawn)}<image href="${art}" x="${x}" y="${y}" width="${width}" height="${height}"/>`;
}

// The unfinished places that show weeds.
const wildSteps = (garden) => STEPS.filter((step) => !garden.done[step.id] && step.at[1] > SCENE.horizon + 60 && !(FLAT.has(step.shape) && step.shape !== 'pond' && step.shape !== 'beds'));

/**
 * Everything that stands in a garden ({ done }). wildArt(name): address of a painted plant for the wild places; thingArt(stepId, lookId):
 * address of a painted thing, or ''. Without them all is drawn.
 */
export function sceneSvg(garden, wildArt, thingArt = () => '') {
    const trunk = STEPS.find((step) => step.id === 'tree').at[1];
    const depthOf = (step) => (step.area === 'tree' ? trunk : step.at[1]); // what hangs in the tree is drawn after its crown
    const byDepth = (a, b) => a.depth - b.depth;
    const finished = STEPS.filter((step) => garden.done[step.id]);
    const started = new Set(finished.map((step) => step.area)); // an area is cleared of weeds with its first step
    const wild = wildSteps(garden);
    const built = (step) => { const look = lookOf(garden, step.id); return place(step, thingSvg(step, look, thingArt(step.id, look.id))); };
    const standing = [...finished.filter((step) => !FLAT.has(step.shape)).map((step) => ({ depth: depthOf(step), svg: built(step) })), ...wild.map((step) => ({ depth: depthOf(step), svg: weeds(step, started.has(step.area), wildArt) }))];
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SCENE.width} ${SCENE.height}" preserveAspectRatio="xMidYMid slice">`
        + finished.filter((step) => FLAT.has(step.shape)).map(built).join('') + standing.sort(byDepth).map((item) => item.svg).join('') + '</svg>';
}

const FLAME = [45, -70], SHINE = 170; // the light of the lantern: its middle, and how far it reaches

const WINDOWS = [[-32, -38], [32, -38]], PANE = 8; // the round windows of the tree house (scripts/garden_things.py)

const glow = (id, colour, strong) => `<radialGradient id="${id}"><stop stop-color="${colour}" stop-opacity="${strong}"/><stop offset="0.3" stop-color="#ffd98a" stop-opacity="${strong * 0.42}"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient>`;
const litWindow = ([x, y]) => circle(x, y, PANE, '#f6cf86') + line(`M${x - PANE} ${y}h${2 * PANE}M${x} ${y - PANE}v${2 * PANE}`, '#5a3b28', 1.6) + circle(x, y, PANE * 4, 'url(#garden-window)');

/** What shines by itself: in the dark the lantern, and the windows of the tree house. */
export function shiningSvg(garden, dark = false) {
    const lit = (id) => dark && garden.done[id] && STEPS.find((step) => step.id === id), lantern = lit('lantern'), house = lit('house');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SCENE.width} ${SCENE.height}" preserveAspectRatio="xMidYMid slice">`
        + (lantern ? glow('garden-glow', lookOf(garden, 'lantern').colors[0], 0.9) + place(lantern, circle(...FLAME, SHINE, 'url(#garden-glow)')) : '')
        + (house ? glow('garden-window', '#ffe2a0', 0.6) + place(house, WINDOWS.map(litWindow).join('')) : '') + '</svg>';
}
