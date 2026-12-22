// "Drachen-Paare": no two cards of a board fit the same partner, close foreign words never share a board, no noun
// whose plural reads the same, and the lines for two cards of one side.
import test from 'node:test';
import assert from 'node:assert/strict';
import { newBoard } from '../src/games/pairs/rules.js';
import { FOREIGN_ALIKE } from '../src/data/german-secondary.js';
import { FIELDS, SAME_PLURAL, rightFor } from './alike-words.mjs';
import { seeded } from './seeded.mjs';

test('"Drachen-Paare" lays no two cards that fit the same partner', () => {
    for (const [subject, field] of Object.entries(FIELDS)) {
        for (let grade = 3; grade <= 13; grade++) {
            for (let seed = 1; seed <= 300; seed++) {
                const board = newBoard({ subject, grade, random: seeded(seed) });
                const asks = board.cards.filter((card) => card.side === 'ask'), answers = board.cards.filter((card) => card.side === 'answer');
                for (const ask of asks) {
                    const right = rightFor(ask.text, field);
                    assert.equal(answers.filter((answer) => right.has(answer.text)).length, 1, `${subject} ${grade}, seed ${seed}: ${ask.text} fits ${answers.filter((answer) => right.has(answer.text)).map((answer) => answer.text).join(' and ')}`);
                }
            }
        }
    }
});

test('"Drachen-Paare" keeps close foreign words apart and lays no noun whose plural reads the same', () => {
    for (let grade = 6; grade <= 13; grade++) {
        for (let seed = 1; seed <= 600; seed++) {
            const words = newBoard({ subject: 'german', grade, random: seeded(seed) }).cards.filter((card) => card.side === 'ask').map((card) => card.text);
            for (const group of FOREIGN_ALIKE) assert.ok(words.filter((word) => group.includes(word)).length <= 1, `grade ${grade}, seed ${seed}: ${words.join(', ')}`);
        }
    }
    for (let seed = 1; seed <= 600; seed++) {
        const board = newBoard({ subject: 'german', grade: 1, random: seeded(seed) });
        for (const card of board.cards) assert.ok(!SAME_PLURAL.includes(card.text), card.text);
    }
});

test('"Drachen-Paare" has a line for two cards of the same side, for every kind of board', () => {
    for (const subject of ['math', 'german', 'english', 'italian']) {
        for (let grade = 1; grade <= 13; grade++) {
            const { same } = newBoard({ subject, grade, random: seeded(grade) });
            assert.match(same.ask, /^Das sind zwei .+\. Such .+ dazu!$/, `${subject} ${grade}`);
            assert.match(same.answer, /^Das sind zwei .+\. Such .+ dazu!$/, `${subject} ${grade}`);
            assert.notEqual(same.ask, same.answer);
        }
    }
});
