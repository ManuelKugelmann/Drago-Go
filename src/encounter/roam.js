// What a dragon does when the child meets it: it hides and peeps out, hops about for fun, or simply comes. Pure: chance is handed in.
// Once it is with the child it stays: the tasks come in one run, nothing happens between them. It is never lost, and whoever does not
// find it is found by the dragon.
// A state: { spot: where it is, peeps: it waits there to be tapped }.
// Spots: 'front' (with the child), 'hide0' and 'hide1' (behind something), 'far' (at the back of the place).

const HIDES = 0.45, PLAYS = 0.75; // how a meeting begins: up to the first it hides, up to the second it plays, else it comes

const FRONT = { spot: 'front', peeps: false };
const hide = (random) => (random() < 0.5 ? 'hide0' : 'hide1');
const other = (spot) => (spot === 'hide0' ? 'hide1' : 'hide0');

/** calm: this one comes at once (the first friend of all, a dragon on its way home). -> { state, from, way: [spots], line } */
export function begin({ calm, random }) {
    const kind = calm ? 1 : random(), first = hide(random);
    if (kind < HIDES) return { state: { spot: first, peeps: true }, from: first, way: [], line: 'hides' };
    if (kind < PLAYS) return { state: FRONT, from: first, way: [other(first), 'front'], line: 'hello' };
    return { state: FRONT, from: 'far', way: ['front'], line: 'hello' };
}

/**
 * event: 'found' (tapped while it peeps, or it was not found for a while), 'still' (the place cannot be shown in depth, or the camera picture
 * is the place); anything else ('solved', 'missed', 'fed', 'played') moves it nowhere.
 * -> { state, way: [spots to hop to], line: key of what it says, null to say nothing new }
 */
export function next(state, event) {
    if (event === 'found') return { state: { ...state, spot: 'front', peeps: false }, way: ['front'], line: 'found' };
    if (event === 'still') return { state: { ...state, spot: 'front', peeps: false }, way: [], line: state.peeps ? 'found' : null };
    return { state, way: [], line: null };
}
