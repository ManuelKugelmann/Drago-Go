import test from 'node:test';
import assert from 'node:assert/strict';
import { COUNTED, DIRECTIONS, ENDS, HIKE_BANDS, SIGNS } from '../src/data/hike.js';
import { contours, edgeOf, gap, newLand } from '../src/games/hike/land.js';
import { bandOf, longWords, newHike, signAt, whyNot } from '../src/games/hike/rules.js';
import { seeded } from './seeded.mjs';

const SIZES = [{ wide: 3.3, high: 3.7, writing: 0.177 }, { wide: 3.8, high: 5.9, writing: 0.148 }, { wide: 6.5, high: 2.9, writing: 0.148 }, { wide: 7, high: 5, writing: 0.134 }]; // the smallest window, a phone, one that lies, a desk
const SUBJECTS = ['math', 'german', 'english', 'italian'], HIKES = [];
/** Some hundred maps, made once, for every subject, class and window. */
function all(then) {
    if (!HIKES.length) for (const subject of SUBJECTS) for (const grade of subject === 'math' ? [1, 2, 3, 4, 5, 6, 7, 8, 9, 12] : [1, 3, 5, 7]) for (const size of SIZES) for (let i = 0; i < (subject === 'math' ? 4 : 2); i++) HIKES.push([newHike({ random: seeded(HIKES.length + 1), grade, subject, size, leg: i === 1 }), { subject, grade, size, seed: HIKES.length + 1 }]);
    HIKES.forEach(([hike, about]) => then(hike, about));
}
const cross = ([a, b], [c, d]) => { const side = (p, q, r) => Math.sign((q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x)); return side(a, b, c) !== side(a, b, d) && side(c, d, a) !== side(c, d, b); };

test('every land can be walked: all crossings hang together, ways never cross, lie apart and keep off the lake', () => {
    for (let seed = 1; seed <= 40; seed++) for (const band of [{}, HIKE_BANDS[4]]) {
        const size = SIZES[seed % 4], { nodes, ways, near, lake, wide, high } = newLand(seeded(seed), size, band), seen = new Set([[...nodes.keys()][0]]);
        for (const id of seen) for (const { to } of near.get(id)) seen.add(to);
        assert.equal(seen.size, nodes.size);
        assert.ok(nodes.size >= 7);
        for (const one of nodes.values()) {
            assert.ok(one.x > 0.4 && one.y > 0.4 && one.x < wide - 0.4 && one.y < high - 0.4);
            for (const other of nodes.values()) assert.ok(other === one || gap(one, other) > 0.77, 'a finger could not tell them apart');
        }
        for (const [id, list] of near) for (const { to, bearing } of list) {
            assert.ok(edgeOf({ near }, to, id));
            for (const other of list) if (other.to !== to) assert.ok(Math.abs(Math.atan2(Math.sin(other.bearing - bearing), Math.cos(other.bearing - bearing))) > 0.75, 'two ways leave side by side');
        }
        ways.forEach((way, i) => {
            assert.ok(way.length > 0.75 && way.length < 2);
            if (lake) assert.ok(way.points.every((point) => gap(point, lake) > lake.wide));
            for (const other of ways.slice(i + 1)) for (let a = 5; a < 20; a++) for (let b = 5; b < 20; b++) assert.ok(!cross(way.points.slice(a - 1, a + 1), other.points.slice(b - 1, b + 1)), 'two ways cross');
        });
    }
});

test('no lattice: ways lead everywhere, and are long and short', () => {
    const land = newLand(seeded(5), SIZES[3], {}), bearings = [...land.near.values()].flat().map(({ bearing }) => Math.abs(Math.sin(2 * bearing))), lengths = land.ways.map(({ length }) => length);
    assert.ok(bearings.filter((slant) => slant > 0.35).length > bearings.length * 0.3);
    assert.ok(Math.max(...lengths) > Math.min(...lengths) * 1.5);
});

test('a direction is only named where it can be seen, and where no other way has it', () => {
    for (let seed = 1; seed <= 40; seed++) for (const many of [4, 8]) {
        const { near } = newLand(seeded(seed), SIZES[seed % 4], { between: many === 8 });
        for (const list of near.values()) {
            const named = list.filter(({ clear }) => clear[many] !== null);
            assert.equal(new Set(named.map(({ clear }) => clear[many])).size, named.length);
            for (const { clear, bearing } of named) { const { x, y } = DIRECTIONS[clear[many]], off = bearing - Math.atan2(x, -y); assert.ok(Math.abs(Math.atan2(Math.sin(off), Math.cos(off))) < (many === 8 ? 0.3 : 0.51)); assert.ok(many === 8 || clear[4] % 2 === 0); }
        }
    }
});

test('the lines of height lie where the land is as high as they say, and no crossing lies on one', () => {
    for (let seed = 1; seed <= 16; seed++) {
        const land = newLand(seeded(seed), SIZES[seed % 4], HIKE_BANDS[3]);
        for (const { level, pieces } of contours(land)) for (const [x, y] of pieces) assert.ok(Math.abs(land.level({ x, y }) - level) < 0.12, `${land.level({ x, y })} on line ${level}`);
        for (const node of land.nodes.values()) { const part = land.level(node) % 1; assert.ok(part > 0.13 && part < 0.87); }
    }
});

test('the dragon\u2019s words lead to one place only', () => {
    all((hike, about) => {
        const { land, tasks, signs, market, home, band, counts } = hike, near = (id) => land.near.get(id), rose = band.between ? 8 : 4, go = (id, direction) => near(id).find((edge) => edge.clear[rose] === direction)?.to;
        const step = (id) => Math.floor(land.level(land.nodes.get(id))), only = (from, to, of) => near(from).filter((edge) => of(edge)).map((edge) => edge.to).join() === to, far = (a, b) => counts.of(edgeOf(land, a, b).way);
        assert.equal(new Set(signs.values()).size, signs.size);
        assert.ok(signs.size <= 6 && !signs.has(home) && !signs.has(market));
        assert.equal(tasks[0].from, home);
        assert.equal(tasks.at(-1).end, market);
        tasks.forEach((task, i) => {
            const { kind, from, to, end, text, spot } = task, clue = `${JSON.stringify(about)} ${kind}: ${text}`, says = (amount) => assert.ok(text.includes(counts.unit === 'steps' ? `${amount}\u00a0Schritte` : longWords(amount, hike.grade)), clue), way = (id) => (id === market ? ENDS.market : SIGNS[signs.get(id)])[band.language][1];
            if (i) assert.equal(from, tasks[i - 1].end);
            assert.ok(near(from).some((edge) => edge.to === spot.path[0]) && (spot.path.length < 2 || edgeOf(land, ...spot.path)), clue);
            assert.ok(text.length <= 96, `${text.length} ${clue}`);
            assert.doesNotMatch(text, /undefined|NaN|null/, clue);
            assert.equal(spot.path.at(-1), end);
            assert.equal(to, kind === 'short' ? spot.path[0] : end);
            assert.ok(i === tasks.length - 1 || !spot.path.includes(market), clue);
            if (kind === 'sign') assert.ok(text.includes(way(to)), clue);
            else if (['side', 'way', 'sides', 'ways', 'told'].includes(kind)) {
                assert.equal(spot.directions.reduce((at, direction) => go(at, direction), from), to, clue);
                const word = (direction) => (kind.startsWith('side') ? DIRECTIONS[direction].side : DIRECTIONS[direction])[band.language];
                for (const direction of text.includes(' kommen wir ') ? spot.directions.slice(1) : spot.directions) assert.ok(text.includes(word(direction)), clue);
            } else if (kind === 'sum') {
                const all = far(from, spot.path[0]) + far(...spot.path), ends = near(from).flatMap((one) => near(one.to).filter((two) => two.to !== from && far(from, one.to) + far(one.to, two.to) === all).map((two) => two.to));
                assert.deepEqual([...new Set(ends)], [to], clue);
                says(all);
                assert.ok(about.grade > 1 || all <= 20, clue);
                assert.ok(about.grade !== 2 || all <= 100, clue);
            } else if (kind === 'rest') { const left = far(from, to); assert.ok(left > 0 && left < counts.whole && only(from, to, (edge) => counts.of(edge.way) === left), clue); says(counts.whole); says(counts.whole - left); }
            else if (kind === 'short') {
                const over = near(from).filter((edge) => edgeOf(land, edge.to, end)).map((edge) => [far(from, edge.to) + far(edge.to, end), edge.to]).sort((a, b) => a[0] - b[0]);
                assert.ok(over.length > 1 && over[0][1] === to && over[0][0] < over[1][0] && !edgeOf(land, from, end) && text.includes(way(end)), clue);
            } else if (kind === 'far') { assert.ok(only(from, to, (edge) => counts.of(edge.way) === far(from, to)), clue); says(far(from, to)); }
            else if (kind === 'pace') { const [, speed, minutes] = text.match(/schaffen wir (\d+)\s.* in (\d+) Minuten/); assert.ok(only(from, to, (edge) => counts.of(edge.way) === (speed * 1000 * minutes) / 60), clue); }
            else if (kind === 'top') assert.ok(near(from).every((edge) => edge.to === to || step(edge.to) < step(to)), clue);
            else if (kind === 'band') { const [, low, high] = text.match(/zwischen (\d+)\sm und (\d+)\sm/); assert.ok(only(from, to, (edge) => hike.base + step(edge.to) * band.lines === Number(low) && Number(high) - Number(low) === band.lines), clue); }
            else if (kind === 'climb') { const lines = (Number(text.match(/\u00fcber (\d+)/)?.[1]) || 1) * (text.includes('bergauf') ? 1 : -1); assert.ok(only(from, to, (edge) => step(edge.to) - step(from) === lines), clue); }
            else if (kind === 'steep' || kind === 'slope') {
                const share = (edge) => ((step(edge.to) - step(from)) * band.lines * 100) / counts.of(edge.way), asked = share(edgeOf(land, from, to));
                assert.equal(asked > 0, /bergauf|ansteigt/.test(text), clue);
                assert.equal(asked < 0, /bergab|abf\u00e4llt/.test(text), clue);
                for (const edge of near(from)) if (edge.to !== to) assert.ok(kind === 'steep' ? share(edge) * Math.sign(asked) < Math.abs(asked) / 1.2 : Math.abs(share(edge) - asked) >= 1.5, clue);
                if (kind === 'slope') assert.equal(Number(text.match(/etwa (\d+)\s%/)[1]), Math.abs(asked), clue);
            } else if (kind === 'timed') {
                const [, flat, more, minutes] = text.match(/in (\d+)\smin\. .* kostet (\d+)\smin mehr\. .* in (\d+)\smin\?/).map(Number), takes = (edge) => (counts.of(edge.way) / 100) * flat + Math.max(0, step(edge.to) - step(from)) * more;
                assert.ok(step(to) > step(from), clue);
                for (const edge of near(from)) assert.ok(edge.to === to ? takes(edge) === minutes : Math.abs(takes(edge) - minutes) >= 1.5, clue);
            } else if (kind === 'angle') {
                const angle = (edge) => (Math.atan(((step(edge.to) - step(from)) * band.lines) / counts.of(edge.way)) * 180) / Math.PI, [, said, , tangent] = text.match(/etwa (\d+)° .*\(tan (\d+)° ≈ (0,\d+)\)/), asked = Number(said) * (text.includes('ansteigt') ? 1 : -1);
                assert.ok(Math.abs(Math.tan((said * Math.PI) / 180) - Number(tangent.replace(',', '.'))) < 0.00051, clue);
                for (const edge of near(from)) assert.ok(edge.to === to ? Math.abs(angle(edge) - asked) <= 0.25 : Math.abs(angle(edge) - asked) > 1.2, clue);
            } else if (kind === 'mean') {
                const asked = Number(text.match(/um (\d+)\s%/)[1]) * (text.includes('steigt') ? 1 : -1), share = (by, end) => ((step(end) - step(from)) * band.lines * 100) / (far(from, by) + far(by, end));
                assert.equal(share(...spot.path), asked, clue);
                for (const one of near(from)) for (const two of near(one.to)) if (two.to !== from && two.to !== to) assert.ok(Math.abs(share(one.to, two.to) - asked) >= 1.5, clue);
            } else assert.fail(kind);
        });
    });
});

test('the numbers at the ways are as long as the ways are, and none lies on another', () => {
    all(({ counts, tags, land, grade }) => {
        if (!counts) return assert.equal(tags.length, 0);
        assert.equal(tags.length, land.ways.length);
        for (const { way, text, x, y, wide, high } of tags) {
            assert.ok(Math.abs(counts.of(way) - way.length * counts.per) <= (counts.scale ? counts.metres / 4 : counts.round / 2) + 1e-6, `${text} in class ${grade}`);
            assert.equal(text, counts.tag(way));
            for (const other of tags) if (other.way !== way) assert.ok(Math.abs(other.x - x) >= (other.wide + wide) / 2 - 1e-9 || Math.abs(other.y - y) >= high - 1e-9, 'two numbers on each other');
        }
    });
});

test('a wrong place is explained, and one no way leads to is no try', () => {
    let alone = 0;
    all((hike, about) => {
        for (const task of hike.tasks) for (const id of hike.land.nodes.keys()) if (id !== task.to) {
            const { text, counts } = whyNot(hike, task, id), clue = `${JSON.stringify(about)} ${task.kind}: ${task.text} -> ${text}`;
            assert.ok(text.length <= 110 && !/undefined|NaN|null/.test(text), clue);
            if (edgeOf(hike.land, task.from, id)) assert.ok(counts, clue);
            else if (id === task.from || (task.spot.path.length === 1 && !signAt(hike, id))) assert.ok(!counts, clue);
            assert.doesNotMatch(text, /Es fehlen noch 0\s/, clue); // one way as long as the two asked for: nothing is missing there
            if (text.startsWith('Dieser eine Weg ist schon ')) { alone += 1; assert.equal(task.kind, 'sum', clue); }
            const sum = text.match(/^(\d+) \+ (\d+) = (\d+)\./);
            if (sum) assert.equal(Number(sum[1]) + Number(sum[2]), Number(sum[3]), clue);
            const rise = text.match(/^Hier: (\d) \u00b7 20\sm = (\d+)\sm H\u00f6he auf (\d+)\sm Weg\. \2\s:\s\3 = ([\d,]+)\s%/);
            assert.equal(Boolean(rise), text.startsWith('Hier: ') && !text.includes('°'), clue);
            const number = (one) => Number(one.replace(',', '.')), takes = text.match(/^Dieser Weg: .*\. ([\d,]+) · (\d)(?: \+ (\d) · (\d))? = ([\d,]+) Minuten\.$/), slant = text.match(/Weg\. (\d+)\s:\s(\d+) = (0,\d+), das sind etwa (\d+)°\.$/);
            if (task.kind === 'timed' && counts) assert.ok(takes && Math.abs(number(takes[1]) * takes[2] + (takes[3] ?? 0) * (takes[4] ?? 0) - number(takes[5])) < 0.051, clue);
            if (slant) assert.ok(Math.abs(slant[1] / slant[2] - number(slant[3])) < 0.00051 && Math.abs((Math.atan(slant[1] / slant[2]) * 180) / Math.PI - slant[4]) <= 0.5, clue);
            if (rise) { assert.equal(rise[1] * 20, Number(rise[2]), clue); assert.ok(Math.abs((rise[2] / rise[3]) * 100 - Number(rise[4].replace(',', '.'))) < 0.051, clue); }
        }
    });
    assert.ok(alone > 0, 'some way is alone as long as the two that are asked for');
});

test('what is asked follows the class, and leaves out what it has not had yet', () => {
    const kinds = (grade, subject, closed) => new Set(Array.from({ length: 12 }, (_, i) => newHike({ random: seeded(i + 1), grade, subject, closed, size: SIZES[1] }).tasks.map(({ kind }) => kind)).flat());
    assert.deepEqual([...kinds(1, 'math')].sort(), ['side', 'sign', 'sum']);
    assert.ok(['sum', 'rest', 'short'].every((kind) => kinds(3, 'math').has(kind) && !kinds(3, 'math', ['math:lengths']).has(kind)));
    assert.ok(kinds(4, 'math').has('top') && !kinds(3, 'math').has('top'));
    assert.ok(['climb', 'pace', 'far'].every((kind) => kinds(6, 'math').has(kind)));
    assert.ok(['steep', 'slope'].every((kind) => kinds(8, 'math').has(kind) && !kinds(8, 'math', ['math:percent']).has(kind) && !kinds(6, 'math').has(kind)));
    assert.ok(kinds(8, 'math').has('timed') && !kinds(7, 'math').has('timed') && !kinds(8, 'math', ['math:functionValue']).has('timed'));
    assert.ok(kinds(9, 'math').has('angle') && !kinds(8, 'math').has('angle') && !kinds(9, 'math').has('mean') && kinds(12, 'math').has('mean'));
    for (let i = 0; i < 12; i++) assert.ok(newHike({ random: seeded(i + 1), grade: 9, size: SIZES[1] }).tasks.filter(({ kind }) => kind === 'ways').length <= 2);
    assert.ok(kinds(3, 'german').has('told'));
    assert.deepEqual([...kinds(6, 'english')].sort(), ['sign', 'way', 'ways']);
    assert.equal(bandOf(3, 'italian').language, 'italian');
    for (let i = 1; i <= 16; i++) for (const { kind, spot } of newHike({ random: seeded(i), grade: 1, closed: ['math:range', 'math:overTen'], size: SIZES[1] }).tasks) if (kind === 'sum') assert.ok(spot.parts[0] + spot.parts[1] <= 10);
    assert.deepEqual([longWords(800, 3), longWords(1250, 4), longWords(1250, 5), longWords(2000, 6)], ['800\u00a0m', '1\u00a0km 250\u00a0m', '1,25\u00a0km', '2\u00a0km']);
});

test('a sign stands at its own crossing, and woods, fields and houses leave ways, signs and water free', () => {
    all(({ land, seats, grown: { woods, fields, houses }, signs, home, market }) => {
        assert.deepEqual([...seats.keys()].sort(), [home, market, ...signs.keys()].sort());
        const off = (spot) => Math.min(...land.ways.flatMap(({ points }) => points.map((point) => gap(point, spot))));
        for (const [id, seat] of seats) {
            assert.ok(gap(seat, land.nodes.get(id)) < 0.5);
            assert.ok([...land.nodes.values()].every((node) => node.id === id || gap(node, seat) > gap(land.nodes.get(id), seat)), 'nearer to another crossing');
            assert.ok(off(seat) > 0.119, 'a way runs through a sign');
            for (const [other, there] of seats) if (other !== id) assert.ok(gap(there, seat) > 0.36, 'two signs on each other');
        }
        for (const spot of [...woods, ...houses]) assert.ok(off(spot) > 0.119 && (!land.lake || gap(spot, land.lake) > land.lake.wide));
        for (const field of fields) assert.ok(off(field) > field.wide);
        assert.ok(!land.bridges.length || ![...signs.values()].includes('bridge'), 'which bridge would be meant?');
    });
});

test('a map is another one every time', () => {
    const words = Array.from({ length: 20 }, (_, i) => newHike({ random: seeded(100 + i), grade: 4, size: SIZES[1] }).tasks.map(({ text }) => text).join('|'));
    assert.equal(new Set(words).size, 20);
});

test('a very small window, or one that is only low, gets a map, too: a shorter way or one without numbers', () => {
    for (const size of [{ wide: 3.66, high: 3.42, writing: 0.216 }, { wide: 4.55, high: 2.75, writing: 0.195 }]) for (const grade of [1, 2, 3, 4, 5, 6, 9, 12]) for (const leg of [false, true]) for (let i = 0; i < 6; i++) {
        const { tasks, needed, counts, tags } = newHike({ random: seeded(i + 1), grade, size, leg });
        assert.ok(tasks.length >= 3 && needed >= 2 && needed < tasks.length, `${tasks.length} places, ${needed} needed`);
        assert.ok(counts || (!tags.length && !tasks.some(({ kind }) => COUNTED.includes(kind))));
    }
});
