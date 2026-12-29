// The picture a task asks about ("Was ist das?"): under the words in a dragon's bubble, and in the exercise book. Such a task is only drawn for a picture that has been
// fetched already (`isThere` goes to newTask as `shown`): without it there is nothing to ask, and the child gets another task.
import './task-picture.css';
import { artPath } from '../art.js';
import { shuffled } from '../tasks/chance.js';

const SOME = 12; // pictures that are fetched at once
const there = new Set();

export const isThere = (art) => there.has(art);

/** Fetches some of these pictures that are not there yet. -> promise, kept as soon as each of them is there or cannot be had */
export const fetchSome = (arts) => Promise.all(shuffled(Math.random, [...new Set(arts)].filter((one) => !there.has(one))).slice(0, SOME).map((art) => new Promise((done) => {
    const picture = new Image();
    picture.addEventListener('load', () => { there.add(art); done(); });
    picture.addEventListener('error', done);
    picture.src = artPath(art);
})));

export function pictureOf(art) {
    const picture = Object.assign(document.createElement('img'), { className: 'task-picture', alt: 'Bild' });
    picture.addEventListener('error', () => picture.remove());
    picture.src = artPath(art);
    return picture;
}
