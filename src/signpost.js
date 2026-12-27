// The way out of a game or a place is a wooden arrow that hangs in the upper left corner, the same everywhere.
import { artPath } from './art.js';
import { LIGHTS } from './data/light.js';

/** The signs of a screen hang in the light of the hour. time: of daytime() in map/life.js */
export const lightSigns = (screen, time) => screen.style.setProperty('--light', LIGHTS[time].signs);

/** Turns the button into the sign. It has the sign's size at once, so nothing beside it moves later; until the picture is there, or without it, its word stays. */
export function asSignpost(button) {
    button.classList.add('way-sign');
    const picture = new Image();
    picture.alt = '';
    picture.onload = () => {
        button.setAttribute('aria-label', button.textContent);
        button.classList.add('painted');
        button.replaceChildren(picture);
    };
    picture.src = artPath('school/way-out');
}
