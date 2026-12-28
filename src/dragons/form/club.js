// The club at the end of a tail (CLUB in data/dragonFormParts.js): a thick end with blunt knobs all round it. Pure.
import { CLUB, COLLAR } from '../../data/dragonFormParts.js';
import { collar, mix, tube, unit } from './parts.js';

/** place: { end, way, wide } of the tail -> pieces as in parts.js */
export function clubOn({ end, way, wide }, { lit, dark }, hide) {
    const { core, knobs, knob } = CLUB, up = unit([-way[1], way[0], 0]), at = (go) => end.map((value, i) => value + way[i] * go), tones = (list) => list.map((_, i) => mix(dark, lit, 0.2 + (0.7 * i) / list.length));
    const pieces = [collar([-0.05, -0.012].map(at), wide, COLLAR.tail, hide), tube(core.map(([go]) => at(go)), core.map(([, half]) => half), { tones: tones(core), around: 7 })];
    for (const [go, many, turned, large] of knobs) for (let i = 0; i < many; i++) {
        const turn = ((i + turned) / many) * Math.PI * 2, out = unit(up.map((value, k) => value * Math.cos(turn) + (k === 2 ? Math.sin(turn) : 0) + way[k] * 0.1));
        pieces.push(tube(knob.map(([far]) => at(go).map((value, k) => value + out[k] * far * large)), knob.map(([, half]) => half * large), { tones: tones(knob), around: 5 }));
    }
    return pieces;
}
