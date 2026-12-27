// How the neck of a dragon as a 3D form goes into its skull (dragon.look.neck); left out: as its kind is built.
// bends: degrees both bones of it are turned up (or ahead, below 0) while it is on foot, head: degrees its head is turned besides being kept level, long: px of the painting it is longer, as in dragonStatures.js
export const NECKS = {
    mammal: { bends: [2, 14], head: -4, long: -20 }, // upright, into its skull from below
    snake: { bends: [17, -50], head: 0, long: 190 }, // up in a bow, then ahead into the back of its skull
    raptor: { bends: [-20, -16], head: 3, long: 24 }, // low and ahead, as a bird that runs
};
export const neckOf = (look) => (Object.hasOwn(NECKS, look?.neck ?? '') ? NECKS[look.neck] : null);
