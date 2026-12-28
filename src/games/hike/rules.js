// "Wanderkarte", pure: a map with a way to the market on it, the dragon's words from crossing to crossing, and what is said about a wrong place. Chance is handed in.
import { DIRECTIONS, ENDS, HIKE_BANDS, HIKE_NEEDED, HIKE_SAYS, HIKE_STEPS, HIKE_TOLD, HIKE_WHY as WHY, HIKE_WORDS, ON_SHEET, PACES, SIGNS } from '../../data/hike.js';
import { pick, shuffled, integer } from '../../tasks/chance.js';
import { besides, edgeOf, newLand, seats, woods } from './land.js';

const GAP = '\u00a0', LENGTHS = 'math:lengths', SPANS = 'math:timeSpans';
const MOST_SIGNS = 8; // of a map, home and market with them: so many the legend holds
const TRIES = 80;

/** The row of a grade for what the dragon likes. closed: ids of topics the class has not had yet (src/storage/learned.js) */
export function bandOf(grade, subject, closed = []) {
    const row = (list) => list.findLast(({ from }) => from <= Math.max(1, Number(grade) || 1)), maths = row(HIKE_BANDS);
    if (subject === 'english' || subject === 'italian') return { ...row(HIKE_WORDS), language: subject };
    const own = subject === 'german' ? { ...maths, ...row(HIKE_TOLD), from: maths.from } : maths, shut = { far: LENGTHS, pace: SPANS };
    return { ...own, kinds: own.kinds.filter((kind) => !closed.includes(shut[kind])), language: 'german' };
}

/** A length as the grade writes it: 1 km 250 m, from grade 5 on 1,25 km. */
export function longWords(metres, grade) {
    if (metres < 1000) return `${metres}${GAP}m`;
    if (grade >= 5) return `${String(metres / 1000).replace('.', ',')}${GAP}km`;
    return `${Math.floor(metres / 1000)}${GAP}km${metres % 1000 ? ` ${metres % 1000}${GAP}m` : ''}`;
}

/** How a direction is said: as a place on the sheet (rechts), or with the compass (Osten). */
function named(direction, kind, language) {
    const { [language]: way, side } = DIRECTIONS[direction], onSheet = kind === 'side' || kind === 'sides';
    return onSheet ? side[language] : language === 'italian' ? `verso ${way}` : way;
}
const heights = ({ base, band }, step) => [base + step * band.lines, base + (step + 1) * band.lines];
const stepOf = ({ land }, id) => Math.floor(land.level(land.nodes.get(id)));
const linesTo = (hike, from, to) => stepOf(hike, to) - stepOf(hike, from);
/** Whether a way only climbs or only falls: then its lines can be counted. */
const steady = ({ land }, { way }) => { const steps = way.points.map((point) => Math.floor(land.level(point))), up = steps.every((step, i) => !i || step >= steps[i - 1]); return up || steps.every((step, i) => !i || step <= steps[i - 1]); };

/** All that can be asked from a crossing, by kind: [{ path: the crossings on the way, … }]. before: where we came from: nobody is sent straight back */
const FROM = {
    sign: (hike, from, before) => ones(hike, from, before),
    side: (hike, from, before) => ones(hike, from, before),
    way: (hike, from, before) => ones(hike, from, before),
    sides: (hike, from, before) => twos(hike, from, before),
    ways: (hike, from, before) => twos(hike, from, before),
    told: (hike, from, before) => twos(hike, from, before).filter(({ directions: [one, two] }) => one !== two),
    far: (hike, from, before) => ones(hike, from, before).filter(({ edge }) => alone(hike, from, edge, ({ strokes }) => strokes)),
    pace(hike, from, before) {
        return FROM.far(hike, from, before).flatMap((one) => { const far = one.edge.strokes * hike.metres, fit = PACES.filter(([speed, minutes]) => (speed * 1000 * minutes) / 60 === far); return fit.length ? [{ ...one, paces: fit }] : []; });
    },
    top(hike, from, before) {
        const steps = hike.land.near.get(from).map(({ to }) => stepOf(hike, to)), most = Math.max(...steps);
        return steps.length < 2 || steps.filter((step) => step === most).length > 1 ? [] : ones(hike, from, before).filter(({ edge }) => stepOf(hike, edge.to) === most);
    },
    band: (hike, from, before) => ones(hike, from, before).filter(({ edge }) => stepOf(hike, edge.to) >= 1 && alone(hike, from, edge, ({ to }) => stepOf(hike, to))),
    climb: (hike, from, before) => ones(hike, from, before).filter(({ edge }) => linesTo(hike, from, edge.to) !== 0 && steady(hike, edge) && alone(hike, from, edge, ({ to }) => linesTo(hike, from, to))),
};
const ones = ({ land }, from, before) => land.near.get(from).filter(({ to }) => to !== before).map((edge) => ({ path: [edge.to], directions: [edge.direction], edge }));
const twos = (hike, from, before) => ones(hike, from, before).flatMap(({ path: [by], directions: [one] }) => ones(hike, by, from).map(({ path: [to], directions: [two] }) => ({ path: [by, to], directions: [one, two] })))
    .filter(({ path: [, to], directions: [one, two] }) => to !== before && (hike.band.language === 'german' || one !== two));
/** Whether no other way from here has the same: then the answer is clear. */
const alone = ({ land }, from, edge, of) => land.near.get(from).every((other) => other.to === edge.to || of(other) !== of(edge));

/** The dragon's words for one of these. */
function wordsFor(random, hike, kind, { path, directions, edge, paces }) {
    const { band: { language }, grade, metres, signs } = hike, says = HIKE_SAYS[language], way = directions.map((direction) => named(direction, kind, language));
    if (kind === 'sign') return says.sign((SIGNS[signs.get(path[0])] ?? ENDS.market)[language][1]);
    if (kind === 'side' || kind === 'way') return says.one(way[0]);
    if (kind === 'sides' || kind === 'ways') return says.two(...way);
    if (kind === 'told') return signs.has(path[0]) ? says.by(SIGNS[signs.get(path[0])].german[1], way[1]) : pick(random, says.told)(...way);
    if (kind === 'far') return says.far(longWords(edge.strokes * metres, grade));
    if (kind === 'pace') return says.pace(...pick(random, paces));
    if (kind === 'top') return says.top();
    if (kind === 'band') return says.band(...heights(hike, stepOf(hike, path[0])));
    return says.climb(Math.round(linesTo(hike, edge.way.from === path[0] ? edge.way.to : edge.way.from, path[0])));
}

function attempt(random, { grade, band, fit, steps }) {
    const land = newLand(random, fit, band), all = [...land.nodes.keys()], home = pick(random, all), [one = 0, scale = null] = band.strokes ? pick(random, band.strokes) : [];
    const signs = new Map(), left = shuffled(random, Object.keys(SIGNS).filter((id) => SIGNS[id][band.language])), hike = { grade, band, land, home, signs, metres: one, scale, base: band.lines ? integer(random, 15, 30) * band.lines : 0, tasks: [] };
    const been = new Set([home]);
    let from = home, before = null, kinds = [];
    while (hike.tasks.length < steps) {
        const last = hike.tasks.length === steps - 1;
        kinds = kinds.length ? kinds : shuffled(random, band.kinds);
        if (kinds[0] === hike.tasks.at(-1)?.kind && kinds.length > 1) kinds.push(kinds.shift());
        const found = [...kinds, ...band.kinds].map((kind) => ({ kind, spots: FROM[kind](hike, from, before).filter(({ path }) => (last ? !been.has(path.at(-1)) && !signs.has(path.at(-1)) : true) && !path.includes(home)) })).find(({ spots }) => spots.length);
        if (!found) return null;
        const { kind } = found, fresh = found.spots.filter(({ path }) => !been.has(path.at(-1))), spot = pick(random, fresh.length ? fresh : found.spots), to = spot.path.at(-1);
        kinds.splice(kinds.indexOf(kind), kinds.includes(kind) ? 1 : 0);
        const room = () => signs.size < MOST_SIGNS - 2 && left.length > 0;
        if (kind === 'sign' && !last && !signs.has(to)) { if (!room()) return null; signs.set(to, left.pop()); }
        if (kind === 'told' && !signs.has(spot.path[0]) && !been.has(spot.path[0]) && room() && random() < 0.4) signs.set(spot.path[0], left.pop());
        hike.tasks.push({ kind, from, spot, to });
        for (const id of spot.path) been.add(id);
        before = spot.path.at(-2) ?? from;
        from = to;
    }
    hike.market = from;
    if (hike.tasks.slice(0, -1).some(({ spot }) => spot.path.includes(from))) return null; // the market is not passed on the way
    // more signs, first where somebody could mistake them for the right one
    const near = hike.tasks.filter(({ kind }) => kind === 'sign').flatMap((task) => land.near.get(task.from).map(({ to }) => to));
    for (const id of new Set([...near, ...shuffled(random, all)])) if (signs.size < MOST_SIGNS - 2 && left.length && !signs.has(id) && id !== home && id !== hike.market) signs.set(id, left.pop());
    hike.seats = seats(land, [home, hike.market, ...signs.keys()]);
    if (!hike.seats) return null;
    for (const task of hike.tasks) task.text = wordsFor(random, hike, task.kind, task.spot);
    return hike;
}

/**
 * fit: { across, down, tall } as for land.js; leg: a short way instead of a whole game.
 * -> { grade, band, land, home, market: crossings, seats: Map(crossing -> where its sign stands), woods: [{ x, y, kind, size }], signs: Map(crossing -> id), metres: of a stroke, scale, base: height under the first line, tasks: [{ kind, from, to, spot: { path }, text }], needed }
 */
export function newHike({ random, grade, subject = 'math', closed = [], fit, leg = false }) {
    const band = bandOf(grade, subject, closed), steps = leg ? HIKE_STEPS.leg : HIKE_STEPS.round;
    for (let t = 0; t < TRIES; t++) { const hike = attempt(random, { grade: Math.max(1, Number(grade) || 1), band, fit, steps }); if (hike) return { ...hike, woods: woods(random, hike.land, [...hike.seats.values()]), needed: leg ? HIKE_NEEDED.leg : HIKE_NEEDED.round }; }
    throw new Error('no way to the market');
}

/** Where we wait beside a crossing, so that its ways can be seen. */
export const restAt = ({ land, seats: taken }, id) => besides(land, id, [...taken.values()]);
/** What stands at a crossing: the id of its sign, home or market, or null. */
export const signAt = ({ signs, home, market }, id) => (id === home ? 'home' : id === market ? 'market' : signs.get(id) ?? null);
export const nameOf = (sign, language) => (SIGNS[sign] ?? ENDS[sign])[language][0];

/** What there is to say about a wrong place. -> { text, counts: whether it was a try: a place no way leads to is none } */
export function whyNot(hike, { kind, from, to, spot, text }, given) {
    const { band: { language }, grade, metres, scale, land } = hike, edge = edgeOf(land, from, given), { path, directions } = spot;
    if (given === from) return { text: WHY.here, counts: false };
    if (kind === 'sign') {
        const there = signAt(hike, given), sought = nameOf(signAt(hike, to), language);
        if (!there && !edge) return { text: WHY.noWay, counts: false };
        return { text: there ? WHY.sign(nameOf(there, language), sought) : WHY.noSign(sought), counts: true };
    }
    const twice = path.length === 2, reached = twice && land.near.get(from).some(({ to: by }) => by === given || edgeOf(land, by, given));
    if (!edge && !reached) return { text: WHY.noWay, counts: false };
    const word = (direction) => (kind === 'side' || kind === 'sides' ? DIRECTIONS[direction].side.german : DIRECTIONS[direction].german);
    if (twice) return { text: given === path[0] ? WHY.half(word(directions[1])) : WHY.after(...directions.map(word)), counts: true };
    if (kind === 'side' || kind === 'way') {
        const { [language]: way, german, side } = DIRECTIONS[directions[0]], there = word(edge.direction);
        if (language !== 'german') return { text: kind === 'side' ? WHY.means(side[language], side.german) : WHY.means(way, german), counts: true };
        return { text: kind === 'side' ? WHY.side(there, side.german) : WHY.direction(there, german, ON_SHEET[directions[0]]), counts: true };
    }
    if (kind === 'far' || kind === 'pace') {
        const says = WHY.strokes(edge.strokes, longWords(metres, grade), longWords(edge.strokes * metres, grade));
        return { text: kind === 'pace' ? `${says} ${WHY.pace(longWords(spot.edge.strokes * metres, grade))}` : scale ? `${WHY.scale(longWords(metres, grade))} ${says}` : says, counts: true };
    }
    if (kind === 'climb') { const climbs = linesTo(hike, from, given); return { text: climbs ? WHY.climb(climbs) : WHY.level, counts: true }; }
    const step = stepOf(hike, given), [low, high] = heights(hike, step), lies = step ? WHY.band(low, high) : WHY.low(high);
    return { text: kind === 'top' ? `${lies} ${WHY.higher}` : lies, counts: true };
}
