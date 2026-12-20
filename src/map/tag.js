// Turns the id of a spot on the map into a tag that can be remembered on the device without writing down
// where the spot is. Spawn ids and bush keys contain map coordinates; what is stored is only this tag,
// mixed with a random number that never leaves the device. Pure.

function fnv(text, seed) {
    let h = seed >>> 0;
    for (let i = 0; i < text.length; i++) {
        h ^= text.charCodeAt(i);
        h = Math.imul(h, 0x01000193) >>> 0;
    }
    return h;
}

/** Same id and salt -> same tag; the tag shows nothing of the id. salt: any string, random per device. */
export function tagOf(id, salt) {
    const text = `${salt}|${id}|${salt}`;
    return `t${fnv(text, 0x811c9dc5).toString(36)}${fnv(text, 0x9747b28c).toString(36)}`;
}

/** True for a tag made by tagOf – entries stored before tags existed are not, and are thrown away. */
export function isTag(value) {
    return typeof value === 'string' && /^t[0-9a-z]{2,14}$/.test(value);
}

/**
 * The look of a dragon that joins is kept for good, and a spawn's own seed is worked out from its map tile.
 * So the seed that is kept is this one: the spawn's seed mixed with the day's salt. -> uint32
 */
export function mixSeed(seed, salt) {
    return fnv(`${salt}#${seed >>> 0}`, 0x2545f491);
}

/** Pure: the salt record to use on dayNumber – the old one on the same day, otherwise a new one from fresh. */
export function saltFor(old, dayNumber, fresh) {
    return old && typeof old === 'object' && old.day === dayNumber && typeof old.value === 'string' ? old : { day: dayNumber, value: fresh };
}
