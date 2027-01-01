// How much room a dragon takes, for whoever places it in a world. Pure. Measured on the painted dragons of all kinds (the larger
// ones of each pose), good to a tenth. Everything in heights of a grown dragon of its kind; the origin is the point on the ground between its feet.

const AGES = [0, 0.35, 0.65, 1];
// ahead: from there to the snout, behind: to the tail tip, tall: to the top of the head; one number for each of these ages.
// wide: over its wings as it stands (they are never quite folded). In the air ahead and behind are along the flight.
const POSES = {
    stand: { ahead: [0.36, 0.43, 0.41, 0.39], behind: [0.33, 0.4, 0.41, 0.41], tall: [0.69, 0.86, 0.97, 1.04], wide: [0.73, 0.92, 0.92, 0.93] },
    four: { ahead: [0.52, 0.62, 0.61, 0.59], behind: [0.4, 0.48, 0.49, 0.49], tall: [0.58, 0.71, 0.8, 0.86], wide: [0.73, 0.92, 0.92, 0.93] }, // standing on four legs, measured on the 3D forms
    sit: { ahead: [0.34, 0.4, 0.39, 0.38], behind: [0.31, 0.39, 0.39, 0.39], tall: [0.62, 0.75, 0.77, 0.76], wide: [0.73, 0.92, 0.92, 0.93] },
    lie: { ahead: [0.47, 0.56, 0.54, 0.51], behind: [0.42, 0.53, 0.53, 0.53], tall: [0.4, 0.47, 0.48, 0.47], wide: [0.73, 0.92, 0.92, 0.93] },
    fly: { ahead: [0.49, 0.59, 0.59, 0.58], behind: [0.59, 0.74, 0.74, 0.75], tall: [0.63, 0.81, 0.88, 0.91], wide: [0.85, 1.07, 1.08, 1.09] },
};
const RUMP = [0.4, 0.38, 0.36, 0.35]; // its body without the wings, seen from the front
/** How far a leap takes it off the ground: when it cheers, and at the most (it pounces). */
export const LEAPS = { cheer: 0.08, most: 0.15 };

const at = (values, growth) => {
    const next = Math.max(1, AGES.findIndex((age) => age >= growth)), share = (growth - AGES[next - 1]) / (AGES[next] - AGES[next - 1]);
    return values[next - 1] + share * (values[next] - values[next - 1]);
};

/** How far the picture of a standing dragon that looks to the right reaches to the left of its feet, wing and tail, in its own heights: measured on live ones of 22 kinds for a minute, nine tenths of that time they keep within it. It is half turned to the child then, and its wing reaches farther than from the side. */
export const behindOf = (species, look) => (look?.wings === 'large' || LONG_WINGED.includes(species) ? 0.77 : 0.68);
const LONG_WINGED = ['farnfluegel'];

/** How a dragon of this look stands, for extentsOf(). */
export const standOf = (look) => (look?.gait === 'four' ? 'four' : 'stand');
/** growth: 0..1, pose: 'stand', 'four', 'sit', 'lie' or 'fly' -> { ahead, behind, long, wide, rump, tall } */
export function extentsOf(growth = 1, pose = 'stand') {
    const age = Math.min(1, Math.max(0, growth)), all = POSES[pose], ahead = at(all.ahead, age), behind = at(all.behind, age);
    return { ahead, behind, long: ahead + behind, wide: at(all.wide, age), rump: at(RUMP, age), tall: at(all.tall, age) };
}

// Where the feet of a standing dragon touch the ground, in heights of a grown one: [right of the middle of its picture, up]; the far foot is painted a little higher,
// as one sees it from slightly above. The lowest of them is on the floor line of every picture (SQUARE.floor, COMPACT.floor, COMPACT_BACK.floor and LIVE.floor in painted/canvas.js), whatever its kind, build and age.
const FEET = {
    side: { near: [-0.06, -0.08, -0.08], far: [0.125, 0.17, 0.17], up: 0.035 },
    front: { near: [-0.1, -0.12, -0.13], far: [0.11, 0.13, 0.13], up: 0 },
    halfBack: { near: [-0.11, -0.15, -0.15], far: [0.08, 0.07, 0.06], up: 0 },
    back: { near: [-0.11, -0.13, -0.13], far: [0.07, 0.095, 0.08], up: 0 },
};
const GROWN = [0, 0.5, 1];

/** growth: 0..1, view: 'side', 'front', 'halfBack' or 'back' -> [[x, up], [x, up]], the lowest one first */
export function feetOf(growth = 1, view = 'side') {
    const age = Math.min(1, Math.max(0, growth)), i = age < 0.5 ? 0 : 1, share = (age - GROWN[i]) / 0.5, { near, far, up } = FEET[view], between = (all) => all[i] + share * (all[i + 1] - all[i]);
    return [[between(near), 0], [between(far), up]];
}
