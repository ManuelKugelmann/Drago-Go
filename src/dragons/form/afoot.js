// A dragon that stands as a body in somebody else's scene (on the map: map/view/solid/bodies.js). Its place says how far it has gone and where it is to look; how it breathes, blinks, stands,
// looks about and scratches itself is the same as everywhere (painted/motion.js). Pure.
import { bodyOf, natureOf } from '../painted/body.js';
import { goOn } from '../painted/going.js';
import { createMotion, frameOf, leave, letLookAhead, letMorph, letPose, letPuff, letTurn, setBody, setQuiet, step } from '../painted/motion.js';
import { hashText, seeded } from '../random.js';
import { movesOf } from './moves.js';
import { createPivot, pivotIn, stepPivot } from './pivot.js';
import { createTrail, stepTrail, trailIn } from './trail.js';
import { createTread, stepTread, treadIn } from './tread.js';

/** Seconds between two ways to lie of its bones while it stands there and does nothing: it is small, more often nobody sees it. */
export const RESTS = 1 / 20;
const MAX_STEP = 0.2, SEEN = 0.01; // radians of its head
const HELD = 0.3; // radians: turned so far aside for its place its head does not look about as well

/** form: { rest, stride } (form.js), beside: a set all dragons of the place are in, so that no two do the same at once. -> { step(seconds, { far, turned, head, spared }), leave() } */
export function createAfoot(dragon, { rest, stride }, beside) {
    const nature = natureOf(dragon), { growth } = dragon, motion = createMotion({ mood: nature, growth, facing: 'right', lively: true }, seeded((dragon.seed ^ hashText('afoot')) >>> 0));
    setBody(motion, bodyOf(dragon, { growth }));
    letTurn(motion); letPose(motion, true); letMorph(motion, true); letLookAhead(motion); letPuff(motion, dragon.species, beside);
    const pivot = createPivot(), trail = createTrail(), tread = createTread();
    let owed = 0, moved = false, stood = 0, stands = 0, looks = 0; // looks: where its place had its head when it was posed last, stands: how far round it has turned by now, stood: when it was posed last
    return {
        /** far: heights it has gone since; way: radians from its heading to where it went; turned: radians it has turned since: its feet step there, its tail comes after; head: radians its head is turned to its left for its place (`look` of poseOf goes to its right), or 0: as it likes; still: little movement is wished for: it walks and turns, and does nothing else; spared: the device has little to give. -> what form.pose() takes, or null: nothing new */
        step(seconds, { far = 0, way = 0, turned = 0, head = 0, still = false, spared = false } = {}) {
            owed += seconds;
            stands += turned;
            if (far) goOn(motion.going, far);
            if (moved && !far && !turned && Math.abs(head - looks) < SEEN && !pivotIn(pivot, stood) && !trailIn(trail) && !treadIn(tread) && !motion.walking && !motion.walk && (still || (!motion.alive.small && owed < RESTS))) return null;
            setQuiet(motion, still, spared);
            const dt = Math.min(MAX_STEP, owed);
            step(motion, dt, stride);
            stepTread(tread, { ...motion.treads, run: motion.going.run, way, turned: stands - stood, fours: motion.body.fours }, dt);
            stepPivot(pivot, { from: stood, to: stands, goal: turned ? null : stands, free: !far && !motion.walking && !motion.walk && !treadIn(tread) }, dt);
            stepTrail(trail, [dt > 0 ? (stands - stood) / dt : 0, 0], !spared, dt);
            stood = stands;
            looks = head;
            owed = 0;
            moved = true;
            const frame = frameOf(motion), free = Math.max(0, 1 - Math.abs(head) / HELD), { eye, head: [aside, down] } = frame.gaze;
            return movesOf(rest, { ...frame, view: 'side', flip: 1, turned: 0, heading: 0, pivot: pivotIn(pivot, stands), trail: trailIn(trail), tread: treadIn(tread), ahead: 0, carry: -head, gaze: { eye: [eye[0] * free, eye[1]], head: [aside * free, down] } }, 1, nature);
        },
        leave() { leave(motion); },
    };
}
