// What a dragon does with its body while it stands or sits about, beyond how it stands by nature (dragonStances.js): its weight on one leg, a paw at its chin, a look over its shoulder.
// Its two sides never do the same. near: the side that is seen, far: the other one. When it takes one by itself: src/dragons/form/postured.js.
// low: heights its hip goes down; hip, chest, neck, head: degrees [it leans to the far side, it turns to the near one, up]; tail: degrees its root goes up, and each of its first bones to the far side;
// feet, paws: [ahead, up, rolls off its toes], heights and radians, from where each of them stands by itself (half turned to the child, its far foot goes ahead and the near one back: the other way round one leg hides the other, and it seems to stand on one); arms: ways of the upper arm, the lower one and the paw [ahead, up, off its body], as seen beside the ground; wings: [out, round, back], radians, more than by nature
// turned: how far it turns to the child then, as STANDS in painted/turned.js: [least, up to so much more], below -0.32 away from them;
// silent: not while it speaks or something is to be looked at; lively: only where there is room and nobody waits for it (`lively`), and silent, too; aside: its face is not for the child then; hands: only for one that has its hands free; seconds: as POSED_FOR, for this one

/** Whether they are in the game (owner, 2027-01-01: the full variety). Single ones may be taken out again below. */
export const POSED = { shown: true };
/** Seconds, each [at least, up to so many more]: until the first one, how long it keeps one, until the next one. On a device that is short of breath they come so many times as seldom. */
export const POSED_FIRST = [0.4, 0.8], POSED_FOR = [7, 7], POSED_AFTER = [2.5, 4], POSED_SPARED = 1.6;

export const POSTURES = {
    // its weight on one leg, a paw on its hip
    leans: { turned: [0.3, 0.4], low: 0.006, hip: [5, 0, 3], chest: [-9, 6, 1], neck: [-2, 0, 3], head: [7, 0, -4], tail: [-6, 8], feet: { near: [-0.05, 0, 0], far: [0.07, 0, 0] },
        arms: { near: [[-0.5, -0.62, 0.72], [0.62, -0.6, -0.5], [0.5, -0.35, -0.75]], far: [[0.02, -0.95, 0.3], [0.42, -0.9, 0], [0.4, -0.92, 0]] } },
    // tall, both paws close to its breast: what was that?
    listens: { turned: [0.4, 0.4], low: -0.006, hip: [0, 0, 7], chest: [0, 0, 4], neck: [0, -12, 9], head: [10, -16, -16], tail: [6, -4], feet: { near: [-0.02, 0, 0], far: [0.02, 0, 0] },
        arms: { near: [[0.3, -0.86, 0.42], [0.92, 0.3, -0.24], [0.8, 0.15, -0.58]], far: [[0.25, -0.88, 0.42], [0.94, 0.2, -0.24], [0.8, 0.05, -0.6]] } },
    // a paw at its chin, the other arm across its belly
    thinks: { silent: true, turned: [0.3, 0.4], low: 0.004, hip: [-3, 0, 1], chest: [4, -4, -4], neck: [3, 4, -16], head: [-8, 6, 14], tail: [-2, 10], feet: { near: [-0.05, 0, 0], far: [0.05, 0, 0] },
        arms: { near: [[0.6, -0.72, 0.34], [0.36, 0.93, -0.1], [0.6, 0.72, -0.3]], far: [[0.1, -0.9, 0.36], [0.72, 0.05, -0.62], [0.5, 0, -0.82]] } },
    // holds out a paw
    offers: { turned: [0.25, 0.3], low: 0.012, hip: [-2, 4, -1], chest: [3, 8, -2], neck: [0, 0, -5], head: [-7, 0, 7], tail: [-8, 6], feet: { near: [-0.06, 0, 0], far: [0.08, 0, 0] },
        arms: { near: [[0.7, -0.62, 0.36], [0.96, 0.12, 0], [0.96, 0.05, -0.1]], far: [[-0.12, -0.86, 0.46], [0.66, 0.4, -0.55], [0.4, 0.45, -0.75]] } },
    // bends down to something on the ground
    stoops: { lively: true, aside: true, seconds: [4, 3], turned: [-0.4, 0.6], low: 0.055, hip: [0, 0, -44], chest: [0, 0, -10], neck: [0, 0, -14], head: [-6, 0, 34], tail: [26, 4], feet: { near: [0.03, 0, 0], far: [-0.05, 0, 0] },
        arms: { near: [[0.3, -0.92, 0.3], [0.72, -0.68, -0.1], [0.98, -0.15, 0]], far: [[0.05, -0.95, 0.34], [0.55, -0.82, -0.1], [0.96, -0.2, 0]] } },
    // makes itself long after a rest
    stretches: { lively: true, seconds: [2.4, 1], turned: [-0.2, 0.4], low: -0.01, hip: [3, 0, 10], chest: [-6, 0, 10], neck: [0, 0, 8], head: [8, 0, 2], tail: [-14, 4], feet: { near: [0.04, 0, 0], far: [-0.05, 0, 0] }, wings: [0.3, 0.3, 0.35],
        arms: { near: [[-0.55, -0.5, 0.66], [-0.35, -0.85, 0.4], [0.3, -0.9, 0.3]], far: [[-0.35, -0.5, 0.78], [-0.1, -0.85, 0.5], [0.4, -0.85, 0.3]] } },
    // on its way somewhere, it stopped in the middle of a step
    pauses: { lively: true, aside: true, seconds: [4, 3], turned: [-0.85, 0.35], low: 0.02, hip: [2, 0, -5], chest: [-3, 10, 0], neck: [0, 22, 2], head: [6, 30, 2], tail: [-10, -8], feet: { near: [-0.13, 0, 0.55], far: [0.11, 0, 0] },
        arms: { near: [[0.25, -0.88, 0.4], [0.86, -0.4, -0.1], [0.75, -0.65, 0]], far: [[-0.45, -0.8, 0.4], [0.5, -0.84, -0.1], [0.4, -0.9, 0]] } },
};

/** The same for one that goes on four legs. front: degrees its breast goes down (below 0) or up */
export const FOUR_POSTURES = {
    // a paw in the air: there is something
    points: { turned: [0, 0.6], front: 5, chest: [0, 0, 2], neck: [0, 0, -14], head: [4, 0, 12], tail: [-26, 0], paws: { near: [0.12, 0.17, 1.2], far: [0.02, 0, 0] }, feet: { near: [-0.07, 0, 0], far: [0.03, 0, 0] } },
    // come and play: its breast on the ground, its rump high
    invites: { lively: true, turned: [0.2, 0.5], front: -44, chest: [0, 0, 0], neck: [0, 0, 26], head: [-10, 0, 4], tail: [-30, 10], paws: { near: [0.2, 0, 0], far: [0.15, 0, 0] }, feet: { near: [-0.02, 0, 0], far: [0.03, 0, 0] } },
    // looks round at who comes behind it
    turns: { lively: true, aside: true, seconds: [3.5, 3], turned: [-0.9, 0.3], front: 2, chest: [0, 8, 0], neck: [0, 42, 6], head: [6, 40, 0], tail: [-8, -10], paws: { near: [-0.05, 0, 0], far: [0.05, 0, 0] }, feet: { near: [0.05, 0, 0], far: [-0.05, 0, 0] } },
};

/** The same for one that sits: more than how it does so by nature (RESTS in form/poses.js) */
export const SITTING_POSTURES = {
    // a paw held up: here I am
    greets: { hands: true, turned: [0.2, 0.4], hip: [3, 0, 2], chest: [-5, 6, 2], neck: [0, 6, 4], head: [9, 6, 0], tail: [0, 0],
        arms: { near: [[0.5, -0.2, 0.75], [0.35, 0.9, 0.2], [0.2, 0.97, 0]], far: [[0.15, -0.95, 0.3], [0.4, -0.9, 0], [0.8, -0.6, 0]] } },
    // leans back on its paws and looks up
    dreams: { hands: true, lively: true, aside: true, turned: [0, 0.4], hip: [0, 0, 16], chest: [0, 0, 8], neck: [0, -6, 14], head: [6, -8, 14], tail: [0, 0],
        arms: { near: [[-0.55, -0.72, 0.42], [-0.3, -0.94, 0.12], [0.2, -0.98, 0.1]], far: [[-0.5, -0.76, 0.42], [-0.25, -0.95, 0.12], [0.2, -0.98, 0.1]] } },
    // looks round at who comes behind it
    glances: { lively: true, aside: true, seconds: [3.5, 3], turned: [-0.9, 0.3], hip: [0, 0, 0], chest: [0, 14, 0], neck: [0, 46, 4], head: [6, 52, 4], tail: [0, 0] },
};
