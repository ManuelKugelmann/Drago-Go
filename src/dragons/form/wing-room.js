// Wings open only as far as the picture has room for them: the widest ones would be cut off at its edge, for joy above all. Pure.

const EASES = 0.88; // of the room there is: up to there nothing changes, beyond they come ever closer to the edge and never reach it, so nothing stops with a jerk

/** taken: how much of the room wings of the size they want to have would take (lowest.wings() in settle.js). -> so many times as large they are drawn */
export function wingsWithin(taken) {
    const left = 1 - EASES;
    return taken > EASES ? (EASES + left * (1 - Math.exp(-(taken - EASES) / left))) / taken : 1;
}
