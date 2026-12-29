// Lessons about English. A script picks its own words and gives the steps in which a dragon shows it (plan.js: round); *s* is written in red. Pure.
import { PAST_ED, THIRD_FORMS, THIRD_PERSON } from '../../data/lessonWords.js';
import { pick } from '../../tasks/chance.js';

/** he, she, it: the verb gets an s. */
export function smallS(random) {
    const [verb, withS, rest] = pick(random, THIRD_PERSON), who = pick(random, ['He', 'She', 'My brother', 'My sister']);
    return {
        key: verb,
        steps: [
            { say: 'Bei I, you, we und they bleibt das Verb, wie es ist. Bei he, she und it kommt ein s dazu.', draw: { words: [['I run', 'he run*s*'], ['we help', 'she help*s*']] }, once: true },
            { say: `Hier steht „They“. Kommt ein s dazu?`, line: `They _ ${rest}.`, answer: verb, wrong: [withS], help: 'They sind mehrere, wie we.' },
            { say: `Und jetzt „${who}“. Das ist nur eine Person.`, line: `${who} _ ${rest}.`, answer: withS, wrong: [verb], help: 'Es geht wie bei he oder she.' },
        ],
        alone: { line: `${who} _ ${rest}.`, answer: withS, wrong: [verb, `to ${verb}`], help: 'Ist es eine Person, oder sind es mehrere?' },
    };
}

/** yesterday: -ed */
export function yesterdayEd(random) {
    const [verb, past, rest] = pick(random, PAST_ED), line = (when) => `${when} I _ ${rest}.`;
    return {
        key: verb,
        steps: [
            { say: 'War es früher, bekommen die meisten Verben hinten -ed. Das Ende ist bei allen Personen gleich.', draw: { words: [['I walk', 'I walk*ed*'], ['she looks', 'she look*ed*']] }, once: true },
            { say: '„Every day“ heißt: Es ist immer so. Welche Form passt?', line: line('Every day'), answer: verb, wrong: [past], help: 'Es ist nicht vorbei.' },
            { say: '„Yesterday“ heißt gestern. Es ist also vorbei.', line: line('Yesterday'), answer: past, wrong: [verb], help: 'Hinten kommt -ed dazu.' },
        ],
        alone: { line: line('Last week'), answer: past, wrong: [verb, `${verb}s`], help: 'Last week heißt letzte Woche.' },
    };
}

/** have and has: the third form behind them. */
export function afterHave(random) {
    const [now, past, third, rest] = pick(random, THIRD_FORMS);
    return {
        key: now,
        steps: [
            { say: 'Unregelmäßige Verben haben drei Formen. Nach have und has steht immer die dritte.', draw: { words: [['go, went, *gone*', 'I have *gone*'], ['give, gave, *given*', 'she has *given*']] }, once: true },
            { say: '„Yesterday“ heißt gestern. Da steht die zweite Form.', line: `Yesterday I _ ${rest}.`, answer: past, wrong: [now, third], help: `Sprich die Reihe: ${now}, …, …. Du brauchst die mittlere.` },
            { say: 'Und jetzt mit have. Welche Form steht dahinter?', line: `I have _ ${rest}.`, answer: third, wrong: [now, past], help: `Sprich die Reihe: ${now}, …, …. Du brauchst die letzte.` },
        ],
        alone: { line: `She has _ ${rest}.`, answer: third, wrong: [now, past], help: 'Nach has steht dieselbe Form wie nach have.' },
    };
}
