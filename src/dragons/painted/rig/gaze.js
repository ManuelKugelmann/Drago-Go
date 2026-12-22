// Where a dragon looks. Eyes do not glide: they rest on something, jump to the next thing and rest again; the head comes
// after them. Pure: step() is told the seconds that went by and gets its chance from outside.
const SPOTS = [ // what it likes to look at: x to its front, y down, -1..1; the more often a line, the likelier
    [0.1, 0], [0.1, 0], [0.1, 0], [0.8, -0.1], [0.9, 0.4], [0.5, -0.8], [-0.8, -0.1], [-0.9, -0.5], [-0.4, 0.6],
];
const REST = [0.7, 2.6]; // seconds on one spot
const JUMP = 26, HEAD = 3.2; // how fast eye and head close on their goal, per second
const HEAD_FROM = 0.3; // smaller looks are done by the eyes alone
const DRIFT = 0.025;

export function createGaze(chance) {
    return { chance, x: 0, y: 0, goal: [0.1, 0], headX: 0, headY: 0, rest: 0.6 + chance(), age: chance() * 9, leapt: false };
}

const between = ([from, to], share) => from + (to - from) * share;
const clip = (value) => Math.max(-1, Math.min(1, value));

/** target: { x, y } to look at (e.g. a finger), or null: it looks around by itself. leapt: this step began a wide jump. */
export function stepGaze(gaze, dt, target = null) {
    gaze.age += dt;
    gaze.rest -= dt;
    gaze.leapt = false;
    let goal = gaze.goal;
    if (target) { goal = [clip(target.x), clip(target.y)]; gaze.rest = 0.8; }
    else if (gaze.rest <= 0) {
        goal = SPOTS[Math.floor(gaze.chance() * SPOTS.length) % SPOTS.length].map((v) => clip(v + (gaze.chance() - 0.5) * 0.3));
        gaze.rest = between(REST, gaze.chance());
    }
    gaze.leapt = Math.hypot(goal[0] - gaze.goal[0], goal[1] - gaze.goal[1]) > 0.9;
    gaze.goal = goal;
    const eye = 1 - Math.exp(-JUMP * dt), head = 1 - Math.exp(-HEAD * dt), far = Math.hypot(...goal) > HEAD_FROM ? 1 : 0.3;
    gaze.headX += (goal[0] * far - gaze.headX) * head;
    gaze.headY += (goal[1] * far - gaze.headY) * head;
    gaze.x += (goal[0] - gaze.x) * eye;
    gaze.y += (goal[1] - gaze.y) * eye;
}

/** -> { eye: [x, y], head: [x, y] }; once the head has followed, the eyes come back towards the middle. */
export function gazeOf(gaze) {
    const drift = [Math.sin(gaze.age * 3.1) * DRIFT, Math.cos(gaze.age * 2.3) * DRIFT];
    return { eye: [clip(gaze.x - 0.3 * gaze.headX + drift[0]), clip(gaze.y - 0.3 * gaze.headY + drift[1])], head: [gaze.headX, gaze.headY] };
}
