// One moment of a dragon for a still picture: it does something, and looks to one side or the other. Nothing of its element floats about it (bare): printed with an outline, sparks would be signs that mean nothing. Only for a 3D form. Pure.
import { IDLES } from '../../data/dragonIdles.js';
import { FOUR_POSTURES, POSTURES, SITTING_POSTURES } from '../../data/dragonPostures.js';
import { faceOf } from '../form/idle.js';
import { HOME } from '../form/neck.js';
import { loopFrame, stillFrame } from './motion.js';
import { headingFor } from './turned.js';

const ROWS = { stand: POSTURES, fours: FOUR_POSTURES, sit: SITTING_POSTURES };

/** look: { mood, pose, facing: 'right' or 'left', plate: a row of data/bookPlates.js }, fours: it goes on four legs -> as frameOf() (motion.js) */
export function plateFrame({ mood, pose, facing = 'right', plate }, fours) {
    const { posture, small, flies, at = 0.5, turned = 0 } = plate, flip = facing === 'left' ? -1 : 1;
    if (flies) return { ...loopFrame(at, { mood, action: 'fly' }), bare: true, flip, heading: headingFor('side', flip, turned) };
    const still = { ...stillFrame({ mood, pose }), bare: true, flip };
    if (still.cell === 'sleep') return still;
    const kind = still.cell === 'sit' ? 'sit' : fours ? 'fours' : 'stand', aside = Boolean(posture ? ROWS[kind][posture]?.aside : IDLES[small]?.far); // its face is for something else then
    const heading = headingFor('side', flip, turned), does = small && { name: small, at, much: 1, to: flip }, face = does ? faceOf(does) : { lids: 0, mouth: 0 };
    return {
        ...still, heading, ...(!aside && { ahead: 1, gaze: { eye: [HOME, 0], head: [HOME, 0] } }), lid: Math.max(still.lid, face.lids), mouth: face.mouth, small: does,
        posture: posture ? { name: posture, kind, side: Math.cos(heading) < 0 ? -1 : 1, much: 1, faces: 1 } : null,
    };
}
