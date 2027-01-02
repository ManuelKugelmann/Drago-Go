import test from 'node:test';
import assert from 'node:assert/strict';
import { LIGHTS } from '../src/data/light.js';
import { floorPoint, footSnow, groundPoint, vistaPoint, isWinter, roofSnow, snowPoint, strawPoint, whitenPoint, winterLight } from '../src/kit/winter.js';
import { FAIR, WEATHERS } from '../src/map/weather.js';

test('snow that lies makes a winter', () => {
    assert.equal(isWinter(FAIR), false);
    assert.ok(isWinter(WEATHERS.white) && isWinter(WEATHERS.snow));
});

test('snow lies on what faces up and on every upper edge, not on the side of a thing', () => {
    const green = [51, 102, 26, 255], laid = (...how) => { const points = [...green]; snowPoint(points, 0, ...how); return points; };
    assert.deepEqual(laid(0), green);
    for (const white of [laid(1), laid(0, 1)]) assert.ok(white.every((part) => part > 178 && part <= 255));
    const [r, g, b, a] = laid(0, 0, 0.45);
    assert.ok(Math.max(r, g, b) - Math.min(r, g, b) < 51 && a === 255, 'frost takes colour away');
});

test('grass and reeds are straw in winter, their cobs stay brown, and snow lies at their foot only', () => {
    const dried = (...points) => { strawPoint(points, 0); return points; };
    for (const [r, g, b, a] of [dried(120, 170, 80, 255), dried(30, 80, 50, 255)]) assert.ok(r > g && g > b && a === 255, `${r} ${g} ${b}`);
    assert.deepEqual(dried(120, 74, 46, 255), [120, 74, 46, 255]);
    const summer = [60, 120, 50, 255], autumn = [...summer], winter = dried(...summer);
    strawPoint(autumn, 0, 0.5);
    for (let c = 0; c < 3; c++) assert.ok(Math.abs(autumn[c] - (summer[c] + winter[c]) / 2) < 0.01, 'in autumn half of it');
    for (let x = 0; x <= 1; x += 0.02) assert.ok(footSnow(x, 0.8) === 0 && footSnow(x, 1) === 1, `${x}`);
});

test('far meadows turn white and keep their light and shade; sky, clouds and trunks stay', () => {
    const seen = (...points) => { whitenPoint(points, 0); return points; };
    const [light, dark] = [seen(214, 224, 130, 255), seen(74, 104, 48, 255)];
    assert.ok(light[0] > 215 && light[2] > light[0] && dark[2] > dark[0] && light[1] - dark[1] > 50);
    for (const stays of [[120, 190, 230, 255], [250, 248, 250, 255], [120, 74, 46, 255]]) assert.deepEqual(seen(...stays), stays);
});

test('seen from above, grass and the tops of stones are white; their dark sides and the water stay', () => {
    const after = (...point) => { const points = [...point, 255]; groundPoint(points, 0); return points.slice(0, 3); };
    for (const point of [[120, 165, 100], [178, 170, 158], [156, 147, 132], [172, 172, 182]]) assert.ok(Math.min(...after(...point)) > 180, `${point} -> ${after(...point)}`); // grass, a warm stone, a browner one beside it, a cool one
    for (const point of [[96, 88, 80], [95, 150, 172], [70, 115, 140]]) assert.deepEqual(after(...point), point);
});

test('a floor of moss, earth and slabs is white, whatever its colour; its gaps stay dark', () => {
    const after = (...point) => { const points = [...point, 255]; floorPoint(points, 0); return points.slice(0, 3); };
    for (const point of [[110, 120, 66], [120, 102, 84], [165, 165, 176]]) assert.ok(Math.min(...after(...point)) > 180, `${point} -> ${after(...point)}`); // moss, earth, a slab
    assert.ok(Math.max(...after(38, 40, 30)) < 60);
});

test('under a warm sky the meadow is white, and the sky keeps its light', () => {
    const after = (down, ...point) => { const points = [...point, 255]; vistaPoint(points, 0, down); return points.slice(0, 3); };
    assert.deepEqual(after(0.2, 246, 241, 218), [246, 241, 218]);
    for (const [down, ...point] of [[0.5, 190, 200, 90], [0.62, 219, 211, 138], [0.8, 246, 241, 218]]) { const [red, , blue] = after(down, ...point); assert.ok(blue >= red - 4, `${point} -> ${red}, ${blue}`); } // meadows, and nothing low down is sky
});

test('no red or pink blossom looks out of the snow, a wooden fence keeps its colour', () => {
    const seen = (...points) => { whitenPoint(points, 0); return points; };
    for (const blossom of [[203, 120, 127, 255], [144, 56, 68, 255], [210, 90, 80, 255]]) { const [red, green] = seen(...blossom); assert.ok(red - green < (blossom[0] - blossom[1]) * 0.4, blossom.join()); }
    for (const wood of [[192, 146, 104, 255], [163, 118, 82, 255]]) assert.deepEqual(seen(...wood), wood);
});

test('the day keeps its light, evening and night have their own', () => {
    assert.equal(winterLight('day'), LIGHTS.day);
    for (const time of ['dusk', 'night']) assert.ok(winterLight(time).place.length === 4 && winterLight(time).dragon && winterLight(time).place !== LIGHTS[time].place);
});

test('on a roof snow lies along the upper edge, now thicker, now thinner, and ends well above the eaves', () => {
    const ends = Array.from({ length: 100 }, (_, i) => Array.from({ length: 200 }, (_, k) => k / 1000).find((under) => roofSnow(i / 100, under) === 0));
    for (let i = 0; i < 100; i++) assert.equal(roofSnow(i / 100, 0), 1);
    assert.ok(Math.min(...ends) > 0.02 && Math.max(...ends) < 0.12 && Math.max(...ends) - Math.min(...ends) > 0.03, `${Math.min(...ends)} ${Math.max(...ends)}`);
});
