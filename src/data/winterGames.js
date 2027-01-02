// What is white in the land of the ice dragons, in the games that paint their own place. By id of games.js: always, or only in an upright or a wide window:
// { name of the property without --: [picture, how snow lies on it (games/in-snow.js)], or null: it is not there in winter }
import { FORK_MEADOW } from './forkMeadow.js';

const WALL = { top: ['wall/top', 'cap'], grass: ['wall/foot', 'straw'] };

const STEPS = Object.fromEntries([1, 2, 3, 4, 5].map((n) => [`step-${n}`, [`boards/step-${n}`, 'swept']]));

export const WINTER_GAMES = {
    path: { always: { ...STEPS, goal: ['boards/step-goal', 'far'] } }, // the pond behind the stones: games/place.js
    lovers: { always: { 'wall-top': ['boards/garden-wall-top', 'cap'] } }, // the town behind the wall: games/place.js
    bridge: { always: { far: ['bridge/far', 'vista'], 'rock-left': ['bridge/left', 'thing'], 'rock-right': ['bridge/right', 'thing'] } },
    pyramid: { always: WALL, upright: { 'place-upright': ['deep/field-behind', 'land'], 'place-near': ['deep/field-near', 'land'] }, across: { 'place-across': ['deep/field-wide-behind', 'land'] } },
    sentence: { always: { ...WALL, board: ['sort/word', 'thing'] }, upright: { 'place-upright': ['deep/mountain-behind', 'land'] }, across: { 'place-across': ['deep/mountain-wide-behind', 'land'] } },
    articles: { always: { sign: ['sort/sign', 'thing'], board: ['sort/word', 'thing'] }, upright: { 'upright-art': [FORK_MEADOW.upright.art, 'far'] }, across: { 'across-art': [FORK_MEADOW.across.art, 'far'] } },
};
