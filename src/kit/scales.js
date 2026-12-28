// Scales as a thing: a post, the beam that turns about its disc, and two bowls hanging from its ends. Its measures: scales.css; it is as wide as its box.
import './scales.css';
import { artUrl } from '../art.js';
import { element } from '../base/dom.js';

const PARTS = ['post', 'beam', 'bowl'];
export const SCALES_ART = PARTS.map((part) => `things/scales-${part}`);

/** tag: what a bowl is. What is put into a bowl with `.scales-load` stands behind its front edge. -> { node, beam, bowls: { left, right }, tilt(degrees): below 0 the left bowl sinks } */
export function createScales({ tag = 'div' } = {}) {
    const node = element('div', 'scales'), post = element('i', 'scales-post'), beam = element('div', 'scales-beam');
    for (const part of PARTS) node.style.setProperty(`--${part}`, artUrl(`things/scales-${part}`));
    const bowls = Object.fromEntries(['left', 'right'].map((side) => {
        const bowl = element(tag, 'scales-bowl');
        bowl.dataset.side = side;
        return [side, bowl];
    }));
    beam.append(bowls.left, bowls.right);
    node.append(post, beam);
    return { node, post, beam, bowls, tilt(degrees) { beam.style.setProperty('--tilt', `${degrees}deg`); } };
}

/** Lays things into a bowl: a soft shade under them, the wider the more there are, and its front edge over their feet. */
export function fill(bowl, ...things) {
    const shade = things.length ? [element('i', 'scales-shade')] : [];
    shade[0]?.style.setProperty('--much', things.length);
    bowl.replaceChildren(...shade, ...things, element('i', 'scales-rim'));
}
