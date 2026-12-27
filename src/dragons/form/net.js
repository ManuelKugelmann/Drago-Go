// The net of one dragon as the graphics card wants it: that of its kind bent into its age and build (reshape.js), finer where it bends most, and how its skin lies on it. Pure: a worker does it (net-worker.js), or the page itself.
import { skinnedAs } from '../../data/dragonSkins.js';
import { tongueFor } from '../../data/dragonTongues.js';
import { seatedIn } from './eye-seats.js';
import { finer } from './finer.js';
import { linesOf } from './laid-file.js';
import { portioned } from './portions.js';
import { reshaped } from './reshape.js';
import { PIECE } from './rig.js';
import { eyesFor } from './tint.js';
import { withTongue } from './tongue.js';

/**
 * form: { rig, surface, fins, lines } of loadForm(), how: { growth, fed, colours: of tintOf(), fine: whether it is seen from near by }
 * -> { body, bones, folds, hide, lids: as of reshaped(), index, portions: of portioned(), lists: { name of an attribute: [values, how many for a point] }, head: where on its spine that begins, back: how far down from there its hide is taken; both only where its skin is laid on }
 */
export function netOf(form, dragon, { growth, fed, colours, fine = false }) {
    const { surface, fins } = form, { size } = eyesFor(form.rig, dragon, growth), rig = seatedIn(form.rig, surface, dragon, size, growth), { positions, normals, held, weights, index, made, uvs, rough, tones, body, bones, folds, hide, hideFrom, sewn, lids } = reshaped(rig, surface, dragon, { growth, fed, colours, fins, eyeSize: size });
    const lies = skinnedAs(dragon) ? (form.lines ??= linesOf(rig, surface)) : form.lines, more = { made: [made, 3], uv: [uvs, 2], rough: [rough, 1], tone: [tones, 4] };
    if (lies) for (const [key, values, size] of [['laid', lies.laid, 4], ['limb', lies.limb, 2]]) { const all = new Float32Array((positions.length / 3) * size); all.set(values); sewn.of.forEach((mixed, i) => { for (const [one, share] of mixed) for (let k = 0; k < size; k++) all[(sewn.from + i) * size + k] += values[one * size + k] * share; }); more[key] = [all, size]; }
    const seen = fine ? finer({ positions, normals, held, weights, index }, more, (point) => (point < sewn.from ? surface.pieces[point] === PIECE.body : true) && rough[point] >= 0 && rough[point] < 1.5) : { positions, normals, held, weights, index, more: Object.fromEntries(Object.entries(more).map(([key, [values]]) => [key, values])) };
    const lists = { position: [seen.positions, 3], normal: [seen.normals, 3], skinIndex: [seen.held, 4], skinWeight: [seen.weights, 4], ...Object.fromEntries(Object.entries(more).map(([key, [, size]]) => [key, [seen.more[key], size]])) };
    const whole = withTongue({ index: seen.index, lists }, bones.findIndex(({ key }) => key === 'jaw'), tongueFor(dragon));
    return { body, bones, folds, hide, lids, ...portioned(whole.index, ...['rough', 'tone', 'uv'].map((key) => whole.lists[key][0])), lists: whole.lists, ...(lies && { head: lies.head, back: lies.laid[hideFrom * 4 + 1] }) };
}
