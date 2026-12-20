// The subjects the child learns, kept for the running game so that tasks and games can ask without waiting.
// Set once the grade is known (src/storage/subjects.js). Before that every dragon asks its own subject.
import { askedSubject } from './subjects-value.js';

let learned = null;

export function setLearned(subjects) {
    learned = subjects;
}

/** The subject a dragon of `subject` asks this child. */
export const asked = (subject) => (learned ? askedSubject(subject, learned) : subject);
