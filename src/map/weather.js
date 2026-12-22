// The weather over the map is the real one. The weather service is always asked for the same points all over Bavaria, whoever plays
// and wherever that is; the device itself picks the nearest one. So nobody learns from it where a child is. Pure.
import { inBavaria } from './bavaria.js';
import { distanceMeters } from './geo.js';

/** The points: a net over Bavaria, about 55 km from one to the next. */
const NET = { lat: [47.5, 50.5, 0.5], lon: [9.25, 13.75, 0.75] };
const steps = ([from, to, by]) => Array.from({ length: Math.round((to - from) / by) + 1 }, (_, i) => from + i * by);
export const WEATHER_POINTS = steps(NET.lat).flatMap((lat) => steps(NET.lon).map((lon) => ({ lat, lon }))).filter(({ lat, lon }) => inBavaria(lat, lon));

const list = (part) => WEATHER_POINTS.map((point) => point[part]).join(',');
export const WEATHER_ADDRESS = `https://api.open-meteo.com/v1/forecast?latitude=${list('lat')}&longitude=${list('lon')}&current=weather_code,cloud_cover,wind_speed_10m,snow_depth&timezone=GMT`;

// How the weather looks, every number 0–1. clouds: how much of the sky they cover; white: snow that lies on the ground.
/** Friendly weather: where nobody knows better. */
export const FAIR = { clouds: 0.25, fog: 0, rain: 0, snow: 0, wind: 0.2, white: 0 };
/** For developing: ?weather=rain */
export const WEATHERS = {
    fair: FAIR,
    grey: { ...FAIR, clouds: 1 },
    fog: { ...FAIR, clouds: 1, fog: 1, wind: 0 },
    rain: { ...FAIR, clouds: 1, fog: 0.25, rain: 0.8, wind: 0.5 },
    snow: { ...FAIR, clouds: 1, fog: 0.3, snow: 0.8, white: 1 },
    white: { ...FAIR, clouds: 0.1, white: 1 }
};

/** What falls, by the number of the service (WMO 4677). A thunderstorm is rain: no flashes, nothing that frightens. */
const RAIN = { 51: 0.25, 53: 0.35, 55: 0.45, 56: 0.25, 57: 0.4, 61: 0.45, 63: 0.7, 65: 1, 66: 0.45, 67: 0.8, 80: 0.45, 81: 0.7, 82: 1, 95: 0.9, 96: 0.9, 97: 1, 99: 1 };
const SNOW = { 71: 0.4, 73: 0.7, 75: 1, 77: 0.3, 85: 0.5, 86: 1 };
const FOG = { 45: 1, 48: 1 };
/** Storm, in km/h, and snow so deep, in metres, that all is white. */
const STORM_KMH = 60, ALL_WHITE_M = 0.06;

const share = (value) => Math.min(1, Math.max(0, Number.isFinite(value) ? value : 0));
const looks = ({ weather_code: code, cloud_cover: cover, wind_speed_10m: wind, snow_depth: deep }) => {
    const rain = RAIN[code] ?? 0, snow = SNOW[code] ?? 0;
    return { clouds: Math.max(share(cover / 100), rain || snow ? 0.85 : 0, FOG[code] ?? 0), fog: FOG[code] ?? 0.3 * Math.max(rain, snow), rain, snow, wind: share(wind / STORM_KMH), white: share(deep / ALL_WHITE_M) };
};

/** The answer of the service. -> the weather at every point, null for one without an answer; null when it is no answer at all */
export function readWeather(answer) {
    if (!Array.isArray(answer) || answer.length !== WEATHER_POINTS.length) return null;
    return answer.map((one) => (Number.isFinite(one?.current?.weather_code) ? looks(one.current) : null));
}

/** The weather at a place: that of the nearest point. all: from readWeather(). -> null where nobody knows it */
export function weatherAt(all, place) {
    if (!all || !inBavaria(place.lat, place.lon)) return null;
    let best = null, least = Infinity;
    WEATHER_POINTS.forEach((point, i) => { const away = distanceMeters(point, place); if (all[i] && away < least) { least = away; best = all[i]; } });
    return best;
}

/** The weather turns slowly: from one a share of the way to the other; the other itself when it is as good as there. */
export function turning(from, to, part) {
    if (Object.keys(to).every((key) => Math.abs(to[key] - from[key]) < 0.01)) return to;
    return Object.fromEntries(Object.keys(to).map((key) => [key, from[key] + (to[key] - from[key]) * part]));
}
