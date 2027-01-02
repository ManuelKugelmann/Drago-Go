// "Wanderkarte", pure: a map with a way to the market on it, the dragon's words from crossing to crossing, and what is said about a wrong place. Chance is handed in.
import { CENTIMETRE, CLIMBS, COUNTED, DIRECTIONS, ENDS, HIKE_BANDS, HIKE_NEEDED, HIKE_SAYS, HIKE_STEPS, HIKE_TOLD, HIKE_WHY as WHY, HIKE_WORDS, ON_SHEET, PACES, SIGNS } from '../../data/hike.js';
import { pick, shuffled, integer } from '../../tasks/chance.js';
import { whole } from '../../tasks/notation.js';
import { reachOf, within } from '../../tasks/reach.js';
import { grown, seats, tagsOf } from './grown.js';
import { edgeOf, newLand } from './land.js';

const GAP = '\u00a0', LENGTHS = 'math:lengths', SPANS = 'math:timeSpans', SHARES = 'math:percent';
const MOST_SIGNS = 8; // of a map, home and market with them: so many the legend holds
const TRIES = 120, WALKS = 8; // lands, and ways over each of them
const FEWER = 25, LEAST_STEPS = 3; // lands tried for each shorter way, where a very small window holds none of the full length; and the shortest there is

/** The row of a grade for what the dragon likes. closed: ids of topics the class has not had yet (src/storage/learned.js) */
export function bandOf(grade, subject, closed = []) {
    const row = (list) => list.findLast(({ from }) => from <= Math.max(1, Number(grade) || 1)), maths = row(HIKE_BANDS);
    if (subject === 'english' || subject === 'italian') return { ...row(HIKE_WORDS), language: subject };
    const own = subject === 'german' ? { ...maths, ...row(HIKE_TOLD), from: maths.from } : maths, reach = reachOf(grade, closed);
    const shut = (kind) => closed.includes({ pace: SPANS, steep: SHARES, slope: SHARES, timed: 'math:functionValue', angle: 'math:rightTriangleRatio', mean: 'math:derivative' }[kind]) || (COUNTED.includes(kind) && maths.from > 1 && closed.includes(LENGTHS)), kinds = own.kinds.filter((kind) => !shut(kind));
    return { ...own, kinds, reach, turns: subject !== 'german' && kinds.length > 3 ? own.turns : null, count: kinds.some((kind) => COUNTED.includes(kind)) ? own.count : null, language: 'german' };
}

/** What the numbers at the ways of a map say. -> { of(way): steps or metres, tag(way): as it is printed there, per: metres or steps of a unit, metres: of a centimetre, scale }, or null for a map without */
function counting(random, count) {
    if (!count) return null;
    if (count.scales) {
        const [metres, scale] = pick(random, count.scales), long = ({ length }) => Math.max(1, Math.round((length / CENTIMETRE) * 2) / 2);
        return { ...count, metres, scale, per: metres / CENTIMETRE, long, of: (way) => long(way) * metres, tag: (way) => `${String(long(way)).replace('.', ',')}${GAP}cm` };
    }
    const [low, high] = count.per, per = low + random() * (high - low), of = ({ length }) => Math.max(1, Math.round((length * per) / count.round)) * count.round;
    return { ...count, per, of, tag: (way) => (count.unit === 'steps' ? String(of(way)) : `${whole(of(way))}${GAP}m`) };
}

/** A length as the grade writes it: 1 km 250 m, from grade 5 on 1,25 km. */
export function longWords(metres, grade) {
    if (metres < 1000) return `${metres}${GAP}m`;
    if (grade >= 5) return `${String(metres / 1000).replace('.', ',')}${GAP}km`;
    return `${Math.floor(metres / 1000)}${GAP}km${metres % 1000 ? ` ${metres % 1000}${GAP}m` : ''}`;
}

/** An amount in the words of a sentence, and as part of a sum. */
const much = ({ counts, grade }, amount) => (counts.unit === 'steps' ? `${amount}${GAP}Schritte` : longWords(amount, grade));
const part = ({ counts, grade }, amount) => (counts.unit === 'steps' ? String(amount) : longWords(amount, grade));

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

/** By how many per cent a way rises (below 0: falls), as it is reckoned with the map: lines times metres by length. */
const rise = (hike, from, { to, way }) => (linesTo(hike, from, to) * hike.band.lines * 100) / hike.counts.of(way);

const comma = (value, digits) => value.toFixed(digits).replace(/\.?0+$/, '').replace('.', ',');
const degrees = (share) => (Math.atan(share / 100) * 180) / Math.PI;
/** How many minutes a way takes. flat: for 100 metres, more: for every line uphill */
const minutes = (hike, from, { to, way }, [flat, more]) => (hike.counts.of(way) / 100) * flat + Math.max(0, linesTo(hike, from, to)) * more;
/** By how many per cent two ways after each other rise on the average. */
const meanRise = (hike, from, { path: [, to], parts: [one, two] }) => (linesTo(hike, from, to) * hike.band.lines * 100) / (one + two);

const roseOf = ({ band }) => (band.between ? 8 : 4);
const all = ({ land }, from) => land.near.get(from).map((edge) => ({ path: [edge.to], edge }));
/** Everywhere two ways lead to from here; how long both are together. */
const routes = (hike, from) => all(hike, from).flatMap(({ edge }) => hike.land.near.get(edge.to).filter(({ to }) => to !== from).map((next) => ({ path: [edge.to, next.to], parts: [hike.counts.of(edge.way), hike.counts.of(next.way)] })));
const total = ({ parts: [one, two] }) => one + two;

/** The ways that have a name, one or two after each other. before: where we came from: nobody is sent straight back */
const ones = (hike, from, before) => all(hike, from).filter(({ path }) => path[0] !== before);
const called = (hike, from, before) => ones(hike, from, before).map((one) => ({ ...one, directions: [one.edge.clear[roseOf(hike)]] })).filter(({ directions }) => directions[0] !== null);
const twice = (hike, from, before) => called(hike, from, before).flatMap(({ path: [by], directions: [one] }) => called(hike, by, from).map(({ path: [to], directions: [two] }) => ({ path: [by, to], directions: [one, two] })))
    .filter(({ path: [, to], directions: [one, two] }) => to !== before && to !== from && (hike.band.language === 'german' || one !== two));
/** Whether no other way from here has the same: then the answer is clear. */
const alone = ({ land }, from, edge, of) => land.near.get(from).every((other) => other.to === edge.to || of(other) !== of(edge));

const PLAINLY = 1.25, APART = 1.5; // so many times steeper is the steepest way than the next; per cent, minutes or degrees between a way asked for and any other
const ROUNDED = 0.25;               // degrees: as near as this an angle is to the whole number that is said
/** All that can be asked from a crossing, by kind: [{ path: the crossings on the way, … }]. tap: the crossing to be tapped, if that is not the last one */
const FROM = {
    sign: ones,
    side: called,
    way: called,
    sides: twice,
    ways: twice,
    told: (hike, from, before) => twice(hike, from, before).filter(({ directions: [one, two] }) => one !== two),
    sum(hike, from, before) {
        const every = routes(hike, from), { reach } = hike.band;
        return every.filter((route) => route.path[1] !== before && route.path[0] !== before && within(reach, route.parts[0], total(route)) && total(route) <= (hike.counts.unit === 'metres' && hike.counts.whole === 100 ? 100 : Infinity) && every.every((other) => total(other) !== total(route) || other.path[1] === route.path[1]));
    },
    rest: (hike, from, before) => ones(hike, from, before).filter(({ edge }) => hike.counts.of(edge.way) < hike.counts.whole && alone(hike, from, edge, ({ way }) => hike.counts.of(way))),
    short(hike, from, before) {
        const every = routes(hike, from), goals = new Set(every.map(({ path }) => path[1]).filter((goal) => goal !== before && !edgeOf(hike.land, from, goal)));
        return [...goals].flatMap((goal) => { const list = every.filter(({ path }) => path[1] === goal).sort((a, b) => total(a) - total(b)); return list.length > 1 && total(list[0]) < total(list[1]) ? [{ ...list[0], tap: list[0].path[0], goal }] : []; });
    },
    far: (hike, from, before) => ones(hike, from, before).filter(({ edge }) => alone(hike, from, edge, ({ way }) => hike.counts.of(way))),
    pace: (hike, from, before) => FROM.far(hike, from, before).flatMap((one) => { const far = hike.counts.of(one.edge.way), fit = PACES.filter(([speed, minutes]) => (speed * 1000 * minutes) / 60 === far); return fit.length ? [{ ...one, paces: fit }] : []; }),
    top(hike, from, before) {
        const steps = hike.land.near.get(from).map(({ to }) => stepOf(hike, to)), most = Math.max(...steps);
        return steps.length < 2 || steps.filter((step) => step === most).length > 1 ? [] : ones(hike, from, before).filter(({ edge }) => stepOf(hike, edge.to) === most);
    },
    band: (hike, from, before) => ones(hike, from, before).filter(({ edge }) => stepOf(hike, edge.to) >= 1 && alone(hike, from, edge, ({ to }) => stepOf(hike, to))),
    climb: (hike, from, before) => ones(hike, from, before).filter(({ edge }) => linesTo(hike, from, edge.to) !== 0 && steady(hike, edge) && alone(hike, from, edge, ({ to }) => linesTo(hike, from, to))),
    steep(hike, from, before) {
        const ways = hike.land.near.get(from), best = (up) => { const [first, second] = ways.map((edge) => rise(hike, from, edge)).filter((share) => share * up > 0).sort((a, b) => (b - a) * up); return second && first * up > second * up * PLAINLY ? [first] : []; };
        const shares = ways.every((edge) => steady(hike, edge)) ? [...best(1), ...best(-1)] : [];
        return ones(hike, from, before).filter(({ edge }) => shares.includes(rise(hike, from, edge)));
    },
    slope(hike, from, before) {
        const ways = hike.land.near.get(from), shares = ways.map((edge) => rise(hike, from, edge));
        if (!ways.every((edge) => steady(hike, edge))) return [];
        return ones(hike, from, before).filter(({ edge }) => { const share = rise(hike, from, edge); return share !== 0 && Number.isInteger(share) && shares.filter((other) => Math.abs(other - share) < APART).length === 1; });
    },
    timed(hike, from, before) {
        const ways = hike.land.near.get(from);
        if (!ways.every((edge) => steady(hike, edge))) return [];
        return ones(hike, from, before).filter(({ edge }) => linesTo(hike, from, edge.to) > 0).flatMap((one) => CLIMBS.map((pace) => ({ ...one, pace })))
            .filter(({ edge, pace }) => { const all = minutes(hike, from, edge, pace); return Number.isInteger(all) && ways.every((other) => other.to === edge.to || Math.abs(minutes(hike, from, other, pace) - all) >= APART); });
    },
    angle(hike, from, before) {
        const ways = hike.land.near.get(from), angles = ways.map((edge) => degrees(rise(hike, from, edge)));
        if (!ways.every((edge) => steady(hike, edge))) return [];
        return ones(hike, from, before).filter(({ edge }) => { const angle = degrees(rise(hike, from, edge)); return Math.abs(Math.round(angle)) > 1 && Math.abs(angle - Math.round(angle)) <= ROUNDED && angles.filter((other) => Math.abs(other - angle) < APART).length === 1; });
    },
    mean(hike, from, before) {
        const every = routes(hike, from), plainly = ({ path: [by, to] }) => steady(hike, edgeOf(hike.land, from, by)) && steady(hike, edgeOf(hike.land, by, to));
        return every.filter((route) => { const share = meanRise(hike, from, route); return !route.path.includes(before) && plainly(route) && share !== 0 && Number.isInteger(share) && every.every((other) => other.path[1] === route.path[1] || Math.abs(meanRise(hike, from, other) - share) >= APART); });
    },
};

/** The dragon's words for one of these. */
function wordsFor(random, hike, { kind, spot, from }) {
    const { path, directions = [], edge, paces, pace } = spot, { band: { language }, counts, signs } = hike, says = HIKE_SAYS[language], way = directions.map((direction) => named(direction, kind, language)), start = edge && (edge.way.from === path[0] ? edge.way.to : edge.way.from), to = (id) => (SIGNS[signs.get(id)] ?? ENDS.market)[language][1];
    if (kind === 'sign') return says.sign(to(path[0]));
    if (kind === 'side' || kind === 'way') return says.one(way[0]);
    if (kind === 'sides' || kind === 'ways') return says.two(...way);
    if (kind === 'told') return signs.has(path[0]) ? says.by(SIGNS[signs.get(path[0])].german[1], way[1]) : pick(random, says.told)(...way);
    if (kind === 'sum') return says.sum(much(hike, total(spot)));
    if (kind === 'rest') return says.rest(much(hike, counts.whole), much(hike, counts.whole - counts.of(edge.way)));
    if (kind === 'short') return says.short(to(spot.goal));
    if (kind === 'far') return says.far(much(hike, counts.of(edge.way)));
    if (kind === 'pace') return says.pace(...pick(random, paces));
    if (kind === 'top') return says.top();
    if (kind === 'steep' || kind === 'slope') return says[kind](rise(hike, start, edge));
    if (kind === 'timed') return says.timed(...pace, minutes(hike, start, edge, pace));
    if (kind === 'angle') { const angle = Math.round(degrees(rise(hike, start, edge))); return says.angle(angle, comma(Math.tan((Math.abs(angle) * Math.PI) / 180), 3)); }
    if (kind === 'mean') return says.mean(meanRise(hike, from, spot));
    if (kind === 'band') return says.band(...heights(hike, stepOf(hike, path[0])));
    return says.climb(Math.round(linesTo(hike, start, path[0])));
}

/** A way to the market over one land. ground: { land, counts, tags } */
function attempt(random, { grade, band, steps }, { land, counts, tags }) {
    const places = [...land.nodes.keys()], home = pick(random, places);
    const signs = new Map(), left = shuffled(random, Object.keys(SIGNS).filter((id) => SIGNS[id][band.language] && !(id === 'bridge' && land.bridges.length))), hike = { grade, band, land, home, signs, counts, tags, base: band.lines ? integer(random, 15, 30) * band.lines : 0, tasks: [] };
    const been = new Set([home]);
    let from = home, before = null, kinds = [];
    while (hike.tasks.length < steps) {
        const last = hike.tasks.length === steps - 1;
        kinds = kinds.length ? kinds : shuffled(random, band.kinds);
        if (kinds[0] === hike.tasks.at(-1)?.kind && kinds.length > 1) kinds.push(kinds.shift());
        const found = [...kinds, ...band.kinds].map((kind) => ({ kind, spots: FROM[kind](hike, from, before).filter(({ path }) => (last ? !been.has(path.at(-1)) && !signs.has(path.at(-1)) : true) && !path.includes(home)) })).find(({ spots }) => spots.length);
        if (!found) return null;
        const { kind } = found, fresh = found.spots.filter(({ path }) => !been.has(path.at(-1))), spot = pick(random, fresh.length ? fresh : found.spots), end = spot.path.at(-1);
        kinds.splice(kinds.indexOf(kind), kinds.includes(kind) ? 1 : 0);
        const room = () => signs.size < MOST_SIGNS - 2 && left.length > 0;
        if ((kind === 'sign' || kind === 'short') && !last && !signs.has(end)) { if (!room()) return null; signs.set(end, left.pop()); }
        if (kind === 'told' && !signs.has(spot.path[0]) && !been.has(spot.path[0]) && room() && random() < 0.4) signs.set(spot.path[0], left.pop());
        hike.tasks.push({ kind, from, spot, to: spot.tap ?? end, end });
        for (const id of spot.path) been.add(id);
        before = spot.path.at(-2) ?? from;
        from = end;
    }
    if (hike.tasks.filter(({ kind }) => kind === 'ways').length > (band.turns ?? Infinity)) return null;
    hike.market = from;
    if (hike.tasks.slice(0, -1).some(({ spot }) => spot.path.includes(from))) return null; // the market is not passed on the way
    hike.seats = seats(land, [home, hike.market, ...signs.keys()], tags);
    if (!hike.seats) return null;
    // more signs where there is room, first where somebody could mistake them for the right one
    const near = hike.tasks.filter(({ kind }) => kind === 'sign').flatMap((task) => land.near.get(task.from).map(({ to }) => to));
    for (const id of new Set([...near, ...shuffled(random, places)])) if (signs.size < MOST_SIGNS - 2 && left.length && !signs.has(id) && id !== home && id !== hike.market) {
        const more = seats(land, [...hike.seats.keys(), id], tags);
        if (more) { hike.seats = more; signs.set(id, left.pop()); }
    }
    for (const task of hike.tasks) task.text = wordsFor(random, hike, task);
    return hike;
}

/** The same class without numbers at the ways: for a window in which they find no room. */
function plain(band) {
    const kinds = band.kinds.filter((kind) => !COUNTED.includes(kind));
    return { ...band, count: null, turns: null, kinds: kinds.length ? kinds : ['way', 'told'] };
}

/**
 * size: { wide, high, writing: how large its numbers are } of the map in units of the land (land.js); leg: a short way instead of a whole game.
 * -> { grade, band, land, home, market: crossings, seats: Map(crossing -> where its sign stands), signs: Map(crossing -> id), counts: what the numbers say (counting()) or null, tags: [{ x, y, wide, high, way, text }] where they lie, grown: woods, fields, houses,
 *   base: height under the first line, tasks: [{ kind, from, to: the crossing to be tapped, end: where we are then, spot: { path }, text }], needed }
 */
export function newHike({ random, grade, subject = 'math', closed = [], size, leg = false }) {
    const band = bandOf(grade, subject, closed), most = leg ? HIKE_STEPS.leg : HIKE_STEPS.round, needed = leg ? HIKE_NEEDED.leg : HIKE_NEEDED.round;
    for (const asked of [band, plain(band)]) for (let steps = most; steps >= LEAST_STEPS; steps--) for (let t = 0; t < (asked === band && steps === most ? TRIES : FEWER); t++) {
        const land = newLand(random, size, asked), counts = counting(random, asked.count), tags = counts ? tagsOf(land, counts.tag, size.writing) : [];
        let hike = null;
        for (let n = 0; tags && !hike && n < WALKS; n++) hike = attempt(random, { grade: Math.max(1, Number(grade) || 1), band: asked, steps }, { land, counts, tags });
        if (hike) return { ...hike, grown: grown(random, hike.land, [...hike.seats.values()], hike.tags, hike.market), needed: Math.round((needed * steps) / most) };
    }
    throw new Error('no way to the market');
}

/** What stands at a crossing: the id of its sign, home or market, or null. */
export const signAt = ({ signs, home, market }, id) => (id === home ? 'home' : id === market ? 'market' : signs.get(id) ?? null);
export const nameOf = (sign, language) => (SIGNS[sign] ?? ENDS[sign])[language][0];

/** So many lines over so many metres, worked out as per cent; null where there are none. */
const riseOf = ({ band: { lines: step } }, climbs, far) => { const lines = Math.abs(climbs), high = lines * step; return lines ? WHY.rise(lines, step, high, far, comma((high * 100) / far, 1)) : null; };

/** What there is to say about a wrong place. -> { text, counts: whether it was a try: a place no way leads to is none } */
export function whyNot(hike, { kind, from, to, spot }, given) {
    const { band: { language }, counts, land } = hike, edge = edgeOf(land, from, given), { path, directions = [], goal } = spot, miss = (text) => ({ text, counts: true }), none = (text) => ({ text, counts: false });
    if (given === from) return none(WHY.here);
    if (kind === 'sign') {
        const there = signAt(hike, given), sought = nameOf(signAt(hike, to), language);
        if (!there && !edge) return none(WHY.noWay);
        return miss(there ? WHY.sign(nameOf(there, language), sought) : WHY.noSign(sought));
    }
    if (kind === 'short') {
        if (given === goal) return none(WHY.goal);
        if (!edge) return none(WHY.noWay);
        const route = routes(hike, from).find((one) => one.path[0] === given && one.path[1] === goal);
        return miss(route ? WHY.longer(...route.parts.map((one) => part(hike, one)), part(hike, total(route))) : WHY.past((SIGNS[signAt(hike, goal)] ?? ENDS.market).german[1]));
    }
    const reached = path.length === 2 && land.near.get(from).some(({ to: by }) => by === given || edgeOf(land, by, given));
    if (!edge && !reached) return none(WHY.noWay);
    if (kind === 'sum') {
        if (edge) { // one way instead of two: what is missing, or that this one alone is as long as both are to be
            const one = counts.of(edge.way), left = total(spot) - one;
            return miss(left > 0 ? WHY.missing(much(hike, one), much(hike, left)) : WHY.alone(much(hike, one)));
        }
        const [route] = routes(hike, from).filter((one) => one.path[1] === given).sort((a, b) => Math.abs(total(a) - total(spot)) - Math.abs(total(b) - total(spot)));
        return miss(WHY.sum(...route.parts.map((one) => part(hike, one)), part(hike, total(route)), part(hike, total(spot))));
    }
    if (kind === 'mean') {
        if (edge) return miss(WHY.two);
        const asked = meanRise(hike, from, spot), off = (route) => Math.abs(meanRise(hike, from, route) - asked), [route] = routes(hike, from).filter((one) => one.path[1] === given).sort((a, b) => off(a) - off(b));
        return miss(riseOf(hike, linesTo(hike, from, given), total(route)) ?? WHY.level);
    }
    const word = (direction) => (kind === 'side' || kind === 'sides' ? DIRECTIONS[direction].side.german : DIRECTIONS[direction].german);
    if (path.length === 2) return miss(given === path[0] ? WHY.half(...directions.map(word)) : WHY.after(...directions.map(word)));
    if (kind === 'side' || kind === 'way') {
        const { [language]: way, german, side } = DIRECTIONS[directions[0]], there = word(edge.seen[roseOf(hike)].direction);
        if (language !== 'german') return miss(kind === 'side' ? WHY.means(side[language], side.german) : WHY.means(way, german));
        return miss(kind === 'side' ? WHY.side(there, side.german) : WHY.direction(there, german, ON_SHEET[directions[0]]));
    }
    if (kind === 'rest') return miss(WHY.rest(part(hike, counts.whole), part(hike, counts.whole - counts.of(spot.edge.way)), part(hike, counts.of(spot.edge.way)), part(hike, counts.of(edge.way))));
    if (kind === 'far' || kind === 'pace') {
        const says = WHY.scale(longWords(counts.metres, hike.grade), String(counts.long(edge.way)).replace('.', ','), much(hike, counts.of(edge.way)));
        return miss(kind === 'pace' ? `${says} ${WHY.pace(much(hike, counts.of(spot.edge.way)))}` : says);
    }
    if (kind === 'timed') {
        const [flat, more] = spot.pace, far = counts.of(edge.way), lines = Math.max(0, linesTo(hike, from, given)), sum = `${comma(far / 100, 2)} · ${flat}${lines ? ` + ${lines} · ${more}` : ''}`;
        return miss(WHY.timed(longWords(far, hike.grade), lines, sum, comma(minutes(hike, from, edge, spot.pace), 1)));
    }
    if (kind === 'steep' || kind === 'slope' || kind === 'angle') {
        const climbs = linesTo(hike, from, given), lines = Math.abs(climbs), high = lines * hike.band.lines, far = counts.of(edge.way);
        if (climbs * linesTo(hike, from, to) <= 0) return miss(climbs ? WHY.climb(climbs) : WHY.level);
        if (kind === 'angle') return miss(WHY.angle(lines, hike.band.lines, high, far, comma(high / far, 3), Math.round(degrees((high * 100) / far))));
        return miss(`${riseOf(hike, climbs, far)}${kind === 'steep' ? ` ${WHY.steeper}` : ''}`);
    }
    if (kind === 'climb') { const climbs = linesTo(hike, from, given); return miss(climbs ? WHY.climb(climbs) : WHY.level); }
    const step = stepOf(hike, given), [low, high] = heights(hike, step), lies = step ? WHY.band(low, high) : WHY.low(high);
    return miss(kind === 'top' ? `${lies} ${WHY.higher}` : lies);
}
