// The way out of a game or a place is a wooden arrow that hangs beside the name of the place, the same everywhere.
import { artPath } from './art.js';
import { LIGHTS } from './data/light.js';

/** The signs of a screen hang in the light of the hour. time: of daytime() in map/life.js */
export const lightSigns = (screen, time) => screen.style.setProperty('--light', LIGHTS[time].signs);

/** Turns the button into the sign. stands: it has a post and stands on the ground, else it hangs. It has the sign's size at once, so nothing beside it moves later; until the picture is there, or without it, its word stays. */
export function asSignpost(button, { stands = false } = {}) {
    button.classList.add('way-sign');
    button.classList.toggle('stands', stands);
    const picture = new Image();
    picture.alt = '';
    picture.onload = () => {
        button.setAttribute('aria-label', button.textContent);
        button.classList.add('painted');
        button.replaceChildren(picture);
    };
    picture.src = artPath(stands ? 'sprites/signpost' : 'school/way-out');
}
