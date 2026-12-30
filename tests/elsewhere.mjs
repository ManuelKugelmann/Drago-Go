// The chapters of mathematics that the Gymnasium does not have (MATHS_ELSEWHERE), class by class as the other schools have them, for tests that go through all chapters.
import { MATHS_ELSEWHERE } from '../src/data/curriculum.js';
import { MATHS_YEARS } from '../src/data/schools.js';
import { chaptersOf } from '../src/tasks/chapters.js';
import { schoolNow, setSchool } from '../src/tasks/school.js';

const found = new Map(); // class -> its chapters
for (const id of Object.keys(MATHS_YEARS)) {
    const before = schoolNow();
    setSchool(id);
    for (const grade of Object.keys(MATHS_YEARS[id]).map(Number)) for (const chapter of chaptersOf('math', grade)) {
        if (chapter.kind in MATHS_ELSEWHERE && MATHS_YEARS[id][grade].includes(chapter.kind)) found.set(grade, [...(found.get(grade) ?? []), chapter]);
    }
    setSchool(before);
}
export const elsewhere = (subject, grade) => (subject === 'math' ? found.get(grade) ?? [] : []);
