// How one finds in a text what is asked, step by step (data/reading.js). The text stands at the head of the page all the time.
import { BETWEEN, FOUND, readingRows } from '../../data/reading.js';
import { pick } from '../../tasks/chance.js';

const place = ({ at }) => `Das steht im ${at} Satz.`, stands = ({ word, means, verb }) => (verb ? `Zu „${word}“ gehört hier „${means}“.` : `„${word}“ ist hier „${means}“.`);

/** German: what stands there, or from class 5 on what does not. */
export const germanReading = (grade) => [readingRows('german', grade) === BETWEEN ? betweenTheLines : inWhichSentence];

/** First the sentence, then what its small word stands for, then the answer. */
function found(random, rows) {
    const row = pick(random, rows), { text, ask, at, seeks, word, means, verb, others, answer, wrong } = row, line = `${ask}\n_`;
    return {
        key: text, given: text,
        steps: [
            { say: 'Lies erst alles, ganz in Ruhe. Dann kommt meine Frage.' },
            { say: `${ask} In welchem Satz steht das?`, line: 'im _ Satz', answer: at, wrong: [at === 'ersten' ? 'zweiten' : 'ersten'], help: `Lies beide Sätze noch einmal. Such den, in dem ${seeks}.`, why: place(row) },
            verb
                ? { say: `Da steht nur „${word}“. Wer oder was gehört dazu?`, line: `Zu „${word}“ gehört: _`, answer: means, wrong: others, help: 'Setz jedes Wort davor und lies den Satz. Was passt zu dem Satz davor?', why: stands(row) }
                : { say: `Da steht „${word}“. Wer oder was ist damit gemeint?`, line: `„${word}“ ist hier: _`, answer: means, wrong: others, help: 'Setz jedes Wort dafür ein und lies den Satz. Was passt zu dem davor?', why: stands(row) },
            { say: 'Jetzt weißt du alles für die Antwort.', line, answer, wrong, help: 'Such die Antwort oben im Text und zeig mit dem Finger darauf.', why: place(row) },
        ],
        alone: { given: text, line, answer, wrong, help: 'Such zuerst den Satz, der zu der Frage passt.', why: place(row) },
    };
}
export const inWhichSentence = (random) => found(random, FOUND.german);
export const inWhichEnglishSentence = (random) => found(random, FOUND.english);
export const inWhichItalianSentence = (random) => found(random, FOUND.italian);

/** What does not stand there: what somebody does tells what they feel or mean. */
export function betweenTheLines(random) {
    const { text, does, ask, answer, wrong, help, why } = pick(random, BETWEEN), line = `${ask}\n_`;
    return {
        key: text, given: text,
        steps: [
            { say: 'Lies erst alles, ganz in Ruhe. Die Antwort steht diesmal nicht da, du kannst sie aber finden.' },
            { say: `Such eine Spur im Text. ${does.ask}`, line: `${does.ask}\n_`, answer: does.answer, wrong: does.wrong, help: 'Das steht da. Lies oben noch einmal nach.', why: 'Ja, das steht im Text. Das ist unsere Spur.' },
            { say: 'Und was verrät dir das?', line, answer, wrong, help, why },
        ],
        alone: { given: text, line, answer, wrong, help, why },
    };
}
