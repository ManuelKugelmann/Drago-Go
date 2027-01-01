// Which school the child goes to, kept for the running game (src/storage/grade.js sets it), and the tables of the curriculum as they are there. Pure but for that one word.
// A topic that comes in another class than at the Gymnasium (data/schools.js) brings its whole course along: how often it is asked in its first, second, third year.
import { LANGUAGE_BY_GRADE, MATHS_BY_GRADE, MATHS_ELSEWHERE } from '../data/curriculum.js';
import { ADULT_ROWS, LANGUAGES_COME_IN, MATHS_YEARS, RULES_COME_IN, SCHOOLS, SCHOOL_SAMPLES, TENSES_COME_IN, WORDS_OF } from '../data/schools.js';
import { LANGUAGE_KINDS } from '../data/tasks/index.js';

export const MATHS = 'math';
const FIRST_AFTER_PRIMARY = 5, LAST_GRADE = 13;
const TABLES = { [MATHS]: MATHS_BY_GRADE, ...LANGUAGE_BY_GRADE };

let school = null; // its id; at Grundschule and Gymnasium, and before it is known, nothing is different
const forgetful = [];

export function setSchool(id) {
    if (id === school) return;
    school = id;
    for (const forget of forgetful) forget();
}
/** forget(): what somebody has reckoned for one school is thrown away with the next. */
export const onSchool = (forget) => { forgetful.push(forget); };
export const schoolNow = () => school;
export const isAdult = () => Boolean(SCHOOLS.find(({ id }) => id === school)?.adult);

const rowFor = (rows, grade) => rows.findLast((row) => row.from <= grade);
const startOf = (rows, kind) => rows.find((row) => kind in row.kinds).from;

/** In which class a kind of task comes at this school, for a subject: { kind: class or null }; what is not in it comes as at the Gymnasium. null: everything does */
function comesIn(subject) {
    if (subject !== MATHS) return LANGUAGES_COME_IN[school] ?? null;
    const years = MATHS_YEARS[school];
    if (!years) return null;
    const later = MATHS_BY_GRADE.flatMap(({ kinds }) => Object.keys(kinds)).filter((kind) => startOf(MATHS_BY_GRADE, kind) >= FIRST_AFTER_PRIMARY);
    return { ...Object.fromEntries(later.map((kind) => [kind, null])), ...Object.fromEntries(Object.entries(years).flatMap(([grade, kinds]) => kinds.map((kind) => [kind, Number(grade)]))) };
}

function moved(rows, here, classes, elsewhere) {
    const all = [...new Set(rows.flatMap((row) => Object.keys(row.kinds)))];
    const own = classes.map((grade) => {
        const kinds = {};
        for (const kind of all) {
            const usual = startOf(rows, kind), from = kind in here ? here[kind] : usual;
            const weight = from !== null && grade >= from && rowFor(rows, usual + grade - from)?.kinds[kind];
            if (weight) kinds[kind] = weight;
        }
        for (const [kind, years] of Object.entries(elsewhere)) if (grade >= here[kind]) kinds[kind] = years[Math.min(grade - here[kind], years.length - 1)];
        return { ...rowFor(rows, grade), from: grade, kinds };
    });
    return [...rows.filter(({ from }) => from < FIRST_AFTER_PRIMARY), ...own];
}

const made = new Map(); // subject -> its rows at this school
onSchool(() => made.clear());

/** The rows of the curriculum for a subject, [] where it has none. */
export function rowsOf(subject) {
    if (!made.has(subject)) made.set(subject, rowsHere(subject));
    return made.get(subject);
}
function rowsHere(subject) {
    const rows = TABLES[subject] ?? [], adult = isAdult() && ADULT_ROWS[subject], here = comesIn(subject);
    if (adult) return [...rows.filter(({ from }) => from < adult[0].from), ...adult];
    return rows.length && here ? moved(rows, here, SCHOOLS.find(({ id }) => id === school).classes, subject === MATHS ? MATHS_ELSEWHERE : {}) : rows;
}

/** What games may ask by the number of the class alone although it comes later at this school, or never: ids for `closed`. */
export const notYet = (grade) => Object.keys(TABLES).flatMap((subject) => Object.entries(comesIn(subject) ?? {}).filter(([, from]) => from === null || from > grade).map(([kind]) => `${subject}:${kind}`));

/** The topics of mathematics that are new in a class in the order of this school's plan; null: that of the Gymnasium (data/schoolYear.js). */
export const orderIn = (grade) => MATHS_YEARS[school]?.[grade]?.map((kind) => `${MATHS}:${kind}`) ?? null;

const firstOf = new Map(); // rule -> the first class that has it
for (const { rule, from = 1 } of LANGUAGE_KINDS.grammar.items) firstOf.set(rule, Math.min(from, firstOf.get(rule) ?? LAST_GRADE));

/** From which class to which an item of a kind of language tasks is asked: [from, to] */
export function classesFor(kind, { rule, group, from = 1, to = LAST_GRADE }) {
    if (kind === LANGUAGE_KINDS.tense) return [Math.max(from, TENSES_COME_IN[school]?.[group] ?? from), to];
    const here = kind === LANGUAGE_KINDS.grammar ? RULES_COME_IN[school]?.[rule] : undefined;
    if (here === undefined) return [from, to];
    if (here === null) return [Infinity, Infinity];
    const later = here - firstOf.get(rule);
    return [from + later, to + later];
}

/** Examples of topics that are another thing at this school (data/topicSamples.js has the rest). */
export const samplesHere = () => SCHOOL_SAMPLES[school] ?? {};

/** The class whose English words this class has. */
export const wordsClass = (grade) => WORDS_OF[school]?.[grade] ?? grade;
