// What a dragon does when a finger pokes it, strokes it or waves something about before its nose (src/dragons/touch.js, painted/motion.js).
// It never gets cross: who pokes it again and again is played with.

/** So near one has to come to a part of it, shares of its height. */
export const REACH = { nose: 0.1, head: 0.2, chest: 0.15, belly: 0.18, tail: 0.15, tip: 0.15, wing: 0.17, paw: 0.1, foot: 0.13 };

/** Where the parts of a painted one are, from its feet: to its front and down, shares of its height; its head says itself where it is, its nose is beside that. */
export const PAINTED_SPOTS = { chest: [0.09, -0.46], belly: [0, -0.28], tail: [-0.3, -0.36], tip: [-0.36, -0.72], wing: [-0.16, -0.58], paw: [0.22, -0.42], foot: [0.05, -0.06] };
export const PAINTED_NOSE = [0.15, 0.05]; // from the middle of its head

/** The same of a 3D form: part -> [bone, how far from there: ahead, up, aside, shares of its height]; of the last three the one on the side that is seen (L or R). */
export const FORM_SPOTS = { head: ['head', [0.03, 0.1, 0]], nose: ['head', [0.2, 0.03, 0]], chest: ['chest', [0.05, 0.12, 0]], belly: ['hip', [0.05, 0.02, 0]], tail: ['tail3', [0, 0, 0]], tip: ['tail6', [-0.08, 0, 0]] };
export const FORM_SPOTS_NEAR = { wing: ['wing2', [0, 0, 0]], paw: ['fore4', [0.02, 0, 0]], foot: ['hind4', [0, 0, 0]] };

/** part -> what it does when it is poked there, of motion.js */
export const POKES = { nose: 'sneeze', head: 'nod', chest: 'giggle', belly: 'giggle', tail: 'startle', tip: 'spin', wing: 'flutter', paw: 'wave', foot: 'giggle' };

/** Every poke counts one, and what is counted fades by so much in a second; with so many it plays along. */
export const TEASED = { much: 3, fades: 0.35, does: 'pounce' };

/**
 * part -> how it holds itself while it is stroked there. lid: how far its eyes shut, laugh: how much it laughs, tilt: radians its head is askew then, up: how much taller it gets (below 0: it ducks),
 * wriggles: how much, joy: how far arms and wings go up, wags: how many times more its tail swings
 */
export const STROKES = {
    nose: { lid: 0.55, tilt: 0.06, up: -0.01, wags: 0.6 },
    head: { lid: 0.95, tilt: 0.16, up: 0.02, wags: 0.8 },
    chest: { lid: 0.9, tilt: 0.1, up: 0.035, wags: 0.8 },
    belly: { lid: 0.85, laugh: 1, tilt: 0.08, up: -0.02, wriggles: 1, joy: 0.35, wags: 1.4 },
    tail: { lid: 0.5, tilt: 0.06, up: 0.02, wriggles: 0.35, wags: 1.2 },
    tip: { lid: 0.3, laugh: 0.4, tilt: 0.04, wriggles: 0.5, wags: 1.6 },
    wing: { lid: 0.85, tilt: 0.1, up: 0.02, joy: 0.3, wags: 0.8 },
    paw: { lid: 0.4, laugh: 0.4, tilt: 0.08, wriggles: 0.2, wags: 1 },
    foot: { lid: 0.8, laugh: 1, tilt: 0.06, up: 0.02, wriggles: 0.7, wags: 1.2 },
};

/** Something waved about before its head: so near (shares of its height), so far in so many seconds and with so many turns, and it leaps at it; then it rests for so long, seconds. */
export const LURE = { near: 0.75, far: 1.5, seconds: 1.6, turns: 3, rests: 7, does: 'pounce' };
