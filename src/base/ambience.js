// The small life of the home: the time of day, and rest while nobody looks.
import { LIGHTS } from '../data/light.js';
import { daytime } from '../map/life.js';

/** 'day', 'dusk' or 'night', right now. */
export const timeOfDay = () => daytime(new Date().getHours());

/** The light of the hour as a colour for the style sheets, to multiply a painted place with. */
export const hourColour = (time) => `rgb(${LIGHTS[time].place.slice(0, 3).map((part) => Math.round(part * 255)).join(' ')})`;

/** Shows the time of day on the home: the rock in front darkens with the world behind it, the lanterns carry the light. */
export function showTime(screen, time) {
    screen.style.setProperty('--hour', hourColour(time));
    screen.classList.toggle('base-dusk', time === 'dusk');
    screen.classList.toggle('base-night', time === 'night');
}

/** Nothing moves while the page is not looked at; `back` runs when it is looked at again. -> stop() */
export function restWhenHidden(screen, back) {
    const rest = () => {
        screen.classList.toggle('base-resting', document.hidden);
        if (!document.hidden) back();
    };
    document.addEventListener('visibilitychange', rest);
    return () => document.removeEventListener('visibilitychange', rest);
}
