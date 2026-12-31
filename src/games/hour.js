// The light of the hour on the picture behind a game: the same as on the painted places (data/light.js). What lies on it, stones, boards and signs,
// stays as bright as it is read best. A game inside (a room, a cave, the page of a book) has its own light at every hour.
// time is everywhere 'day', 'dusk' or 'night', or a number between them (darkNow() in sunset.js); a game keeps the light it began with.
import './hour.css';
import { LIGHTS, NIGHTS } from '../data/light.js';
import { SURROUNDINGS } from '../data/surroundings.js';
import { lightOf } from '../encounter/light.js';
import { winterLight } from '../kit/winter.js';
import { blend, blendLight } from '../map/three/sunlit.js';
import { lightSigns } from '../signpost.js';

/** game: of games.js; white: snow lies on its picture (snowLies in in-snow.js), and golden light would make sand of it. -> what its picture is multiplied with, [r, g, b, faded], or null where it stays as painted. Pure. */
export const hourOf = (game, time) => blendLight(time, (name) => lightBehind(game, name));
function lightBehind({ art, inside, sky, white }, time) {
    if (!art || inside || time === 'day') return null;
    if (white) return winterLight(time).place;
    const place = art.match(/^encounter-(\w+)$/)?.[1];
    if (sky && time === 'night') return NIGHTS.white; // so much blue sky would shine
    return place ? lightOf(place, time).place : LIGHTS[time].place;
}

const EASED = 0.5; // so much of the night is taken off a dragon in a game: it is small there, and a dark one has to be found, and its face read

/** The light on a dragon that stands in that picture: [r, g, b] or [r, g, b, faded], by night brighter than at a meeting; null wherever the picture stays as painted. */
export const hourOnDragon = (game, time) => blendLight(time, (name) => lightBefore(game, name));
function lightBefore(game, time) {
    if (!lightBehind(game, time)) return null;
    const place = game.art.match(/^encounter-(\w+)$/)?.[1], light = (game.white ? winterLight(time) : place ? lightOf(place, time) : LIGHTS[time]).dragon;
    return time === 'night' ? light.map((part, i) => (i < 3 ? part + (1 - part) * EASED : part * (1 - EASED))) : light;
}

/** What that picture throws back on it: { name, much } for options.place of mountDragon, or null for a picture nobody has looked at (scripts/find-surroundings.py). Pure. */
export function placeOfGame({ art = '', inside }, time) {
    const name = art.replace(/^(deep\/|encounter-)|-behind$/g, ''), much = inside ? 1 : blend(time, (hour) => (/^encounter-/.test(art) ? lightOf(name, hour) : LIGHTS[hour]).thrown);
    return SURROUNDINGS[name] ? { name, much } : null;
}

/** The light on the scenery of a game that shows the land of a kind of dragon. place: an id of data/meetings.js. sky: so much open sky that it takes the white night. */
export const hourOfPlace = (place, time, sky = false) => hourOf({ art: `encounter-${place}`, sky }, time);

/** The same for a game that shows the land of a kind of dragon. */
export const placeOfLand = (place, time) => placeOfGame({ art: `encounter-${place}` }, time);

/** How much the sun of the hollow world shines by itself in a game's picture (`magic` in data/light.js). Pure. */
export const magicAt = (time) => blendLight(time, (name) => LIGHTS[name]).magic;

/** The light on a wall or a floor between the stones that are read: half of the way into the dark. Pure. */
export const boardLight = ([r, g, b, faded = 0]) => [...[r, g, b].map((part) => (1 + part) / 2), faded / 2];

/** Hangs the hour over the game's picture: --hour and --hour-faded for the picture, --hour-board and --hour-board-faded for a wall the stones lie in. */
export function lightGame(overlay, game, time) {
    const light = hourOf(game, time);
    if (!light) return;
    overlay.classList.add('game-hour');
    for (const [name, [r, g, b, faded = 0]] of [['--hour', light], ['--hour-board', boardLight(light)]]) {
        overlay.style.setProperty(name, `rgb(${[r, g, b].map((part) => Math.round(part * 255)).join(' ')})`);
        overlay.style.setProperty(`${name}-faded`, faded);
    }
    lightSigns(overlay, time);
}

// ---- for games that paint their own scene: the shell hands them the light as `hour` ----

const shade = ([red, green, blue]) => `rgb(${[red, green, blue].map((part) => Math.round(Math.min(1, part) * 255)).join(' ')})`;

const SOLID = 5; // times a layer is laid on itself first, twice as solid each time: a blend lets its own colour into what is half clear, so soft edges and shadows are made solid in theirs

/** A painted layer in the light of the hour: faded and multiplied once, only where something is painted. light: of hourOf; null leaves the layer as it is. */
export function inHour(layer, light) {
    if (!light) return layer;
    const copy = document.createElement('canvas'), ctx = copy.getContext('2d'), [, , , faded = 0] = light;
    copy.width = layer.width;
    copy.height = layer.height;
    ctx.drawImage(layer, 0, 0);
    for (let i = 0; i < SOLID; i++) ctx.drawImage(copy, 0, 0);
    for (const [blend, fill] of [['saturation', `rgb(128 128 128 / ${faded})`], ['multiply', shade(light)]]) {
        if (blend === 'saturation' && !faded) continue;
        ctx.globalCompositeOperation = blend;
        ctx.fillStyle = fill;
        ctx.fillRect(0, 0, copy.width, copy.height);
    }
    ctx.globalCompositeOperation = 'destination-in'; // as clear as it was
    ctx.drawImage(layer, 0, 0);
    return copy;
}
