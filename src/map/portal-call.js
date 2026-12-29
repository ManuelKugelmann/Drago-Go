// Now and then a dragon calls out of the portal what it would like. A tap on its words leads straight to it.
import { callText } from '../care/calls.js';
import { AT_PORTAL } from '../data/calls.js';
import { nowAndThen } from '../kit/now-and-then.js';
import { needMark } from '../kit/outlines.js';
import { speaks } from '../kit/speaks.js';

/** bar: the row of basket and portal. may(): nothing else is going on. calls(turn) -> [{ id, name, want, words? }] of care/calls.js, or a promise of them. go(call) -> { now(): the next one calls at once, stop() } */
export function createPortalCall(bar, { may, calls, go }) {
    let bubble = null;
    const hide = () => { bubble?.remove(); bubble = null; };
    const turns = nowAndThen({
        ...AT_PORTAL,
        hide,
        async show(turn) {
            const all = may() ? await calls(turn) : [], call = all[turn % all.length];
            if (!call || !may()) return false;
            hide();
            bubble = Object.assign(document.createElement('button'), { type: 'button', className: 'camp-call', innerHTML: `${needMark(call.want)}<span><b></b><span></span></span>` });
            const [name, words] = bubble.lastElementChild.children;
            name.textContent = call.name;
            words.textContent = call.words ?? callText(call.want, Math.floor(turn / all.length));
            bubble.addEventListener('click', () => { turns.over(); go(call); }, { once: true });
            bar.append(bubble);
            speaks(bubble);
            return true;
        },
    });
    return { now: turns.now, stop: turns.stop };
}
