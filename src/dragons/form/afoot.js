// A dragon that stands as a body in somebody else's scene (on the map: map/view/solid/bodies.js). Its place says how far it has gone and where it is to look; how it breathes, blinks, stands,
// looks about and scratches itself is the same as everywhere (painted/motion.js). Pure.
import { bodyOf, natureOf } from '../painted/body.js';
import { goOn } from '../painted/going.js';
import { createMotion, frameOf, leave, letLookAhead, letMorph, letPose, letPuff, letTurn, setBody, setQuiet, step } from '../painted/motion.js';
import { hashText, seeded } from '../random.js';
import { movesOf } from './moves.js';

/** Seconds between two ways to lie of its bones while it stands there and does nothing: it is small, more often nobody sees it. */
export const RESTS = 1 / 20;
const MAX_STEP = 0.2;
const HELD = 0.3; // radians: turned so far aside for its place its head does not look about as well

/** form: { rest, stride } (form.js), beside: a set all dragons of the place are in, so that no two do the same at once. -> { step(seconds, { far, head, spared }), leave() } */
export function createAfoot(dragon, { rest, stride }, beside) {
    const nature = natureOf(dragon), { growth } = dragon, motion = createMotion({ mood: nature, growth, facing: 'right', lively: true }, seeded((dragon.seed ^ hashText('afoot')) >>> 0));
    setBody(motion, bodyOf(dragon, { growth }));
    letTurn(motion); letPose(motion, true); letMorph(motion, true); letLookAhead(motion); letPuff(motion, dragon.species, beside);
    let owed = 0, moved = false;
    return {
        /** far: heights it has gone since; head: radians its head is turned aside for its place (`look` of poseOf), or 0: as it likes; spared: the device has little to give. -> what form.pose() takes, or null: nothing new */
        step(seconds, { far = 0, head = 0, spared = false } = {}) {
            owed += seconds;
            if (far) goOn(motion.going, far);
            if (moved && !far && !motion.walking && !motion.walk && !motion.alive.small && owed < RESTS) return null;
            setQuiet(motion, false, spared);
            step(motion, Math.min(MAX_STEP, owed), stride);
            owed = 0;
            moved = true;
            const frame = frameOf(motion), free = Math.max(0, 1 - Math.abs(head) / HELD), { eye, head: [aside, down] } = frame.gaze;
            return movesOf(rest, { ...frame, view: 'side', flip: 1, turned: 0, heading: 0, ahead: 0, carry: head, gaze: { eye: [eye[0] * free, eye[1]], head: [aside * free, down] } }, 1, nature);
        },
        leave() { leave(motion); },
    };
}
