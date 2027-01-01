import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LAST_PART, PEOPLE } from '../src/data/tasks/nouns.js';
import { LANGUAGE_KINDS } from '../src/data/tasks/index.js';
import { articleTip, pluralTip, syllablesTip } from '../src/tasks/noun-why.js';

const { article, plural, syllables } = LANGUAGE_KINDS;

test('an article: the last part of the word, people, the ending, or learnt by heart', () => {
    assert.match(articleTip('Handschuh', 'der'), /der Schuh, also „der Handschuh“/);
    assert.match(articleTip('Zeitung', 'die'), /ung/);
    assert.match(articleTip('Katze', 'die'), /auf e/);
    assert.match(articleTip('Löwe', 'der'), /Ausnahme/);
    assert.match(articleTip('Auge', 'das'), /Ausnahme/);
    assert.match(articleTip('Königin', 'die'), /Frauen/);
    assert.match(articleTip('Hund', 'der'), /Lern das Wort/);
    for (const { text, group } of article.items) assert.ok(!/undefined/.test(articleTip(text, group)), text);
    const words = new Map(article.items.map(({ text, group }) => [text, group]));
    for (const word of Object.keys(LAST_PART)) assert.ok(words.has(word) && word.toLowerCase().endsWith(LAST_PART[word].toLowerCase()), word);
    for (const [group, all] of Object.entries(PEOPLE)) for (const word of all) assert.equal(words.get(word), group, word);
});

test('a plural: what is said makes the word that is right', () => {
    assert.equal(pluralTip('Hund', 'Hunde'), 'Hinten kommt „e“ dazu, sonst bleibt es gleich.');
    assert.equal(pluralTip('Haus', 'Häuser'), 'Aus „au“ wird „äu“, und hinten kommt „er“ dazu.');
    assert.equal(pluralTip('Apfel', 'Äpfel'), 'Aus „a“ wird „ä“, hinten bleibt es gleich.');
    assert.match(pluralTip('Bus', 'Busse'), /doppelt/);
    assert.match(pluralTip('Igel', 'Igel'), /gleich/);
    for (const { word, forms: [many] } of plural.items) {
        const tip = pluralTip(word, many), [, before, after] = tip.match(/Aus „(.+?)“ wird „(.+?)“/) ?? [], end = tip.match(/hinten kommt „(.+?)“|Hinten kommt „(.+?)“/)?.slice(1).find(Boolean);
        const made = (before ? word.toLowerCase().replace(before, after) : word.toLowerCase()) + (/ein s dazu/.test(tip) ? 's' : /ein n\./.test(tip) ? 'n' : /doppelt/.test(tip) ? 'se' : end ?? '');
        assert.equal(made, many.toLowerCase(), `${word}: ${tip}`);
        if (word === many) assert.match(word, /(er|el|chen)$/); // what is said then
        assert.doesNotMatch(tip, /„“/);
        if (/ein s dazu/.test(tip)) assert.match(word, /[aioy]$/);
    }
});

test('syllables: the word as it is clapped, one vowel sound in each', () => {
    assert.equal(syllablesTip('Scho-ko-la-de'), 'Scho-ko-la-de. Das sind 4 Silben.');
    for (const { word, parts, forms: [right] } of syllables.items.filter(({ asks }) => !asks)) {
        assert.equal(parts.replaceAll('-', '').toLowerCase(), word.toLowerCase());
        assert.equal(String(parts.split('-').length), right, word);
        for (const part of parts.split('-')) assert.equal(part.toLowerCase().match(/äu|au|ei|eu|ie|ee|[aeiouäöüy]/g)?.length, 1, `${word}: ${part}`);
    }
});
