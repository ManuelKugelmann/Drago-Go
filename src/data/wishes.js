// What a dragon says in its wish bubbles. Dragons ask because they enjoy it, never as a duty.
// A game without a line of its own is wished for by its name.
import { FOODS } from './foods.js';

export const WISH_LINES = {
    berry: 'Eine Beere, bitte!',
    basket: 'Beeren',
    empty: 'Keine Beeren mehr',
    task: 'Eine Aufgabe, ja?',
    adventure: 'Auf ins Abenteuer!',
    photo: 'Mach ein Foto!',
    other: 'Was anderes?',
    pyramid: 'Zahlen stapeln!',
    compare: 'Was ist mehr?',
    lovers: 'Verliebte Zahlen!',
    articles: 'Wörter sortieren!',
    clock: 'Zum Uhrenturm!',
    gems: 'Steine tauschen!',
    pairs: 'Paare finden!',
    path: 'Den Zahlenweg gehen!',
    bridge: 'Buchstaben-Brücke!',
    builder: 'Eine Brücke bauen!',
    sentence: 'Sätze bauen!',
    ride: 'Rutschen!',
    race: 'Eine Runde fliegen!',
    ember: 'Funken sammeln!',
    story: 'Eine Geschichte!',
    gears: 'Räder drehen!',
};

/** What the dragon says when the child opens the chest to propose something else. */
export const PROPOSE = 'Was möchtest du machen?';

/** wish: { kind, id?, wanted? } as in base/wishes.js; name: what the game is called; food: how many berries are in the basket, eats: what the dragon would get out of it */
export const wishLine = ({ kind, id, name, wanted, food, eats }) => (kind === 'basket' && FOODS[eats]?.many) || (WISH_LINES[kind === 'basket' && (food === 0 ? 'empty' : wanted && 'berry') || (id ?? kind)] ?? name);
