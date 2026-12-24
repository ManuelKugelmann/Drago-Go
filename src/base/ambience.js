// The small life of the home: the time of day, and rest while nobody looks.
import { daytime } from '../map/life.js';

/** 'day', 'dusk' or 'night', right now. */
export const timeOfDay = () => daytime(new Date().getHours());

/** Shows the time of day on the home: the sky darkens, the lanterns carry the light. */
export function showTime(screen, time) {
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
