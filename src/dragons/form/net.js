// The net of one dragon as the graphics card wants it: that of its kind bent into its age and build (reshape.js), finer where it bends most, and how its skin lies on it. Pure: a worker does it (net-worker.js), or the page itself.
import { skinnedAs } from '../../data/dragonSkins.js';
import { finer } from './finer.js';
import { linesOf } from './laid-file.js';
import { reshaped } from './reshape.js';
import { PIECE } from './rig.js';

/**
 * form: { rig, surface, fins, lines } of loadForm(), how: { growth, fed, colours: of tintOf(), fine: whether it is seen from near by }
 * -> { body, bones, folds, hide: as of reshaped(), index, lists: { name of an attribute: [values, how many for a point] }, head: where on its spine that begins, back: how far down from there its hide is taken; both only where its skin is laid on }
 */
export function netOf(form, dragon, { growth, fed, colours, fine = false }) {
    const { rig, surface, fins } = form, { positions, normals, held, weights, index, made, uvs, rough, tones, body, bones, folds, hide, hideFrom } = reshaped(rig, surface, dragon, { growth, fed, colours, fins });
    const lies = skinnedAs(dragon) ? (form.lines ??= linesOf(rig, surface)) : form.lines, more = { made: [made, 3], uv: [uvs, 2], rough: [rough, 1], tone: [tones, 4] };
    if (lies) for (const [key, values, size] of [['laid', lies.laid, 4], ['limb', lies.limb, 2]]) { const all = new Float32Array((positions.length / 3) * size); all.set(values); more[key] = [all, size]; }
    const seen = fine ? finer({ positions, normals, held, weights, index }, more, (point) => surface.pieces[point] === PIECE.body && surface.rough[point] >= 0 && surface.rough[point] < 1.5) : { positions, normals, held, weights, index, more: Object.fromEntries(Object.entries(more).map(([key, [values]]) => [key, values])) };
    const lists = { position: [seen.positions, 3], normal: [seen.normals, 3], skinIndex: [seen.held, 4], skinWeight: [seen.weights, 4], ...Object.fromEntries(Object.entries(more).map(([key, [, size]]) => [key, [seen.more[key], size]])) };
    return { body, bones, folds, hide, index: seen.index, lists, ...(lies && { head: lies.head, back: lies.laid[hideFrom * 4 + 1] }) };
}
