// The dragons of a scene that shows each of them as an upright picture (src/dragons/lively.js): how many of them are alive at once. One number for each step of detail (src/fidelity.js).

/** Switched off, each of them is one still picture, as they were. */
export const ALIVE = { shown: true };
/** So many are alive: the nearest of those in sight. The others stand there as a picture. */
export const ALIVE_MOST = [12, 9, 6, 3];
/** So many are drawn anew in one picture of the scene at the most, the nearest and the one that has waited longest first. */
export const DRAWN_AT_ONCE = [3, 2, 1, 1];
/** So many do something small (dragonIdles.js) at the same time. */
export const BUSY_MOST = [3, 2, 2, 1];
/** ms between two pictures of one: while it does something, and while only its eyes or its head go somewhere. */
export const ALIVE_GAP = { does: [40, 40, 50, 66], looks: [80, 80, 100, 130] };
/** How those that stand in the page breathe (enliven.js): seconds in, and the same out again, and how much taller they are then. */
export const BREATHES = { awake: { seconds: 1.5, much: 0.018 }, asleep: { seconds: 2.6, much: 0.03 } };
/** ms between two steps of such a breath (breath.js): of a dragon 150 px high a step is less than half a pixel of the page. The seconds of a breath are whole steps. */
export const BREATH_STEP = [50, 50, 100, 100];
/** Seconds one that is out of sight keeps its place among those that are alive, if another one waits for it. */
export const KEEPS_PLACE = 6;
