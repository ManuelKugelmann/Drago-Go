// Where a dragon looks. Eyes do not glide: they rest on something, jump to the next thing and rest again; the head comes
// after them. Pure: step() is told the seconds that went by and gets its chance from outside.
const SPOTS = [ // what it likes to look at: x to its front, y down, -1..1; the more often a line, the likelier
    [0.1, 0], [0.1, 0], [0.1, 0], [0.8, -0.1], [0.9, 0.4], [0.5, -0.8], [-0.8, -0.1], [-0.9, -0.5], [-0.4, 0.6],
];
const REST = [0.7, 2.6]; // seconds on one spot
const JUMP = 26, HEAD = 3.2; // how fast eye and head close on their goal, per second
const HEAD_FROM = 0.3; // smaller looks are done by the eyes alone
const DRIFT = 0.025;
const SIGHTS = 0.75, LONGER = 0.6; // where there are things round about, so many of its looks aside go to one of them, and stay there for so many seconds more
const AROUND = 0.5; // when it only looks about, the head goes this much of the way; after a thing or the child it turns fully
const STAYS = [2, 4.2], GLANCE = [0.5, 1.3], AWAY = 0.6; // seconds it looks at the child, and aside in between; how often it does

export function createGaze(chance) {
    return { chance, x: 0, y: 0, goal: [0.1, 0], headX: 0, headY: 0, rest: 0.6 + chance(), age: chance() * 9, leapt: false, homely: false, aside: true };
}

const BACK = 0.3; // so much of what the head has turned the eyes come back

/** It has been looking there, so far to its front: eyes and head are turned already. */
export function lookedAt(gaze, x) {
    Object.assign(gaze, { x: x * (1 + BACK), headX: x, goal: [x, 0] });
}

const between = ([from, to], share) => from + (to - from) * share;
const clip = (value) => Math.max(-1, Math.min(1, value));

/**
 * target: { x, y } to look at (e.g. a finger), or null: it looks around by itself. leapt: this step began a wide jump.
 * sights: [{ x, y }], what stands about: it likes to look there.
 * calm: how many times as long it stays where it looks.
 * home: { x, y } where it looks most of the time while it has no target (the child), with short glances aside.
 */
export function stepGaze(gaze, dt, target = null, home = null, sights = [], calm = 1) {
    gaze.age += dt;
    gaze.rest -= dt;
    gaze.leapt = false;
    let goal = gaze.goal;
    if (Boolean(home) !== gaze.homely) { gaze.homely = Boolean(home); gaze.rest = 0; gaze.aside = true; }
    if (target) { goal = [clip(target.x), clip(target.y)]; gaze.rest = 0.8; }
    else if (gaze.rest <= 0 && home && (gaze.aside || gaze.chance() > AWAY)) {
        goal = [clip(home.x), clip(home.y)];
        gaze.rest = between(STAYS, gaze.chance());
        gaze.aside = false;
    } else if (gaze.rest <= 0) {
        const thing = sights.length && gaze.chance() < SIGHTS ? sights[Math.floor(gaze.chance() * sights.length) % sights.length] : null;
        goal = thing ? [clip(thing.x), clip(thing.y)] : SPOTS[Math.floor(gaze.chance() * SPOTS.length) % SPOTS.length].map((v) => clip(v + (gaze.chance() - 0.5) * 0.3));
        gaze.rest = between(home ? GLANCE : REST, gaze.chance()) * calm + (thing ? LONGER : 0);
        gaze.aside = true;
    }
    gaze.leapt = Math.hypot(goal[0] - gaze.goal[0], goal[1] - gaze.goal[1]) > 0.9;
    gaze.goal = goal;
    const eye = 1 - Math.exp(-JUMP * dt), head = 1 - Math.exp(-HEAD * dt), far = Math.hypot(...goal) > HEAD_FROM ? 1 : 0.3, wide = far * (target || (home && !gaze.aside) ? 1 : AROUND);
    gaze.headX += (goal[0] * wide - gaze.headX) * head;
    gaze.headY += (goal[1] * wide - gaze.headY) * head;
    gaze.x += (goal[0] - gaze.x) * eye;
    gaze.y += (goal[1] - gaze.y) * eye;
}

/** -> { eye: [x, y], head: [x, y] }; once the head has followed, the eyes come back towards the middle. */
export function gazeOf(gaze) {
    const drift = [Math.sin(gaze.age * 3.1) * DRIFT, Math.cos(gaze.age * 2.3) * DRIFT];
    return { eye: [clip(gaze.x - BACK * gaze.headX + drift[0]), clip(gaze.y - BACK * gaze.headY + drift[1])], head: [gaze.headX, gaze.headY] };
}
