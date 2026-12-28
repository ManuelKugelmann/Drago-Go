// How a mood looks on a painted dragon: how it moves, holds itself, looks and walks. Numbers only; what they do is in
// src/dragons/painted/ (motion.js, rig/pose.js, rig/draw.js). One mood glides into the next.
//   breath, wag      breaths and tail swings per second
//   tail, lean       how far the tail swings and the head leans
//   nod, neck        head and neck forward and down (radians), below 0: held high
//   low              how far it crouches (px of the painting)
//   wings, tailUp    wings lifted off the back, tail held up (radians), below 0: hanging
//   lid              how far the eyes are closed; brow: raised (above 0) or lowered; frown: inner end of the brow down (above 0) or up
//   pupil            an upright pupil gets so much wider (data/dragonIrisColours.js)
//   smile, blush     corner of the mouth up or down; red cheeks
//   slack            how worn out it is (a 3D form only): the smile it has by nature is gone, wings and tail hang, its mouth opens less for words
//   averts           how far its eyes keep aside and down while it looks at the child; now and then they look up
//   colour, light, warm   how strong, bright and warm its colours are (0: as painted)
//   walk             seconds for one step of each leg; how long and high the steps are, how much it bobs, rocks from side to side;
//                    stands: share of a step a foot is on the ground; ahead: radians it leans forward (these two are the same in every mood)
const CALM = {
    breath: 0.38, wag: 0.3, tail: 1, lean: 0.4, nod: 0, neck: 0, low: 0, wings: 0, tailUp: 0,
    lid: 0, brow: 0, frown: 0, pupil: 0, smile: -0.5, slack: 0, blush: 0, averts: 0, colour: 0, light: 0, warm: 0,
    seconds: 0.95, step: 1, lift: 1, bob: 1, rock: 0, stands: 0.6, ahead: 0,
};
const mood = (changes) => ({ ...CALM, ...changes });

export const MOODS = {
    calm: CALM,
    happy: mood({ breath: 0.5, wag: 0.75, tail: 1.6, lean: 0.7, nod: -0.06, wings: 0.12, tailUp: 0.12, brow: 0.6, pupil: 0.2, smile: 0.5, blush: 0, colour: 0.12, light: 0.04, warm: 0.4, seconds: 0.68, step: 1.1, lift: 1.5, bob: 2, rock: 0.3 }),
    proud: mood({ breath: 0.34, wag: 0.36, tail: 0.8, lean: 0.3, nod: -0.14, neck: -0.14, wings: 0.24, tailUp: 0.22, lid: 0.05, frown: 0.2, smile: 0.35, colour: 0.14, light: 0.02, warm: 0.3, seconds: 0.95, step: 1.1, lift: 1.7, bob: 0.8 }),
    curious: mood({ breath: 0.45, wag: 0.42, tail: 1.2, lean: 1.5, nod: 0.04, neck: 0.14, low: 8, tailUp: 0.1, brow: 1, smile: -0.2, light: 0.02, seconds: 1.1, step: 1.15, lift: 1.1, bob: 0.6 }),
    shy: mood({ breath: 0.5, wag: 0.24, tail: 0.6, lean: 0.8, nod: 0.16, neck: 0.1, low: 16, wings: -0.06, tailUp: -0.16, brow: 0.6, frown: -0.8, smile: 0.3, blush: 0.35, averts: 1, colour: -0.06, seconds: 0.85, step: 0.65, lift: 0.7, bob: 0.7 }),
    // up and about, but worn out: all of it hangs, and now and then it yawns. Neither sad nor ill. The sleepy one lies down
    tired: mood({ breath: 0.28, wag: 0.14, tail: 0.5, lean: 0.2, nod: 0.3, neck: 0.36, low: 8, wings: -0.1, tailUp: -0.2, lid: 0.52, brow: 0.4, frown: -0.6, smile: 0, slack: 1, colour: -0.08, light: -0.02, warm: -0.1, seconds: 1.25, step: 0.8, lift: 0.6, bob: 0.8, rock: 0.3 }),
    sleepy: mood({ breath: 0.24, wag: 0.1, tail: 0.3, lean: 0, nod: 0.2, neck: 0.1, low: 10, wings: -0.12, tailUp: -0.25, lid: 0.42, brow: 0.5, frown: -0.3, smile: 0.25, colour: -0.18, light: -0.03, warm: -0.2, seconds: 1.45, step: 0.7, lift: 0.45, bob: 0.8, rock: 0.5 }),
    grumpy: mood({ breath: 0.32, wag: 0.2, tail: 0.5, lean: 0.3, nod: 0.12, neck: 0.06, low: 4, tailUp: -0.12, lid: 0.18, brow: -0.7, frown: 1, smile: -1.2, colour: -0.08, light: -0.02, warm: -0.3, seconds: 0.85, step: 0.85, lift: 1.3, bob: 1.5 }),
};

/** Running: what it changes in the walk of its mood. seconds, step, lift, bob, rock: times; both feet are in the air for a moment. */
export const RUN = { seconds: 0.62, step: 1.35, lift: 1.1, bob: 1.9, rock: 0.5, stands: 0.38, ahead: 0.08 };

/** What a dragon of nobody is like by nature; each has one of these for good. */
export const NATURES = ['calm', 'happy', 'proud', 'curious', 'shy'];
