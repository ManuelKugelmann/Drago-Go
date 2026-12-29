import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LANGUAGE_KINDS } from '../src/data/tasks/index.js';
import { explained } from '../src/tasks/language.js';
import { compoundTip, familyTip, numberTip } from '../src/tasks/word-why.js';

const { compound, wordFamily, numberWord, italianNumber, sentencePart, sentencePartMore } = LANGUAGE_KINDS;

test('two nouns: what comes between them, what falls away, or nothing', () => {
    assert.match(compoundTip('Schwein + Stall', 'Schweinestall'), /kommt „e“/);
    assert.match(compoundTip('Schule + Tasche', 'Schultasche'), /„e“ weg/);
    assert.match(compoundTip('Huhn + Stall', 'Hühnerstall'), /Mehrzahl „Hühner“/);
    assert.match(compoundTip('Apfel + Baum', 'Apfelbaum'), /einfach zusammen/);
    for (const { word, forms: [made] } of compound.items) {
        const tip = compoundTip(word, made), [first, last] = word.split(' + '), letters = tip.match(/„([a-zäöü]+)“/)?.[1] ?? '', many = tip.match(/Mehrzahl „(.+?)“/)?.[1];
        const head = many ?? (/ weg: /.test(tip) ? first.slice(0, -letters.length) : first + letters);
        assert.equal(head + last.toLowerCase(), made, tip);
    }
});

test('a family of words: what of the one is found in the other', () => {
    assert.equal(familyTip('Reise', 'verreisen'), 'In „verreisen“ steckt „reis“, der Wortstamm von „Reise“.');
    assert.equal(familyTip('fest', 'befestigen'), 'In „befestigen“ steckt „fest“.');
    assert.match(familyTip('Haus', 'Häuschen'), /aus „au“ wird „äu“/);
    assert.match(familyTip('singen', 'Gesang'), /anders klingt/);
    assert.match(familyTip('Schnee', 'schneien'), /anders klingt/);
    for (const { word, forms: [other] } of wordFamily.items) {
        const tip = familyTip(word, other), stem = tip.match(/steckt „(.+?)“/)?.[1], [, before, after] = tip.match(/aus „(.+?)“ wird „(.+?)“/) ?? [];
        if (stem) assert.ok(other.toLowerCase().includes(stem.toLowerCase()), tip);
        if (before) assert.ok(word.toLowerCase().includes(before) && other.toLowerCase().includes(after), tip);
    }
});

test('a number is taken apart into words the child knows', () => {
    const named = new Map([[80, 'ottanta'], [4, 'quattro']]);
    assert.equal(numberTip('ottantaquattro', 84, named), ' „ottanta“ ist 80, „quattro“ ist 4.');
    assert.equal(numberTip('sixteen', 16), ' Das „teen“ sagt: 10 und noch 6.');
    assert.equal(numberTip('forty', 40), ' Das „ty“ sagt: 4 Zehner.');
    for (const [word, value] of [['twenty', 20], ['twelve', 12], ['cento', 100], ['centouno', 101]]) assert.equal(numberTip(word, value), '');
    for (const kind of [numberWord, italianNumber]) for (const item of kind.items) assert.ok(!/undefined/.test(explained(kind, item, item.forms[0])), item.word);
});

test('a part of a sentence is named in the reason', () => {
    for (const kind of [sentencePart, sentencePartMore]) for (const item of kind.items) assert.ok(explained(kind, item, item.group).includes(`„${item.text.match(/\[(.+?)\]/)[1]}“`), item.text);
});
