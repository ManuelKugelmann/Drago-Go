// The signs at what can be built: what it takes, each material with its number, pale where the child has too little; and what the dragon says then.
import { artPath } from '../art.js';
import { element } from '../base/dom.js';
import { lacks } from '../care/builds.js';
import { BUILDS, SOURCES } from '../data/farmBuilds.js';

const WORDS = { stone: ['Stein', 'Steine'], wood: ['Stück Holz', 'Stück Holz'], crystal: ['Kristall', 'Kristalle'], fibre: ['Faser', 'Fasern'] };
export const counted = (kind, many) => `${many} ${WORDS[kind][many === 1 ? 0 : 1]}`;

/** What the dragon says when something is missing: the first thing, and where that comes from. */
export function lackLine(id, purse) {
    const [kind, many] = Object.entries(lacks(id, purse))[0];
    return `${BUILDS[id].whom} ${many === 1 ? 'fehlt' : 'fehlen'} noch ${counted(kind, many)}. ${SOURCES[kind]}`;
}

/** -> a small wooden sign */
export function priceSign(id, purse) {
    const sign = element('span', 'farm-price'), missing = lacks(id, purse);
    sign.append(...Object.entries(BUILDS[id].price).map(([kind, many]) => {
        const one = element('span', missing[kind] ? 'missing' : '');
        one.append(element('b', '', String(many)), Object.assign(element('img'), { src: artPath(`things/material-${kind}`), alt: '' }));
        return one;
    }));
    return sign;
}
export const priceLabel = (id) => `${BUILDS[id].name} bauen: ${Object.entries(BUILDS[id].price).map(([kind, many]) => counted(kind, many)).join(', ')}`;
