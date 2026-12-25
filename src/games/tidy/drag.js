// A crate is lifted with a finger and let go over a gap; a short tap chooses it instead. It floats above the finger, so that it stays to be seen.
import { pointOn } from '../zoom.js';

const FAR = 8, ABOVE = 34; // px: moved less it was a tap; how high over the finger it floats

/** node: the crate; root: what the points count in. on: { may(), over(x, y): it floats there, drop(x, y) -> was it taken?, tap() } */
export function draggable(node, root, on) {
    let from = null, moved = false;
    const at = (event) => { const { x, y } = pointOn(root, event); return [x, y - ABOVE]; };
    const back = () => { node.classList.remove('lifted'); node.style.translate = ''; from = null; };
    node.addEventListener('pointerdown', (event) => {
        if (!on.may() || event.button) return;
        from = pointOn(root, event);
        moved = false;
        node.setPointerCapture(event.pointerId);
    });
    node.addEventListener('pointermove', (event) => {
        if (!from) return;
        const { x, y } = pointOn(root, event);
        if (!moved && Math.hypot(x - from.x, y - from.y) < FAR) return;
        moved = true;
        node.classList.add('lifted');
        node.style.translate = `${x - from.x}px ${y - from.y - ABOVE}px`;
        on.over(...at(event));
    });
    node.addEventListener('pointerup', (event) => {
        if (!from) return;
        const was = moved;
        if (was) on.drop(...at(event));
        back();
    });
    node.addEventListener('pointercancel', () => { on.over(-1e4, -1e4); back(); });
    // the click after a drag is none; keys come as a click, too
    node.addEventListener('click', () => { if (moved) { moved = false; return; } if (on.may()) on.tap(); });
}
