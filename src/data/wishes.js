// What a dragon says in its wish bubbles. Dragons ask because they enjoy it, never as a duty.
// A game without a line of its own is wished for by its name.
export const WISH_LINES = {
    berry: 'Eine Beere, bitte!',
    task: 'Eine Aufgabe, ja?',
    adventure: 'Auf ins Abenteuer!',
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
};

/** wish: { kind, id? } as in base/wishes.js; name: what the game is called */
export const wishLine = ({ kind, id, name }) => WISH_LINES[id ?? kind] ?? name;
