// How the paws of a dragon as a 3D form go, each in its turn. Pure. run: as in gait.js
import { gaitAt } from './gait.js';

const STRIDE = 0.6, LONGEST = 0.2; // of a step: how long it is for a leg of 1 and at the most
/** How high a paw goes for a step of 1. */
export const LIFT = 0.27;
const ease = (share) => share * share * (3 - 2 * share);

/** Where a paw is in its step: [ahead, up, how far it rolls over its toes]. */
export function pawAt(phase, run = 0) {
    const share = ((phase % 1) + 1) % 1, { ground, lift } = gaitAt(run);
    if (share < ground) return [0.5 - share / ground, 0, Math.max(0, share / ground - 0.75) * 1.6];
    const swing = (share - ground) / (1 - ground);
    return [ease(swing) - 0.5, lift * Math.sin(Math.PI * swing), (1 - swing) * 0.4]; // it goes on where the paw left the ground
}

const lengthOf = (joints) => Math.hypot(joints[1][0] - joints[0][0], joints[1][1] - joints[0][1]) + Math.hypot(joints[2][0] - joints[1][0], joints[2][1] - joints[1][1]);
/** at: { bone: [x, y, z] }, part: 'hind' or 'fore', side: 'L' or 'R' -> its first three joints */
export const jointsOf = (at, part, side) => [1, 2, 3].map((i) => at[part + i + side]);
/** joints: of a leg -> how long its step is, heights */
export const stepOf = (joints, run = 0) => Math.min(LONGEST, lengthOf(joints) * STRIDE) * gaitAt(run).reach;

/** at: { bone: [x, y, z] } at rest -> how far it goes in one round of 'walk', in its own height: so much its paws go back while they stand. */
export const strideOf = (at) => stepOf(jointsOf(at, 'hind', 'L')) / gaitAt().ground;
