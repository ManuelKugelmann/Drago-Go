/**
 * A shelf for things that take much room: it keeps the `most` that were asked for last.
 * free(thing): called when one falls off; without it the thing goes once nobody uses it any more.
 * rest, now: a thing asked for within the last so many ms of the clock now() stays, even if there are more than `most` (all of them are in use).
 * -> { get(key, make), drop(key), clear(): all of them are freed }
 */
export function createShelf(most, { free = () => {}, rest = 0, now = () => 0 } = {}) {
    const things = new Map(); // key -> { thing, asked }, the one asked for last at the end
    return {
        get(key, make) {
            const thing = things.has(key) ? things.get(key).thing : make();
            things.delete(key);
            things.set(key, { thing, asked: now() });
            while (things.size > most) {
                const [oldest, old] = things.entries().next().value;
                if (now() - old.asked < rest) break;
                things.delete(oldest);
                free(old.thing);
            }
            return thing;
        },
        drop(key) { things.delete(key); },
        clear() {
            const all = [...things.values()];
            things.clear();
            for (const { thing } of all) free(thing);
        },
    };
}
