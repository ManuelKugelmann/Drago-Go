// What is new in a school grade, and what a grade asks while some of that has not come up at school yet. Pure.
// A topic is closed until the child says the class has had it (src/storage/topics.js keeps that).
// With every topic of a subject closed, the subject asks exactly what the grade below asks.
// What the class is at just now comes more often than the rest.
import { LANGUAGE_KINDS } from '../data/tasks/index.js';
import { KIND_NAMES, MATHS_RANGES, NEW_ITEMS, NOT_ASKED, TOPICS_FROM } from '../data/topics.js';
import { MATHS, classesFor, isAdult, onSchool, rowsOf } from './school.js';

export { MATHS };
/** Stands before the id of a topic the class is at, in the list of what is closed. */
export const AT_IT = '+';
const MORE = 2; // so many times as often it comes

const rowFor = (rows, grade) => rows.findLast((row) => row.from <= grade);
const startOf = (rows, kind) => rows.find((row) => kind in row.kinds).from;
const known = new Map(); // subject -> grade -> its topics: every single task asks for them
onSchool(() => known.clear());
const itemsOf = (kind) => LANGUAGE_KINDS[kind]?.items ?? LANGUAGE_KINDS[kind]?.lists?.flat() ?? [];

/**
 * The topics a grade brings in one subject, in the order of the curriculum row.
 * -> [{ id, sort: 'range' | 'kind' | 'items', kind?, name }]
 *   range  larger numbers for the maths kinds from below
 *   kind   a task kind that starts in this grade
 *   items  new items of this grade inside a kind from below
 * None in the first grade of a subject: there is nothing below to ask instead. Word lists are never a topic. None for adults: they are in no class.
 */
export function topicsOf(subject, grade) {
    if (!known.has(subject)) known.set(subject, new Map());
    const grades = known.get(subject);
    if (!grades.has(grade)) grades.set(grade, topicsIn(subject, grade));
    return grades.get(grade);
}

function topicsIn(subject, grade) {
    const rows = rowsOf(subject);
    if (isAdult() || !rows.length || grade <= rows[0].from || grade < (TOPICS_FROM[subject] ?? 0)) return [];
    const topics = [];
    if (subject === MATHS && MATHS_RANGES[grade]) topics.push({ id: `${subject}:range`, sort: 'range', name: MATHS_RANGES[grade] });
    for (const kind of Object.keys(rowFor(rows, grade).kinds)) {
        if (NOT_ASKED.includes(kind)) continue;
        if (startOf(rows, kind) === grade) topics.push({ id: `${subject}:${kind}`, sort: 'kind', kind, name: KIND_NAMES[kind] });
        else if (NEW_ITEMS[kind] && itemsOf(kind).some((item) => item.from && classesFor(LANGUAGE_KINDS[kind], item)[0] === grade)) topics.push({ id: `${subject}:${kind}+`, sort: 'items', kind, name: NEW_ITEMS[kind] });
    }
    return topics;
}

/**
 * What a subject asks in a grade. closed: ids of topics the class has not had yet, and with AT_IT before them of those it is at.
 * -> { kinds: { kind: weight }, past: Set of kinds that are asked as in the grade below, row, before } or null
 *   row     the curriculum row of the grade, before: the row of the grade below
 * With every topic closed this is the grade below, kind for kind and weight for weight. With some closed, the
 * grade keeps its own weights, and the kinds the grade below had and this grade drops come back in the share
 * of topics that are closed.
 */
export function levelOf(subject, grade, closed = []) {
    const level = openLevel(subject, grade, closed);
    const at = level && topicsOf(subject, grade).filter(({ id, kind }) => kind in level.kinds && closed.includes(AT_IT + id));
    if (!at?.length) return level;
    const kinds = { ...level.kinds };
    for (const { kind } of at) kinds[kind] *= MORE;
    return { ...level, kinds };
}

function openLevel(subject, grade, closed) {
    const rows = rowsOf(subject);
    const row = rowFor(rows, grade);
    if (!row) return null;
    const topics = topicsOf(subject, grade);
    const shut = topics.filter((topic) => closed.includes(topic.id));
    const before = rowFor(rows, grade - 1);
    if (!shut.length || !before) return { kinds: row.kinds, past: new Set(), row, before: row };
    // nothing of this year yet: the grade below, with its own mix of kinds
    if (shut.length === topics.length) return { kinds: before.kinds, past: new Set(Object.keys(before.kinds)), row, before };
    const share = shut.length / topics.length;
    const kinds = {};
    const past = new Set();
    for (const [kind, weight] of Object.entries(row.kinds)) {
        if (shut.some((topic) => topic.sort === 'kind' && topic.kind === kind)) continue;
        kinds[kind] = weight;
        const fromBelow = startOf(rows, kind) < grade;
        if (fromBelow && shut.some((topic) => topic.sort === 'range' || (topic.sort === 'items' && topic.kind === kind))) past.add(kind);
    }
    for (const [kind, weight] of Object.entries(before.kinds)) {
        if (kind in row.kinds) continue;
        kinds[kind] = weight * share;
        past.add(kind);
    }
    return { kinds, past, row, before };
}
