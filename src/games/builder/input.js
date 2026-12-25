// One finger: drag a plank from the pile to the gap, drag from joint to joint for a strut, tap what lies there to take
// it back. A tap does it, too: on a plank of the pile (it goes to the first open place), on one joint and then another.
// While the wagon is loaded the pile's places hold pumpkins: a tap on one.
import { pointOn } from '../zoom.js';
import { jointAt, tapOn, tileAt } from './view.js';

const MOVED = 9; // px until a touch is a drag
const CATCH = 34; // px around a joint that catch the end of a strut

/**
 * site(): { view, planks, joints, bars, picked: a joint is picked, dock: places with pumpkins, or null } of this moment, or null while nothing may be touched.
 * act: { plank(id, x) (x: px of the finger, or null for a tap), pumpkin(place), strut(from, to), pick(key), take(bar), away(x, y): a tap on nothing of these }
 * -> { drag } – what the finger holds: { kind: 'plank', id, x, y, over, moved } | { kind: 'strut', from, to, x, y, moved } | null
 */
export function attachInput(target, canvas, site, act) {
    const state = { drag: null };
    let finger = null, start = null;

    const place = (event) => pointOn(canvas, event);

    target.addEventListener('pointerdown', (event) => {
        const now = site();
        if (finger !== null || !now || event.target.closest('button')) return;
        const { x, y } = place(event), tile = tileAt(now.view, now.dock ?? now.planks.length, x, y);
        start = { x, y };
        if (now.dock && tile >= 0) state.drag = { kind: 'pumpkin', index: tile, x, y, moved: false };
        else if (tile >= 0) {
            if (now.planks[tile].at !== null) return;
            state.drag = { kind: 'plank', id: now.planks[tile].id, x, y, over: false, moved: false };
        } else {
            const joint = jointAt(now.view, now.joints, x, y);
            state.drag = joint ? { kind: 'strut', from: joint.key, to: null, x, y, moved: false } : { kind: 'tap', x, y };
        }
        finger = event.pointerId;
        event.preventDefault();
        target.setPointerCapture?.(event.pointerId);
    });

    target.addEventListener('pointermove', (event) => {
        const { drag } = state, now = site();
        if (event.pointerId !== finger || !drag || !now) return;
        Object.assign(drag, place(event));
        if (Math.hypot(drag.x - start.x, drag.y - start.y) > MOVED) drag.moved = true;
        if (drag.kind === 'plank') drag.over = drag.y - 30 < now.view.panel.top - 20;
        if (drag.kind === 'strut') { const joint = jointAt(now.view, now.joints, drag.x, drag.y, CATCH); drag.to = joint && joint.key !== drag.from ? joint.key : null; }
    });

    const lift = (event, kept) => {
        if (event.pointerId !== finger) return;
        const { drag } = state, now = site();
        finger = null;
        state.drag = null;
        if (!drag || !now || !kept) return;
        if (drag.kind === 'plank') { if (!drag.moved) act.plank(drag.id, null); else if (drag.over) act.plank(drag.id, drag.x); return; }
        if (drag.kind === 'pumpkin') { if (!drag.moved) act.pumpkin(drag.index); return; }
        if (drag.kind === 'strut' && drag.moved) { if (drag.to) act.strut(drag.from, drag.to); return; }
        const tapped = drag.moved ? null : tapOn(now.view, now.joints, now.bars, drag.x, drag.y, now.picked);
        if (tapped?.joint) act.pick(tapped.joint.key);
        else if (tapped?.bar) act.take(tapped.bar);
        else act.away(drag.x, drag.y);
    };
    target.addEventListener('pointerup', (event) => lift(event, true));
    target.addEventListener('pointercancel', (event) => lift(event, false));
    return state;
}
