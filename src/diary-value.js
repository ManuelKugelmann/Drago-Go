// What the fault diary keeps. Pure. A message may name a file or an address, and the address of a piece of the
// map says where the player is – so addresses and long numbers are taken out before anything is kept.

/** The most entries kept; the oldest go first. */
export const MOST = 12;
const LONGEST = 240;

/** A message without anything that could tell a place. */
export function cleaned(message) {
    return String(message ?? '')
        .replace(/(?:https?|blob|data):\S*?([\w-]+\.m?js(?::\d+)*)?(?=[\s)'"]|$)/g, (all, file) => file ?? '…')
        .replace(/-?\d+\.\d{2,}/g, '…')
        .replace(/\d+\/\d+\/\d+/g, '…')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, LONGEST);
}

/** entries: [{ at, what }], at: time as text. The same fault again in a row only moves its time on. */
export function withEntry(entries, at, message) {
    const what = cleaned(message);
    const have = Array.isArray(entries) ? entries.filter((one) => typeof one?.what === 'string') : [];
    if (!what) return have;
    const rest = have.at(-1)?.what === what ? have.slice(0, -1) : have;
    return [...rest, { at, what }].slice(-MOST);
}
