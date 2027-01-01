// Small things a dragon does while nothing is asked of it, as 3D form only (src/dragons/form/idle.js). Each begins and ends in how it stands.
// seconds; far: its head goes a long way: only where there is room (`lively`), and out of no posture; bored: it looks like that: only where nobody waits for it (`lively`); sits: also while it sits; lids, mouth: how far they shut and open, 0..1.
// turns: bone -> [roll, turn, up], radians: lists of [when 0..1, how much], or one number that comes and goes softly. Rolls and turns are for its near side, what is seen of it.
//   pairs of limbs (`wing1`) go alike on both sides. shakes: bone -> { axis: 0 roll, 1 turn, 2 up, much, times, from, to }: to and fro, so often, fading at both ends
// on: 'two' or 'four': only while it stands on so many legs; who sits has its hands free, as on two. beats: its wings open and beat so often, and are folded again.
// reach: a paw goes to a place on its own body (form/reached.js), bouts: [from, to, how often it goes to and fro there], with a rest between them; gives: bone -> how far it gives way to each of these strokes
export const IDLES = {
    // from one leg to the other
    shifts: { seconds: 3.2, turns: { hip: [0.055, 0, 0], chest: [-0.075, 0, 0], neck1: [-0.02, 0, 0], head: [0.05, 0, 0], tail1: [0, 0.12, 0], tail2: [0, 0.1, 0] } },
    // something is up there
    skies: { seconds: 3, sits: true, turns: { neck1: [0, 0, 0.16], neck2: [0, 0, 0.14], head: [[[0, 0], [0.25, 0.08], [0.6, -0.08], [1, 0]], 0, 0.26] } },
    // shakes its head, as if a fly had sat on it
    shakes: { seconds: 1.15, sits: true, lids: 1, turns: { neck1: [0, 0, -0.06] }, shakes: { head: { axis: 0, much: 0.24, times: 4, from: 0.08, to: 0.92 }, neck2: { axis: 0, much: 0.07, times: 4, from: 0.08, to: 0.92 } } },
    // its wings lie better so
    settles: { seconds: 1.7, turns: { chest: [0, 0, 0.03], wing1: [0.2, 0, 0.06] }, shakes: { wing1: { axis: 0, much: 0.11, times: 3, from: 0.2, to: 0.85 } } },
    // the end of its tail
    flicks: { seconds: 1.6, sits: true, turns: { tail3: [0, 0.1, 0.05] }, shakes: { tail4: { axis: 1, much: 0.24, times: 2, from: 0, to: 1 }, tail5: { axis: 1, much: 0.32, times: 2, from: 0.06, to: 1 }, tail6: { axis: 1, much: 0.36, times: 2, from: 0.12, to: 1 } } },
    // what smells there?
    sniffs: { seconds: 3.4, far: true, turns: { hip: [0, 0, -0.12], neck1: [0, 0, -0.42], neck2: [0, 0, -0.2], head: [0, [[0, 0], [0.3, 0.14], [0.65, -0.16], [1, 0]], 0.12] }, shakes: { head: { axis: 2, much: 0.05, times: 6, from: 0.25, to: 0.8 } } },
    // puts something right on its shoulder
    preens: { seconds: 3.8, far: true, mouth: 0.16, turns: { neck1: [0, -0.42, 0.05], neck2: [0, -0.5, -0.1], head: [0.12, -0.62, -0.34] }, shakes: { head: { axis: 2, much: 0.06, times: 7, from: 0.3, to: 0.75 } } },
    // a paw at its neck, and it leans into that
    scratches: { seconds: 3.3, sits: true, on: 'two', lids: 1, turns: { chest: [0.05, 0, -0.04], neck1: [0.12, 0, -0.1], neck2: [0.16, 0, -0.12], head: [0.3, 0.04, 0.02], tail1: [0, 0.1, 0] },
        reach: { limb: 'fore', bone: 'neck2', spot: [0.055, 0.035, 0.105], paw: [0.3, 0.75, -0.55], bends: [0.45, -0.55, 1], strokes: [0.014, 0.034, 0], bouts: [[0.26, 0.5, 4], [0.6, 0.72, 2]], gives: { head: [0.07, 0, 0], neck2: [0.035, 0, 0] } } },
    // licks a front paw, as a cat does
    licks: { seconds: 3.2, on: 'four', lids: 1, turns: { neck1: [0, 0, -0.16], neck2: [0.05, -0.1, -0.3], head: [0.08, -0.14, -0.3], tail1: [0, 0.1, 0] },
        reach: { limb: 'fore', bone: 'head', spot: [0.15, -0.045, 0.03], paw: [0.35, 0.8, -0.2], bends: [-0.3, -0.7, 0.5], strokes: [0.012, 0.03, 0], bouts: [[0.26, 0.78, 4]] } },
    // opens its wings, beats them and folds them again
    beats: { seconds: 2.3, beats: 2, turns: { chest: [0, 0, 0.05], neck1: [0, 0, 0.06], neck2: [0, 0, -0.03], tail1: [0, 0, -0.1] } },
    // from its head to its tail, like a dog out of the water
    ruffles: { seconds: 1.5, sits: true, lids: 1, turns: { neck1: [0, 0, -0.1], wing1: [0.16, 0, 0] }, shakes: { head: { axis: 0, much: 0.27, times: 5, from: 0.06, to: 0.8 }, neck2: { axis: 0, much: 0.1, times: 5, from: 0.08, to: 0.82 }, chest: { axis: 0, much: 0.07, times: 5, from: 0.14, to: 0.88 }, wing1: { axis: 0, much: 0.14, times: 5, from: 0.16, to: 0.9 }, tail2: { axis: 1, much: 0.16, times: 5, from: 0.24, to: 1 }, tail4: { axis: 1, much: 0.2, times: 5, from: 0.3, to: 1 } } },
    yawns: { seconds: 2.6, bored: true, sits: true, lids: 1, mouth: 0.95, turns: { chest: [0, 0, 0.05], neck1: [0, 0, 0.1], neck2: [0, 0, 0.08], head: [0.06, 0, 0.2], wing1: [0.12, 0, 0] } },
    // who is there? to one side and to the other
    rounds: { seconds: 3.8, bored: true, sits: true, turns: { neck1: [0, [[0, 0], [0.24, 0.2], [0.42, 0.2], [0.7, -0.16], [0.84, -0.16], [1, 0]], 0.05], neck2: [0, [[0, 0], [0.24, 0.24], [0.42, 0.24], [0.7, -0.2], [0.84, -0.2], [1, 0]], 0.04], head: [0, [[0, 0], [0.22, 0.34], [0.4, 0.34], [0.68, -0.3], [0.84, -0.3], [1, 0]], 0] } },
    // all of its tail, from side to side
    swishes: { seconds: 2.6, sits: true, turns: { tail1: [0, 0, -0.06] }, shakes: { tail1: { axis: 1, much: 0.16, times: 2, from: 0, to: 0.94 }, tail2: { axis: 1, much: 0.2, times: 2, from: 0.02, to: 0.96 }, tail3: { axis: 1, much: 0.22, times: 2, from: 0.05, to: 0.98 }, tail4: { axis: 1, much: 0.24, times: 2, from: 0.08, to: 1 } } },
    // makes itself long
    stretches: { seconds: 3.2, far: true, lids: 1, turns: { hip: [0, 0, -0.1], chest: [0, 0, -0.06], neck1: [0, 0, -0.16], neck2: [0, 0, 0.12], head: [0, 0, 0.22], wing1: [0.3, 0, 0], tail1: [0, 0, -0.16], tail2: [0, 0, -0.1] } },
};

/** Seconds until the next one: at least, and up to so many more. Every dragon is so many times as quick about it, for good. On a device that is short of breath it takes so many times as long. */
export const IDLE_AFTER = [2, 5], IDLE_PACE = [0.8, 0.5], IDLE_SPARED = 1.3;
/** No two in one picture begin within so many seconds of each other. */
export const IDLE_APART = 0.7;

/** What one likes to do comes so many times as often as the rest: by its mood, by its kind, and one thing more that is only its own. */
export const LIKED = 3;
export const IDLE_MOODS = { happy: ['beats', 'swishes', 'ruffles'], proud: ['beats', 'stretches', 'preens'], curious: ['rounds', 'sniffs', 'skies'] };
/** In these moods it does nothing else. */
export const IDLE_ONLY = { shy: ['shifts', 'flicks', 'settles', 'rounds'], tired: ['settles', 'shifts'] }; // that one yawns by itself (painted/motion.js)
export const IDLE_KINDS = {
    frostling: ['ruffles', 'skies'], schneeflitz: ['shakes', 'rounds'], zapfenzahn: ['scratches', 'swishes'], glitzerfirn: ['beats', 'preens'],
    sandschnauz: ['sniffs', 'ruffles'], duenenhuepfer: ['rounds', 'flicks'], sonnenschuppe: ['stretches', 'yawns'], kaktuskralle: ['scratches', 'shakes'],
    moosruecken: ['yawns', 'scratches'], blattwedel: ['beats', 'settles'], pilzhuetchen: ['skies', 'scratches'], farnfluegel: ['preens', 'beats'],
    plitschling: ['ruffles', 'shakes'], wellenwusel: ['swishes', 'ruffles'], perlenauge: ['rounds', 'ruffles'], seerosenschweif: ['swishes', 'preens'],
    glutnase: ['scratches', 'sniffs'], funkenfloh: ['flicks', 'rounds'], kohlebauch: ['yawns', 'shifts'], flackerschweif: ['flicks', 'swishes'],
    kieselkopf: ['scratches', 'shifts'], gipfelgucker: ['skies', 'beats'], felsenpurzel: ['shakes', 'ruffles'], echohorn: ['stretches', 'rounds'],
    wogenlocke: ['ruffles', 'swishes'], flammenlocke: ['preens', 'beats'], sandlocke: ['ruffles', 'stretches'], laubschopf: ['skies', 'settles'],
    skystorm: ['beats', 'ruffles'], skymoon: ['skies', 'yawns'], skystars: ['skies', 'preens'], skyrainbow: ['beats', 'swishes'],
};
/** Who likes the one likes the other as well: on four legs it has no hand for its ear. */
export const IDLE_ALIKE = { licks: 'scratches' };
