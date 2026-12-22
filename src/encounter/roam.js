// What a dragon does while the child meets it: it hides and peeps out, hops about for fun, or runs a little way off and
// looks back from there. Pure: chance is handed in. It never does any of this because of a wrong answer, it is never
// lost, and whoever does not find it is found by the dragon.
// A state: { spot: where it is, peeps: it waits there to be tapped, shy: it has run off once }.
// Spots: 'front' (with the child), 'hide0' and 'hide1' (behind something), 'far' (at the back of the place).

const HIDES = 0.45, PLAYS = 0.75; // how a meeting begins: up to the first it hides, up to the second it plays, else it comes
const RUNS_OFF = 0.3, HOPS_ABOUT = 0.6; // after a solved task, in the same way

const FRONT = { spot: 'front', peeps: false, shy: false };
const hide = (random) => (random() < 0.5 ? 'hide0' : 'hide1');
const other = (spot) => (spot === 'hide0' ? 'hide1' : 'hide0');

/** calm: this one comes at once (the first friend of all, a dragon on its way home). -> { state, from, way: [spots], line } */
export function begin({ calm, random }) {
    const kind = calm ? 1 : random(), first = hide(random);
    if (kind < HIDES) return { state: { spot: first, peeps: true, shy: false }, from: first, way: [], line: 'hides' };
    if (kind < PLAYS) return { state: FRONT, from: first, way: [other(first), 'front'], line: 'hello' };
    return { state: FRONT, from: 'far', way: ['front'], line: 'hello' };
}

/**
 * event: 'solved' (a task, and more are to come), 'found' (tapped while it peeps, or it was not found for a while),
 * 'missed', 'fed', 'played', or 'still' (the place cannot be shown in depth, or the camera picture is the place).
 * -> { state, way: [spots to hop to], line: key of what it says, null to say nothing new }
 */
export function next(state, event, random) {
    if (event === 'found') return { state: { ...state, spot: 'front', peeps: false }, way: ['front'], line: 'found' };
    if (event === 'still') return { state: { ...state, spot: 'front', peeps: false }, way: [], line: state.peeps ? 'found' : null };
    if (event !== 'solved') return { state, way: [], line: null };
    const kind = random();
    if (kind < RUNS_OFF && !state.shy) {
        const spot = random() < 0.5 ? 'far' : hide(random);
        return { state: { spot, peeps: true, shy: true }, way: [spot], line: 'runsOff' };
    }
    if (kind < HOPS_ABOUT) return { state, way: [hide(random), 'front'], line: null };
    return { state, way: [], line: null };
}
