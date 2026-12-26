// "Zimmer aufräumen": the plan for the things the child has marked: which go together on one way, and the sums about it. Pure.
import { MOST, ROOM_BY_GRADE, ROOM_KINDS, ROOM_TEXT } from '../../data/room.js';
import { integer, pick, shuffled } from '../../tasks/chance.js';

const FEWEST_TRIPS = 2, MOST_TRIPS = 6;
const LAST_ARTICLE = 4; // grade: later "der, die, das" is no question any more

export const planOf = (grade) => ROOM_BY_GRADE.findLast(({ from }) => grade >= from) ?? ROOM_BY_GRADE[0];
export const tripsFor = (count, each) => Math.ceil(count / each);

/** What the child may guess: three numbers well apart. */
export const guesses = [3, 6, 10];
/** Whether of all it could guess it took the nearest one. */
export const goodGuess = (guess, count) => guesses.every((other) => Math.abs(other - count) >= Math.abs(guess - count));

/** How many are carried at a time, so that it is neither one way nor too many. */
export function eachFor(count, grade, random) {
    const { each } = planOf(grade), fits = each.filter((one) => tripsFor(count, one) >= FEWEST_TRIPS && tripsFor(count, one) <= MOST_TRIPS);
    return fits.length ? pick(random, fits) : count > MOST_TRIPS ? Math.max(...each) : Math.min(...each);
}

/** Which things are carried together: from the left edge on always the nearest ones. places: [{ x, y }] -> [number of the way, from 0] */
export function tripsOf(places, each) {
    const trip = Array(places.length).fill(-1), open = new Set(places.keys());
    const nearest = (at) => [...open].reduce((best, one) => (Math.hypot(places[one].x - at.x, places[one].y - at.y) < Math.hypot(places[best].x - at.x, places[best].y - at.y) ? one : best));
    for (let n = 0; open.size; n++) {
        let at = places[[...open].reduce((best, one) => (places[one].x < places[best].x ? one : best))];
        for (let k = 0; k < each && open.size; k++) {
            const next = nearest(at);
            trip[next] = n;
            open.delete(next);
            at = places[next];
        }
    }
    return trip;
}

const divisor = (a, b) => (b ? divisor(b, a % b) : a);
const part = (some, all) => { const by = divisor(some, all); return `${some / by}/${all / by}`; };
/** The right answer among wrong ones that come from real mistakes, without doubles. */
function among(random, answer, wrong, many) {
    const others = [...new Set(wrong.map(String))].filter((one) => one !== String(answer) && one !== '0' && !one.startsWith('-'));
    return shuffled(random, [String(answer), ...shuffled(random, others).slice(0, many - 1)]);
}

const SUMS = {
    left: ({ count, random }) => { const gone = integer(random, 1, count - 1), answer = count - gone; return { gone, answer, wrong: [answer + 1, answer - 1, count, gone, count + gone] }; },
    trips: ({ count, trips, each }) => ({ answer: trips, wrong: [trips + 1, trips - 1, Math.floor(count / each), count - each, count] }),
    steps: ({ trips, random, plan }) => { const steps = pick(random, plan.steps), answer = trips * steps; return { steps, answer, wrong: [answer + steps, answer - steps, trips + steps, answer + 1, answer - 2] }; },
    fraction: ({ count, each }) => ({ answer: part(each, count), wrong: [part(1, count), part(count - each, count), part(1, each), part(each, count + each)] }),
    percent: ({ count, each }) => { const share = (some) => `${Math.round((100 * some) / count)} %`; return { answer: share(each), wrong: [`${each} %`, share(1), share(count - each), `${each * 10} %`, `${Math.round(100 / each)} %`] }; },
};

/** What a dragon that likes a language asks about the kind, or null where there is nothing to ask. */
export function wordQuestion({ kind, subject, grade, random }) {
    const one = ROOM_KINDS.find(({ id }) => id === kind);
    if (subject === 'german' && grade <= LAST_ARTICLE) return { id: 'article', text: `${ROOM_TEXT.article} ___ ${one.noun[1]}`, answer: one.noun[0], choices: ['der', 'die', 'das'] };
    const word = { english: 'en', italian: 'it' }[subject];
    if (!word) return null;
    return { id: 'word', text: `${one.many}: ${ROOM_TEXT.word[subject]}`, answer: one[word], choices: among(random, one[word], ROOM_KINDS.map((each) => each[word]), 3) };
}

/** The questions before the child sets off. -> { each, trips, questions: [{ id, text, answer, choices, gone? }] } */
export function newPlan({ kind, count, grade, subject, random }) {
    const plan = planOf(grade), each = eachFor(count, grade, random), trips = tripsFor(count, each), { many } = ROOM_KINDS.find(({ id }) => id === kind);
    const word = wordQuestion({ kind, subject, grade, random });
    const sums = plan.sums.filter((id) => (id !== 'fraction' && id !== 'percent') || each < count).filter((id) => !word || id === 'trips'); // a word takes the place of the other sum
    const questions = sums.map((id) => {
        const { answer, wrong, ...facts } = SUMS[id]({ count, each, trips, random, plan });
        return { id, ...facts, text: ROOM_TEXT[id]({ many, count, each, trips, ...facts }), answer: String(answer), choices: among(random, answer, wrong, integer(random, 3, 4)) };
    });
    return { each, trips, questions: word ? [word, ...questions] : questions };
}

/** Where a point of the picture is seen, and the other way round, when the picture covers the window. size: [wide, high]; u, v: shares of the picture */
const covering = ([wide, high], [width, height]) => { const scale = Math.max(width / wide, height / high); return { scale, left: (width - wide * scale) / 2, top: (height - high * scale) / 2 }; };
export function onScreen({ u, v }, picture, screen) {
    const { scale, left, top } = covering(picture, screen);
    return { x: left + u * picture[0] * scale, y: top + v * picture[1] * scale };
}
export function onPicture({ x, y }, picture, screen) {
    const { scale, left, top } = covering(picture, screen);
    return { u: (x - left) / (picture[0] * scale), v: (y - top) / (picture[1] * scale) };
}

/** Places for so many things where there is no picture: loose rows, none straight. -> [{ x, y }], shares of the free ground */
export function scattered(count, random) {
    const across = Math.min(4, Math.ceil(Math.sqrt(count * 1.2))), down = Math.ceil(count / across);
    return Array.from({ length: Math.min(count, MOST) }, (_, n) => {
        const row = Math.floor(n / across), inRow = Math.min(across, count - row * across), shift = () => (random() - 0.5) * 0.3;
        return { x: ((n % across) + 0.5 + shift()) / inRow, y: (row + 0.5 + shift()) / down };
    });
}
