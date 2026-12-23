// The way out of a game or a place is the wooden sign that stands in the home, the same everywhere.
import { artPath } from './art.js';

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
    picture.src = artPath('sprites/signpost');
}
