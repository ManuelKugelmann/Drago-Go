// "Steinschatz": the bands by grade, the kinds of ground, and the rules that make a round of eight clues.
import test from 'node:test';
import assert from 'node:assert/strict';
import { DIG_ALIKE, DIG_BANDS, DIG_FINDS, DIG_PLACES, DIG_TEXT } from '../src/data/dig.js';
import { DIG_FACTS, FACT_BANDS } from '../src/data/digFacts.js';
import { CHOICES, CLUES, NEEDED, bandsFor, borrows, carries, factFor, hard, isRiddle, isRight, isWon, keptWith, knownOf, layersOf, leafOf, mistakes, namesFor, newRound, said, seen, shown, snapped, told } from '../src/games/dig/rules.js';

const seeded = (seed) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const GRADES = [[1, []], [2, []], [2, ['math:range']], [2, ['math:times', 'math:divide']], [3, []], [4, []], [5, ['math:negativeSums']], [5, []], [9, []]];
const rounds = (count, work) => { for (const [grade, closed] of GRADES) for (let seed = 1; seed <= count; seed++) work(newRound({ grade, random: seeded(seed * 97 + grade), closed }), grade); };

test('bands: each grade has one or two, with a source, a cut that its marks divide, and eight kinds of clue', () => {
    assert.equal(DIG_BANDS[0].fromGrade, 1);
    for (const band of DIG_BANDS) {
        assert.match(band.source, /^LehrplanPLUS /);
        assert.equal(band.kinds.length, CLUES);
        for (const size of [band.step, band.edge, band.label]) { assert.equal(Math.abs(band.top) % size, 0); assert.equal(band.bottom % size, 0); }
        assert.equal(band.edge % band.step, 0);
        assert.ok((band.bottom - band.top) / band.step <= 200, 'at most 200 places for the marker');
        assert.ok(band.heights ? band.top < 0 : band.top === 0);
    }
    const bottoms = (...of) => bandsFor(...of).map((band) => band.bottom);
    assert.deepEqual(bottoms(2, ['math:range']), [20], 'a class that has not had the numbers to 100 digs to 20');
    assert.deepEqual(bottoms(2), [100]);
    assert.deepEqual(bottoms(3, ['math:range']), [100]);
    assert.deepEqual([bottoms(3), bottoms(4)], [[100, 1000], [100, 1000]], 'the times tables, and the large numbers');
    assert.ok(bandsFor(5, ['math:negativeSums']).every((band) => !band.heights));
    assert.deepEqual(bandsFor(6, ['math:negativeSums']).map((band) => band.heights), [true], 'a topic waits only in its own grade');
});

test('kinds of ground: every place has six finds, each in a layer of its place; ids and names are told apart', () => {
    for (const place of DIG_PLACES) {
        const finds = DIG_FINDS.filter((find) => find.place === place.id);
        assert.equal(finds.length, 6, place.id);
        assert.ok(finds.filter((find) => !find.once).length >= CLUES - 6);
        for (const find of finds) assert.ok(place.layers.some((layer) => layer.id === find.layer), `${find.id} lies in no layer of ${place.id}`);
        for (const layer of place.layers) { assert.match(layer.the, /^(Der|Die|Das)$/); assert.ok(layer.name.length <= 11, layer.name); }
    }
    assert.equal(new Set(DIG_FINDS.map((find) => find.id)).size, DIG_FINDS.length);
    assert.equal(new Set(DIG_FINDS.map((find) => find.name)).size, DIG_FINDS.length);
    for (const find of DIG_FINDS) assert.match(find.id, /^[a-z]+$/);
});

test('every find has one short true sentence and two pages of different owners that state it; no page is a file to download', () => {
    const owner = (url) => new URL(url).hostname.split('.').slice(-2).join('.');
    for (const find of DIG_FINDS) {
        assert.ok(find.fact.length >= 20 && find.fact.length <= 62, `${find.id}: ${find.fact.length} letters`);
        assert.match(find.fact, /[.!]$/);
        assert.ok(find.sources.length >= 2, find.id);
        assert.ok(new Set(find.sources.map(owner)).size >= 2, `${find.id}: both pages belong to ${owner(find.sources[0])}`);
    }
    for (const url of [...DIG_FINDS, ...DIG_PLACES].flatMap((each) => each.sources)) { assert.match(url, /^https:\/\//); assert.doesNotMatch(url, /\.pdf($|\?)/); }
    for (const place of DIG_PLACES) assert.ok(new Set(place.sources.map(owner)).size >= 2, `${place.id}: the order of its layers stands on one owner's pages only`);
});

test('every find says something of its own to every class, stated by two owners too', () => {
    const owner = (url) => new URL(url).hostname.split('.').slice(-2).join('.'), all = new Set();
    assert.deepEqual(Object.keys(DIG_FACTS), DIG_FINDS.map(({ id }) => id));
    for (const find of DIG_FINDS) {
        const said = [1, 2, 3, 4, 5, 8, 9, 13].map((grade) => factFor(find, grade));
        assert.deepEqual([said[0], said[2], said[4], said[6]], [said[1], said[3], said[5], said[7]], find.id);
        for (const text of [said[0], said[2], said[4], said[6]]) { assert.ok(text.length >= 20 && text.length <= 62 && /[.!]$/.test(text), text); all.add(text); }
        for (const band of Object.keys(FACT_BANDS)) assert.equal(new Set(DIG_FACTS[find.id][band].sources.map(owner)).size, 2, `${find.id} ${band}`);
    }
    assert.equal(all.size, DIG_FINDS.length * 4);
});

test('layers keep their order, fill the cut and are thick enough for a name', () => {
    for (const band of DIG_BANDS) for (const place of DIG_PLACES) for (let seed = 1; seed <= 40; seed++) {
        const layers = layersOf(seeded(seed), band, place);
        assert.deepEqual(layers.map((layer) => layer.id), place.layers.map((layer) => layer.id));
        assert.equal(layers[0].from, 0);
        assert.equal(layers.at(-1).to, band.bottom);
        layers.forEach((layer, index) => {
            if (index) assert.equal(layer.from, layers[index - 1].to);
            assert.equal(layer.from % band.edge, 0);
            assert.ok(layer.to - layer.from >= band.bottom * 0.13 - band.edge, `${place.id} ${layer.id}: ${layer.from}..${layer.to}`);
        });
    }
});

test('a round: eight clues, six finds and two of them once more, in the find\'s own layer, on the marker\'s steps, flags inside the cut', () => {
    rounds(60, ({ band, place, layers, clues }) => {
        assert.equal(clues.length, CLUES);
        assert.equal(new Set(clues.slice(0, 6).map((clue) => clue.find)).size, 6);
        assert.deepEqual(clues.map((clue) => clue.again), clues.map((_, index) => index >= 6));
        const again = clues.slice(6).map((clue) => clue.find);
        assert.ok(new Set(again).size === 2 && again.every((id) => !DIG_FINDS.find((find) => find.id === id).once));
        for (const clue of clues) {
            const find = DIG_FINDS.find((each) => each.id === clue.find), layer = layers.find((each) => each.id === find.layer);
            assert.equal(find.place, place.id);
            assert.ok(clue.at > layer.from && clue.at < layer.to, `${find.id} at ${clue.at} outside ${layer.id}`);
            assert.equal(clue.at % band.step, 0);
            assert.equal(snapped(band, clue.at), clue.at);
            for (const flag of clue.flags) {
                assert.ok(flag.at >= band.top && flag.at <= band.bottom && flag.at !== 0 && flag.at !== clue.at);
                if (flag.read) { assert.equal(flag.at % band.edge, 0); assert.notEqual(flag.at % band.label, 0); }
            }
            const reached = clue.kind === 'middle' ? (clue.flags[0].at + clue.flags[1].at) / 2 : clue.steps.reduce((depth, step) => depth + step, clue.flags[0]?.at ?? (clue.kind === 'pair' ? band.bottom : 0));
            assert.equal(reached, clue.at, `${clue.kind} leads to ${reached}, not ${clue.at}`);
            if (clue.flags.length && !clue.sum) for (const step of clue.steps) assert.ok(Math.abs(step) >= band.far[0], `${clue.kind}: a step of ${step}`);
        }
        const depths = clues.map((clue) => clue.at).sort((a, b) => a - b);
        depths.forEach((depth, index) => { if (index) assert.ok(depth - depths[index - 1] >= band.apart * band.step); });
    });
});

test('hard sums: as many as the band asks for carry or borrow; with heights they go through the ground', () => {
    assert.ok(carries(47, 38) && !carries(42, 35) && borrows(52, 38) && !borrows(58, 32) && carries(340, 85));
    rounds(60, ({ band, clues }) => {
        const count = clues.filter((clue) => hard(band, clue)).length;
        if (band.hard !== undefined) assert.ok(count >= band.hard, `${count} hard sums, ${band.hard} asked`);
        if (band.heights) for (const clue of clues) { assert.ok(clue.at > 0, 'finds lie in the ground'); if (hard(band, clue)) assert.ok(clue.flags[0].at < 0); }
    });
});

test('what the child sees: depths as they are, heights with their sign, thousands with a gap', () => {
    const [deep, high] = [DIG_BANDS[3], DIG_BANDS.find((band) => band.heights)];
    assert.equal(shown(deep, 425), '425\u00a0m');
    assert.equal(shown(deep, 1000), '1\u00a0000\u00a0m');
    assert.equal(shown(high, 85), '\u221285\u00a0m');
    assert.equal(shown(high, -35), '+35\u00a0m');
    assert.equal(shown(high, 0), '0\u00a0m');
    assert.equal(seen(high, 0), 0);
    assert.equal(snapped(deep, 427), 425);
    assert.equal(snapped(deep, 5000), 1000);
    assert.equal(snapped(high, -900), -200);
});

test('who wins: a child that reckons right always; one that digs at the flag, or up instead of down, never', () => {
    assert.ok(isWon(NEEDED) && !isWon(NEEDED - 1));
    rounds(60, ({ band, clues }, grade) => {
        assert.equal(clues.filter((clue) => isRight(clue, clue.at)).length, CLUES);
        const wrong = (kind) => clues.filter((clue) => mistakes(band, clue)[kind] !== undefined).length;
        for (const clue of clues) for (const [kind, depth] of Object.entries(mistakes(band, clue))) {
            assert.notEqual(depth, clue.at, kind);
            assert.equal(snapped(band, depth), depth, kind);
        }
        for (const kind of ['flag', 'opposite']) assert.ok(wrong(kind) > CLUES - NEEDED, `grade ${grade}: "${kind}" would still win`);
        if (band.heights) assert.equal(wrong('sign'), CLUES, 'a height without its minus is never right');
    });
});

test('number pairs, products and dividing: in grades 1 to 4 half of a round or more, as far as the class has had them', () => {
    const count = (clues, ...kinds) => clues.filter((clue) => kinds.includes(clue.kind)).length;
    rounds(60, ({ band, clues }, grade) => {
        const focus = count(clues, 'pair', 'row', 'shareBelow', 'shareAbove');
        assert.ok(grade > 4 ? focus === 0 || !band.heights : focus >= 3, `grade ${grade}: ${focus}`);
        for (const { kind, sum, at, steps } of clues) {
            if (kind === 'row') { assert.equal(sum[0] * sum[1], at); assert.ok(sum[0] <= 10 && sum[1] / band.tens <= 10); }
            if (kind.startsWith('share')) { assert.equal(sum[0] / sum[1], Math.abs(steps[0])); assert.ok(sum[0] <= 100 && sum[1] <= 10); }
        }
    });
    for (let seed = 1; seed < 60; seed++) {
        const { clues } = newRound({ grade: 2, random: seeded(seed), closed: ['math:times', 'math:divide'] });
        assert.equal(count(clues, 'row', 'shareBelow', 'shareAbove'), 0);
        assert.equal(count(clues, 'pair'), 3);
    }
});

test('the names the dragon offers for a find: three, its own among them, those of finds the child has seen first', () => {
    for (let seed = 1; seed <= 200; seed++) {
        const known = DIG_FINDS.filter((find, index) => (index * 7 + seed) % 5 < 2).map((find) => find.id), asked = { find: known[seed % known.length], choices: namesFor(seeded(seed), known[seed % known.length], known) };
        assert.equal(asked.choices.length, CHOICES);
        assert.equal(new Set(asked.choices).size, CHOICES);
        assert.ok(asked.choices.includes(asked.find));
        if (known.length >= CHOICES) for (const id of asked.choices) assert.ok(known.includes(id), 'names of finds it knows come first');
    }
    assert.equal(namesFor(seeded(3), 'ammonite', ['no such find']).length, CHOICES, 'an id that is no find any more is left out');
});

test('words: short lines for the dragon, the same round from the same numbers', () => {
    rounds(20, ({ band, clues }) => {
        for (const clue of clues) {
            const line = said(band, clue);
            assert.ok(line.length <= 54, line);
            assert.doesNotMatch(line, /[+\u2212]\d/, 'a distance has no sign');
            const why = told(band, clue), sum = why.replaceAll('\u2212', '-').replace(/(\d)\u00a0(\d)/g, '$1$2').match(/^(-?\d+)\s([+-])\s(\d+)(?:\s([+-])\s(\d+))?\s=\s(-?\d+)\./);
            assert.ok(why.length <= 56, why);
            if (clue.flags.length === 1 && !clue.sum) { // from the flag on: the sum is said, and it is right
                assert.ok(sum, why);
                assert.equal(Number(sum[1]) + Number(sum[2] + sum[3]) + Number((sum[4] ?? '+') + (sum[5] ?? 0)), Number(sum[6]), why);
            }
            if (clue.flags[0]?.read) assert.match(line, /^Lies die Fahne ab/);
            for (const flag of clue.flags) if (flag.read) assert.equal(flag.at % band.tick, 0, 'a flag that is read stands on a mark');
        }
    });
    for (const line of [DIG_TEXT.ask, DIG_TEXT.named('Eisensandstein'), DIG_TEXT.wrong('\u2212425\u00a0m')]) assert.ok(line.length <= 56, line);
    assert.equal(said(DIG_BANDS[3], { kind: 'below', flags: [{ at: 340 }], steps: [85] }), 'Der Fund liegt 85\u00a0m unter der Fahne.');
    assert.equal(said(DIG_BANDS[3], { kind: 'upDown', flags: [{ at: 700 }], steps: [-300, 120] }), 'Von der Fahne 300\u00a0m höher, dann 120\u00a0m tiefer.');
    const hundred = DIG_BANDS[2], words = (clue) => [said(hundred, clue), told(hundred, clue)].map((line) => line.replaceAll('\u00a0', ' '));
    assert.deepEqual(words({ kind: 'pair', at: 63, flags: [], steps: [-37] }), ['Unter dem Fund sind es noch 37 m bis ganz unten.', '100 \u2212 37 = 63. Der Fund lag bei 63 m.']);
    assert.deepEqual(words({ kind: 'below', at: 63, flags: [{ at: 28 }], steps: [35] }), ['Der Fund liegt 35 m unter der Fahne.', '28 + 35 = 63. Der Fund lag bei 63 m.']);
    assert.deepEqual(words({ kind: 'readAbove', at: 40, flags: [{ at: 70, read: true }], steps: [-30] }), ['Lies die Fahne ab. Der Fund liegt 30 m höher.', '70 \u2212 30 = 40. Der Fund lag bei 40 m.']);
    assert.deepEqual(words({ kind: 'middle', at: 40, flags: [{ at: 30 }, { at: 50 }], steps: [] })[1], 'Hier ist nichts. Der Fund lag bei 40 m.');
    const heights = DIG_BANDS.find((band) => band.heights), high = (clue) => told(heights, clue).replaceAll('\u00a0', ' ');
    assert.equal(high({ kind: 'below', at: 60, flags: [{ at: -35 }], steps: [95] }), '35 \u2212 95 = \u221260. Der Fund lag bei \u221260 m.');
    assert.equal(high({ kind: 'downUp', at: 180, flags: [{ at: -10 }], steps: [380, -190] }), '10 \u2212 380 + 190 = \u2212180. Der Fund lag bei \u2212180 m.');
    assert.equal(high({ kind: 'above', at: 565, flags: [{ at: 670 }], steps: [-105] }), '\u2212670 + 105 = \u2212565. Der Fund lag bei \u2212565 m.');
    assert.deepEqual(words({ kind: 'row', at: 56, flags: [], steps: [56], sum: [7, 8] }), ['7 Leitern zu je 8 m reichen genau bis zum Fund.', '7 \u00b7 8 = 56. Der Fund lag bei 56 m.']);
    assert.deepEqual(words({ kind: 'shareAbove', at: 21, flags: [{ at: 30 }], steps: [-9], sum: [72, 8] }), ['Der Fund liegt 72 : 8 m über der Fahne.', '72 : 8 = 9. Der Fund lag bei 21 m.']);
    assert.deepEqual(newRound({ grade: 4, random: seeded(5) }), newRound({ grade: 4, random: seeded(5) }));
});

test('what is kept on the device: only real finds count, a broken value counts as none, a find is only ever added', () => {
    for (const broken of [undefined, null, 7, 'ammonite', ['ammonite'], { ammonite: 'yes' }, { nothing: true }]) assert.deepEqual(knownOf(broken), []);
    assert.deepEqual(knownOf({ granite: true, ammonite: true, gone: true }), ['ammonite', 'granite']);
    assert.deepEqual(keptWith({ ammonite: true, gone: true }, 'granite'), { ammonite: true, gone: true, granite: true });
    assert.deepEqual(keptWith('broken', 'granite'), { granite: true });
    assert.deepEqual(keptWith({ granite: true }, 'granite'), { granite: true });
});

test('the shelf: every place\'s board is on one page, the newest find\'s page is found, an unknown place opens the first', () => {
    for (const fit of [1, 2, 3]) {
        const pages = [];
        for (let from = 0; from < DIG_PLACES.length; from += fit) pages.push({ items: DIG_PLACES.slice(from, from + fit) });
        DIG_PLACES.forEach((place, index) => assert.equal(leafOf(pages, place.id), Math.floor(index / fit), `${place.id} with ${fit} boards a page`));
        assert.equal(leafOf(pages, undefined), 0);
        assert.equal(leafOf(pages, 'moon'), 0);
    }
});

test('the last find is guessed by its sentence: no name stands in it, and no other name offered fits it as well', () => {
    const ids = new Set(DIG_FINDS.map(({ id }) => id));
    for (const id of DIG_ALIKE.flat()) assert.ok(ids.has(id), id);
    for (const grade of [1, 3, 5, 9]) {
        const riddles = DIG_FINDS.filter((find) => isRiddle(find, grade));
        assert.ok(riddles.length >= 12, `grade ${grade}: ${riddles.length} riddles`);
        for (const { name } of DIG_FINDS) for (const find of riddles) assert.ok(!factFor(find, grade).toLowerCase().includes(name.toLowerCase()), `${find.id}: ${name}`);
    }
    for (const group of DIG_ALIKE) for (const id of group) for (let seed = 1; seed <= 40; seed++) {
        const choices = namesFor(seeded(seed), id, [...ids]);
        assert.equal(new Set(choices).size, CHOICES);
        assert.deepEqual(choices.filter((one) => group.includes(one)), [id]);
    }
});
