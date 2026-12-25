// Who is on the way in the main cavern, and where to: a dragon goes to another opening, stays there for a while and comes back, or flies a round. Pure; the chance is handed in.

const PAUSE = [2, 7], STAYS = [3, 9]; // seconds until the next one sets out, and that a visitor stays
const ROUNDS = 0.3, ON_FOOT = 0.75; // how often it is a round through the air; how often it walks where there is a way

/** random() 0..1. -> { step(seconds, { dragons, doors, walkable, takes, most }), out(): those on the way, drop(id) } */
export function createStrolls(random) {
    const out = new Map(), between = ([least, most]) => least + (most - least) * random(), any = (list) => list[Math.floor(random() * list.length)];
    let wait = PAUSE[0];
    /** dragons: [{ id, room }] who may go; walkable(from, to); takes(one) -> seconds this part of the way takes, null: it cannot set out yet (its pictures are being painted) */
    function step(seconds, { dragons, doors, walkable, takes, most }) {
        const known = new Map(dragons.map((one) => [one.id, one.room]));
        for (const id of [...out.keys()]) if (!known.has(id)) out.delete(id);
        wait -= seconds;
        const free = dragons.filter(({ id }) => !out.has(id));
        if (wait <= 0 && out.size < most && free.length) {
            const { id, room } = any(free), others = doors.filter((door) => door !== room), round = !others.length || random() < ROUNDS, goal = round ? room : any(others);
            out.set(id, { id, part: 'there', from: room, to: goal, how: !round && walkable(room, goal) && random() < ON_FOOT ? 'walk' : 'fly', round, since: 0, lasts: null });
            wait = between(PAUSE);
        }
        for (const one of out.values()) {
            if (one.lasts === null) { one.lasts = takes(one); if (one.lasts === null) continue; }
            one.since += seconds;
            if (one.since < one.lasts) continue;
            if (one.part === 'back' || one.round) out.delete(one.id);
            else if (one.part === 'there') Object.assign(one, { part: 'visit', since: 0, lasts: between(STAYS) });
            else {
                const home = known.get(one.id);
                Object.assign(one, { part: 'back', from: one.to, to: home, how: walkable(one.to, home) && random() < ON_FOOT ? 'walk' : 'fly', since: 0, lasts: null });
            }
        }
        return out;
    }
    return { step, out: () => out, drop: (id) => out.delete(id) };
}
