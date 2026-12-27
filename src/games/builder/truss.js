// A bridge as masses joined by very stiff springs: what every bar carries, what gives way and how it falls. Pure.
// Lengths are in cells of the building grid, y points up, a force of 1 is the weight of the dragon.
// Small fixed steps and the load read straight from the spring (force = stiffness · stretch), so the same bridge
// always gives the same result. The steps stay far below what the stiffest joint allows (tests/games-builder.test.mjs).
export const STEP = 1 / 60;
const PARTS = 16; // small steps in one STEP
export const GRAVITY = 12;
const WEIGHT = 0.06; // of a bar, for every cell of its length
const STIFFNESS = 1300; // force for a bar stretched to twice its length: at full load it gives by a third of a percent
const DAMPING = 0.35, AIR = 0.6;
const LIFT = 40, DRAG = 10; // in the water
const SMOOTH = 0.07; // seconds a load must last to count: a jolt breaks nothing
const IDLE = 0.05; // of what it can carry: a rope that holds less than that hangs loose
const RAMP = 0.5; // seconds until the bridge carries its own weight
export const STRENGTH = { strut: 5, plank: 4.5, bend: 4 }; // pull or push along a bar, and what bends a plank

/** nodes: [{ x, y, fixed }], bars: [{ id, kind: 'plank' | 'strut', a, b, strong, heavy, slack }] (a, b: places in nodes; a plank's a is its left end; strong, heavy: times what wood
 *  carries and weighs, 1 where nothing is said; slack: a rope, it only pulls and hangs loose when it is pressed), water: height of its surface, banks: where the gap begins and ends */
export function createTruss({ nodes, bars, water = -Infinity, banks = [-Infinity, Infinity] }) {
    const truss = { time: 0, water, banks, nodes: [], bars: [], broken: [] };
    for (const node of nodes) addNode(truss, node.x, node.y, node.fixed);
    for (const bar of bars) addBar(truss, bar);
    return truss;
}

function addNode(truss, x, y, fixed = false) {
    truss.nodes.push({ x, y, x0: x, y0: y, vx: 0, vy: 0, fx: 0, fy: 0, fixed, own: 0, load: 0 });
    return truss.nodes.length - 1;
}

function addBar(truss, { id, kind, a, b, rest, loose = false, strong = 1, heavy = 1, slack = false }) {
    const p = truss.nodes[a], q = truss.nodes[b];
    const bar = { id, kind, a, b, rest: rest ?? Math.hypot(q.x - p.x, q.y - p.y), loose, strong, heavy, slack, force: 0, bend: 0, load: 0, most: 0 };
    bar.stiff = STIFFNESS / bar.rest;
    truss.bars.push(bar);
    p.own += (WEIGHT * heavy * bar.rest) / 2;
    q.own += (WEIGHT * heavy * bar.rest) / 2;
    return bar;
}

/** The plank under a place of the deck, with the share of the way along it, or null where nothing carries any more. */
export function plankAt(truss, x) {
    for (const bar of truss.bars) {
        if (bar.kind !== 'plank' || bar.loose) continue;
        const p = truss.nodes[bar.a], q = truss.nodes[bar.b];
        if (x < p.x || x > q.x || q.x <= p.x) continue;
        const along = (x - p.x) / (q.x - p.x);
        return { bar, along, y: p.y + (q.y - p.y) * along, slope: (q.y - p.y) / (q.x - p.x) };
    }
    return null;
}

function part(truss, h, loads) {
    const { nodes, bars } = truss;
    const settled = Math.min(1, truss.time / RAMP);
    for (const node of nodes) { node.fx = 0; node.fy = 0; node.load = 0; }
    for (const bar of bars) bar.bend = 0;
    for (let i = 0; i < loads.length; i++) {
        const under = plankAt(truss, loads[i].x);
        if (!under) continue;
        const { bar, along } = under;
        nodes[bar.a].load += loads[i].weight * (1 - along);
        nodes[bar.b].load += loads[i].weight * along;
        bar.bend += loads[i].weight * along * (1 - along) * bar.rest;
    }
    for (const bar of bars) {
        const p = nodes[bar.a], q = nodes[bar.b];
        const dx = q.x - p.x, dy = q.y - p.y, long = Math.hypot(dx, dy) || 1e-6;
        const ux = dx / long, uy = dy / long;
        const pull = bar.stiff * (long - bar.rest); // above 0 the bar is pulled, below it is pushed
        if (bar.slack && pull <= 0) { bar.force -= bar.force * Math.min(1, h / SMOOTH); continue; } // a rope that hangs loose holds nothing
        const mass = Math.min(p.fixed ? Infinity : p.own + p.load, q.fixed ? Infinity : q.own + q.load) / GRAVITY;
        const calm = mass === Infinity ? 0 : 2 * DAMPING * Math.sqrt(bar.stiff * mass) * ((q.vx - p.vx) * ux + (q.vy - p.vy) * uy);
        const force = pull + calm;
        p.fx += force * ux; p.fy += force * uy;
        q.fx -= force * ux; q.fy -= force * uy;
        bar.force += (pull - bar.force) * Math.min(1, h / SMOOTH);
    }
    const air = 1 - AIR * h;
    for (const node of nodes) {
        if (node.fixed) continue;
        const mass = (node.own + node.load) / GRAVITY;
        node.vx = (node.vx + (node.fx / mass) * h) * air;
        node.vy = (node.vy + (node.fy / mass - GRAVITY * settled) * h) * air;
        if (node.y < truss.water) { // wood floats
            node.vy += (GRAVITY + LIFT * (truss.water - node.y)) * h;
            node.vx *= 1 - DRAG * h;
            node.vy *= 1 - DRAG * h;
        }
        node.x += node.vx * h;
        node.y += node.vy * h;
        const [left, right] = truss.banks;
        if (node.y < 0 && (node.x < left || node.x > right)) { node.x = node.x < left ? left : right; node.vx *= -0.3; } // the rock is in the way
    }
    truss.time += h;
}

const loadOf = (bar) => (bar.kind === 'plank' ? Math.max(Math.abs(bar.force) / STRENGTH.plank, bar.bend / STRENGTH.bend) : Math.abs(bar.force) / (STRENGTH.strut * bar.strong));

// A plank comes off at its loose end and swings down, a strut breaks in the middle. Both halves stay in the picture.
function giveWay(truss, bar) {
    const { nodes } = truss, p = nodes[bar.a], q = nodes[bar.b];
    const why = bar.kind === 'plank' && bar.bend / STRENGTH.bend >= 1 ? 'bend' : 'force';
    // slack: the ropes that hung loose just then, holding nothing
    const slack = truss.bars.filter((each) => each.slack && !each.loose && each !== bar && each.load < IDLE).map((each) => each.id);
    truss.broken.push({ id: bar.id, kind: bar.kind, why, x: (p.x + q.x) / 2, y: (p.y + q.y) / 2, a: bar.a, b: bar.b, slack });
    bar.loose = true;
    const half = (WEIGHT * bar.heavy * bar.rest) / 2;
    if (bar.kind === 'plank') {
        const end = p.fixed || (!q.fixed && q.y < p.y) ? 'b' : 'a', from = nodes[bar[end]];
        from.own = Math.max(0.02, from.own - half);
        bar[end] = addNode(truss, from.x, from.y);
        Object.assign(nodes[bar[end]], { own: half, vx: from.vx, vy: from.vy });
        return;
    }
    const middle = addNode(truss, (p.x + q.x) / 2, (p.y + q.y) / 2), other = addNode(truss, (p.x + q.x) / 2, (p.y + q.y) / 2);
    const far = bar.b;
    q.own = Math.max(0.02, q.own - half);
    p.own = Math.max(0.02, p.own - half);
    bar.b = middle;
    bar.rest /= 2;
    bar.stiff = STIFFNESS / bar.rest;
    addBar(truss, { id: bar.id, kind: 'strut', a: other, b: far, rest: bar.rest, loose: true, strong: bar.strong, heavy: bar.heavy, slack: bar.slack });
    nodes[bar.a].own += half / 2;
    nodes[middle].own += half / 2;
}

/** One STEP of time. loads: [{ x, weight }] on the deck. -> whether something gave way in it */
export function stepTruss(truss, loads) {
    for (let i = 0; i < PARTS; i++) part(truss, STEP / PARTS, loads);
    let gave = false;
    for (let i = truss.bars.length - 1; i >= 0; i--) {
        const bar = truss.bars[i];
        if (bar.loose) continue;
        bar.load = loadOf(bar);
        bar.most = Math.max(bar.most, Math.min(1, bar.load));
        if (bar.load >= 1) { giveWay(truss, bar); gave = true; }
    }
    return gave;
}
