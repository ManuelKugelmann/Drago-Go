// The light of the hour on the picture behind a game: the same as on the painted places (data/light.js). What lies on it, stones, boards and signs,
// stays as bright as it is read best. A game inside (a room, a cave, the page of a book) has its own light at every hour.
import './hour.css';
import { LIGHTS, NIGHTS } from '../data/light.js';
import { lightOf } from '../encounter/light.js';
import { lightSigns } from '../signpost.js';

/** game: of games.js. time: 'day', 'dusk' or 'night'. -> what its picture is multiplied with, [r, g, b, faded], or null where it stays as painted. Pure. */
export function hourOf({ art, inside, sky }, time) {
    if (!art || inside || time === 'day') return null;
    const place = art.match(/^encounter-(\w+)$/)?.[1];
    if (sky && time === 'night') return NIGHTS.white; // so much blue sky would shine
    return place ? lightOf(place, time).place : LIGHTS[time].place;
}

/** Hangs the hour over the game's picture. */
export function lightGame(overlay, game, time) {
    const light = hourOf(game, time);
    if (!light) return;
    const [r, g, b, faded = 0] = light;
    overlay.classList.add('game-hour');
    overlay.style.setProperty('--hour', `rgb(${[r, g, b].map((part) => Math.round(part * 255)).join(' ')})`);
    overlay.style.setProperty('--hour-faded', faded);
    lightSigns(overlay, time);
}
