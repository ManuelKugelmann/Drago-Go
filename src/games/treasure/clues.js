// "Schatzkarte": one clue – a way of steps from a start, a point (x|y), a line and an x, or a point to be read off the map.
// Pure; chance is handed in.
// A clue: { kind, start, mark, legs, at, note: { title, lines }, why, way } – `at` is where the treasure lies, `way` the
// corners of the right way to it (shown after the dig), `note` what stands on the slip of paper (`solved`: the same with its tasks worked out, for after the dig). A point and a line also have
// `why`: the way there in words (the steps of a way stand on the slip already). A point to be read (kind 'read') has
// `choices`: places of which one is `at`; the map shows the treasure and the child names it.
import { integer, pick, shuffled } from '../../tasks/chance.js';
import { TREASURE_TEXT as TEXT } from '../../data/treasure.js';

const TRIES = 300;
const STEP = { right: [1, 0], left: [-1, 0], up: [0, 1], down: [0, -1] };
const ACROSS = ['right', 'left'], UPWARDS = ['up', 'down'];
export const SLOPES = [-2, -1, 1, 2];
export const MOST_T = 4; // a line crosses the y-axis no farther out than this

export const same = (a, b) => a.x === b.x && a.y === b.y;

/** Draws until `fits`; after TRIES the last draw is taken, so a round always comes about. */
function drawn(make, fits) {
    let made = make();
    for (let tries = 1; tries < TRIES && !fits(made); tries++) made = make();
    return made;
}

/** Steps that can be gone from `from` in `direction` without leaving the grid. */
function room(grid, from, direction) {
    const [dx, dy] = STEP[direction];
    if (dx) return dx > 0 ? grid.toX - from.x : from.x - grid.fromX;
    return dy > 0 ? grid.toY - from.y : from.y - grid.fromY;
}

function walk(random, grid, start, count, most) {
    const legs = [], way = [start];
    let here = start, sideways = random() < 0.5;
    for (let leg = 0; leg < count; leg++, sideways = !sideways) {
        const open = (sideways ? ACROSS : UPWARDS).filter((direction) => room(grid, here, direction) > 0);
        if (open.length === 0) break;
        const direction = pick(random, open), steps = integer(random, 1, Math.min(most, room(grid, here, direction)));
        here = { x: here.x + STEP[direction][0] * steps, y: here.y + STEP[direction][1] * steps };
        legs.push({ direction, steps });
        way.push(here);
    }
    return { legs, way, at: here };
}

/**
 * Is this a way as the game wants it? It has `count` legs and ends away from its start both across and upwards and by
 * different amounts, so that mixing up left and right, or two numbers, digs in another place; and never at a place in `taken`.
 */
export function soundWay({ start, legs, at }, count, taken) {
    const x = at.x - start.x, y = at.y - start.y;
    const unlike = legs.every((leg, index) => index === 0 || leg.steps !== legs[index - 1].steps);
    return legs.length === count && unlike && x !== 0 && y !== 0 && Math.abs(x) !== Math.abs(y) && !taken.some((place) => same(place, at));
}

/** So many steps, written as a task of one of these kinds (`steps` of a band). -> { text, sort: 'whole' | 'by' } */
function written(random, steps, kinds) {
    const pairs = kinds.filter((kind) => kind.whole), { whole, by } = pick(random, steps === 1 && pairs.length ? pairs : kinds); // 8 : 8 is no task
    return whole ? { text: TEXT.missing(whole, steps), sort: 'whole' } : { text: TEXT.shared(pick(random, by), steps), sort: 'by' };
}

/** A way of `count` legs from `start`, its steps written as tasks if there are `kinds` of them; sound (soundWay) unless the map left no such way – the round then starts anew. */
export function wayClue(random, { grid, start, mark, count, most, taken, kinds = [] }) {
    const { legs, way, at } = drawn(() => walk(random, grid, start, count, most), (made) => soundWay({ start, ...made }, count, taken));
    const tasks = kinds.length ? legs.map((leg) => written(random, leg.steps, kinds)) : null;
    return {
        kind: 'way', start, mark: mark.id, legs, at, way, sort: tasks?.[0].sort ?? null, // sort: of the first leg's task, for the exercise book
        note: {
            title: TEXT.start(mark.at), lines: legs.map((leg, i) => (tasks ? TEXT.legTask(tasks[i].text, leg.direction) : TEXT.leg(leg.steps, leg.direction))),
            ...(tasks && { solved: legs.map((leg, i) => TEXT.legSolved(tasks[i].text, leg.steps, leg.direction)) }),
        },
    };
}

export const cornered = ({ x, y }) => [{ x: 0, y: 0 }, { x, y: 0 }, { x, y }];

/** A point (x|y) for which `fits` holds (the round counts how many easy ones it has had). */
export function pointClue(random, { grid, fits }) {
    const at = drawn(() => ({ x: integer(random, grid.fromX, grid.toX), y: integer(random, grid.fromY, grid.toY) }), fits);
    return {
        kind: 'point', start: null, mark: null, legs: null, at, way: cornered(at),
        note: { title: TEXT.pointAsk, lines: [TEXT.point(at.x, at.y)] },
        why: TEXT.pointWhy(at.x, at.y),
    };
}

const FEWEST = 2, MOST = 4; // places to choose from
export const onMap = (grid, { x, y }) => x >= grid.fromX && x <= grid.toX && y >= grid.fromY && y <= grid.toY;
const exchanged = ({ x, y }) => ({ x: y, y: x });

/**
 * What a child may read instead of `at`, the telling mistakes first: the two numbers exchanged; where the map has numbers
 * below zero, a sign turned; then a place one line off. All lie on the map – a number the map does not have is no choice.
 * Each of these slips comes beside `at` and, as often, beside the exchanged place: else the one most like the others were the right one.
 */
function misreadings(random, grid, at) {
    const signs = grid.fromX < 0 || grid.fromY < 0 ? shuffled(random, [{ x: -at.x, y: at.y }, { x: at.x, y: -at.y }, { x: -at.x, y: -at.y }]) : [];
    const beside = shuffled(random, [[1, 0], [-1, 0], [0, 1], [0, -1]]).map(([dx, dy]) => ({ x: at.x + dx, y: at.y + dy }));
    const wrong = [];
    for (const place of [exchanged(at), ...[...signs, ...beside].flatMap((place) => shuffled(random, [place, exchanged(place)]))]) {
        if (onMap(grid, place) && !same(place, at) && !wrong.some((other) => same(other, place))) wrong.push(place);
    }
    return wrong.slice(0, integer(random, FEWEST, MOST) - 1);
}

/**
 * The other way round: the treasure is marked on the map, the child names its point – one of `choices`. Its two numbers
 * differ, also without their signs, and the point with them exchanged lies on the map too: so that mistake is always among
 * the choices, and it is another place than the one a turned sign leads to.
 */
export function readClue(random, { grid, fits }) {
    const clue = pointClue(random, { grid, fits: (at) => fits(at) && Math.abs(at.x) !== Math.abs(at.y) && onMap(grid, exchanged(at)) });
    return { ...clue, kind: 'read', note: { title: TEXT.pointAsk, lines: [TEXT.pointOpen] }, choices: shuffled(random, [clue.at, ...misreadings(random, grid, clue.at)]) };
}

/** A line y = m · x + t and an x: the treasure lies at the point of the line there. */
export function lineClue(random, { grid, fits }) {
    const make = () => { // from the point to the line, so the point always lies on the map
        const m = pick(random, SLOPES), x = integer(random, grid.fromX, grid.toX), y = integer(random, grid.fromY, grid.toY);
        return { m, t: y - m * x, x, y };
    };
    const { m, t, x, y } = drawn(make, (made) => Math.abs(made.t) <= MOST_T && made.x !== 0 && fits(made));
    return {
        kind: 'line', start: null, mark: null, legs: null, line: { m, t }, at: { x, y }, way: cornered({ x, y }),
        note: { title: TEXT.lineAsk, lines: [TEXT.line(m, t), TEXT.lineAt(x)] },
        why: TEXT.lineWhy(m, t, x, y),
    };
}
