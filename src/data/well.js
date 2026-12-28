// The well on the farm (src/farm/well.js): so many buckets as the thirsty beds need are drawn up, one at a time. What is reckoned: src/tasks/water.js.
export const MOST_BUCKETS = 12; // so many stand in the yard: in fives, as they are counted best

/** litres: [what a bed needs, what goes into a bucket]; area: [m² of a bed, litres for each, litres of a bucket]; more: [litres of a bed, per cent more, litres of a bucket]. from: the grade; chapter: of the exercise book */
export const WATERINGS = [
    { from: 3, chapter: 'math:divide', litres: [[10, 5], [20, 10], [30, 10], [20, 5], [15, 5], [40, 10], [10, 10], [50, 10]] },
    { from: 4, chapter: 'math:divide', litres: [[12, 6], [24, 8], [16, 8], [36, 12], [18, 6], [24, 12], [28, 7], [32, 8], [45, 9]] },
    { from: 5, chapter: 'math:divide', area: [[2, 6, 12], [2, 15, 10], [3, 8, 12], [2, 9, 6], [3, 12, 9], [2, 12, 8], [3, 6, 18]] },
    { from: 6, chapter: 'math:percent', more: [[20, 50, 10], [16, 25, 10], [30, 20, 12], [40, 10, 11], [25, 20, 10], [24, 50, 12], [50, 20, 15]] },
];

export const DRAWING = {
    name: 'Brunnen',
    ask: 'Wie viele Eimer holen wir hoch?',
    thirsty: ['', 'Ein Beet hat Durst.', 'Zwei Beete haben Durst.', 'Drei Beete haben Durst.', 'Vier Beete haben Durst.', 'Fünf Beete haben Durst.', 'Sechs Beete haben Durst.'],
    done: 'Gießen!',
    right: 'Genau richtig! Jetzt gießen wir.',
    none: 'Hol zuerst Wasser aus dem Brunnen!',
    crank: 'einen Eimer hochkurbeln',
    back: 'Eimer ausleeren',
};
