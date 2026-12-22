// "Wörter sortieren": no word has two right bins.
import test from 'node:test';
import assert from 'node:assert/strict';
import { newRound } from '../src/games/articles/rules.js';
import { FIELDS, SAME_PLURAL, rightFor } from './alike-words.mjs';
import { seeded } from './seeded.mjs';

test('"Wörter sortieren" never has a second right bin, and asks no article of a noun whose plural reads the same', () => {
    for (const [subject, field] of Object.entries(FIELDS)) {
        for (let grade = 3; grade <= 13; grade++) {
            for (let seed = 1; seed <= 300; seed++) {
                for (const item of newRound({ subject, grade, random: seeded(seed) }).items) {
                    const right = rightFor(item.word, field);
                    assert.deepEqual(item.bins.filter((bin) => right.has(bin)), [item.right], `${subject} ${grade}, seed ${seed}: ${item.word} ${item.bins.join(' / ')}`);
                }
            }
        }
    }
    for (let seed = 1; seed <= 400; seed++) {
        const round = newRound({ subject: 'german', grade: 1, random: seeded(seed) });
        for (const item of round.items) assert.ok(!SAME_PLURAL.includes(item.word.replace('___ ', '')), item.word);
    }
});
