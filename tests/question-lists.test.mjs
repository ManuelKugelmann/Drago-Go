import test from 'node:test';
import assert from 'node:assert/strict';
import { LANGUAGE_BY_GRADE, MATHS_BY_GRADE } from '../src/data/curriculum.js';
import { KNOWN, STORIES } from '../src/data/tasks/maths-1-4.js';
import { GRADES, LISTS } from '../src/dev/question-lists.js';
import { SAMPLES } from '../src/dev/question-samples.js';
import { seeded } from '../src/dragons/random.js';
import { languageTask } from '../src/tasks/language.js';

const rows = new Map([...LISTS, ...SAMPLES].map((list) => [list, list.rows(1)]));
const listOf = (subject, id) => [...rows.keys()].find((list) => list.subject === subject && list.id === id);

test('every kind of task of the curriculum has its list, with a name', () => {
    const kinds = [['math', MATHS_BY_GRADE], ...Object.entries(LANGUAGE_BY_GRADE)].flatMap(([subject, levels]) => levels.flatMap((level) => Object.keys(level.kinds).map((id) => [subject, id])));
    for (const [subject, id] of kinds) assert.ok(listOf(subject, id)?.name, `${subject} ${id}`);
});

test('a language task is on the page, with its answer and its class, whichever is drawn', () => {
    const random = seeded(7);
    for (const subject of Object.keys(LANGUAGE_BY_GRADE)) {
        const all = new Map();
        for (const [list, own] of rows) if (list.subject === subject && list.whole) for (const row of own) all.set(row.question, [...(all.get(row.question) ?? []), row]);
        for (const grade of GRADES) for (let n = 0; n < 400; n++) {
            const task = languageTask(subject, grade, random);
            if (!task) break;
            const found = (all.get(task.question) ?? []).filter((row) => row.right === task.answer && row.grades.includes(grade));
            assert.ok(found.length, `${subject} ${grade}: ${task.question} ${task.answer}`);
        }
    }
});

test('all maths questions in words are among the samples', () => {
    const bare = (text) => text.replace(/\u00a0/g, ' ').replace(/\u2011/g, '-').replace(/\d+/g, '#'), asked = new Set([...rows].filter(([list]) => list.subject === 'math' && !list.whole).flatMap(([, own]) => own.map((row) => bare(row.question))));
    for (const { text } of [...Object.values(KNOWN).flat(), ...STORIES]) assert.ok(asked.has(bare(text.replace(/\{\w\}/g, '1'))), text);
});

test('every row has a question, an answer and a class, and no answer is right and wrong at once', () => {
    for (const [list, own] of rows) {
        assert.ok(own.length, list.id);
        for (const row of own) {
            assert.ok(row.question && row.right && row.grades.length, `${list.id}: ${row.ref}`);
            assert.ok(![row.right, ...row.also].some((one) => row.wrong.includes(one)), `${list.id}: ${row.ref}`);
        }
        if (list.whole) assert.equal(new Set(own.map((row) => row.ref)).size, own.length, `${list.id}: a name twice`);
    }
});

test('one thing is one: "1 Stunde", "es ist 1 m", never "1 Stunden", "es sind 1 m"', () => {
    const PLURAL = /(?<![\d,.·+−:/] ?)(?<!\d\s)\b1\s(Stunden|Minuten|Sekunden|Tage|Wochen|Monate|Jahre|Reihen|Körbe|Plätze|Schritte|Stücke|Beeren|Nüsse|Äpfel|Gäste|Ecken|Kanten|Flächen|Münzen|Scheite|Gruppen|Bretter|Kisten)(?!\p{L})/u;
    const VERB = /(?<![\d,.·+−:=/] ?)\b(sind|kommen|passen|bleiben|fehlen|liegen|stehen)( es| noch| nur| genau| dann)* 1\s(?!€|Euro|[·+−:=\d(/])/u;
    for (const [list, own] of rows) for (const { question, right, wrong, why } of own) for (const text of [question, right, ...wrong, why ?? '']) assert.ok(!PLURAL.test(text) && !VERB.test(text), `${list.id}: ${text}`);
});
