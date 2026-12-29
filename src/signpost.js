// The way out of a game or a place is a wooden arrow that hangs in the upper left corner, the same everywhere.
import { artPath } from './art.js';
import { LIGHTS } from './data/light.js';

/** The sign with the name of a place or a dragon, in the middle of `.top-signs`, and what one has there beside it: one board, not several. -> { node, name: its heading, stars: of them (hidden while empty) } */
export function titleSign(text) {
    const node = document.createElement('div'), name = document.createElement('h2'), stars = document.createElement('p');
    node.className = 'hanging-sign sign-board';
    name.className = 'sign-name';
    name.textContent = text;
    stars.className = 'sign-stars';
    node.append(name, stars);
    return { node, name, stars };
}

/** A line of two parts for a sign: too long for the board it goes on in a second row, and only between the two. */
export const signLine = (one, other) => [one, other].map((part) => part.replaceAll(' ', '\u00a0')).join('\u00a0· ');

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
