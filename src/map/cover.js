// Between the start screen and the map nothing empty is seen: the start screen stays in front and its sign says what happens, until the
// land with its houses stands behind it. Then it dissolves.
const LOOKING_MS = 1500; // only when the place takes longer than this the sign speaks of it
const MOST_MS = 7000, GOES_MS = 400;
const LOOKING = 'Ich suche dich …', SOON = 'Gleich geht’s los …';

/** root: where the start screen lies. -> { found(): the place is known, now the land is built; lift(): it can be seen; gone: resolves then, so nothing is told behind it } */
export function createCover(root) {
    const start = root.querySelector('.start'), board = start?.querySelector('.start-board');
    const say = (words) => { if (board) board.textContent = words; };
    let clock = setTimeout(() => say(LOOKING), LOOKING_MS), tell = null;
    const gone = new Promise((go) => { tell = go; });
    start?.classList.add('start-over');
    start?.toggleAttribute('inert', true);
    function lift() {
        clearTimeout(clock);
        tell();
        if (!start || start.classList.contains('goes')) return;
        start.classList.add('goes');
        setTimeout(() => start.remove(), GOES_MS);
    }
    return {
        found() {
            clearTimeout(clock);
            say(SOON);
            clock = setTimeout(lift, MOST_MS);
        },
        lift,
        gone
    };
}
