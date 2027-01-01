// The dragons that are on the way between the openings (strolls.js, ways.js), with their steps and wingbeats: each has one small picture that changes.
import { HOLLOW } from '../../data/hollow.js';
import { dragonStripSteps, natureOf } from '../../dragons/canvas.js';
import { createStrolls } from './strolls.js';
import { pathBetween, wayOf } from './ways.js';
import { hasRoom, placeBefore } from './window.js';

const FRAMES = { walk: 12, fly: 8 }, KEPT = 4; // pictures of a round of steps and of a wingbeat; the strips of so many dragons are kept
const FIGURE = 0.8; // so much of its picture a grown one fills

/** -> { step(seconds, { dragons: [{ id, room, place, friend, look }], crowd(room): how many live there, doors, relief, size (px), most }) -> Map of friend id -> what scene.js travel() takes, walking(): somebody is on the way, at(id) } */
export function createTravellers(random = Math.random) {
    const strolls = createStrolls(random), strips = new Map(), ways = new Map(); // friend id -> { key, walk, fly, cell, frame }; -> { part: of the stroll, way }
    function stripOf({ id, friend, look }, how, size) {
        const key = `${size}/${look.mood}/${look.fed}/${friend.growth}`;
        let one = strips.get(id);
        if (one?.key !== key) {
            const cell = Object.assign(document.createElement('canvas'), { width: 0, height: 0 });
            one = { key, cell, frame: '' };
        }
        strips.delete(id); // the last one used is the last one to go
        strips.set(id, one);
        for (const old of [...strips.keys()].slice(0, -KEPT)) if (!strolls.out().has(old)) strips.delete(old);
        one[how] ??= { strip: dragonStripSteps(friend, size, { action: how, frames: FRAMES[how], shadow: false, growth: friend.growth, fed: look.fed, mood: look.mood ?? natureOf(friend) }), ready: false };
        if (!one[how].ready) one[how].ready = !one[how].strip.next();
        return one[how].ready ? one : null;
    }
    /** Puts the picture of this moment on its cell. -> whether it is another one than before */
    function show(one, how, turn) {
        const { strip } = one[how], wide = strip.canvas.width / strip.frames, index = Math.floor((((turn % 1) + 1) % 1) * strip.frames), key = `${how}/${index}`;
        if (one.frame === key) return false;
        one.frame = key;
        if (one.cell.width !== wide) Object.assign(one.cell, { width: wide, height: wide });
        const ctx = one.cell.getContext('2d');
        ctx.clearRect(0, 0, wide, wide);
        ctx.drawImage(strip.canvas, index * wide, 0, wide, wide, 0, 0, wide, wide);
        return true;
    }

    return {
        walking: () => strolls.out().size > 0,
        step(seconds, { dragons, crowd, doors, relief, size, most }) {
            const known = new Map(dragons.map((one) => [one.id, one]));
            const stand = (id, room) => placeBefore(room, known.get(id).room === room ? known.get(id).place : crowd(room));
            const visited = [...strolls.out().values()].filter((one) => one.part !== 'back' && !one.round).map((one) => one.to);
            const out = strolls.step(seconds, {
                dragons, most,
                doors: doors.filter((id) => hasRoom(id, crowd(id)) && !visited.includes(id)),
                walkable: (from, to) => pathBetween(from, to) !== null,
                takes(one) {
                    if (!stripOf(known.get(one.id), one.how, size)) return null;
                    const way = wayOf(HOLLOW, relief, { from: stand(one.id, one.from), to: stand(one.id, one.to), by: one.how === 'walk' ? pathBetween(one.from, one.to) : null, round: one.round });
                    ways.set(one.id, way);
                    return way.seconds;
                },
            });
            const shown = new Map();
            for (const one of out.values()) {
                if (one.part === 'visit') { shown.set(one.id, { ...stand(one.id, one.to), left: ways.get(one.id).place(Infinity).left, grounded: true, picture: null }); continue; }
                if (one.lasts === null) { if (one.part === 'back') shown.set(one.id, { ...stand(one.id, one.from), left: false, grounded: true, picture: null }); continue; }
                const place = ways.get(one.id).place(one.since), strip = strips.get(one.id), { strip: moves } = strip[one.how];
                const turn = one.how === 'walk' ? (place.grounded ? place.gone / (moves.stride * (place.tall / FIGURE)) : 0.3) : one.since / moves.seconds;
                const changed = show(strip, one.how, turn);
                shown.set(one.id, { ...place, picture: strip.cell, changed });
            }
            for (const id of [...ways.keys()]) if (!out.has(id)) ways.delete(id);
            return shown;
        },
    };
}
