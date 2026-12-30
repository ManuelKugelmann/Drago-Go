// From words to terms and equations. {a} times, {b} on top, {c} comes out; for src/tasks/maths-texts.js.

/** How "a times" is said of a number. */
export const TIMES = { 2: 'Doppelte', 3: 'Dreifache', 4: 'Vierfache', 5: 'Fünffache', 6: 'Sechsfache' };
/** How a part of a number is said. */
export const PART = { 2: 'die Hälfte', 3: 'ein Drittel', 4: 'ein Viertel', 5: 'ein Fünftel' };

/** What is said, the term for it, two that do not fit, and why: {times} is out of TIMES, {part} out of PART. */
export const TERMS = [
    { said: 'das {times} von x, vermehrt um {b}', term: '{a}x + {b}', wrong: ['{a}(x + {b})', '{a} + {b}x'], why: 'Erst das {times}: {a}x. Dann kommt {b} dazu.' },
    { said: 'das {times} von x, vermindert um {b}', term: '{a}x − {b}', wrong: ['{a}(x − {b})', '{b} − {a}x'], why: 'Erst das {times}: {a}x. Davon geht {b} weg.' },
    { said: 'das {times} der Summe aus x und {b}', term: '{a}(x + {b})', wrong: ['{a}x + {b}', 'x + {a} · {b}'], why: 'Erst die Summe: x + {b}. Davon das {times}, deshalb die Klammer.' },
    { said: 'das {times} der Differenz aus x und {b}', term: '{a}(x − {b})', wrong: ['{a}x − {b}', '{a}({b} − x)'], why: 'Erst die Differenz: x − {b}. Davon das {times}, deshalb die Klammer.' },
    { said: '{b} weniger als das {times} von x', term: '{a}x − {b}', wrong: ['{b} − {a}x', '{a}(x − {b})'], why: 'Vom {timesOf} {a}x geht {b} weg. Die {b} steht hinten.' },
    { said: '{part} von x, vermehrt um {b}', term: 'x : {a} + {b}', wrong: ['(x + {b}) : {a}', '{a}x + {b}'], why: 'Erst teilen: x : {a}. Dann kommt {b} dazu.' },
    { said: '{part} der Summe aus x und {b}', term: '(x + {b}) : {a}', wrong: ['x : {a} + {b}', '{a}(x + {b})'], why: 'Erst die Summe: x + {b}. Die wird geteilt, deshalb die Klammer.' },
];
