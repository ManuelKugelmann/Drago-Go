import test from 'node:test';
import assert from 'node:assert/strict';
import { CLOCKS, GOAL_LINE, NEEDED, dayHourLine, dialOf, handAngles, inDialDigits, inDigits, inWords, lostLine, readMissLine, setMissLine, shortTurn, isRead, isSet, isWon, handAt, moved, newRound, pulled, snapped, withHourAt, wordingsOf, withMinuteAt } from '../src/games/clock/rules.js';
import { seeded } from './seeded.mjs';

test('times are said the way people say them, for every five minutes', () => {
    const said = Array.from({ length: 12 }, (_, i) => inWords(2 * 60 + i * 5));
    assert.deepEqual(said, ['2 Uhr', '5 nach 2', '10 nach 2', 'Viertel nach 2', '20 nach 2', '5 vor halb 3', 'halb 3', '5 nach halb 3', '20 vor 3', 'Viertel vor 3', '10 vor 3', '5 vor 3']);
    assert.equal(inWords(0), '12 Uhr');
    assert.equal(inWords(12 * 60 + 30), 'halb 1');
    assert.equal(inWords(11 * 60 + 45), 'Viertel vor 12');
    assert.equal(inWords(14 * 60 + 30), 'halb 3', 'after noon the dial says the same');
    assert.equal(inDigits(7 * 60 + 5), '7:05 Uhr');
    assert.equal(inDigits(15 * 60 + 30), '15:30 Uhr');
    assert.equal(inDigits(0), '0:00 Uhr');
});

test('the hands point where they should; the hour hand creeps on with the minutes', () => {
    assert.deepEqual(handAngles(0), { minute: 0, hour: 0 });
    assert.deepEqual(handAngles(3 * 60), { minute: 0, hour: 90 });
    assert.deepEqual(handAngles(6 * 60 + 30), { minute: 180, hour: 195 });
    assert.equal(dialOf(15 * 60 + 30), 3 * 60 + 30);
});

test('a touch puts the minute hand there, snapped to the step, and leaves the hour alone', () => {
    assert.equal(withMinuteAt(3 * 60, 88, 5), 3 * 60 + 15);
    assert.equal(withMinuteAt(3 * 60, 100, 15), 3 * 60 + 15);
    assert.equal(withMinuteAt(3 * 60, 100, 30), 3 * 60 + 30);
    assert.equal(withMinuteAt(3 * 60 + 10, 270, 5), 3 * 60 + 45, 'a touch far from the hand is no trip over the twelve');
    assert.equal(withMinuteAt(3 * 60 + 50, 60, 5), 3 * 60 + 10);
    assert.equal(withMinuteAt(3 * 60 + 55, 359, 5), 3 * 60);
    assert.equal(withMinuteAt(11 * 60 + 30, -90, 15), 11 * 60 + 45);
});

test('pulling the minute hand round takes the hour along over the twelve, at every step', () => {
    // one full turn forwards in small moves is one hour later, backwards one hour earlier
    for (const step of [5, 15, 30]) {
        for (const [direction, expected] of [[1, 4 * 60 + 30], [-1, 2 * 60 + 30]]) {
            let minutes = 3 * 60 + 30, angle = 180, dial = minutes;
            const seen = new Set();
            for (let moves = 0; moves < 36; moves++) {
                const next = angle + direction * 10;
                minutes = pulled(minutes, angle, next);
                angle = next;
                dial = snapped(minutes, step);
                assert.equal(dial % step, 0);
                seen.add(dial);
            }
            assert.equal(dial, expected, `step ${step}, direction ${direction}`);
            assert.equal(seen.size, 60 / step + 1, 'every stop on the way is shown');
        }
    }
    assert.equal(snapped(pulled(11 * 60 + 50, 300, 10), 5), 0, 'from before twelve to after twelve');
    assert.equal(snapped(pulled(5, 30, 330), 5), 11 * 60 + 55, 'and back');
    assert.equal(pulled(100, 350, 10), pulled(100, -10, 370), 'angles may come in any turn');
});

test('a touch takes the hand it points at; where both point the same way, the short one near the middle', () => {
    assert.equal(handAt(3 * 60, 2, 0.9), 'minute');
    assert.equal(handAt(3 * 60, 2, 0.3), 'minute', 'the long hand can be taken anywhere along it');
    assert.equal(handAt(3 * 60, 92, 0.9), 'hour');
    assert.equal(handAt(9 * 60 + 15, 280, 0.5), 'hour');
    assert.equal(handAt(0, 0, 0.3), 'hour');
    assert.equal(handAt(0, 0, 0.8), 'minute');
    assert.equal(handAt(6 * 60, 90, 0.3), 'hour', 'right between the hands: the middle is the hour hand');
});

test('pulling the hour hand changes the hour and keeps the minutes; the buttons move the time', () => {
    assert.equal(withHourAt(3 * 60 + 30, 105 + 60), 5 * 60 + 30);
    assert.equal(withHourAt(3 * 60, 0), 0);
    assert.equal(withHourAt(3 * 60 + 45, 352), 11 * 60 + 45);
    assert.equal(moved(11 * 60 + 55, 5), 0);
    assert.equal(moved(0, -5), 11 * 60 + 55);
    assert.equal(moved(60, 60), 120);
});

test('a round has eight different clocks, half to set and half to read, fitting the grade', () => {
    for (let grade = 1; grade <= 4; grade++) {
        const random = seeded(grade);
        const step = grade === 1 ? 30 : grade === 2 ? 15 : 5;
        let afternoons = 0;
        for (let i = 0; i < 60; i++) {
            const round = newRound({ grade, random });
            assert.equal(round.length, CLOCKS);
            assert.equal(new Set(round.map((item) => item.time)).size, CLOCKS);
            assert.equal(round.filter((item) => item.mode === 'set').length, CLOCKS / 2);
            for (const item of round) {
                assert.equal(item.time % step, 0, `grade ${grade}: ${item.answer}`);
                const inWordsAsked = item.mode === 'set' && item.shown !== item.answer;
                assert.equal(item.answer, grade <= 2 || inWordsAsked ? inDialDigits(item.time) : inDigits(item.time));
                if (grade <= 2) for (const text of [item.shown, item.answer, ...(item.choices ?? [])]) assert.doesNotMatch(text, /^0:/, 'twelve is written 12 here');
                if (item.time >= 720) afternoons += 1;
                if (item.mode === 'read') {
                    assert.ok(item.choices.length >= 2 && item.choices.length <= 5);
                    assert.equal(new Set(item.choices).size, item.choices.length, item.choices.join());
                    for (const choice of item.choices) assert.equal(Number(choice.match(/:(\d\d)/)[1]) % step, 0, `grade ${grade}: ${choice} is not a time of this grade`);
                    assert.deepEqual(item.choices.filter((choice) => isRead(item, choice)), [item.answer]);
                    for (const choice of item.choices) assert.match(choice, /^\d{1,2}:\d\d Uhr$/);
                    if (item.time >= 720) assert.ok(item.choices.every((choice) => Number(choice.split(':')[0]) >= 12), item.choices.join());
                } else {
                    assert.ok(item.shown === item.answer || item.shown === inWords(item.time));
                    if (item.time >= 720) assert.equal(item.shown, item.answer, 'times after noon are given in digits');
                    assert.ok(!isSet(item, item.start), 'the clock already stands right');
                    assert.ok(isSet(item, item.time) && isSet(item, dialOf(item.time)));
                    assert.equal(item.start % step === 0 || item.start % 30 === 0, true);
                }
            }
        }
        if (grade <= 2) assert.equal(afternoons, 0); else assert.ok(afternoons > 60);
    }
});

const minutesOf = (text) => { const [, hours, minutes] = text.match(/(\d+):(\d\d) Uhr/); return Number(hours) * 60 + Number(minutes); };
const lengthIn = (text) => Number(text.match(/(\d+) h/)?.[1] ?? 0) * 60 + Number(text.match(/(\d+) min/)?.[1] ?? 0);
const inDay = (time) => ((time % 1440) + 1440) % 1440;

test('from class 5 on times are reckoned: what comes out follows from what is told, and the way there is said after a miss', () => {
    for (let grade = 5; grade <= 13; grade++) {
        const random = seeded(grade), kinds = { on: 0, back: 0, drive: 0 };
        for (let i = 0; i < 80; i++) {
            const round = newRound({ grade, random }), reckoned = round.filter(({ ask }) => ask);
            assert.equal(reckoned.length, grade < 7 ? CLOCKS / 2 : CLOCKS);
            assert.equal(reckoned.filter(({ mode }) => mode === 'set').length, reckoned.length / 2);
            for (const item of reckoned) {
                const told = item.mode === 'read' ? item.time : minutesOf(item.ask), [, way, speed] = item.ask.match(/(\d+) km mit (\d+) km\/h/) ?? [];
                const length = way ? (way / speed) * 60 : lengthIn(item.ask.replace(/^\D*\d+:\d\d Uhr/, '')), sign = /^Ankunft|war es vor/.test(item.ask) ? -1 : 1, end = inDay(told + sign * length);
                kinds[way ? 'drive' : sign > 0 ? 'on' : 'back'] += 1;
                assert.ok(Number.isInteger(length) && length > 0, item.ask);
                assert.equal(item.answer, inDigits(end), item.ask);
                assert.ok(item.ask.length <= 62 && item.how.length <= 76, `${item.ask} // ${item.how}`);
                assert.ok(item.how.endsWith(`= ${item.answer}.`), item.how);
                assert.equal(setMissLine(item, 0), item.how);
                if (item.mode === 'set') {
                    assert.equal(item.time, end);
                    assert.ok(!isSet(item, item.start), item.ask);
                } else {
                    assert.equal(item.end, end);
                    assert.ok(item.choices.length >= 2 && item.choices.length <= 5);
                    assert.deepEqual(item.choices.filter((choice) => dialOf(minutesOf(choice)) === dialOf(end)), [item.answer], `${item.ask}: ${item.choices}`);
                    assert.equal(new Set(item.choices).size, item.choices.length);
                }
            }
        }
        assert.ok(kinds.on > 50 && (grade < 7 ? !kinds.back : kinds.back > 50) && (grade < 8 ? !kinds.drive : kinds.drive > 30), `grade ${grade}: ${JSON.stringify(kinds)}`);
    }
});

test('among the times on offer for a reckoned one, the right one stands at every place equally often, counted on from the clock', () => {
    // The slips fall short of the right time (a hundred minutes to the hour, the wrong way round): with them on offer every time, "the time farthest on" was right in four of five.
    const minutes = (text) => { const [hours, rest] = text.match(/\d+/g).map(Number); return hours * 60 + rest; };
    for (const grade of [5, 7, 10, 13]) {
        const random = seeded(grade + 40), places = {};
        for (let i = 0; i < 700; i++) for (const item of newRound({ grade, random }).filter(({ how, choices }) => how && choices)) {
            const sign = item.ask.includes(' vor ') ? -1 : 1, on = (text) => ((sign * (minutes(text) - item.time) + 2160) % 1440) - 720; // minutes on from the clock, the way that is asked; the wrong way round lies behind it
            const at = item.choices.filter((each) => on(each) < on(item.answer)).length, row = (places[item.choices.length] ??= { sets: 0, at: [] });
            assert.equal(new Set(item.choices).size, item.choices.length, 'no time twice');
            assert.ok(item.choices.every((each) => (minutes(each) - item.time) % 720 !== 0), `the time the clock shows is no answer: ${item.ask} ${item.choices.join(' ')}`);
            row.sets++;
            row.at[at] = (row.at[at] ?? 0) + 1;
        }
        assert.deepEqual(Object.keys(places), ['2', '3', '4', '5'], `class ${grade}`);
        for (const [many, { sets, at }] of Object.entries(places)) for (let place = 0; place < many; place++) {
            const share = (at[place] ?? 0) / sets;
            assert.ok(sets > 300 && Math.abs(share - 1 / many) < 0.08, `class ${grade}, ${many} times: the right one is number ${place + 1} from the clock in ${Math.round(share * 100)} of 100`);
        }
    }
});

test('six of eight win; pressing through without thinking does not', () => {
    assert.ok(isWon(NEEDED) && !isWon(NEEDED - 1));
    const random = seeded(99);
    let won = 0;
    for (let i = 0; i < 2000; i++) {
        const right = newRound({ grade: 3, random }).filter((item) => (item.mode === 'read'
            ? isRead(item, item.choices[Math.floor(random() * item.choices.length)])
            : isSet(item, moved(item.start, Math.floor(random() * 144) * 5)))).length;
        if (isWon(right)) won += 1;
    }
    assert.ok(won / 2000 < 0.01, `random pressing wins ${won / 2000}`);
});

test('without day and night the hour after midnight is written 12', () => {
    assert.equal(inDialDigits(0), '12:00 Uhr');
    assert.equal(inDialDigits(30), '12:30 Uhr');
    assert.equal(inDialDigits(60), '1:00 Uhr');
    assert.equal(inDialDigits(12 * 60 + 30), '12:30 Uhr');
});

test('a hand turns the shorter way, also over the twelve', () => {
    assert.equal(shortTurn(350, 10), 370);
    assert.equal(shortTurn(10, 350), -10);
    assert.equal(shortTurn(90, 120), 120);
    assert.equal(shortTurn(370, 20), 380);
    assert.equal(shortTurn(45, 45), 45);
    assert.equal(shortTurn(0, 180), 180);
    assert.equal(shortTurn(180, 0), 360, 'half a turn goes clockwise');
});

test('hours of the 24-hour day are named as the dial shows them', () => {
    assert.equal(dayHourLine(15 * 60 + 30), '15 Uhr ist 3 Uhr am Nachmittag.');
    assert.equal(dayHourLine(20 * 60), '20 Uhr ist 8 Uhr am Abend.');
    assert.equal(dayHourLine(23 * 60 + 5), '23 Uhr ist 11 Uhr in der Nacht.');
    assert.equal(dayHourLine(5), '0 Uhr ist 12 Uhr in der Nacht.');
    for (const hour of [1, 7, 12]) assert.equal(dayHourLine(hour * 60 + 20), '');
});

test('after a wrong setting the line says what the hands showed, written as the time was asked for', () => {
    const line = (time, shown, answer, dial) => setMissLine({ time, shown, answer }, dial);
    assert.equal(line(3 * 60 + 30, 'halb 4', '3:30 Uhr', 4 * 60 + 30), 'Das war halb 5. So sieht halb 4 aus.');
    assert.equal(line(3 * 60 + 30, '3:30 Uhr', '3:30 Uhr', 0), 'Das war 12:00 Uhr. So sieht 3:30 Uhr aus.');
    assert.equal(line(15 * 60 + 30, '15:30 Uhr', '15:30 Uhr', 4 * 60 + 30), 'Das war 16:30 Uhr. So sieht 15:30 Uhr aus. 15 Uhr ist 3 Uhr am Nachmittag.');
    assert.equal(line(30, '12:30 Uhr', '12:30 Uhr', 60), 'Das war 1:00 Uhr. So sieht 12:30 Uhr aus.');
    assert.equal(line(5, '0:05 Uhr', '0:05 Uhr', 10), 'Das war 0:10 Uhr. So sieht 0:05 Uhr aus. 0 Uhr ist 12 Uhr in der Nacht.');
    assert.equal(readMissLine({ answer: '3:30 Uhr' }, '4:30 Uhr'), 'Du hast 4:30 Uhr getippt. Es ist 3:30 Uhr.');
    for (const grade of [1, 2, 3, 4]) {
        const random = seeded(grade + 70);
        for (let i = 0; i < 40; i++) for (const item of newRound({ grade, random }).filter((each) => each.mode === 'set')) {
            const [, had, asked] = setMissLine(item, item.start).match(/^Das war (.+?)\. So sieht (.+?) aus\./);
            assert.notEqual(had, asked);
        }
    }
});

test('the dragon says what a miss showed; the shortest wording leaves out what clock and slip show', () => {
    const line = 'Das war 23:45 Uhr. So sieht 16:45 Uhr aus. 16 Uhr ist 4 Uhr am Nachmittag.';
    assert.deepEqual(wordingsOf(line), [`Fast! ${line}`, line, 'Das war 23:45 Uhr. 16 Uhr ist 4 Uhr am Nachmittag.']);
    assert.deepEqual(wordingsOf('10:35 Uhr + 2 h = 12:35 Uhr.'), ['Fast! 10:35 Uhr + 2 h = 12:35 Uhr.', '10:35 Uhr + 2 h = 12:35 Uhr.']);
});

test('the goal is named at the start; a round not won ends friendly', () => {
    assert.equal(GOAL_LINE, 'Schaffst du 6 von 8?');
    assert.equal(lostLine(4, 'Luma'), '4 von 8 Uhren richtig. Luma hat gern mit dir gespielt. Schaffst du 6?');
});
