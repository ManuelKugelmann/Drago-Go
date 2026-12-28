// How a body comes to lie on the ground, whatever its build: a thick one higher, a long neck flatter. Found once for each body and each way of resting.
import { Euler, Matrix4, Quaternion, Vector3 } from 'three';
import { poseOf } from './poses.js';
import { NECK } from './rig.js';
import { CARD } from './shade.js';

const EVERY = 3, ROUNDS = 8; // corners of the net that are asked, one of so many; so often its parts are set right
const LEANS = 0.75, EASED = 0.7; // radians its trunk is laid back at the most; so much of it in one round
const MOST = 0.9, DOWN = 0.35, LOW = 0.004; // radians a part is turned at the most, an arm down; heights that count as nothing
const PARTS = [['head', /^(neck2|head|jaw)$/], ['arms', /^fore/], ['wings', /^wing/], ['feet', /^hind[34]/], ['tail', /^tail[2-6]/], ['chest', /^(chest|neck1)$/], ['rump', /./]];

/** list: [{ key, up, at }], net: { positions, held, weights } with four bones to a corner, large: how much larger its head is than at rest -> lowest(pose, up = [0, 1, 0], heading = 0, only: 'tail', with all that grows on it) -> { head, arms, wings, feet, tail, chest, rump, trunk: the lower one of these two }: the lowest corner of each part along that way, heights */
export function measureOf(list, { positions, held, weights, rough }, large = 1) {
    const numbers = list.map((_, i) => i), up = list.map((bone) => list.findIndex(({ key }) => key === bone.up)), world = numbers.map(() => new Matrix4()), step = new Matrix4(), turn = new Quaternion(), place = new Vector3(), euler = new Euler(), spot = new Vector3(), sum = new Vector3(), corner = new Vector3();
    const parts = list.map(({ key }) => PARTS.find(([, names]) => names.test(key))[0]), size = numbers.map((i) => new Vector3().setScalar(list[i].key === 'head' ? large : 1));
    let tails = null; // the corners of its tail
    const tailed = () => { const strongest = (i) => { let most = i * 4; for (let k = most; k < i * 4 + 4; k++) if (weights[k] > weights[most]) most = k; return parts[held[most]]; }; return (tails ??= Array.from({ length: positions.length / 3 }, (_, i) => i).filter((i) => strongest(i) === 'tail')); };
    return ({ hip, neck = 1, turns }, way = [0, 1, 0], heading = 0, only = null) => {
        const rows = numbers.map((i) => {
            const { key, at } = list[i], from = up[i] < 0 ? null : list[up[i]].at, [x, y, z, order = 'XYZ'] = turns[key] ?? [0, 0, 0];
            place.set(...(from ? at.map((value, k) => value - from[k]) : hip));
            if (NECK.includes(key)) place.multiplyScalar(neck);
            step.compose(place, turn.setFromEuler(euler.set(x, y, z, order)), size[i]);
            if (from) world[i].multiplyMatrices(world[up[i]], step); else world[i].makeRotationY(heading).multiply(step);
            return world[i].clone().multiply(step.makeTranslation(...at.map((value) => -value)));
        });
        const low = Object.fromEntries(PARTS.map(([part]) => [part, Infinity]));
        const asked = only && tailed();
        for (let n = 0; n < (asked ?? positions).length / (asked ? 1 : 3); n += asked ? 1 : EVERY) {
            const i = asked ? asked[n] : n;
            if (!asked && rough[i] <= CARD) continue; // hair and fins bend where it lies on them
            corner.fromArray(positions, i * 3);
            sum.set(0, 0, 0);
            let most = 0, part = null;
            for (let k = i * 4; k < i * 4 + 4; k++) {
                if (!weights[k]) continue;
                sum.addScaledVector(spot.copy(corner).applyMatrix4(rows[held[k]]), weights[k]);
                if (weights[k] > most) { most = weights[k]; part = parts[held[k]]; }
            }
            low[part] = Math.min(low[part], sum.x * way[0] + sum.y * way[1] + sum.z * way[2]);
        }
        return { ...low, trunk: Math.min(low.chest, low.rump) };
    };
}

export const STILL = { breath: 0, wag: 0, swing: 0 };

const AHEAD = 0.56; // heights a snout may reach ahead of the middle
const BACK = 0.635, STEEPER = 1.4, HIGHEST = 0.9; // heights a tail may reach back, or it would be cut off in a square picture; radians it is lifted for every height too much, and at the most
/** Radians the tail of this body is carried higher on foot, so that a long one goes up instead of far back. drawn: how much smaller it is shown */
export function tailLiftOf(rest, lowest, drawn = 1) {
    let lift = 0;
    for (let round = 0; round < ROUNDS; round++) {
        const over = -lowest(poseOf({ ...rest, lift }, 'stand', 0, STILL), [1, 0, 0], 0, 'tail').tail - BACK / drawn;
        if (over < LOW) break;
        lift = Math.min(HIGHEST, lift + over * STEEPER);
    }
    return lift;
}

/** What has to be added to a way of resting so that this body touches the ground and nothing of it goes in. -> { hip: heights, back: so much farther back it lies, or the large head of a small one would reach out of its picture, lean: how far its trunk is laid back, or a deep chest would hold its rump up in the air, neck, arms, tail: radians } */
export function settled(rest, action, lowest) {
    const own = { hip: 0, back: 0, lean: 0, neck: 0, arms: 0, tail: 0 }, { at } = rest, far = (a, b) => Math.hypot(at[b][0] - at[a][0], at[b][1] - at[a][1]), neck = far('neck1', 'head') + 0.12, arm = far('fore1L', 'fore4L') + 0.04, back = far('hip', 'chest') + 0.2, tail = far('tail1', 'tail3');
    const turned = (value) => Math.max(-MOST, Math.min(MOST, value));
    for (let round = 0; round < ROUNDS; round++) {
        const low = lowest(poseOf({ ...rest, settle: { [action]: own } }, action, 0, STILL));
        if (Math.abs(low.trunk) > LOW) own.hip -= low.trunk;
        own.tail = turned(own.tail + (low.tail - low.trunk) / tail);
        if (action !== 'lie') continue;
        own.lean = Math.max(0, Math.min(LEANS, own.lean + ((low.rump - low.chest) / back) * (EASED / Math.max(1, round - 1)))); // less and less, or it would tip to and fro
        own.neck = turned(own.neck - (low.head - low.trunk) / neck);
        own.arms = Math.max(-DOWN, turned(own.arms - (low.arms - low.trunk) / arm)); // farther they would point back, not down
    }
    if (action === 'lie') {
        const pose = poseOf({ ...rest, settle: { lie: own } }, 'lie', 0, STILL), front = -lowest(pose, [-1, 0, 0]).head, behind = -lowest(pose, [1, 0, 0]).tail;
        own.back = Math.max(0, Math.min(front - AHEAD, (front - behind) / 2));
    }
    return own;
}
