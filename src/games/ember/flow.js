// The two rivers of "Funkenfluss": packets of sparks and of fluff that fly on their ways, and the line where they meet.
// Pure and always the same for the same input. A packet is a handful of sparks; how many of them are painted is up to
// the picture (scene.js), so a slow phone paints fewer and plays the same game.
// The valley: x 0..1 from left to right, y 0 (the magic sun) .. 1 (the source of the grey). It has three lanes side by
// side; each has its own stretch of the line. Where the line of a lane stands at the source, sparks get through to it;
// where it stands at the sun, fluff lands on the sun.

export const FREE = 0, EMBER = 1, FLUFF = 2, CLOUD = 3; // kinds of packet
export const PACKETS = 320;
export const COLUMNS = 24; // the meeting line is a row of this many points
export const LANES = 3, LANE = COLUMNS / LANES; // lanes, and the points of the line each one has
export const LINE_LOW = 0.1; // the line never comes closer to the sun than this: there the fluff lands on it
const LINE_TOP = 1;
const SMOOTHING = 36; // how fast a dent in the line fills from its sides (columns² a second)
const REACH = [0.4, 0.24, 0.06]; // how a packet's push spreads: its column, the next ones, those after
const HITS = 256; // meetings remembered for the picture

/** Everything that flows. The arrays are made once and used again. */
export function createFlow(level) {
    const floats = () => new Float32Array(PACKETS);
    return {
        kind: new Uint8Array(PACKETS), gate: new Int8Array(PACKETS),
        x: floats(), y: floats(), fromX: floats(), fromY: floats(), toX: floats(), toY: floats(),
        turnY: floats(), // up to this height a packet flies straight on
        speed: floats(), amount: floats(), spread: floats(), born: floats(),
        free: Int16Array.from({ length: PACKETS }, (_, i) => PACKETS - 1 - i), left: PACKETS, // empty places, the last one is taken next
        top: 0, // no packet has ever flown beyond this place
        line: new Float32Array(COLUMNS).fill(level), swap: new Float32Array(COLUMNS),
        heat: new Float32Array(COLUMNS), // how much ember arrives in each column just now
        through: new Float32Array(LANES), // sparks that got through to the source in the last step, by lane
        landed: new Float32Array(LANES), // fluff that landed on the sun in the last step, by lane
        // the last meetings, for the picture: where, which kind, and whether fluff turned into light there
        hitX: new Float32Array(HITS), hitKind: new Uint8Array(HITS), hitLight: new Uint8Array(HITS), hits: 0,
    };
}

const ease = (t) => t * t * (3 - 2 * t);
const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

/** Height of the meeting line at x, 0..1 of its way from the sun's side to the source. */
export function lineAt(flow, x) {
    const at = clamp(x * COLUMNS - 0.5, 0, COLUMNS - 1), left = Math.floor(at), right = Math.min(COLUMNS - 1, left + 1);
    return flow.line[left] + (flow.line[right] - flow.line[left]) * (at - left);
}

/** The same as a height in the valley. */
export const lineY = (flow, x) => LINE_LOW + lineAt(flow, x) * (LINE_TOP - LINE_LOW);

/** The lane a place lies in, and where the middle of a lane is. */
export const laneOf = (x) => clamp(Math.floor(x * LANES), 0, LANES - 1);
export const laneX = (lane) => (lane + 0.5) / LANES;

/** How far the line of one lane is, 0 (at the sun) .. 1 (at the source). */
export function laneLine(flow, lane) {
    let sum = 0;
    for (let i = lane * LANE; i < (lane + 1) * LANE; i++) sum += flow.line[i];
    return sum / LANE;
}

export function meanLine(flow) {
    let sum = 0;
    for (let i = 0; i < COLUMNS; i++) sum += flow.line[i];
    return sum / COLUMNS;
}

/** Where the way of a packet runs at a height: the picture strews its sparks along it. */
export function wayX(flow, slot, y) {
    return flow.fromX[slot] + (flow.toX[slot] - flow.fromX[slot]) * ease(clamp((y - flow.turnY[slot]) / (flow.toY[slot] - flow.turnY[slot]), 0, 1));
}

/** Sends a packet on its way from one place to another. turnY: where it turns aside; gate: the gate it flies into, or -1. */
export function send(flow, { kind, x, y, toX, toY, turnY = y, speed, amount, gate = -1, spread = 0.02, now = 0 }) {
    if (!flow.left) return; // more packets than the river can hold: never seen (tests/games-ember-flow.test.mjs)
    flow.left -= 1;
    const slot = flow.free[flow.left];
    flow.top = Math.max(flow.top, slot + 1);
    flow.kind[slot] = kind;
    flow.gate[slot] = gate;
    flow.x[slot] = flow.fromX[slot] = x;
    flow.y[slot] = flow.fromY[slot] = y;
    flow.toX[slot] = toX;
    flow.toY[slot] = toY;
    flow.turnY[slot] = turnY;
    flow.speed[slot] = speed;
    flow.amount[slot] = amount;
    flow.spread[slot] = spread;
    flow.born[slot] = now;
}

/** Sends a packet that was on its way to a gate to the line instead. */
export function redirect(flow, slot, toX) {
    flow.gate[slot] = -1;
    flow.fromX[slot] = flow.x[slot];
    flow.fromY[slot] = flow.turnY[slot] = flow.y[slot];
    flow.toX[slot] = toX;
    flow.toY[slot] = Math.max(LINE_LOW + 0.1, flow.y[slot] + 0.2);
}

/** Stops a packet that is on its way up at the height toY, where it goes into `gate`: straight on from where it is. */
export function halt(flow, slot, toY, gate) {
    flow.gate[slot] = gate;
    flow.fromX[slot] = flow.toX[slot] = flow.x[slot];
    flow.fromY[slot] = flow.turnY[slot] = flow.y[slot];
    flow.toY[slot] = Math.max(toY, flow.y[slot] + 0.001);
}

function push(flow, x, amount) {
    const middle = clamp(Math.floor(x * COLUMNS), 0, COLUMNS - 1), first = Math.floor(middle / LANE) * LANE;
    for (let away = -2; away <= 2; away++) {
        // what would fall over the edge of the lane stays in its outermost column
        const inside = clamp(middle + away, first, first + LANE - 1);
        flow.line[inside] += amount * REACH[Math.abs(away)] * COLUMNS;
        if (amount > 0) flow.heat[inside] += REACH[Math.abs(away)];
    }
}

function land(flow, slot) {
    flow.kind[slot] = FREE;
    flow.free[flow.left] = slot;
    flow.left += 1;
}

// Remembers a meeting at the line for the picture.
function mark(flow, x, kind, light) {
    const at = flow.hits % HITS;
    flow.hitX[at] = x;
    flow.hitKind[at] = kind;
    flow.hitLight[at] = light ? 1 : 0;
    flow.hits += 1;
}

function meet(flow, slot, light) {
    mark(flow, flow.x[slot], flow.kind[slot], light);
    land(flow, slot);
}

/** Sparks that fall on the line from above, at x: they push it as if they had come up the river. gain: as in moveFlow */
export function rain(flow, x, amount, gain) {
    push(flow, x, amount * gain);
    mark(flow, x, EMBER, true);
}

/** Takes all fluff and every cloud out of the air. -> how many packets went */
export function blow(flow) {
    let gone = 0;
    for (let i = 0; i < flow.top; i++) {
        if (flow.kind[i] !== FLUFF && flow.kind[i] !== CLOUD) continue;
        land(flow, i);
        gone += 1;
    }
    return gone;
}

/** No point of the line stands lower than `least` afterwards. */
export function lift(flow, least) {
    for (let i = 0; i < COLUMNS; i++) if (flow.line[i] < least) flow.line[i] = least;
}

/**
 * Moves everything on by one step. gain: how far one spark moves the whole line. onGate(gate, amount): sparks
 * arrived at a gate. caught: share of a cloud that is left where enough ember meets it. frozen: the lane whose fluff
 * stands still, LANES for all of them, -1 for none.
 * -> what the clouds met: { caught, dents } of this step; flow.through and flow.landed say what got past the line
 */
const cloudResult = { caught: 0, dents: 0 };
const CATCH_HEAT = 0.35; // ember in a column that dissolves a cloud
export function moveFlow(flow, dt, { gain, caught, onGate, frozen = -1 }) {
    cloudResult.caught = cloudResult.dents = 0;
    for (let i = 0; i < flow.top; i++) {
        const kind = flow.kind[i];
        if (kind === FREE) continue;
        const up = kind === EMBER ? 1 : -1;
        if (frozen >= 0 && kind !== EMBER && (frozen === LANES || laneOf(flow.x[i]) === frozen)) continue;
        flow.y[i] += up * flow.speed[i] * dt;
        const way = clamp((flow.y[i] - flow.fromY[i]) / (flow.toY[i] - flow.fromY[i]), 0, 1);
        flow.x[i] = wayX(flow, i, flow.y[i]);
        if (kind === EMBER && flow.gate[i] >= 0) {
            if (way < 1) continue;
            onGate(flow.gate[i], flow.amount[i]);
            land(flow, i);
            continue;
        }
        const line = lineY(flow, flow.x[i]);
        if (up * (flow.y[i] - line) < 0) continue;
        const column = clamp(Math.floor(flow.x[i] * COLUMNS), 0, COLUMNS - 1);
        const turned = kind === CLOUD && flow.heat[column] > CATCH_HEAT;
        push(flow, flow.x[i], up * flow.amount[i] * gain * (turned ? caught : 1));
        if (kind === CLOUD) cloudResult[turned ? 'caught' : 'dents'] += 1;
        meet(flow, i, kind === EMBER || turned || flow.heat[column] > 0.1);
    }
    settle(flow, dt, gain * COLUMNS);
    return cloudResult;
}

// Dents and hills of the line even out inside each lane; it stays between the sun and the source. What was pushed
// beyond got through: sparks to the source, fluff to the sun. each: how far one spark moves one point of the line.
function settle(flow, dt, each) {
    const { line, swap, heat, through, landed } = flow, share = (SMOOTHING * dt) / 2, fade = Math.exp(-dt / 0.35);
    for (let round = 0; round < 2; round++) {
        for (let i = 0; i < COLUMNS; i++) {
            const first = Math.floor(i / LANE) * LANE;
            const left = line[Math.max(first, i - 1)], right = line[Math.min(first + LANE - 1, i + 1)];
            swap[i] = line[i] + share * (left + right - 2 * line[i]);
        }
        line.set(swap);
    }
    through.fill(0);
    landed.fill(0);
    for (let i = 0; i < COLUMNS; i++) {
        const lane = Math.floor(i / LANE);
        if (line[i] > 1) { through[lane] += (line[i] - 1) / each; line[i] = 1; }
        if (line[i] < 0) { landed[lane] -= line[i] / each; line[i] = 0; }
        heat[i] *= fade;
    }
}
