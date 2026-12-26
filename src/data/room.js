// "Zimmer aufräumen" (src/ar/room): the child's own room, tidied together with a dragon. What can lie about, and the words of the screen.
// The child marks the things itself; nothing looks at the picture, and there is no word for "still messy" on purpose: it cannot be known.
/** picture: in public/art. many: as it is said; noun: one of them with its article; en, it: the word in the other languages. */
export const ROOM_KINDS = [
    { id: 'books', picture: 'things/room-books', many: 'Bücher', noun: ['das', 'Buch'], en: 'books', it: 'libri' },
    { id: 'teddy', picture: 'things/room-teddy', many: 'Kuscheltiere', noun: ['der', 'Teddy'], en: 'soft toys', it: 'peluche' },
    { id: 'bricks', picture: 'things/room-bricks', many: 'Bausteine', noun: ['der', 'Baustein'], en: 'bricks', it: 'mattoncini' },
    { id: 'clothes', picture: 'things/room-clothes', many: 'Anziehsachen', noun: ['die', 'Socke'], en: 'clothes', it: 'vestiti' },
    { id: 'pens', picture: 'things/room-pens', many: 'Stifte', noun: ['der', 'Stift'], en: 'pencils', it: 'matite' },
];

/** So many things are marked for one go: a room is tidied in small steps. */
export const LEAST = 3, MOST = 12;
const among = (many) => (many.endsWith('n') ? many : `${many}n`); // "von 8 Büchern"

/** Which sums the plan asks, by grade (src/ar/room/rules.js). each: so many things are carried at a time. */
export const ROOM_BY_GRADE = [
    { from: 1, each: [2], sums: ['left', 'trips'] },
    { from: 2, each: [2, 3], sums: ['left', 'trips'] },
    { from: 3, each: [2, 3, 4], sums: ['trips', 'steps'], steps: [6, 7, 8, 9, 12] },
    { from: 5, each: [2, 3, 4], sums: ['trips', 'fraction'] },
    { from: 6, each: [2, 3, 4], sums: ['trips', 'percent'] },
];

export const ROOM_TEXT = {
    title: 'Zimmer',
    open: 'Aufräumen',
    hello: 'Wollen wir zusammen dein Zimmer aufräumen?',
    camera: 'Mit Foto', bare: 'Ohne Foto',
    ask: 'Frag zuerst einen Erwachsenen! Das Foto siehst nur du. Es wird nicht gespeichert.',
    asked: 'Ja, gefragt!',
    aim: 'Stell dich in die Tür. Ist alles drauf?',
    aimAgain: 'Stell dich wieder in die Tür, wie vorhin.',
    shoot: 'Foto!',
    denied: 'Die Kamera ist nicht erlaubt. Das geht auch ohne!',
    missing: 'Die Kamera geht gerade nicht. Das geht auch ohne!',
    first: 'Womit fangen wir an?',
    guess: (many) => `Schätz mal: Wie viele ${many} liegen herum?`,
    about: (number) => `etwa ${number}`,
    mark: (many) => `Tipp alle ${many} an!`,
    most: `${MOST} auf einmal sind genug.`,
    count: (many) => `Zähl nach: Wie viele ${many} liegen herum?`,
    all: 'Das sind alle',
    counted: (count, many, good) => `${count} ${many}! ${good ? 'Gut geschätzt.' : 'Hättest du das gedacht?'}`,
    left: ({ many, count, gone }) => `${count} ${many}. ${gone} sind schon weg. Wie viele liegen noch da?`,
    trips: ({ many, count, each }) => `${count} ${many}. Du trägst immer ${each}. Wie oft gehst du?`,
    steps: ({ trips, steps }) => `Hin und zurück sind es ${steps} Schritte. Wie viele Schritte sind ${trips} Wege?`,
    fraction: ({ many, count, each }) => `${each} von ${count} ${among(many)} trägst du zuerst weg. Welcher Teil ist das?`,
    percent: ({ many, count, each }) => `${each} von ${count} ${among(many)} trägst du zuerst weg. Wie viel Prozent sind das ungefähr?`,
    article: 'Der, die oder das?',
    word: { english: 'Wie heißt das auf Englisch?', italian: 'Wie heißt das auf Italienisch?' },
    again: 'Hm, schau nochmal!',
    yes: ['Genau!', 'Stimmt!', 'Richtig!'],
    go: ({ trips }) => `${trips} Wege. Leg das Handy hin und los! Was weg ist, tippst du an.`,
    trip: (done, trips) => `Weg ${done} geschafft. Noch ${trips - done}!`,
    rest: (left) => `Noch ${left}!`,
    done: (count, many) => `Du hast ${count} ${many} weggeräumt!`,
    after: 'Foto nachher', more: 'Noch etwas', stop: 'Fertig',
    wipe: 'Schieb hin und her: So war es, so ist es jetzt.',
    before: 'Vorher', now: 'Nachher',
};
