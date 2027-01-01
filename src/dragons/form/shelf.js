// What was made and may be wanted again in a moment waits here for a while, instead of being thrown away and made anew. Pure: the clock is handed in.

/** most: so many wait at once, ms: for so long. -> { put(key, thing, away: () -> throws it away), take(key) -> the thing, which is off the shelf then, or null, clear() } */
export function createShelf({ most, ms, later = (run, wait) => setTimeout(run, wait), never = (one) => clearTimeout(one) }) {
    const kept = new Map(); // key -> { thing, away, ends }, the one that has waited longest first
    function off(key) {
        const one = kept.get(key);
        if (!one) return null;
        never(one.ends);
        kept.delete(key);
        return one;
    }
    return {
        put(key, thing, away) {
            off(key)?.away();
            kept.set(key, { thing, away, ends: later(() => off(key)?.away(), ms) });
            while (kept.size > most) off(kept.keys().next().value).away();
        },
        take: (key) => off(key)?.thing ?? null,
        clear() { for (const key of [...kept.keys()]) off(key).away(); },
    };
}
