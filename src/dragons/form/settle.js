// How a body comes to lie on the ground, whatever its build: a thick one higher, a long neck flatter. Found once for each body and each way of resting.
import { Euler, Matrix4, Quaternion, Vector3 } from 'three';
import { poseOf } from './poses.js';
import { NECK } from './rig.js';
import { CARD } from './shade.js';

const EVERY = 3, ROUNDS = 8; // corners of the net that are asked, one of so many; so often its parts are set right
const LEANS = 0.75, EASED = 0.7; // radians its trunk is laid back at the most; so much of it in one round
const MOST = 0.9, DOWN = 0.35, BOWED = 0.45, LOW = 0.004; // radians a part is turned at the most, an arm down, a head; heights that count as nothing
const PARTS = [['head', /^(neck2|head|jaw)$/], ['arms', /^fore/], ['wings', /^wing/], ['feet', /^hind[34]/], ['tail', /^tail[2-6]/], ['chest', /^(chest|neck1)$/], ['rump', /./]];

/** Every corner an index names, once, in the order it names them. */
function cornersOf(index, many) {
    const seen = new Uint8Array(many), all = [];
    for (const i of index) if (!seen[i]) { seen[i] = 1; all.push(i); }
    return all;
}

/**
 * list: [{ key, up, at }], net: { positions, held, weights, index: only corners in there are seen } with four bones to a corner, large: how much larger its head is than at rest.
 * -> lowest(pose, up = [0, 1, 0], heading = 0, only: 'tail', with all that grows on it) -> { head, chin: the front half of that, arms, wings, feet, tail, chest, rump, trunk: the lower one of these two }: the lowest corner of each part along that way, heights;
 *    lowest.wings(pose, heading, up, { aside, high }) -> how much its wings take of the room that is left from their roots to there, as far to its sides and as high over where it stands: 1 is all of it;
 *    lowest.room(pose, heading, up = [0, 1, 0]) -> { left, right, top }: how much room it takes with all that grows on it, from where it stands; top: along that way, wherever it turns to
 */
export function measureOf(list, { positions, held, weights, rough, index }, large = 1) {
    const numbers = list.map((_, i) => i), up = list.map((bone) => list.findIndex(({ key }) => key === bone.up)), world = numbers.map(() => new Matrix4()), step = new Matrix4(), turn = new Quaternion(), place = new Vector3(), euler = new Euler(), sum = new Vector3();
    const parts = list.map(({ key }) => PARTS.find(([, names]) => names.test(key))[0]), size = numbers.map((i) => new Vector3().setScalar(list[i].key === 'head' ? large : 1)), all = cornersOf(index, positions.length / 3), known = new Uint8Array(positions.length / 3); // its part, one more than its number
    const strongest = (i) => {
        if (known[i]) return parts[known[i] - 1];
        let most = i * 4;
        for (let k = most; k < i * 4 + 4; k++) if (weights[k] > weights[most]) most = k;
        known[i] = held[most] + 1;
        return parts[held[most]];
    };
    const [nape, neckEnds] = ['neck2', 'head'].map((name) => list.find(({ key }) => key === name).at[0]), front = (neckEnds + all.reduce((most, i) => (rough[i] === 1 || rough[i] === 0 ? Math.max(most, positions[i * 3]) : most), 0)) / 2, onNape = (i) => rough[i] < 0 && positions[i * 3] < nape && strongest(i) === 'head';
    const body = all.filter((i) => i % EVERY === 0 && !(rough[i] <= CARD) && !onNape(i)); // hair and fins bend where it lies on them; spikes on its nape go into its back, its head does not lie on those
    let tails = null, ends = null; // the corners of its tail; the outermost ones of its wings: { corners, roots: { corner: number of the bone its wing hangs on }, bones: numbers of those that move them }

    /** visit(part, corner) for each of these corners as it is in this pose. bones: numbers of those that move them, each after the one it hangs on */
    function each(corners, { hip, wide = 1, neck = 1, turns }, heading, visit, bones = numbers) {
        list.forEach(({ key }, i) => { if (key.startsWith('wing1')) size[i].setScalar(wide); });
        const rows = [];
        for (const i of bones) {
            const { key, at } = list[i], from = up[i] < 0 ? null : list[up[i]].at, [x, y, z, order = 'XYZ'] = turns[key] ?? [0, 0, 0];
            place.set(...(from ? at.map((value, k) => value - from[k]) : hip));
            if (NECK.includes(key)) place.multiplyScalar(neck);
            step.compose(place, turn.setFromEuler(euler.set(x, y, z, order)), size[i]);
            if (from) world[i].multiplyMatrices(world[up[i]], step); else world[i].makeRotationY(heading).multiply(step);
            rows[i] = world[i].clone().multiply(step.makeTranslation(...at.map((value) => -value))).elements;
        }
        for (const i of corners) { // thousands of them, several times before a dragon is seen: in numbers, without a vector for each
            const x = positions[i * 3], y = positions[i * 3 + 1], z = positions[i * 3 + 2];
            let ahead = 0, high = 0, aside = 0;
            for (let k = i * 4; k < i * 4 + 4; k++) {
                const weight = weights[k];
                if (!weight) continue;
                const m = rows[held[k]];
                ahead += (m[0] * x + m[4] * y + m[8] * z + m[12]) * weight;
                high += (m[1] * x + m[5] * y + m[9] * z + m[13]) * weight;
                aside += (m[2] * x + m[6] * y + m[10] * z + m[14]) * weight;
            }
            visit(strongest(i), sum.set(ahead, high, aside), i);
        }
    }

    function lowest(pose, way = [0, 1, 0], heading = 0, only = null) {
        const low = { ...Object.fromEntries(PARTS.map(([part]) => [part, Infinity])), chin: Infinity };
        each(only ? (tails ??= all.filter((i) => strongest(i) === only)) : body, pose, heading, (part, { x, y, z }, i) => { const deep = x * way[0] + y * way[1] + z * way[2]; low[part] = Math.min(low[part], deep); if (part === 'head' && positions[i * 3] > front) low.chin = Math.min(low.chin, deep); });
        return { ...low, trunk: Math.min(low.chest, low.rump) };
    }
    lowest.room = (pose, heading, way = [0, 1, 0]) => {
        const room = { left: 0, right: 0, top: 0 };
        each(all, pose, heading, (_, { x, y, z }) => { room.left = Math.max(room.left, -x); room.right = Math.max(room.right, x); room.top = Math.max(room.top, y * way[1] + (way[2] && Math.hypot(x, z) * Math.abs(way[2]))); });
        return room;
    };
    /** Looked for once as it is at rest, in all directions: whatever its wings do, one of these is the farthest, or as good as that. */
    function endsOf(known) {
        const found = known ?? { corners: new Set(), roots: {} }, moving = new Set(), ways = [-1, 0, 1].flatMap((x) => [-1, 0, 1].flatMap((y) => [-1, 0, 1].map((z) => [x, y, z])));
        for (const side of ['L', 'R']) {
            const root = list.findIndex(({ key }) => key === `wing1${side}`), from = list[root]?.at, mine = from ? all.filter((i) => strongest(i) === 'wings' && (positions[i * 3 + 2] > 0) === (from[2] > 0)) : [];
            if (!mine.length) continue;
            const off = (i, k) => positions[i * 3 + k] - from[k];
            for (const way of ways) { const corner = mine.reduce((best, i) => { const far = off(i, 0) * way[0] + off(i, 1) * way[1] + off(i, 2) * way[2]; return far > best[0] ? [far, i] : best; }, [-Infinity])[1]; found.corners.add(corner); found.roots[corner] = root; }
        }
        for (const i of found.corners) for (let k = i * 4; k < i * 4 + 4; k++) if (weights[k]) for (let bone = held[k]; bone >= 0; bone = up[bone]) moving.add(bone);
        return { ...found, bones: numbers.filter((i) => moving.has(i)) };
    }
    /** Looks for the outermost corners of its wings as they are just now, besides those that were found before: folded others are. */
    lowest.findWings = () => { ends = endsOf(ends); };
    lowest.wings = (pose, heading, way, { aside, high }) => {
        if (!ends) lowest.findWings();
        let most = 0;
        each(ends.corners, pose, heading, (_, { x, y, z }, i) => {
            const [rootX, rootY, rootZ] = world[ends.roots[i]].elements.slice(12), up = rootX * way[0] + rootY * way[1] + rootZ * way[2];
            most = Math.max(most, (x - rootX) / (aside - rootX), (rootX - x) / (aside + rootX), (x * way[0] + y * way[1] + z * way[2] - up) / (high - up));
        }, ends.bones);
        return most;
    };
    /** How high its tail is seen, up: what is up in the picture. */
    lowest.tailTop = (pose, heading, up) => -lowest(pose, up.map((value) => -value), heading, 'tail').tail;
    return lowest;
}

export const STILL = { breath: 0, wag: 0, swing: 0 };

const SNOUT = 0.4, CHIN = 0.01; // heights from where a head turns to its chin, and a little more: so it comes to rest; and so high its chin may be when it does
const TIPS = 1.12; // heights the wings of one that lies may reach back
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

/** What has to be added to a way of resting so that this body touches the ground and nothing of it goes in. -> { hip: heights, back: so much farther back it lies, or the large head of a small one would reach out of its picture, lean: how far its trunk is laid back, or a deep chest would hold its rump up in the air, neck, head: how much farther that bows, or its chin would stay in the air, arms, tail: radians, wings: how much closer it folds large ones, times } */
export function settled(rest, action, lowest) {
    const own = { hip: 0, back: 0, lean: 0, neck: 0, head: 0, arms: 0, tail: 0, wings: 1 }, { at } = rest, far = (a, b) => Math.hypot(at[b][0] - at[a][0], at[b][1] - at[a][1]), neck = far('neck1', 'head') + 0.12, arm = far('fore1L', 'fore4L') + 0.04, back = far('hip', 'chest') + 0.2, tail = far('tail1', 'tail3');
    const turned = (value) => Math.max(-MOST, Math.min(MOST, value));
    for (let round = 0; round < ROUNDS; round++) {
        const low = lowest(poseOf({ ...rest, settle: { [action]: own } }, action, 0, STILL));
        if (Math.abs(low.trunk) > LOW) own.hip -= low.trunk;
        own.tail = turned(own.tail + (low.tail - low.trunk) / tail);
        if (action !== 'lie') continue;
        own.lean = Math.max(0, Math.min(LEANS, own.lean + ((low.rump - low.chest) / back) * (EASED / Math.max(1, round - 1)))); // less and less, or it would tip to and fro
        own.neck = turned(own.neck - (low.head - low.trunk) / neck);
        own.head = Math.max(-BOWED, Math.min(0, own.head - (low.chin - low.head - CHIN) / SNOUT));
        own.arms = Math.max(-DOWN, turned(own.arms - (low.arms - low.trunk) / arm)); // farther they would point back, not down
    }
    if (action === 'lie') {
        const pose = poseOf({ ...rest, settle: { lie: own } }, 'lie', 0, STILL), front = -lowest(pose, [-1, 0, 0]).head, behind = -lowest(pose, [1, 0, 0]).tail;
        own.back = Math.max(0, Math.min(front - AHEAD, (front - behind) / 2));
        for (let round = 0; round < 2; round++) own.wings *= Math.min(1, TIPS / -lowest(poseOf({ ...rest, settle: { lie: own } }, 'lie', 0, STILL), [1, 0, 0]).wings);
    }
    return own;
}
