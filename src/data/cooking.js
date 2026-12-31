// The cooking before a meal (src/errand/cook.js): wood for the fire, then water for the pot. What is reckoned: src/tasks/cooking.js. So many logs or jugs lie there at the most: in fives, as they are counted best.
export const MOST_LAID = 12;

/** Wood by grade. lasts: [minutes the soup takes, minutes a log burns]; hours: the first one is said in hours and minutes; as: [logs, minutes these burn together, minutes the soup takes] */
export const FIRES = [
    { from: 2, chapter: 'math:times', lasts: [[20, 10], [30, 10], [40, 10], [50, 10], [60, 10], [10, 5], [15, 5], [20, 5], [25, 5], [30, 5]] },
    { from: 3, chapter: 'math:divide', lasts: [[24, 6], [32, 8], [28, 7], [36, 9], [42, 7], [48, 8], [54, 9], [36, 6], [56, 7], [45, 9], [35, 7], [27, 9]] },
    { from: 4, chapter: 'math:timeSpans', hours: [[70, 10], [80, 10], [90, 15], [75, 15], [100, 20], [80, 20], [105, 15], [120, 20], [110, 10], [90, 10]] },
    { from: 5, chapter: 'math:divide', as: [[3, 36, 60], [2, 30, 75], [4, 60, 90], [5, 60, 84], [3, 45, 105], [2, 24, 96], [4, 48, 108], [3, 27, 63]] },
];
/** Water by grade. each: jugs for everybody; ml: [ml for everybody, ml of a jug]; said: how both are written, in the same order */
export const WATERS = [
    { from: 2, chapter: 'math:times', each: [2, 3, 4, 5] },
    { from: 3, chapter: 'math:litres', ml: [[500, 250], [400, 200], [600, 200], [300, 100], [400, 100], [750, 250], [450, 150]] },
    { from: 4, chapter: 'math:everydayFractions', ml: [[500, 250], [750, 250], [1000, 250], [1000, 500]], said: [['½ Liter', '¼ Liter'], ['¾ Liter', '¼ Liter'], ['1 Liter', '¼ Liter'], ['1 Liter', '½ Liter']] }, // no eighths: the curriculum names halves and quarters
    { from: 5, chapter: 'math:divide', ml: [[600, 200], [750, 250], [800, 200], [900, 300], [500, 125]], said: [['0,6 Liter', '0,2 Liter'], ['0,75 Liter', '0,25 Liter'], ['0,8 Liter', '0,2 Liter'], ['0,9 Liter', '0,3 Liter'], ['0,5 Liter', '0,125 Liter']] },
];

export const COOKING = {
    fire: { ask: 'Wie viele Scheite legen wir ins Feuer?', done: 'Anzünden!', right: 'Genau richtig! Jetzt brennt es lange genug.', none: 'Leg zuerst Holz ins Feuer!', add: 'Holz auflegen', back: 'Ein Scheit wegnehmen' },
    greens: { ask: (many) => `Wie viele ${many} kommen in den Topf?`, done: 'Umrühren!', right: 'Genau richtig! Bald ist die Suppe fertig.', none: 'Leg zuerst etwas in den Topf!', add: 'In den Topf legen', back: 'Eins wieder herausnehmen' },
    water: { ask: 'Wie viele Krüge Wasser kommen in den Topf?', done: 'Umrühren!', right: 'Genau richtig! Bald ist die Suppe fertig.', none: 'Schöpf zuerst Wasser in den Topf!', add: 'Wasser schöpfen', back: 'Einen Krug zurück' },
};
