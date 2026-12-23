// "Steinschatz": the bands by grade, the kinds of ground, and the rules that make a round of six clues.
import test from 'node:test';
import assert from 'node:assert/strict';
import { DIG_BANDS, DIG_FINDS, DIG_PLACES, DIG_TEXT } from '../src/data/dig.js';
import { CHOICES, CLUES, NEEDED, bandFor, borrows, carries, hard, isRight, isWon, keptWith, knownOf, layersOf, leafOf, mistakes, newRound, quiz, said, seen, shown, snapped } from '../src/games/dig/rules.js';

const seeded = (seed) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const GRADES = [[1, []], [2, []], [2, ['math:range']], [3, []], [4, []], [5, ['math:negativeSums']], [5, []], [9, []]];
const rounds = (count, work) => { for (const [grade, closed] of GRADES) for (let seed = 1; seed <= count; seed++) work(newRound({ grade, random: seeded(seed * 97 + grade), closed }), grade); };

test('bands: each grade has one, with a source, a cut that its marks divide, and six kinds of clue', () => {
    assert.equal(DIG_BANDS[0].fromGrade, 1);
    for (const band of DIG_BANDS) {
        assert.match(band.source, /^LehrplanPLUS /);
        assert.equal(band.kinds.length, CLUES);
        for (const size of [band.step, band.edge, band.label]) { assert.equal(Math.abs(band.top) % size, 0); assert.equal(band.bottom % size, 0); }
        assert.equal(band.edge % band.step, 0);
        assert.ok((band.bottom - band.top) / band.step <= 200, 'at most 200 places for the marker');
        assert.ok(band.heights ? band.top < 0 : band.top === 0);
    }
    assert.equal(bandFor(2, ['math:range']).bottom, 20, 'a class that has not had the numbers to 100 digs to 20');
    assert.equal(bandFor(3, ['math:range']).bottom, 100);
    assert.equal(bandFor(5, ['math:negativeSums']).heights, undefined);
    assert.equal(bandFor(6, ['math:negativeSums']).heights, true, 'a topic waits only in its own grade');
});

test('kinds of ground: every place has six finds, each in a layer of its place; ids and names are told apart', () => {
    for (const place of DIG_PLACES) {
        const finds = DIG_FINDS.filter((find) => find.place === place.id);
        assert.equal(finds.length, CLUES, place.id);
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

test('a round: six clues, each for another find, in the find\'s own layer, on the marker\'s steps, flags inside the cut', () => {
    rounds(60, ({ band, place, layers, clues }) => {
        assert.equal(clues.length, CLUES);
        assert.equal(new Set(clues.map((clue) => clue.find)).size, CLUES);
        assert.deepEqual(clues.map((clue) => clue.kind).sort(), [...band.kinds].sort());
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
            const reached = clue.kind === 'middle' ? (clue.flags[0].at + clue.flags[1].at) / 2 : clue.steps.reduce((depth, step) => depth + step, clue.flags[0].at);
            assert.equal(reached, clue.at, `${clue.kind} leads to ${reached}, not ${clue.at}`);
            for (const step of clue.steps) assert.ok(Math.abs(step) >= band.far[0], `${clue.kind}: a step of ${step}`);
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
    const [deep, high] = [DIG_BANDS[2], DIG_BANDS.find((band) => band.heights)];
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

test('who wins: a child that reckons right always; one with the same mistake every time never, where the round has it twice', () => {
    assert.ok(isWon(NEEDED) && !isWon(NEEDED - 1));
    rounds(60, ({ band, clues }, grade) => {
        assert.equal(clues.filter((clue) => isRight(clue, clue.at)).length, CLUES);
        const wrong = (kind) => clues.filter((clue) => mistakes(band, clue)[kind] !== undefined).length;
        for (const clue of clues) for (const [kind, depth] of Object.entries(mistakes(band, clue))) {
            assert.notEqual(depth, clue.at, kind);
            assert.equal(snapped(band, depth), depth, kind);
        }
        for (const kind of ['flag', 'opposite']) assert.ok(wrong(kind) >= 2, `grade ${grade}: "${kind}" would still win`);
        if (band.hard !== undefined && !band.heights) assert.ok(wrong('carry') >= 2, `grade ${grade}: a forgotten carry would still win`);
        if (band.kinds.some((kind) => kind.startsWith('read'))) assert.ok(wrong('tick') >= 2);
        if (band.kinds.filter((kind) => ['downUp', 'upDown', 'middle'].includes(kind)).length >= 2) assert.ok(wrong('half') >= 2);
        if (band.heights) assert.equal(wrong('sign'), CLUES, 'a height without its minus is never right');
    });
});

test('the dragon asks only for a find the child has seen, with three names, the right one among them', () => {
    assert.equal(quiz(seeded(1), []), null);
    assert.equal(quiz(seeded(1), ['ammonite']), null);
    for (let seed = 1; seed <= 200; seed++) {
        const known = DIG_FINDS.filter((find, index) => (index * 7 + seed) % 5 < 2).map((find) => find.id), asked = quiz(seeded(seed), known);
        assert.ok(known.includes(asked.find));
        assert.equal(asked.choices.length, CHOICES);
        assert.equal(new Set(asked.choices).size, CHOICES);
        assert.ok(asked.choices.includes(asked.find));
        if (known.length >= CHOICES) for (const id of asked.choices) assert.ok(known.includes(id), 'names of finds it knows come first');
    }
    assert.equal(quiz(seeded(3), ['ammonite', 'no such find', 'granite']).choices.length, CHOICES, 'an id that is no find any more is left out');
});

test('words: short lines for the dragon, the same round from the same numbers', () => {
    rounds(20, ({ band, clues }) => {
        for (const clue of clues) {
            const line = said(band, clue);
            assert.ok(line.length <= 54, line);
            assert.doesNotMatch(line, /[+\u2212]\d/, 'a distance has no sign');
            if (clue.flags[0].read) assert.match(line, /^Lies die Fahne ab/);
            for (const flag of clue.flags) if (flag.read) assert.equal(flag.at % band.tick, 0, 'a flag that is read stands on a mark');
        }
    });
    for (const line of [DIG_TEXT.ask, DIG_TEXT.named('Eisensandstein'), DIG_TEXT.wrong('\u2212425\u00a0m')]) assert.ok(line.length <= 56, line);
    assert.equal(said(DIG_BANDS[2], { kind: 'below', flags: [{ at: 340 }], steps: [85] }), 'Der Fund liegt 85\u00a0m unter der Fahne.');
    assert.equal(said(DIG_BANDS[3], { kind: 'upDown', flags: [{ at: 700 }], steps: [-300, 120] }), 'Von der Fahne 300\u00a0m höher, dann 120\u00a0m tiefer.');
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
