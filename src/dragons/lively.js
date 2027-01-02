// The dragons of a scene that shows each of them as an upright picture (the overview of the home, its caverns): all of them alive, with one round for all. A picture is drawn anew only
// while something stirs in it, a few in one round, those near by first. They breathe as the scene bends their sheets; who sleeps lies still.
import { ALIVE, ALIVE_GAP, ALIVE_MOST, BUSY_MOST, DRAWN_AT_ONCE } from '../data/dragonsAlive.js';
import { detail, PLAIN_FROM } from '../fidelity.js';
import { calm } from '../calm.js';
import { solidOf } from './canvas.js';
import { LIVE, LIVE_ASPECT } from './painted/canvas.js';
import { bodyOf } from './painted/body.js';
import { fitting, leapIn } from './painted/headroom.js';
import { goes, setOff } from './painted/going.js';
import { act, cellFor, createMotion, frameOf, letLookAhead, letMorph, letPose, letPuff, letTurn, leave, lookingOut, setBody, setLook, setQuiet, step, stillFrame } from './painted/motion.js';
import { littleRoom } from './painted/sheets.js';
import { stirs } from './painted/stir.js';
import { hashText, seeded } from './random.js';
import { aliveOf, drawnNext } from './rota.js';

/** What a scene has to know of such a picture: where its feet are and how much of it the dragon fills, shares of its height, and how wide it is. */
export const LIVELY = { floor: LIVE.floor, figure: LIVE.height, aspect: LIVE_ASPECT };
const MAX_STEP = 0.2; // a longer gap counts as so many seconds
const SHARPEST = [3, 2]; // device px for each px of the screen at the most; the second one where there is little room
const FLOWS = 0.35; // seconds in which the slow swing of its tail comes and goes with what it does
const now = (list) => list[Math.min(detail('scene'), list.length - 1)];

/** One of them. */
function createOne({ dragon, size, options, after }, beside) {
    const canvas = document.createElement('canvas'), high = Math.round(size * Math.min(window.devicePixelRatio || 1, SHARPEST[littleRoom() ? 1 : 0])), wide = Math.round(high * LIVE_ASPECT);
    const motion = createMotion({ ...options, look: 'child' }, seeded((dragon.seed ^ hashText('lively')) >>> 0));
    setBody(motion, bodyOf(dragon, options));
    letTurn(motion); letPose(motion, true); letMorph(motion, true); letLookAhead(motion, true); letPuff(motion, dragon.species, beside);
    let figures = null, figure = null, spare = 0, shown = null, at = 0, owed = 0, flow = 0, frame = null, gone = false, work = null, wag = 0;
    let solid = solidOf(dragon, { ...options, small: true });
    function* made(got) { ({ figure, spare } = yield* fitting((height) => got.make({ height, growth: options.growth, fed: options.fed, fills: Boolean(options.compact) }), LIVE.height * high, LIVE.floor * high)); }
    return {
        canvas,
        /** What a place may do with it, as with one of mountDragon(). */
        live: { set(changes) { setLook(motion, changes); }, action(name, how) { act(motion, name, how); }, setsOff(...how) { setOff(motion.going, ...how); } },
        get can() { return Boolean(solid); },
        /** There is a picture of it. */
        get there() { return Boolean(shown); },
        /** Its body is there. */
        get up() { return Boolean(figure); },
        get does() { return Boolean(motion.alive?.small); },
        /** It does something small, or what its place wants of it. */
        get acts() { return this.does || goes(motion.going) || motion.walk > 0 || motion.cheer > 0 || Boolean(motion.turn); },
        wake() {
            if (work || figure || gone || !solid) return;
            const mine = work = solid().then((got) => { if (work !== mine) { got.drop(); return; } figures = got; work = made(got); }, (error) => { console.warn(error); solid = null; });
        },
        /** Its body makes room; its last picture stays. */
        sleep() { work = null; figures?.drop(); figures = figure = null; },
        /** So many seconds went by. -> ms it wants between its pictures now, or 0: what is shown is as it is */
        step(seconds) {
            if (work?.next) { if (work.next().done) work = null; return 0; }
            if (!figure) return 0;
            const { acts } = this;
            owed += seconds;
            if (shown && owed * 1000 < now(acts ? ALIVE_GAP.does : ALIVE_GAP.looks) / 2) return 0; // more often nobody would see it
            seconds = Math.min(MAX_STEP, owed);
            owed = 0;
            if (shown) { setQuiet(motion, calm(), detail('scene') >= PLAIN_FROM); step(motion, seconds, figure.stride?.()); }
            const own = frameOf(motion), does = acts || Boolean(own.posture && shown?.frame.posture?.much !== own.posture.much);
            flow = Math.max(0, Math.min(1, flow + (this.does ? seconds : -seconds) / FLOWS));
            wag += flow ? own.mood.wag * Math.PI * 2 * seconds : 0;
            frame = shown ? { ...own, breath: 0, wag, swing: own.swing * flow, tail: 0, lean: own.lean * flow, hop: leapIn(own.hop, spare) } : lookingOut(stillFrame(options));
            if (!shown) return 1;
            return flow > 0 || stirs(shown.frame, frame) ? now(does || flow ? ALIVE_GAP.does : ALIVE_GAP.looks) : 0;
        },
        waits: (ms) => (shown ? ms - at : Infinity),
        draw(ms) {
            if (canvas.width !== wide) Object.assign(canvas, { width: wide, height: high });
            const ctx = canvas.getContext('2d');
            ctx.clearRect(0, 0, wide, high);
            figure(ctx, frame, wide / 2, LIVE.floor * high, { shadowed: options.shadow !== false, place: options.place, above: options.above, lit: options.sun && { sun: options.sun, lights: [] }, ms, alone: true });
            after?.(canvas);
            shown = { frame };
            at = ms;
        },
        drop() { gone = true; leave(motion); this.sleep(); },
    };
}

/**
 * -> { show(list), round(ms) -> Set of ids whose picture is another one now, pictureOf(id) -> its canvas (of the shape LIVELY) once it is alive, or null, liveOf(id), can(id), busy() -> whether one of them does something just now, leave() }
 * list: [{ id, dragon, size: px of the screen that its picture is high, options: as for dragonImage(), key: changes when it has to look different, near: 0..1, how near it is, asleep, ready(): whether its body may be made now (left out: at once), after(canvas): what its place does to each of its pictures }]
 * sees(id): whether it is in sight
 */
export function createLively(sees = () => true) {
    const ones = new Map(), beside = new Set(), hidden = new Map(); // id -> { entry, one }; what they do just now; id -> ms when it was seen last
    let alive = [], last = 0;
    return {
        show(list) {
            for (const [id, { one }] of ones) if (!list.some((entry) => entry.id === id)) { one.drop(); ones.delete(id); }
            for (const entry of ALIVE.shown ? list : []) {
                const known = ones.get(entry.id);
                if (known?.entry.key === entry.key) { known.entry = entry; continue; }
                known?.one.drop();
                ones.set(entry.id, { entry, one: createOne(entry, beside) });
            }
        },
        round(ms) {
            const seconds = Math.min(MAX_STEP, Math.max(0, (ms - last) / 1000)), fresh = new Set();
            last = ms;
            beside.most = now(BUSY_MOST);
            const all = [...ones].filter(([, { one }]) => one.can).map(([id, { entry }]) => { const seen = sees(id); if (seen) hidden.set(id, ms); return { id, near: entry.near ?? 0, seen, sleeps: Boolean(entry.asleep) || cellFor(entry.options) === 'sleep', hid: (ms - (hidden.get(id) ?? -1e9)) / 1000 }; });
            const next = aliveOf(all, alive, now(ALIVE_MOST)), seen = new Set(all.filter((one) => one.seen).map(({ id }) => id));
            for (const id of alive) if (!next.includes(id)) ones.get(id)?.one.sleep();
            alive = next;
            const starts = alive.find((id) => !ones.get(id).one.up && (ones.get(id).entry.ready?.() ?? true)), wants = [];
            if (starts !== undefined) ones.get(starts).one.wake(); // one after the other
            for (const id of alive) {
                const { one, entry } = ones.get(id), gap = seen.has(id) ? one.step(seconds) : 0;
                if (gap) wants.push({ id, near: entry.near ?? 0, waits: one.waits(ms), gap });
            }
            for (const id of drawnNext(wants, now(DRAWN_AT_ONCE))) { ones.get(id).one.draw(ms); fresh.add(id); }
            return fresh;
        },
        pictureOf(id) { const one = ones.get(id)?.one; return one?.there ? one.canvas : null; },
        /** Whether it will come alive, or is it already. */
        can: (id) => Boolean(ones.get(id)?.one.can),
        /** -> { set, action, setsOff } as of mountDragon(), or null: there is none of it. */
        liveOf: (id) => ones.get(id)?.one.live ?? null,
        busy: () => alive.some((id) => ones.get(id)?.one.acts),
        leave() { for (const { one } of ones.values()) one.drop(); ones.clear(); alive = []; },
    };
}
