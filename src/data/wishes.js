// What is written under the things a dragon would like (base/world/bubbles.js): one word or two, so that all signs are of one size; what it says about it is in its bubble.
// A game without a line of its own is wished for by its name.
import { FOODS } from './foods.js';

export const WISH_LINES = {
    berry: 'Beeren, bitte!',
    basket: 'Beeren',
    empty: 'Keine Beeren mehr',
    task: 'Aufgaben',
    adventure: 'Abenteuer',
    photo: 'Foto',
    errand: 'Einkaufen',
    other: 'Was anderes?',
    pyramid: 'Zahlen stapeln',
    compare: 'Was ist mehr?',
    lovers: 'Verliebte Zahlen',
    articles: 'Wörter sortieren',
    clock: 'Uhrenturm',
    gems: 'Steine tauschen',
    pairs: 'Paare finden',
    path: 'Zahlenweg',
    bridge: 'Buchstaben-Brücke',
    builder: 'Brücke bauen',
    sentence: 'Sätze bauen',
    ride: 'Rutschen',
    race: 'Fliegen',
    ember: 'Funken sammeln',
    story: 'Geschichte',
    gears: 'Räder drehen',
};

/** What the dragon says when the child opens the chest to propose something else. */
export const PROPOSE = 'Was möchtest du machen?';

/** wish: { kind, id?, wanted? } as in base/wishes.js; name: what the game is called; food: how many berries are in the basket, eats: what the dragon would get out of it */
export const wishLine = ({ kind, id, name, wanted, food, eats }) => (kind === 'basket' && FOODS[eats]?.many) || (WISH_LINES[kind === 'basket' && (food === 0 ? 'empty' : wanted && 'berry') || (id ?? kind)] ?? name);

/** Games a dragon can sit or lie at: one that is worn out wishes for these, not for flying or building. */
export const QUIET_GAMES = ['story', 'pairs', 'sudoku', 'lovers', 'compare', 'articles', 'sentence', 'pyramid', 'trio', 'gems', 'clock', 'kitchen'];
