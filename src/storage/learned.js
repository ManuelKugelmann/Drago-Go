// The subjects the child learns and the topics it has not had yet, kept for the running game so that tasks
// and games can ask without waiting.
// Set once the grade is known (src/storage/subjects.js). Before that every dragon asks its own subject.
import { SUBJECTS } from '../data/dragons.js';
import { bedYearAt } from './age-value.js';
import { askedSubject } from './subjects-value.js';
import { createPractice } from '../tasks/practice.js';

let learned = null;

export function setLearned(subjects) {
    learned = subjects;
}

let shut = [], shutWords = [];

/** What tasks have to know about the topics of the running school year (forTasks in topics-value.js; src/storage/topics.js sets it). */
export function setClosed(ids) {
    shut = ids;
}

/** The same about the chapters of words (wordsForTasks in chapters-value.js; src/storage/chapters.js sets it). */
export function setClosedWords(ids) {
    shutWords = ids;
}

/** Pass as `closed` to newTask, so that topics the class has not had are not asked, and those it is at a little more. */
export const closed = () => [...shut, ...shutWords];

let age = null;

/** How old the child is (src/storage/age.js sets it); null: nobody has asked. */
export function setAge(years) {
    age = years;
}

/** The class by whose bedtime this child goes to bed: by its age where that is known. */
export const bedYear = (grade) => (age === null ? grade : bedYearAt(age));

/** The subject a dragon of `subject` asks this child. */
export const asked = (subject) => (learned ? askedSubject(subject, learned) : subject);

/** The line under a dragon's name: what it likes, or what it practises with a child who does not learn that. */
export function likes(subject) {
    const instead = asked(subject);
    if (instead !== subject) return `übt heute ${SUBJECTS[instead].name}`;
    return `mag ${SUBJECTS[subject]?.name ?? 'Aufgaben'}`;
}

/** What was missed lately, wherever a dragon asked (src/tasks/practice.js); forgotten when the game is closed. */
export const practice = createPractice();
