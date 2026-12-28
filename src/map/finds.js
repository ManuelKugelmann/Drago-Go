// The places in the hollow world where stone, crystal, wood and grass are found (data/finds.js). A dragon asks there, and every right answer is one piece; the next day it is all there again. Pure.
import { FINDS_ON_MAP, PIECES } from '../data/finds.js';
import { chanceOf } from './doors.js';

/** The class of such a point on the invented map; its subclass is the material. */
export const FIND_CLASS = 'find';

/** 'find' for a point where something is found, else null (places.js). */
export const findKind = (poi) => (poi.class === FIND_CLASS && Object.hasOwn(FINDS_ON_MAP, poi.subclass) ? 'find' : null);

/** How many pieces are there today. tag: of the place, today (tag.js). */
export const piecesOf = (tag) => PIECES.least + (chanceOf(`find ${tag}`) % (PIECES.most - PIECES.least + 1));

/** How far it is taken away: 'whole', 'cracked' once something is gone, 'rest' when nothing is left. */
export const stateOfFind = (taken, all) => (taken >= all ? 'rest' : taken > 0 ? 'cracked' : 'whole');
