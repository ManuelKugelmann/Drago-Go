// What is white while snow lies outside, in the games that paint their own place. By id of games.js: always, or only in an upright or a wide window:
// { name of the property without --: [picture, how snow lies on it (games/in-snow.js)], or null: it is not there in winter }
import { FORK_MEADOW } from './forkMeadow.js';

const WALL = { top: ['wall/top', 'cap'], grass: ['wall/foot', 'straw'] };

export const WINTER_GAMES = {
    pyramid: { always: WALL, upright: { 'place-upright': ['deep/field-behind', 'land'], 'place-near': ['deep/field-near', 'land'] }, across: { 'place-across': ['deep/field-wide-behind', 'land'] } },
    sentence: { always: { ...WALL, board: ['sort/word', 'thing'] }, upright: { 'place-upright': ['deep/mountain-behind', 'land'] }, across: { 'place-across': ['deep/mountain-wide-behind', 'land'] } },
    articles: { always: { sign: ['sort/sign', 'thing'], board: ['sort/word', 'thing'], near: null }, upright: { 'upright-art': [FORK_MEADOW.upright.art, 'far'] }, across: { 'across-art': [FORK_MEADOW.across.art, 'far'] } }, // near: flowers
};
