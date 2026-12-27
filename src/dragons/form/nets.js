// Has the net of a dragon bent beside the page, which would stand still for it otherwise.
import { tintOf } from './tint.js';

const RESTS = 20000; // ms without a question: it is sent home, and what it kept is given back
let worker = null, able = typeof Worker === 'function', rests = 0, last = 0;
let forms = new WeakMap(); // form -> its number with this worker
const asked = new Map(); // number -> who waits for it

function stop() {
    clearTimeout(rests);
    worker?.terminate();
    worker = null;
    forms = new WeakMap();
    for (const answer of asked.values()) answer(null);
    asked.clear();
}

function hire() {
    worker = new Worker(new URL('./net-worker.js', import.meta.url), { type: 'module' });
    worker.onerror = () => { able = false; stop(); }; // an old browser: the page does it all itself
    worker.onmessage = ({ data: { id, net } }) => {
        asked.get(id)?.(net ?? null);
        asked.delete(id);
        if (!asked.size) rests = setTimeout(stop, RESTS);
    };
}

/** shared: of loadForm(), how: { growth, fed, fine } as for createForm() -> a promise of what netOf() gives, to be handed to createForm() as `net`; null: it has to do that itself */
export function netReady(shared, dragon, { growth, fed, fine = false }) {
    if (!able || !shared.rig.grow) return Promise.resolve(null);
    clearTimeout(rests);
    if (!worker) hire();
    const { rig, surface, fins, lines } = shared, { species, look, seed } = dragon, id = ++last;
    if (!forms.has(shared)) { forms.set(shared, id); worker.postMessage({ form: id, of: { rig, surface, fins, lines } }); }
    worker.postMessage({ id, form: forms.get(shared), dragon: { species, look, seed }, how: { growth, fed, fine, colours: { ...tintOf(dragon), table: null } } });
    return new Promise((resolve) => { asked.set(id, resolve); });
}
