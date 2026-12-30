// Another muzzle than the painted one (data/dragonSnouts.js): the painting itself is drawn longer, flatter, blunter. Pure.
import { FRONT_EYES } from '../../data/dragonEyes.js';
import { FRONT_HEADS } from '../../data/dragonFrontHeads.js';
import { SNOUTS, SNOUTS_UNFIT } from '../../data/dragonSnouts.js';
import { VIEW } from './views.js';

const NONE = { side: [], ahead: [] };
export const snoutOf = (look) => (Object.hasOwn(SNOUTS, look?.snout ?? '') ? SNOUTS[look.snout] : NONE);

/** The muzzles that suit a dragon of this species (dragon.look.snout). */
export const snoutsFor = (species) => Object.keys(SNOUTS).filter((name) => !SNOUTS_UNFIT[species]?.includes(name));

/** The spots for a dragon from the side, as in dragonShapes.js */
export const snoutSpots = (look) => snoutOf(look).side.map((spot) => ({ at: 'snout', ...spot }));

/** Between nose and mouth of a face that looks at the child, a head of data/dragonFrontHeads.js with its eyes. -> [x, y, how far it is from eye to eye] */
export function muzzleOf({ piece: [left, top, side], mouth: [from, to, a, b, c, d], eyes: [[x1, y1], [x2, y2]] }) {
    const t = 0.5, lips = top + side * (a + b * t + c * t * t + d * t ** 3); // t: 0 at the left end of the mouth, 1 at the right one
    return [left + side * (from + to) / 2, ((y1 + y2) / 2 + 2 * lips) / 3, Math.hypot(x2 - x1, y2 - y1)];
}

/** -> places for swell() (body.js) in that head */
export function placesOnMuzzle(look, head) {
    const { ahead } = snoutOf(look);
    if (!ahead.length || !head) return [];
    const [x, y, unit] = muzzleOf(head);
    return ahead.map(({ off = [0, 0], reach, grow = 0, move = [0, 0] }) => [x + off[0] * unit, y + off[1] * unit, reach * unit, grow, move[0] * unit, move[1] * unit]);
}

/** The same for the whole dragon from the front, in the measure of views.js: x from the middle, y up from its feet, shares of its height. */
export function muzzleInView({ species, look }) {
    const head = FRONT_HEADS[species] && { ...FRONT_HEADS[species], eyes: FRONT_EYES[species] };
    return placesOnMuzzle(look, head).map(([x, y, reach, grow, right, down]) => [(x - 0.5) / VIEW.tall, (VIEW.floor - y) / VIEW.tall, reach / VIEW.tall, grow, right / VIEW.tall, -down / VIEW.tall]);
}
