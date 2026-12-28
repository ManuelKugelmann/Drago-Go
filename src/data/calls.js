// What a dragon calls out when it would like something (needs of data/condition.js): short, in its own words, never a reproach.
export const CALLS = {
    food: ['Ich hab Hunger!', 'Hast du eine Beere?'],
    learning: ['Lernst du mit mir?', 'Ich will was Neues wissen!'],
    energy: ['Liest du mir etwas vor?', 'Uaaah … Noch eine Geschichte?'],
    play: ['Spielst du mit mir?', 'Lust auf ein Spiel?'],
    explore: ['Gehen wir auf Abenteuer?', 'Zeigst du mir die Welt?'],
    home: ['Hier wohne ich! Kommst du?'], // the first friend, until the child has been with it for the first time (map/map.js)
    egg: ['Komm, da liegt ein Ei!', 'Das Ei braucht Glut!'], // no need of its own either: an egg waits in the nests (care/egg.js)
    ripe: ['Auf dem Acker ist was reif!', 'Kommst du mit ernten?'], // no need of its own: a bed of the farm (farm/visit.js)
    shop: ['Der Vorrat ist fast leer!', 'Gehen wir einkaufen?'], // nor this: somebody is hungry and what it eats is not in the basket (errand/errand.js)
};

/** Seconds: when the first one calls, how long its words stay, and how long it is quiet after them. */
export const AT_PORTAL = { first: 8, stays: 9, apart: 40 };
export const IN_HOLLOW = { first: 6, stays: 8, apart: 12 };
