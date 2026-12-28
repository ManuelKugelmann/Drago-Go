// Small things a dragon does while nothing is asked of it, as 3D form only (src/dragons/form/idle.js). Each begins and ends in how it stands.
// seconds; far: its head goes a long way, only where there is room and nobody waits for it (`lively`); sits: also while it sits; lids, mouth: how far they shut and open, 0..1.
// turns: bone -> [roll, turn, up], radians: lists of [when 0..1, how much], or one number that comes and goes softly. Rolls and turns are for its near side, what is seen of it.
//   pairs of limbs (`wing1`) go alike on both sides. shakes: bone -> { axis: 0 roll, 1 turn, 2 up, much, times, from, to }: to and fro, so often, fading at both ends
export const IDLES = {
    // from one leg to the other
    shifts: { seconds: 3.2, turns: { hip: [0.055, 0, 0], chest: [-0.075, 0, 0], neck1: [-0.02, 0, 0], head: [0.05, 0, 0], tail1: [0, 0.12, 0], tail2: [0, 0.1, 0] } },
    // something is up there
    skies: { seconds: 3, sits: true, turns: { neck1: [0, 0, 0.16], neck2: [0, 0, 0.14], head: [[[0, 0], [0.25, 0.08], [0.6, -0.08], [1, 0]], 0, 0.26] } },
    // shakes its head, as if a fly had sat on it
    shakes: { seconds: 1.15, sits: true, lids: 0.9, turns: { neck1: [0, 0, -0.06] }, shakes: { head: { axis: 0, much: 0.24, times: 4, from: 0.08, to: 0.92 }, neck2: { axis: 0, much: 0.07, times: 4, from: 0.08, to: 0.92 } } },
    // its wings lie better so
    settles: { seconds: 1.7, turns: { chest: [0, 0, 0.03], wing1: [0.2, 0, 0.06] }, shakes: { wing1: { axis: 0, much: 0.11, times: 3, from: 0.2, to: 0.85 } } },
    // the end of its tail
    flicks: { seconds: 1.6, sits: true, turns: { tail3: [0, 0.1, 0.05] }, shakes: { tail4: { axis: 1, much: 0.24, times: 2, from: 0, to: 1 }, tail5: { axis: 1, much: 0.32, times: 2, from: 0.06, to: 1 }, tail6: { axis: 1, much: 0.36, times: 2, from: 0.12, to: 1 } } },
    // what smells there?
    sniffs: { seconds: 3.4, far: true, turns: { hip: [0, 0, -0.12], neck1: [0, 0, -0.42], neck2: [0, 0, -0.2], head: [0, [[0, 0], [0.3, 0.14], [0.65, -0.16], [1, 0]], 0.12] }, shakes: { head: { axis: 2, much: 0.05, times: 6, from: 0.25, to: 0.8 } } },
    // puts something right on its shoulder
    preens: { seconds: 3.8, far: true, mouth: 0.16, turns: { neck1: [0, -0.42, 0.05], neck2: [0, -0.5, -0.1], head: [0.12, -0.62, -0.34] }, shakes: { head: { axis: 2, much: 0.06, times: 7, from: 0.3, to: 0.75 } } },
    // makes itself long
    stretches: { seconds: 3.2, far: true, lids: 0.75, turns: { hip: [0, 0, -0.1], chest: [0, 0, -0.06], neck1: [0, 0, -0.16], neck2: [0, 0, 0.12], head: [0, 0, 0.22], wing1: [0.3, 0, 0], tail1: [0, 0, -0.16], tail2: [0, 0, -0.1] } },
};

/** Seconds until the next one: at least, and up to so many more. On a device that is short of breath so many times as long. */
export const IDLE_AFTER = [5, 8], IDLE_SPARED = 2.2;
