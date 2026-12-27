// The light of the hour on what a game draws itself: single colours, and the colours of a hill of Reihen-Rutsch.
import test from 'node:test';
import assert from 'node:assert/strict';
import { hexInHour } from '../src/games/hour-colour.js';
import { LIGHTS, NIGHTS } from '../src/data/light.js';
import { THEMES, themeInHour } from '../src/games/ride/themes.js';

const bright = (hex) => [1, 3, 5].reduce((sum, at) => sum + parseInt(hex.slice(at, at + 2), 16), 0);

test('a colour of the scenery takes the light of the hour, and stays as it is by day', () => {
    assert.equal(hexInHour('#80c0ff', null), '#80c0ff');
    assert.equal(hexInHour('#808080', [1, 0.5, 0.25, 0]), '#804020');
    assert.equal(hexInHour('#ff0000', [1, 1, 1, 1]), '#555555', 'all its colour gone');
    assert.equal(hexInHour('#ffffff', [1.25, 1, 1]), '#ffffff', 'never over white');
});

test('a hill by day is the theme itself; by dusk and night its land and sky are darker, the sun, the pictures and the rest stay', () => {
    for (const [name, theme] of Object.entries(THEMES)) {
        assert.equal(themeInHour(theme, null), theme, name);
        for (const hour of [LIGHTS.dusk.place, LIGHTS.night.place, NIGHTS.white]) {
            const lit = themeInHour(theme, hour);
            for (const key of ['sky', 'ridges', 'front', 'back']) lit[key].forEach((colour, i) => assert.ok(bright(colour) < bright(theme[key][i]), `${name} ${key} ${i}`));
            lit.look.cap.forEach((colour, i) => assert.ok(bright(colour) < bright(theme.look.cap[i]), `${name} cap ${i}`));
            assert.ok(bright(lit.ink) <= bright(theme.ink) && bright(lit.inkBack) < bright(theme.inkBack), `${name} ink`);
            assert.equal(lit.sun, theme.sun, name);
            const { cap, shade, ...pictures } = lit.look, { cap: byDay, shade: shadeByDay, ...same } = theme.look;
            assert.equal(Boolean(shade), Boolean(shadeByDay), `${name}: a shade of its own only where the day has one`);
            if (shade) assert.ok(bright(shade) < bright(shadeByDay), `${name} shade`);
            assert.deepEqual(pictures, same, `${name}: the same pictures`);
            assert.equal(theme.look.cap, byDay, 'the theme of the day is not written into');
            assert.match(cap.join(''), /^(#[0-9a-f]{6}){2}$/);
        }
    }
});

test('a game with quick eyes has a lighter night, and the same day and dusk', async () => {
    const { forQuickEyes } = await import('../src/games/hour-colour.js');
    assert.equal(forQuickEyes(null, 'day'), null);
    assert.equal(forQuickEyes(LIGHTS.dusk.place, 'dusk'), LIGHTS.dusk.place);
    const night = forQuickEyes(LIGHTS.night.place, 'night');
    night.slice(0, 3).forEach((part, i) => assert.ok(part > LIGHTS.night.place[i] && part < 1, `part ${i}`));
    assert.equal(night[3], LIGHTS.night.place[3], 'as faded as any night');
    forQuickEyes(NIGHTS.lava, 'night').slice(0, 3).forEach((part, i) => assert.ok(part >= NIGHTS.lava[i] && part <= Math.max(0.85, NIGHTS.lava[i]), `lava ${i}: a night that glows is hardly lifted`));
    for (const own of Object.values(NIGHTS)) forQuickEyes(own, 'night').slice(0, 3).forEach((part) => assert.ok(part <= 0.85, 'never near the day'));
});

test('every land of the three games that show the home of a dragon is a meeting place, so it has the light of that place', async () => {
    const { PLACES } = await import('../src/data/meetings.js');
    const { RACE_LANDS } = await import('../src/data/raceLands.js');
    const builder = await import('../src/games/builder/themes.js'), ride = await import('../src/games/ride/themes.js');
    for (const land of [...Object.keys(RACE_LANDS), ...Object.keys(THEMES), 'no such kind'].map((kind) => [builder.placeOf(kind), ride.placeOf(kind)]).flat()) assert.ok(PLACES[land], land);
    for (const [kind, land] of Object.entries(RACE_LANDS)) assert.ok(PLACES[land.place ?? kind], `${kind}: a land of the flight`);
    assert.equal(ride.placeOf('ice'), 'ice');
    assert.equal(builder.placeOf('no such kind'), 'meadow');
    for (const place of [RACE_LANDS.forest.place, builder.placeOf('forest')]) assert.equal(place, 'meadow', 'an open valley does not take the light night of the dark wood');
});
