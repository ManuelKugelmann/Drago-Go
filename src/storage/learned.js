// The subjects the child learns, kept for the running game so that tasks and games can ask without waiting.
// Set once the grade is known (src/storage/subjects.js). Before that every dragon asks its own subject.
import { SUBJECTS } from '../data/dragons.js';
import { askedSubject } from './subjects-value.js';

let learned = null;

export function setLearned(subjects) {
    learned = subjects;
}

/** The subject a dragon of `subject` asks this child. */
export const asked = (subject) => (learned ? askedSubject(subject, learned) : subject);

/** The line under a dragon's name: what it likes, or what it practises with a child who does not learn that. */
export function likes(subject) {
    const instead = asked(subject);
    if (instead !== subject) return `übt heute ${SUBJECTS[instead].name} mit dir`;
    return `mag ${SUBJECTS[subject]?.name ?? 'Aufgaben'}`;
}
