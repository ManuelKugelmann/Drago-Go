/**
 * A shelf for things that take much room: it keeps the `most` that were asked for last.
 * free(thing): called when one falls off; without it the thing goes once nobody uses it any more.
 * rest, now: a thing asked for within the last so many ms of the clock now() stays, even if there are more than `most` (all of them are in use).
 * -> { get(key, make), drop(key), clear(): all of them are freed, sweep(ms): those nobody asked for within so many ms are freed,
 * fade(ms): what nobody asked for within so many ms is kept only for as long as somebody else holds it (of a promise: what it promised) -> how many it still holds itself }
 */
export function createShelf(most, { free = () => {}, rest = 0, now = () => 0 } = {}) {
    const things = new Map(); // key -> { thing, asked, value: what it is or promised, faded: a weak reference to that, instead of the thing }, the one asked for last at the end
    const found = ({ thing, faded, promised }) => {
        const value = faded?.deref();
        return faded ? value && (promised ? Promise.resolve(value) : value) : thing;
    };
    const put = (key, thing) => {
        const promised = typeof thing?.then === 'function', one = { thing, asked: now(), promised, value: promised ? null : thing };
        if (promised) thing.then((value) => { one.value = value; }, () => {});
        things.set(key, one);
    };
    return {
        get(key, make) {
            const thing = (things.has(key) && found(things.get(key))) || make();
            const known = things.get(key);
            things.delete(key);
            if (known && known.thing === thing) things.set(key, Object.assign(known, { asked: now() })); else put(key, thing);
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
        sweep(ms) {
            for (const [key, one] of things) if (now() - one.asked >= ms) { things.delete(key); free(one.thing); }
        },
        fade(ms) {
            let held = 0;
            for (const one of things.values()) {
                if (one.faded) continue;
                if (now() - one.asked >= ms && one.value && typeof one.value === 'object') Object.assign(one, { faded: new WeakRef(one.value), thing: null, value: null }); else held += 1;
            }
            return held;
        },
    };
}
