// Content for the English tasks from grade 5 on, written for this game (nothing taken from a book
// or a site). The first words are in src/data/words.js.

// More words, by kind, so the wrong choices are words of the same kind.
export const MORE_WORDS = [
    [
        { de: 'Frühstück', en: 'breakfast' },
        { de: 'Wetter', en: 'weather' },
        { de: 'Küche', en: 'kitchen' },
        { de: 'Schlafzimmer', en: 'bedroom' },
        { de: 'Nachbar', en: 'neighbour' },
        { de: 'Geburtstag', en: 'birthday' },
        { de: 'Ferien', en: 'holidays' },
        { de: 'Hausaufgaben', en: 'homework' },
        { de: 'Bahnhof', en: 'station' },
        { de: 'Flughafen', en: 'airport' },
        { de: 'Krankenhaus', en: 'hospital' },
        { de: 'Wochenende', en: 'weekend' },
        { de: 'Jahreszeit', en: 'season' },
        { de: 'Schmetterling', en: 'butterfly' },
        { de: 'Geschenk', en: 'present' },
        { de: 'Brücke', en: 'bridge' },
        { de: 'Geheimnis', en: 'secret' },
        { de: 'Abenteuer', en: 'adventure' },
        { de: 'Gemüse', en: 'vegetables' },
        { de: 'Rucksack', en: 'backpack' },
    ],
    [
        { de: 'gefährlich', en: 'dangerous' },
        { de: 'langweilig', en: 'boring' },
        { de: 'berühmt', en: 'famous' },
        { de: 'hungrig', en: 'hungry' },
        { de: 'durstig', en: 'thirsty' },
        { de: 'lustig', en: 'funny' },
    ],
    [
        { de: 'vergessen', en: 'forget' },
        { de: 'gewinnen', en: 'win' },
        { de: 'verlieren', en: 'lose' },
        { de: 'erklären', en: 'explain' },
        { de: 'bauen', en: 'build' },
        { de: 'kaufen', en: 'buy' },
    ],
];

// Grammar: a sentence with a gap; the fitting word first, then two that do not fit.
// `from` is the school grade from which the sentence is asked.
export const GRAMMAR_GAPS = [
    { from: 5, text: 'She ___ to school every day.', forms: ['goes', 'go', 'going'] },
    { from: 5, text: 'They ___ football on Mondays.', forms: ['play', 'plays', 'playing'] },
    { from: 5, text: 'I ___ ten years old.', forms: ['am', 'is', 'are'] },
    { from: 5, text: 'We ___ in the garden.', forms: ['are', 'is', 'am'] },
    { from: 5, text: 'He ___ got a dog.', forms: ['has', 'have', 'is'] },
    { from: 5, text: 'There are three ___ on the table.', forms: ['books', 'book', 'bookes'] },
    { from: 5, text: 'Look! The dragon ___ flying.', forms: ['is', 'are', 'am'] },
    { from: 5, text: '___ you like apples?', forms: ['Do', 'Does', 'Are'] },
    { from: 5, text: 'My sister ___ like spiders.', forms: ['doesn’t', 'don’t', 'isn’t'] },
    { from: 5, text: 'Two ___ are in the box.', forms: ['mice', 'mouses', 'mouse'] },
    { from: 5, text: 'Yesterday we ___ football.', forms: ['played', 'play', 'plays'] },
    { from: 5, text: 'Last week she ___ to London.', forms: ['went', 'goed', 'goes'] },
    { from: 5, text: 'We ___ a film yesterday.', forms: ['saw', 'seed', 'see'] },
    { from: 5, text: 'Did you ___ the dragon?', forms: ['see', 'saw', 'seen'] },
    { from: 6, text: 'A dragon is ___ than a dog.', forms: ['bigger', 'big', 'biggest'] },
    { from: 6, text: 'This is the ___ day of my life.', forms: ['best', 'goodest', 'better'] },
    { from: 6, text: 'Tomorrow I am ___ to visit my grandma.', forms: ['going', 'go', 'went'] },
    { from: 6, text: 'I have never ___ a dragon.', forms: ['seen', 'saw', 'see'] },
    { from: 6, text: 'She has already ___ her homework.', forms: ['done', 'did', 'do'] },
    { from: 6, text: 'If it rains, we ___ stay at home.', forms: ['will', 'did', 'are'] },
    { from: 6, text: 'He has lived here ___ 2020.', forms: ['since', 'for', 'ago'] },
    { from: 6, text: 'This book is ___ interesting than that one.', forms: ['more', 'most', 'much'] },
];
