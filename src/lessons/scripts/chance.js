// Lessons for classes 9 to 13 about chance: two things at once, two draws, what is known already, what comes on average. A script draws its own numbers and gives the steps in which a dragon shows it (plan.js: round). Pure.
import { treeFigure } from '../../tasks/shape-figures.js';
import { hintOf } from '../../tasks/figures.js';
import { MINUS, decimal } from '../../tasks/notation.js';
import { integer, pick } from '../../tasks/chance.js';

/** Some fly, some swim, some do both: who can both is counted once only. */
export function countedOnce(random) {
    const both = integer(random, 3, 9), fly = integer(random, 2, 8), swim = pick(random, [2, 3, 4, 5, 6, 7, 8].filter((n) => n !== fly)), none = integer(random, 1, 6), all = both + fly + swim + none, some = both + fly + swim;
    return {
        key: `${both},${fly},${swim},${none}`,
        given: `${all} Drachen: ${both + fly} fliegen,\n${both + swim} schwimmen, ${both} beides`,
        steps: [
            { say: `Manche Drachen können beides. Wie viele fliegen nur?`, line: `${both + fly} ${MINUS} ${both} = _`, answer: fly, help: 'Nimm die weg, die auch schwimmen.' },
            { say: 'Und wie viele schwimmen nur?', line: `${both + swim} ${MINUS} ${both} = _`, answer: swim, help: 'Nimm die weg, die auch fliegen.' },
            { say: 'Wie viele können mindestens eines von beiden? Jeder Drache zählt nur einmal.', line: `${fly} + ${swim} + ${both} = _`, answer: some, help: 'Nur fliegen, nur schwimmen und beides.' },
            { say: `Der Rest von allen ${all} kann keines von beiden.`, line: `${all} ${MINUS} ${some} = _`, answer: none, help: 'Das ist das vierte Feld der Tafel.' },
        ],
        alone: { say: 'Und jetzt ganz allein! Wie viele können keines von beiden?', line: 'keines von beiden: _', answer: none, help: 'Rechne erst aus, wer nur fliegt und wer nur schwimmt.' },
    };
}

/** Two marbles, and the first one is not put back. */
export function alongTheBranches(random) {
    const red = integer(random, 3, 5), blue = integer(random, 2, 5), all = red + blue, draw = (says) => ({ figure: { ...hintOf(treeFigure(['rot', 'blau'], ['', ''])), says } }), first = `${red}/${all}`;
    return {
        key: `${red},${blue}`,
        given: `${red} rote, ${blue} blaue Kugeln`,
        keep: 1,
        steps: [
            { say: `Diese Kugeln sind im Beutel. Wie groß ist P(rot) beim ersten Ziehen?`, draw: draw(['?', '?']), line: 'P(rot) = _', answer: first, wrong: [`${red}/${blue === red ? all - 1 : blue}`, `${blue === red ? red - 1 : blue}/${all}`], help: 'Oben, was passt. Unten alle Kugeln.' },
            { say: 'Sie war rot, und du legst sie nicht zurück. Wie viele Kugeln sind noch da?', draw: draw([first, '?']), line: 'noch im Beutel: _', answer: all - 1, help: 'Eine ist draußen.' },
            { say: 'Und wie viele davon sind rot?', line: 'noch rot: _', answer: red - 1, help: 'Die Kugel draußen war eine rote.' },
            { say: 'Entlang der Äste nimmst du mal: oben mal oben, unten mal unten.', draw: draw([first, `${red - 1}/${all - 1}`]), line: `${first} · ${red - 1}/${all - 1} = _/${all * (all - 1)}`, answer: red * (red - 1), help: `Rechne ${red} · ${red - 1}.` },
        ],
        alone: { say: 'Und jetzt ganz allein! Du ziehst zwei und legst keine zurück.', draw: null, line: `P(beide rot) = _/${all * (all - 1)}`, answer: red * (red - 1), help: 'Beim zweiten Mal ist eine rote weniger da.' },
    };
}

/** What is known already makes the whole smaller. */
export function newWhole(random) {
    const sing = integer(random, 5, 12), small = integer(random, 2, sing - 2), all = sing + pick(random, [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20].filter((more) => small * (sing + more) !== sing * sing)); // else sing/all would be the same share
    const share = { answer: `${small}/${sing}`, wrong: [`${small}/${all}`, `${sing}/${all}`] };
    return {
        key: `${all},${sing},${small}`,
        given: `${all} Drachen, ${sing} singen,\n${small} Sänger sind klein`,
        steps: [
            { say: `Du hörst einen singen. Wer kann es nur sein?`, line: 'Es zählen nur noch _', answer: 'die Sänger', wrong: ['alle Drachen', 'die kleinen Drachen'], help: 'Was weißt du schon über ihn?' },
            { say: 'Sie sind das neue Ganze. Wie viele sind das?', line: 'das neue Ganze: _', answer: sing, help: 'Die anderen Drachen zählen nicht mehr mit.' },
            { say: 'Wie viele von ihnen sind klein?', line: 'davon klein: _', answer: small, help: 'Das steht schon in der Aufgabe.' },
            { say: 'Oben, was passt. Unten das neue Ganze.', line: 'P(Sänger ist klein) = _', ...share, help: 'Alle Drachen zusammen brauchst du hier nicht mehr.' },
        ],
        alone: { say: 'Und jetzt ganz allein!', line: 'P(Sänger ist klein) = _', ...share, help: 'Unten stehen nur die Sänger.' },
    };
}

/** 50 throws, and four out of ten go in. */
export function onAverage(random) {
    const n = 10 * integer(random, 2, 12), tenths = pick(random, [2, 3, 4, 6, 7, 8]), p = decimal(10 * tenths);
    return {
        key: `${n},${tenths}`,
        given: `${n} Würfe, p = ${p}`,
        steps: [
            { say: `Ein Drache wirft ${n}-mal auf einen Ring und trifft mit p = ${p}. Wie viel Prozent sind das?`, line: `${p} = _ %`, answer: 10 * tenths, help: 'Rück das Komma um zwei Stellen nach rechts.' },
            { say: 'Wie viele Würfe sind 10 % davon?', line: `10 % von ${n} = _`, answer: n / 10, help: `Teile ${n} durch 10.` },
            { say: `${10 * tenths} % sind ${tenths}-mal so viel. So oft trifft er im Schnitt.`, line: `${tenths} · ${n / 10} = _`, answer: (tenths * n) / 10, help: 'Das ist der Erwartungswert.' },
            { say: 'Kurz geht es so: n · p.', line: `${n} · ${p} = _`, answer: (tenths * n) / 10, help: 'Es kommt dasselbe heraus wie eben.', once: true },
        ],
        alone: { line: `n = ${n}, p = ${p}\nErwartungswert = _`, answer: (tenths * n) / 10, help: 'Rechne n · p.' },
    };
}
