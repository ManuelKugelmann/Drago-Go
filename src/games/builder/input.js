// One finger: drag a plank from the pile to the gap, drag from joint to joint for a strut, tap what lies there to take
// it back. A tap does it, too: on a plank of the pile (it goes to the first open place), on one joint and then another.
import { jointAt, tapOn, tileAt } from './view.js';

const MOVED = 9; // px until a touch is a drag
const CATCH = 34; // px around a joint that catch the end of a strut

/**
 * site(): { view, planks, joints, bars, picked: a joint is picked } of this moment, or null while nothing may be touched.
 * act: { plank(id, x) (x: px of the finger, or null for a tap), strut(from, to), pick(key), take(bar), away() }
 * -> { drag } – what the finger holds: { kind: 'plank', id, x, y, over, moved } | { kind: 'strut', from, to, x, y, moved } | null
 */
export function attachInput(target, canvas, site, act) {
    const state = { drag: null };
    let finger = null, start = null;

    const place = (event) => { const box = canvas.getBoundingClientRect(); return { x: event.clientX - box.left, y: event.clientY - box.top }; };

    target.addEventListener('pointerdown', (event) => {
        const now = site();
        if (finger !== null || !now || event.target.closest('button')) return;
        const { x, y } = place(event), tile = tileAt(now.view, now.planks.length, x, y);
        start = { x, y };
        if (tile >= 0) {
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
        if (drag.kind === 'strut' && drag.moved) { if (drag.to) act.strut(drag.from, drag.to); return; }
        const tapped = drag.moved ? null : tapOn(now.view, now.joints, now.bars, drag.x, drag.y, now.picked);
        if (tapped?.joint) act.pick(tapped.joint.key);
        else if (tapped?.bar) act.take(tapped.bar);
        else act.away();
    };
    target.addEventListener('pointerup', (event) => lift(event, true));
    target.addEventListener('pointercancel', (event) => lift(event, false));
    return state;
}
