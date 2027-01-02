// Questions as they are shown (src/tasks/question.js).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { answeredText, explained, heldNumbers, questionText, whyText, withUnits } from '../src/tasks/question.js';

test('a gap stays with the word behind it, a sum with its question mark', () => {
    assert.equal(questionText({ input: 'choice', question: 'der, die oder das? ___ Eis' }), 'der, die oder das? ___\u00a0Eis');
    assert.equal(questionText({ input: 'choice', question: 'Wie heißt das Wort: Ha___' }), 'Wie heißt das Wort: Ha___');
    assert.equal(questionText({ input: 'number', question: '7 · 8' }), '7 · 8\u00a0=\u00a0?');
    assert.equal(questionText({ input: 'number', chapter: 'math:binary', question: 'Zweiersystem 10011.  Zehnersystem = ?' }).split('\n')[0], 'Zweiersystem 10011.', 'no thousands');
});

test('what is asked and the sentence it is about have a line each', () => {
    assert.equal(questionText({ input: 'choice', question: 'Was passt?  Mia ___ das Tor. (treffen)' }), 'Was passt?\nMia ___\u00a0das Tor. (treffen)');
    assert.equal(questionText({ input: 'choice', question: 'Welches Wort ist ein Nomen?' }), 'Welches Wort ist ein Nomen?');
    assert.equal(questionText({ input: 'choice', question: 'A(−2|4|1).  Mitte = ?' }), 'A(−2|\u20604|\u20601).\nMitte = ?', 'no line ends inside a point');
    assert.equal(questionText({ input: 'number', question: 'f(x) = (2x + 4) : (5x − 15);  Grad' }), 'f(x) = (2x\u00a0+\u00a04) : (5x\u00a0−\u00a015);\nGrad\u00a0=\u00a0?', 'no line ends inside a short bracket');
});

test('with its answer a sum is whole, a question in words stays as it is', () => {
    assert.equal(questionText({ input: 'number', question: 'Binomialverteilt mit n = 40, p = 0,25;  Erwartungswert' }), 'Binomialverteilt mit n\u00a0=\u00a040, p\u00a0=\u00a00,25;\nErwartungswert\u00a0=\u00a0?', 'a letter stays with its number');
    assert.equal(answeredText({ input: 'number', question: '7 · 8', answer: '56' }), '7 · 8\u00a0=\u00a056');
    assert.equal(answeredText({ input: 'number', question: '37 + ? = 100', answer: '63' }), '37 + 63 = 100');
    assert.match(answeredText({ input: 'number', question: 'A(5|4) und B(4|8).  Abstand = √?', answer: '17' }), /Abstand = √17$/);
    assert.equal(answeredText({ input: 'number', question: 'Wie viele cm für 240?', answer: '12' }), 'Wie viele cm für 240?\u00a012', 'the question mark of a sentence is no gap');
    assert.equal(answeredText({ input: 'choice', question: '24 : 5 = ?', answer: '4 Rest 4' }), '24 : 5 = 4 Rest 4');
    assert.equal(answeredText({ input: 'choice', question: 'Welches Wort ist ein Nomen?', answer: 'Hund' }), 'Welches Wort ist ein Nomen?');
});

test('a sum in an explanation stays on one line, the words around it may break', () => {
    assert.equal(whyText({ why: 'Zerlege: 5 · 8 = 40 und 2 · 8 = 16.' }), 'Zerlege: 5\u00a0·\u00a08\u00a0=\u00a040 und 2\u00a0·\u00a08\u00a0=\u00a016.');
    assert.equal(whyText({ why: 'f′(x) = 3 · eˣ + (3x + 7) · eˣ. Und eins.' }), 'f′\u2060(x)\u00a0=\u00a03\u00a0·\u00a0eˣ\u00a0+\u00a0(3x\u00a0+\u00a07)\u00a0·\u00a0eˣ. Und eins.');
    assert.equal(whyText({ why: '4 · 6 = 24. Verschiedene Vorzeichen: minus. (−4) · 6 = −24.' }), '4\u00a0·\u00a06\u00a0=\u00a024. Verschiedene Vorzeichen: minus. (−4)\u00a0·\u00a06\u00a0=\u00a0−24.');
    assert.deepEqual(explained('Klammere aus: 2,4 · 7 + 2,4 · 3 = 2,4 · 10 = 24.').split(' '), ['Klammere', 'aus:', '2,4\u00a0·\u00a07\u00a0+\u00a02,4\u00a0·\u00a03', '=\u00a02,4\u00a0·\u00a010', '=\u00a024.'], 'a very long one goes on from a "="');
});

test('a point and what x is stay in one piece', () => {
    assert.equal(questionText({ input: 'choice', question: 'Wie dick ist eine 1-€-Münze?' }), 'Wie dick ist eine 1\u2011€\u2011Münze?');
    assert.equal(explained('Setz den y-Wert ein, die x-Achse und den Box-Plot auch.'), 'Setz den y\u2011Wert ein, die x\u2011Achse und den Box-Plot auch.');
    assert.equal(questionText({ input: 'number', question: 'f(x) = 2x + 9 bis x = 1, danach x + c.  Stetig für c' }).split('\n')[0], 'f(x) = 2x +\u00a09 bis x\u00a0=\u00a01, danach x + c.');
    assert.equal(questionText({ input: 'choice', question: 'Wo landet P(3\u00a0|\u00a0−2)?' }), 'Wo landet P(3\u00a0|\u2060\u00a0−2)?');
});

test('a row that goes on keeps its question mark beside the last number', () => {
    assert.equal(questionText({ input: 'choice', question: 'Setze fort: 630, 615, 600, ?' }), 'Setze fort: 630, 615, 600,\u00a0?');
});

test('a unit stays with its number, also behind the gap for one', () => {
    assert.equal(explained('Es kostet 14 €, und nach 3 h 20 min sind 20 % vorbei.'), 'Es kostet 14\u00a0€, und nach 3\u00a0h 20\u00a0min sind 20\u00a0% vorbei.');
    assert.equal(explained('10 % sind ein Zehntel: 6 € : 10 = 60 ct.'), '10\u00a0% sind ein Zehntel: 6\u00a0€\u00a0:\u00a010\u00a0=\u00a060\u00a0ct.');
    assert.equal(withUnits(' € = 20 €'), '\u00a0€ = 20\u00a0€');
    assert.equal(withUnits('5 mal, 4 gelbe'), '5 mal, 4 gelbe');
    assert.equal(withUnits('Der Maßstab ist 1 : 50. Es sind 4 °C.'), 'Der Maßstab ist 1\u00a0:\u00a050. Es sind 4\u00a0°C.');
    assert.equal(withUnits('81 : 9 = ?'), '81 : 9 = ?');
});

test('what is said keeps a number and its word on one line', () => {
    assert.equal(heldNumbers('Im Tal! 5 richtig, 6 daneben. Nochmal?'), 'Im Tal! 5\u00a0richtig, 6\u00a0daneben. Nochmal?');
    assert.equal(heldNumbers('6 von 8 Wörtern richtig.'), '6\u00a0von\u00a08\u00a0Wörtern richtig.');
    assert.equal(heldNumbers('Noch 3 Himbeersträucher!'), 'Noch 3 Himbeersträucher!');
    assert.equal(heldNumbers('−x + 3 = x − 1 gilt für x = 2.'), '−x +\u00a03 =\u00a0x −\u00a01\u00a0gilt für x\u00a0=\u00a02.');
    assert.equal(heldNumbers('y = −(−3)² − 3 · (−3) − 1: Hochpunkt'), 'y =\u00a0−(−3)² −\u00a03 ·\u00a0(−3) −\u00a01: Hochpunkt');
    assert.equal(heldNumbers('Drache – 3 Beeren'), 'Drache – 3\u00a0Beeren');
    assert.equal(heldNumbers('Eins kostet 5,40 € : 6 = 90 ct. Fertig!'), 'Eins kostet 5,40\u00a0€\u00a0:\u00a06\u00a0=\u00a090\u00a0ct. Fertig!', 'a short sum is not cut at all');
    assert.equal(heldNumbers('155 + 635 + 145 = 935. Mehr!'), '155 +\u00a0635 +\u00a0145 =\u00a0935. Mehr!', 'a longer one before a sign');
    assert.equal(heldNumbers(''), '');
});
