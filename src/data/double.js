// "Schneeball-Doppel": the rows a child of each grade doubles along, and every word the game says.
// Two equal snowballs that meet become one of twice the number: a row is a start value and its doubles, nothing else
// (so every ball is a true sum a + a). A band holds from its grade until a later one begins.
//   starts – the smallest ball of a round, one of them by chance; steps – how often it is doubled up to the largest ball
//   per    – what a value is counted in: 100 means hundredths, shown with a comma (25 -> 0,25). Left out: whole numbers.
//   chapter – of the exercise book (src/tasks/chapters.js): what a doubling that is reckoned right counts for.
//   needs  – a topic of the band's own grade the class must have had (src/tasks/topics.js), or several; until then the band before stays.
//            Class 1 doubles to 8 until it has the numbers to 20 and goes over the ten (8 + 8 = 16).
// Placed after LehrplanPLUS (read on 2026-12-23): adding up to 20 and up to 100 and arithmetic patterns (Grundschule M1/2 1.2),
// number sequences up to a million (M3/4 1.2), repeated doubling (Gymnasium M5 3.1), sums of whole numbers below zero
// (M5 1.2), sums of decimals (M6 1.3). The ranges of grades 3 and 4 follow src/data/curriculum.js.
export const DOUBLE_BANDS = [
    { fromGrade: 1, chapter: 'math:plus', starts: [1], steps: 3, source: 'LehrplanPLUS Grundschule M1/2 1.2: im Zahlenraum bis 10 addieren, arithmetische Muster fortsetzen' },
    { fromGrade: 1, needs: ['math:range', 'math:overTen'], chapter: 'math:plus', starts: [1], steps: 4, source: 'LehrplanPLUS Grundschule M1/2 1.2: im Zahlenraum bis 20 addieren, arithmetische Muster fortsetzen' },
    { fromGrade: 2, needs: 'math:range', chapter: 'math:plus', starts: [2, 3, 4, 5, 6], steps: 4, source: 'LehrplanPLUS Grundschule M1/2 1.2: im Zahlenraum bis 100 addieren, arithmetische Muster fortsetzen' },
    { fromGrade: 3, needs: 'math:range', chapter: 'math:plus', starts: [15, 16, 18, 25, 26, 28, 35, 36, 38, 45, 48, 55, 60], steps: 4, source: 'LehrplanPLUS Grundschule M3/4 1.2: Zahlenfolgen fortsetzen; Zahlenraum bis 1000' },
    { fromGrade: 4, needs: 'math:largeNumbers', chapter: 'math:plus', starts: [75, 125, 150, 225, 250, 350, 375, 450, 750, 1250, 1500, 2250, 2500], steps: 5, source: 'LehrplanPLUS Grundschule M3/4 1.2: Zahlenfolgen fortsetzen; Zahlenraum bis zur Million' },
    { fromGrade: 5, chapter: 'math:plus', starts: [14, 16, 18, 22, 24, 28, 32, 36, 42, 45, 48, 64, 75], steps: 5, source: 'LehrplanPLUS Gymnasium M5 3.1: wiederholtes Verdoppeln' },
    { fromGrade: 5, needs: 'math:negativeSums', chapter: 'math:negativeSums', starts: [-3, -4, -6, -7, -12, -15, -25, -35, -45, 32, 18], steps: 5, source: 'LehrplanPLUS Gymnasium M5 1.2: Summen ganzer Zahlen' },
    { fromGrade: 6, needs: 'math:decimalSums', chapter: 'math:decimalSums', per: 100, starts: [15, 25, 35, 45, 60, 75, 125, 150, -25, -50], steps: 4, source: 'LehrplanPLUS Gymnasium M6 1.3: Dezimalbrüche addieren' },
];

export const DOUBLE_TEXT = {
    // what the dragon says while a round runs fits two rows on the narrowest phone (about 54 letters)
    first: 'Rolle zwei gleiche Schneebälle zusammen!',
    ask: (a) => `${a} + ${a} = ?`,
    told: (word, a, sum) => `${word} ${a} + ${a} = ${sum}`,
    right: ['Richtig!', 'Genau!', 'Das Doppelte!'],
    wrong: 'Fast!',
    onward: 'Rolle weiter!',
    melt: (name) => `Voll! ${name} schmilzt kleine Bälle.`,
    lost: (missed, name) => `Der größte Schneeball ist fertig! ${missed} Aufgaben waren noch schwer. ${name} rollt gern noch einmal mit dir.`,
};
