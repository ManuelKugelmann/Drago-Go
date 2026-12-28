// How a dragon as a 3D form holds and turns its head while it just stands there or walks (src/dragons/form/alive.js). Seconds are [at least, and up to so many more].

/** From behind it looks round over its shoulder: at the child it is there for, or, going its way, only now and then. on: how long, off: until the next time */
export const OVER = { child: { on: [1.7, 1.8], off: [2.2, 3] }, walks: { on: [0.9, 0.7], off: [4, 5] }, turns: 0.5 };

/** On a device that has little to give it looks about so much more seldom. */
export const GLANCES_SPARED = 1.8;

/** It holds its head askew for a while: radians, by its mood. */
export const ASKEW = { moods: { curious: 0.2, happy: 0.13, shy: 0.12, proud: 0.06 }, others: 0.1, on: [1.2, 2], off: [2.5, 4.5] };

/** Some blinks come twice, and one that is content with the child now and then shuts its eyes slowly, like a cat. Shares of all, and how many times as long. */
export const BLINKS = { twice: 0.18, soft: 0.16, longer: 3.2 };
