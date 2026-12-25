import assert from 'node:assert/strict';
import { test } from 'node:test';
import { inBavaria } from '../src/map/bavaria.js';
import { dropsAt, flakesAt } from '../src/map/downpour.js';
import { LIGHTS } from '../src/data/light.js';
import { DAYLIGHT, lightOf } from '../src/map/three/daylight.js';
import { FAIR, WEATHERS, WEATHER_ADDRESS, WEATHER_POINTS, readWeather, turning, weatherAt } from '../src/map/weather.js';

const answer = (of) => WEATHER_POINTS.map((point, i) => ({ latitude: point.lat, longitude: point.lon, current: { weather_code: 1, cloud_cover: 20, wind_speed_10m: 6, snow_depth: 0, ...of?.(point, i) } }));

test('weather: everybody asks for the same points all over Bavaria, so the question tells nothing about the place', () => {
    assert.ok(WEATHER_POINTS.length > 15 && WEATHER_POINTS.length < 45);
    assert.ok(WEATHER_POINTS.every(({ lat, lon }) => inBavaria(lat, lon)));
    const { hostname, searchParams } = new URL(WEATHER_ADDRESS);
    assert.equal(hostname, 'api.open-meteo.com');
    assert.deepEqual(searchParams.get('latitude').split(',').map(Number), WEATHER_POINTS.map(({ lat }) => lat));
    assert.deepEqual(searchParams.get('longitude').split(',').map(Number), WEATHER_POINTS.map(({ lon }) => lon));
});

test('weather: a place has the weather of the nearest point, and beyond Bavaria nobody knows it', () => {
    const wet = WEATHER_POINTS[7], all = readWeather(answer((point) => (point === wet ? { weather_code: 65, cloud_cover: 100 } : {})));
    assert.equal(weatherAt(all, { lat: wet.lat + 0.05, lon: wet.lon - 0.05 }).rain, 1);
    assert.equal(weatherAt(all, WEATHER_POINTS[8]).rain, 0);
    assert.equal(weatherAt(all, { lat: 53.5, lon: 10 }), null);
    assert.equal(weatherAt(null, wet), null);
    // one point without an answer: the next one tells
    assert.ok(weatherAt(readWeather(answer((point) => (point === wet ? { weather_code: null } : {}))), wet));
});

test('weather: an answer that is none says nothing, and strange numbers do no harm', () => {
    for (const none of [null, {}, { error: true }, [], answer().slice(1)]) assert.equal(readWeather(none), null);
    for (const one of readWeather(answer(() => ({ weather_code: 3, cloud_cover: null, wind_speed_10m: 900, snow_depth: -1 })))) assert.ok(Object.values(one).every((value) => value >= 0 && value <= 1));
    const by = (code, more) => readWeather(answer(() => ({ weather_code: code, ...more })))[0];
    assert.ok(by(45).fog === 1 && by(45).rain === 0);
    assert.ok(by(75).snow === 1 && by(75).rain === 0 && by(75).clouds > 0.8);
    assert.ok(by(95).rain > 0.5, 'a thunderstorm is rain');
    assert.equal(by(0, { snow_depth: 0.2 }).white, 1);
});

test('weather: it turns slowly and arrives', () => {
    let now = FAIR, steps = 0;
    for (; now !== WEATHERS.rain && steps < 300; steps++) now = turning(now, WEATHERS.rain, 0.06);
    assert.ok(steps > 20 && steps < 120);
});

test('light: friendly weather leaves the day as it is, and no weather is dark', () => {
    for (const time of Object.keys(DAYLIGHT)) {
        const fair = lightOf(time, FAIR);
        for (const key of ['light', 'haze', 'mist', 'sky', 'glow']) assert.deepEqual(fair[key], DAYLIGHT[time][key]);
        assert.deepEqual(fair.weather, [1, 0.25, 0, 0]);
        for (const weather of Object.values(WEATHERS)) {
            const { light, haze } = lightOf(time, weather);
            const bright = (color) => color[0] + color[1] + color[2];
            assert.ok(bright(light) > 0.85 * bright(DAYLIGHT[time].light) && bright(haze) > 0.85 * bright(DAYLIGHT[time].haze));
        }
    }
});

test('light: evening and night on the map are those of the painted places, a little lighter', () => {
    const tint = (color) => color.map((part) => part / Math.max(...color)), bright = ([red, green, blue]) => 0.3 * red + 0.59 * green + 0.11 * blue;
    for (const time of ['day', 'dusk', 'night']) {
        const [red, green, blue, faded] = LIGHTS[time].place, painted = [red, green, blue], { light, faded: here } = DAYLIGHT[time];
        tint(light).forEach((part, i) => assert.ok(Math.abs(part - tint(painted)[i]) < 0.08, `${time} ${i}`));
        assert.ok(Math.abs(here - faded) < 0.08);
        assert.ok(bright(light) >= bright(painted) - 0.01 && bright(light) < bright(painted) + 0.12, time);
    }
});

test('light: snow stays white in the evening, and is no lighter at night for it', () => {
    const yellow = ([red, , blue]) => red - blue, snowy = yellow(lightOf('dusk', WEATHERS.snow).light);
    assert.ok(snowy < 0.5 * yellow(DAYLIGHT.dusk.light) && snowy < yellow(lightOf('dusk', { ...WEATHERS.snow, white: 0 }).light));
    const night = lightOf('night', WEATHERS.snow).light;
    assert.ok(night[2] <= DAYLIGHT.night.light[2]);
});

test('downpour: drops and flakes stay on the page, more of them the harder it falls, and never too many', () => {
    assert.deepEqual([dropsAt(0, 0.5, 3, 360, 780), flakesAt(0, 0.5, 3, 360, 780)], [[], []]);
    const [few, many] = [dropsAt(0.3, 0.5, 3, 360, 780), dropsAt(1, 0.5, 3, 360, 780)];
    assert.ok(few.length > 0 && few.length < many.length);
    assert.ok(dropsAt(1, 1, 9, 2560, 1440).length / 4 <= 340 && flakesAt(1, 1, 9, 2560, 1440).length / 3 <= 220);
    for (let i = 0; i < many.length; i += 4) assert.ok(many[i + 3] > many[i + 1] && many[i + 1] > -40 && many[i + 1] < 780);
    const [one, next] = [dropsAt(1, 0, 3, 360, 780), dropsAt(1, 0, 3.02, 360, 780)];
    assert.ok(one.filter((y, i) => i % 4 === 1 && next[i] > y).length > one.length / 4 * 0.9, 'they fall');
});
