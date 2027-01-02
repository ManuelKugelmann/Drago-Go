// Where every picture of it costs the device much, a dragon that only stands there is alive for a while, then its breath comes to rest and it holds still for some seconds: only its lids move,
// and nothing else of it has to be drawn. Pure.

const MOVES = [4, 3], HOLDS = [4, 3]; // seconds at least, and up to so many more
const EASES = 1.2; // seconds in which its breath and its tail come to rest, and set off again

const some = ([least, more], chance) => least + more * chance();

/** still: it holds still now, pace: how fast its breath and its tail go, 0: not at all .. 1: as always */
export const createRest = () => ({ still: false, pace: 1, calms: false, left: MOVES[0] });

export const wake = (rest) => Object.assign(rest, { still: false, calms: false, left: MOVES[0] });

/** free: nobody wants anything of it and it goes nowhere; settled: nothing but its breath moved in its last picture: it does not stop in the middle of a glance */
export function stepRest(rest, { free, settled }, chance, dt) {
    if (!free) wake(rest);
    else if (!rest.calms) {
        if ((rest.left -= dt) <= 0 && settled) Object.assign(rest, { calms: true, left: some(HOLDS, chance) });
    } else if (rest.still && (rest.left -= dt) <= 0) Object.assign(rest, { calms: false, left: some(MOVES, chance) });
    rest.pace = rest.calms ? Math.max(0, rest.pace - dt / EASES) : Math.min(1, rest.pace + dt / EASES);
    rest.still = rest.calms && !rest.pace && (rest.still || settled);
}
