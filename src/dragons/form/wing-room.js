// How a dragon keeps within its picture: its wings open only as far as there is room, or the widest ones would be cut off at its edge, for joy above all. Pure.

const EASES = 0.86, ENDS = 0.95; // of the room from their roots to its edge: up to EASES nothing changes, beyond they come ever closer to ENDS, so nothing stops with a jerk; what is left is for the line around them and for their breath
const AHEAD = 0.12; // heights: stretched out over something its tail reaches twice as far as its snout, a little farther than there is room

/** taken: how much of the room wings of the size they want to have would take (lowest.wings() in settle.js). -> so many times as large they are drawn */
export function wingsWithin(taken) {
    const left = ENDS - EASES;
    return taken > EASES ? (EASES + left * (1 - Math.exp(-(taken - EASES) / left))) / taken : 1;
}

/** Of the height it has there, in a picture it fills (COMPACT in painted/canvas.js): wings that are too wide for that are smaller there, and who has a long tail or a high cap is so as a whole. */
export const COMPACT_ROOM = { aside: 0.57, up: 1.07, down: 0.055 };
/** moves: how it stands there, heading and up as form.wings() wants them, size: its own of that height. -> so many times as large its wings are drawn in such a picture */
export const wingsInPicture = (form, moves, heading, up, size) => wingsWithin(form.wings(moves, heading, up, { aside: COMPACT_ROOM.aside / size, high: COMPACT_ROOM.up / size }));

/** leap: 0..1 how much it is in the air over something (motion.js), heading: of its body, radians. -> so far to the right of its place it is drawn, heights: then its tail has room, too */
export const aheadIn = (leap, heading) => AHEAD * leap * Math.cos(heading);
