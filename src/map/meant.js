// Which of the things that lie over each other on the map a finger means. Pure, in px.

const ALIVE = 0.5; // a dragon in reach wins over a thing whose middle is this much nearer to the finger, in shares of half its size: it is why the child came

/** finger: [x, y]; things: [{ x, y: the middle of what can be touched, size: how wide it is, alive: a dragon in reach }], the topmost first -> the number of the one that is meant; -1: there is none */
export function meant([x, y], things) {
    const far = things.map((one) => Math.hypot(x - one.x, y - one.y) / (one.size / 2) - (one.alive ? ALIVE : 0));
    return far.indexOf(Math.min(...far));
}
