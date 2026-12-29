// A story that is another one every time: a few pages out of the dragon book, on each three dragons of one land with what they like and do (data/bookNature.js). Pure.
import { BOOK_TEXT } from '../../data/bookLands.js';
import { BOOK_NATURE } from '../../data/bookNature.js';
import { SPECIES, SUBJECTS } from '../../data/dragons.js';
import { shuffled } from '../../tasks/chance.js';

const PAGES = 4, ON_A_PAGE = 3, LANDS = [...new Set(SPECIES.filter(({ id }) => id in BOOK_NATURE).map(({ category }) => category))];
const BOTH_FROM = 3; // from this grade on two sentences have to be put together (LehrplanPLUS, Deutsch 3/4)
const likes = ({ subject }) => SUBJECTS[subject].name;

function pageOf(land, grade, random) {
    const known = SPECIES.filter(({ id }) => id in BOOK_NATURE), here = shuffled(random, known.filter(({ category }) => category === land)).filter(({ subject }, at, all) => all.findIndex((one) => one.subject === subject) === at).slice(0, ON_A_PAGE);
    // who is not on the page likes none of what is liked on it, so no wrong answer is true in the game
    const away = shuffled(random, known.filter(({ category, subject }) => category !== land && here.every((one) => one.subject !== subject))).slice(0, 2).map(({ name }) => name), others = (one) => [...here.filter((each) => each !== one).map(({ name }) => name), ...away];
    const subjects = Object.values(SUBJECTS).map(({ name }) => name);
    return {
        say: here.map((one) => BOOK_TEXT.nature.replace('{name}', one.name).replace('{subject}', likes(one)).replace('{nature}', BOOK_NATURE[one.id])),
        asks: here.flatMap((one, at) => [
            [`Wer ${BOOK_NATURE[one.id]}?`, at, one.name, others(one)],
            [`Was mag ${one.name}?`, at, likes(one), subjects.filter((name) => name !== likes(one))],
            [`Wer mag ${likes(one)}?`, at, one.name, others(one)],
            ...(grade < BOTH_FROM ? [[`Welcher Satz erzählt von ${one.name}?`, at]]
                : [[`Wer mag weder ${here.filter((each) => each !== one).map(likes).join(' noch ')}?`, here.map((_, index) => index), one.name, others(one).slice(0, ON_A_PAGE - 1)]]),
        ]),
    };
}

/** -> a story as in data/stories/, with a place for every page */
export function bestiary(random, grade) {
    const lands = shuffled(random, LANDS).slice(0, PAGES);
    return { id: BESTIARY.id, title: 'Aus dem Drachenbuch', place: lands.map((land) => `encounter-${land}`), pages: lands.map((land) => pageOf(land, grade, random)) };
}
/** Its place in the list of the stories; made(random, grade): as it is told this time. */
export const BESTIARY = { id: 'drachenbuch', from: 1, to: 4, made: bestiary };
