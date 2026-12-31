import assert from 'node:assert/strict';
import test from 'node:test';
import { TRAINS } from '../src/data/station.js';
import { legOf, newJourney, stopsOf, waysFor } from '../src/station/journey.js';
import { COMES, FREIGHT, GOES, SIDES, THINGS, along, alongTakes, coming, engineOf, eyeAt, farOf, going, handed, hillsAt, layoutOf, lineAt, wagonsOf } from '../src/station/layout.js';
import { chaptersOf } from '../src/tasks/chapters.js';
import { fits } from '../src/tasks/entry.js';
import { GAMES } from '../src/games/games.js';
import { seeded } from './seeded.mjs';

const GRADES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13], each = (check) => { for (const grade of GRADES) for (let seed = 1; seed <= 150; seed++) check(newJourney({ random: seeded(seed * 7 + grade), grade, load: seed % 3 ? 0 : 1 + (seed % 13) + (grade > 2 ? seed % 11 : 0) }), grade); };

test('the board has its trains in order, the next one is after now, and those before it are gone', () => each(({ now, trains, next, table }) => {
    assert.equal(trains.length, table.trains);
    trains.forEach(({ leaves, arrives }, i) => {
        assert.equal(leaves > now, i >= next, `${leaves} ${now}`);
        assert.ok(leaves % table.step === 0 && leaves > 300 && leaves < 1440);
        if (i) assert.ok(leaves > trains[i - 1].leaves && (arrives === null || arrives > trains[i - 1].arrives));
        if (table.arrives) assert.ok(arrives > leaves && arrives < 1440);
    });
}));

test('every stop has questions with one right answer that a child of the grade can give', () => each((journey, grade) => {
    const ids = new Set(chaptersOf('math', grade).map(({ id }) => id));
    for (const stop of new Set([...stopsOf(0), ...stopsOf(journey.load)])) for (let i = 0; i < 4; i++) {
        const one = journey.ask(stop);
        assert.ok(one.text.length <= 92 && one.how.length <= 100 && !/NaN|undefined|null/.test(JSON.stringify([one.text, one.how, one.shown ?? '', one.answers ?? ''])), `${one.text} ${one.how}`);
        if (one.entry) {
            const typed = one.entry.numbers.map((text) => text.replaceAll('\u00a0', '')); // as the child writes them
            assert.ok(typed.every((text) => /^\d+(,\d+)?$/.test(text) && Number(text.replace(',', '.')) > 0), one.text);
            assert.ok(fits({ input: 'number', entry: one.entry, answer: one.entry.numbers.join(' ') }, typed));
            assert.ok(one.chapter === null || ids.has(one.chapter) || grade > 4, `${grade}: ${one.chapter}`);
        } else assert.ok(one.answers.length >= 2 && one.answers.length <= 4 && new Set(one.answers).size === one.answers.length && one.right >= 0, one.answers.join());
    }
}));

test('no train is asked for that has gone already', () => each((journey) => {
    const { now, trains, says } = journey, gone = trains.filter(({ leaves }) => leaves < now).map(({ leaves }) => says(leaves));
    for (let i = 0; i < 6; i++) {
        const { text, answers, right } = journey.ask('time');
        assert.ok(!gone.some((time) => text.includes(time)) && !(answers && gone.includes(answers[right])), `${says(now)}: ${text} ${answers?.[right]}`);
    }
}));

test('a class that has not had the times table yet gets sums and pairs instead', () => {
    for (let seed = 1; seed < 80; seed++) {
        const journey = newJourney({ random: seeded(seed), grade: 2, closed: ['math:times', 'math:divide'] });
        for (const stop of ['ticket', 'embers']) assert.ok(!['math:times', 'math:divide'].includes(journey.ask(stop).chapter));
        const shopping = newJourney({ random: seeded(seed), grade: 3, closed: seed % 2 ? ['math:times', 'math:divide'] : ['math:remainder'], load: 1 + (seed % 12) });
        assert.equal(shopping.ask('wagons').chapter === 'math:minus' || shopping.asks === 'all', true);
        assert.ok(shopping.asks !== 'wagons');
    }
});

test('as many wagons hang on the train as the shopping list needs, and none too many', () => {
    each(({ load, holds, wagons }) => {
        if (!load) return assert.equal(wagons, 1);
        assert.ok(wagons * holds >= load && (wagons - 1) * holds < load && wagons >= 1 && wagons <= 4, `${load} : ${holds} = ${wagons}`);
    });
    for (const train of TRAINS) {
        const hung = wagonsOf(train, 4), engine = engineOf(train);
        assert.ok(hung[0].x > train.wide - 0.3 && hung.every(({ x }, i) => !i || (x - hung[i - 1].x > 2.4 && x - hung[i - 1].x < hung[i - 1].wide)));
        assert.ok(engine.x - engine.wide / 2 + train.seat.x > -3 && Math.abs(train.seat.x) < train.wide / 2);
    }
    const far = farOf(12, 2.4), takes = alongTakes(far);
    assert.ok(far > 9 && farOf(4, 5) === 0 && along(0, far) === 0 && Math.abs(along(takes, far)) < 1e-9);
    assert.ok(Math.max(...Array.from({ length: 50 }, (_, i) => along((takes * i) / 49, far))) > far * 0.99);
});

test('clock and board fit into every window, over each other nothing lies, and the train comes to a halt', () => {
    for (const [width, height] of [[246, 437], [360, 640], [390, 780], [568, 320], [800, 1280], [1280, 800], [1920, 1000]]) {
        const place = layoutOf(width, height), eye = eyeAt(place), edges = (id) => { const { x, y, scale } = eye(THINGS[id]), half = (THINGS[id].wide * scale) / 2; return [x - half, x + half, y - THINGS[id].high * scale, y]; };
        const [clockLeft, clockRight, clockTop] = edges('clock'), [boardLeft, boardRight, boardTop, foot] = edges('board');
        assert.ok(clockLeft >= 0 && clockRight <= boardLeft && boardRight <= (place.across ? width * 0.53 : width), `${width}x${height}: ${[clockLeft, clockRight, boardLeft, boardRight]}`);
        assert.ok(Math.min(clockTop, boardTop) >= 47 && foot <= height * (place.across ? 0.85 : 0.52), `${width}x${height}: ${clockTop} ${foot}`);
        const all = eyeAt(place, { back: 1 }), engine = engineOf(TRAINS[0]), train = all(engine);
        assert.ok(train.scale < eye(engine).scale && train.y > all(THINGS.platform).y);
        const hills = hillsAt(place, width, height, { wide: 2048, high: 1344, horizon: 800 }), sinks = lineAt(place, 1) - place.horizon;
        assert.ok(hills.x <= 0 && hills.x + hills.width >= width && hills.y + sinks <= 1e-6, `${width}x${height}: painted up to the upper edge, also when the whole train is in sight`);
        assert.ok(hills.y + (hills.height * (1180 + 1060)) / 1344 >= height - 1e-6, `${width}x${height}: floor down to the lower edge`);
    }
    assert.ok(coming(0) > 12 && coming(COMES) === 0 && Math.abs(going(0)) === 0 && going(GOES) < -20);
});

test('on foot something else lies in the way every day, and nothing a class cannot play yet', () => {
    assert.equal(new Set([20816, 20817].map((day) => legOf('foot', day, 3))).size, 2);
    for (let day = 0; day < 5; day++) for (const grade of [0, 1, 2, 5]) for (const way of waysFor(grade, () => true)) {
        if (way === 'cart') continue; // it goes over the building site, whatever the day
        const { fromGrade, subjects } = GAMES.find(({ id }) => id === legOf(way, day, grade));
        assert.ok(fromGrade <= Math.max(1, grade) && subjects.includes('math'), `${way}, class ${grade}`);
    }
    assert.deepEqual([1, 2].map((grade) => waysFor(grade, () => true)), [['foot', 'cart'], ['foot', 'slide', 'cart']]);
    assert.deepEqual(waysFor(3, (id) => id === 'market'), ['foot', 'slide'], 'the cart is shown later');
});

test('looked along by hand, all that waits on the platform comes into sight, and nothing of it stands before the clock or the board', () => {
    for (const [width, height] of [[390, 780], [246, 437], [844, 390], [1180, 800], [1920, 1000]]) {
        const place = layoutOf(width, height), room = place.across ? width * 0.52 : width;
        assert.equal(handed(0, -1e5, place), SIDES);
        assert.equal(handed(0, 1e5, place), -SIDES);
        for (const { x, z, wide } of FREIGHT) {
            const at = eyeAt(place, { x: handed(0, -x * place.unit, place) })({ x, y: 0, z }), half = (wide * at.scale) / 2;
            assert.ok(at.x - half > -1 && at.x + half < room + 1, `${x} at ${width}`);
            for (const { x: middle, wide: other } of [THINGS.clock, THINGS.board]) assert.ok(Math.abs(x - middle) > (wide + other) / 2);
        }
    }
    FREIGHT.toSorted((a, b) => a.x - b.x).reduce((before, one) => { assert.ok(one.x - before.x > (one.wide + before.wide) / 2, 'they stand beside each other'); return one; });
});
