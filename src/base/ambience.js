// The small life of the home: the time of day, and rest while nobody looks.
import { LIGHTS } from '../data/light.js';
import { blendLight, nameOf } from '../map/three/sunlit.js';

/** The light of the hour as a colour for the style sheets, to multiply a painted place with. dark: of darkNow() in sunset.js, or a name */
export const hourColour = (dark) => `rgb(${blendLight(dark, (name) => LIGHTS[name].place).slice(0, 3).map((part) => Math.round(part * 255)).join(' ')})`;

/** Shows the time of day on the home: the rock in front darkens with the world behind it, the lanterns carry the light. */
export function showTime(screen, dark) {
    const time = nameOf(dark);
    screen.style.setProperty('--hour', hourColour(dark));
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
