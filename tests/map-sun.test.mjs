import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { hillshade } from '../src/map/three/hillshade.js';
import { LIGHT, aimLight, shade } from '../src/map/three/light.js';
import { shadowWay, shadowsOf } from '../src/map/three/shadows.js';
import { lightAt, sunAt } from '../src/map/three/sun.js';

const MUNICH = [48.137, 11.575], USUAL = [...LIGHT];
afterEach(() => aimLight(USUAL));

test('the sun stands where the almanac has it', () => {
    // noon of the sun in Munich: 90 - latitude + the tilt of the earth; it is due south then
    const summer = sunAt(Date.UTC(2026, 5, 21, 11, 15), ...MUNICH), winter = sunAt(Date.UTC(2026, 11, 21, 11, 12), ...MUNICH);
    assert.ok(Math.abs(summer.height - 65.3) < 0.2 && Math.abs(summer.azimuth - 180) < 3, JSON.stringify(summer));
    assert.ok(Math.abs(winter.height - 18.4) < 0.2 && Math.abs(winter.azimuth - 180) < 2, JSON.stringify(winter));
    // at the equinox it rises in the east and sets in the west, everywhere
    const dawn = sunAt(Date.UTC(2026, 2, 20, 5, 20), ...MUNICH), evening = sunAt(Date.UTC(2026, 2, 20, 17, 25), ...MUNICH);
    assert.ok(Math.abs(dawn.height) < 1.5 && Math.abs(dawn.azimuth - 90) < 2, JSON.stringify(dawn));
    assert.ok(Math.abs(evening.height) < 1.5 && Math.abs(evening.azimuth - 270) < 2, JSON.stringify(evening));
});

test('the light of the map goes with the sun, but is never so low that streets lie in the dark; by night it is the moon', () => {
    for (let hour = 0; hour < 24; hour++) for (const month of [0, 5, 9]) {
        const light = lightAt(Date.UTC(2026, month, 15, hour), ...MUNICH);
        assert.ok(Math.abs(Math.hypot(...light) - 1) < 1e-9 && light[2] > 0.52 && light[2] < 0.87, `${month}/${hour}: ${light}`);
    }
    assert.ok(lightAt(Date.UTC(2026, 5, 15, 6), ...MUNICH)[0] > 0.4, 'from the east in the morning');
    assert.ok(lightAt(Date.UTC(2026, 5, 15, 17), ...MUNICH)[0] < -0.4, 'from the west in the evening');
});

test('walls, shadows and hills all take the light from where it is aimed', () => {
    const house = { rings: [[[0, 0], [10, 0], [10, 10], [0, 10], [0, 0]]], height: 10, base: 0 };
    const slope = Float32Array.from({ length: 81 }, (_, i) => (i % 9) * 2); // rises to the east
    aimLight([0.6, 0, 0.8]);
    assert.ok(shade(1, 0, 0) > shade(-1, 0, 0) && shadowWay()[0] < 0);
    assert.ok(Math.min(...shadowsOf([house]).points.filter((_, i) => i % 2 === 0)) < -4, 'the shadow lies in the west');
    const morning = hillshade(slope, 9, 2, 0.2, 1)[2 * 40];
    aimLight([-0.6, 0, 0.8]);
    assert.ok(shade(1, 0, 0) < shade(-1, 0, 0) && shadowWay()[0] > 0);
    assert.ok(hillshade(slope, 9, 2, 0.2, 1)[2 * 40] > morning + 60, 'the slope that rises to the east faces the evening sun');
});
