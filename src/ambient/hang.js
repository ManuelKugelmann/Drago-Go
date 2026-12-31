// Hangs the small moving things of a painting (data/ambient.js) into a screen that shows it as its background ("center / cover", or where --art-at says).
// Every one is a little canvas of its own that is only moved, so nothing large is painted anew; they share one loop, which sleeps
// between its few pictures. They lie right on the painting, under all the rest, and take no taps.
import { calm } from '../calm.js';
import { AMBIENT } from '../data/ambient.js';
import { covered } from '../dragons/painted/canvas.js';
import { LAST_DETAIL, detail, fidelity } from '../fidelity.js';
import { createLoop } from '../loop.js';
import { drawKind } from './kinds.js';
import { lit } from './now.js';
import { BEAT_MS, comesSoftly, coverOf, inSight, momentOf, placesIn, whereStill } from './timing.js';

const PAINTED = [768, 1344]; // px, all paintings that have some
const SHARP = 1.5, MOST = { lamp: 192, shine: 192 }; // px of a little canvas per px of the page: these things are soft; and px at the most for the softest
const CALM_MS = 2000; // who wants less movement is asked again after so long

/**
 * host: the element with the painting; it has to be a stacking context (isolation: isolate). name: of the painting, or lines of its own. -> stop()
 * size: px, only its shape counts. sight(): for a host that is wider than the window: [left, right] of what is to be seen of it now, in shares; only there something new begins.
 */
export function hangAmbient(host, name, { size = PAINTED, sight = null } = {}) {
    const lines = lit((typeof name === 'string' ? AMBIENT[name] : name) ?? []), last = detail('scene') >= LAST_DETAIL;
    if (!lines.length) return () => {};
    const layer = document.createElement('div');
    layer.setAttribute('aria-hidden', 'true');
    layer.style.cssText = 'position:absolute;inset:0;z-index:-1;overflow:hidden;pointer-events:none';
    const hung = lines.map((thing) => {
        const canvas = layer.appendChild(document.createElement('canvas'));
        canvas.style.cssText = 'position:absolute;left:0;top:0;opacity:0;will-change:transform,opacity';
        return { thing, here: null, canvas, cell: null, shown: 0 }; // here: the thing with those of its places that are in the window
    });
    host.prepend(layer);

    let place = null; // where the painting lies, coverOf()
    const sizes = new ResizeObserver(() => {
        const low = Number.parseFloat(getComputedStyle(host).getPropertyValue('--art-at').split(' ')[1]) / 100;
        place = coverOf(size, layer.clientWidth, layer.clientHeight, Number.isFinite(low) ? low : 0.5);
        for (const one of hung) {
            const at = placesIn(one.thing, size, place, layer.clientWidth, layer.clientHeight), px = one.thing.size * size[0] * place.scale;
            one.here = at.length && !sight ? { ...one.thing, at } : null;
            one.px = px;
            one.canvas.style.width = one.canvas.style.height = `${px}px`;
            one.canvas.width = one.canvas.height = Math.min(MOST[one.thing.kind] ?? Infinity, Math.max(8, Math.round(px * SHARP)));
            one.cell = null;
        }
        loop.wake();
    });
    const show = (one, much) => { if (much !== one.shown) one.canvas.style.opacity = one.shown = much; };
    const loop = createLoop((now) => {
        if (!place) return CALM_MS;
        const beat = BEAT_MS[fidelity()], still = last || calm(), time = (Math.floor(now / beat) * beat) / 1000;
        for (const one of hung) {
            if (sight && !one.shown) { const next = inSight(one.thing, sight()); one.here = next && comesSoftly(next, time) ? next : null; }
            const moment = !one.here ? null : still ? whereStill(one.here) : momentOf(one.here, time);
            show(one, moment ? Math.round(moment.show * 50) / 50 : 0);
            if (!one.shown) continue;
            if (moment.cell !== one.cell) drawKind(one.canvas, one.thing, one.cell = moment.cell);
            const x = place.left + moment.at[0] * size[0] * place.scale - one.px / 2, y = place.top + moment.at[1] * size[1] * place.scale - one.px / 2;
            one.canvas.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${moment.turn.toFixed(2)}rad) scale(${moment.size.toFixed(3)})`;
        }
        return still ? CALM_MS : beat;
    }, () => covered(layer));
    sizes.observe(layer);
    loop.start();
    return () => { sizes.disconnect(); loop.stop(); layer.remove(); };
}
