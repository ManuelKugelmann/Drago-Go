// The dark inside a passage through the rock, over the whole page: on its far side everything may be another place, and nobody sees it being put up.
import { calm } from '../calm.js';
import './darkness.css';

const FALLS_MS = 240, MOST_MS = 6000; // so long it takes to get dark; and longer nobody stands in the dark, whatever is not ready yet

let dark = null, late = 0;

/** It gets dark. Resolves when nothing is seen any more. */
export async function darken() {
    if (!dark) {
        dark = Object.assign(document.createElement('div'), { className: 'darkness' });
        document.body.append(dark);
        late = setTimeout(lighten, MOST_MS);
        void dark.offsetWidth; // its first look, so that it falls and is not there at once
        dark.classList.add('falls');
    }
    if (!calm()) await new Promise((go) => { setTimeout(go, FALLS_MS); });
}

/** It gets light again. Does nothing where it was not dark. */
export function lighten() {
    if (!dark) return;
    clearTimeout(late);
    const gone = dark;
    dark = null;
    gone.classList.remove('falls');
    setTimeout(() => gone.remove(), calm() ? 0 : FALLS_MS * 2);
}
