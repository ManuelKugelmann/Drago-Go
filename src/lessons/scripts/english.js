// Lessons about English. A script picks its own words and gives the steps in which a dragon shows it (plan.js: round); *s* is written in red. Pure.
import { CONDITIONS, JUST_NOW, NEVER, SAID } from '../../data/lessonGrammar.js';
import { PAST_ED, THIRD_FORMS, THIRD_PERSON } from '../../data/lessonWords.js';
import { pick } from '../../tasks/chance.js';

const withAnS = (verb) => `${verb}${/(s|sh|ch|x|o)$/.test(verb) ? 'es' : 's'}`;

/** he, she, it: the verb gets an s. */
export function smallS(random) {
    const [verb, withS, rest] = pick(random, THIRD_PERSON), who = pick(random, ['My brother', 'My sister', 'My dad']);
    return {
        key: verb,
        steps: [
            { say: 'Bei I, you, we und they bleibt das Verb gleich. Bei he, she und it kommt -s oder -es dazu.', draw: { words: [['I run', 'he run*s*'], ['we help', 'she help*s*']] }, once: true },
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
            { say: '„Every day“ heißt jeden Tag, auch heute noch. Welche Form passt?', line: line('Every day'), answer: verb, wrong: [past], help: 'Es ist nicht vorbei.' },
            { say: '„Yesterday“ heißt gestern. Es ist also vorbei.', line: line('Yesterday'), answer: past, wrong: [verb], help: 'Hinten kommt -ed dazu.' },
        ],
        alone: { line: line('Last week'), answer: past, wrong: [verb, withAnS(verb)], help: 'Last week heißt letzte Woche.' },
    };
}

/** have and has: the third form behind them. */
export function afterHave(random) {
    const [now, past, third, rest] = pick(random, THIRD_FORMS);
    return {
        key: now,
        steps: [
            { say: 'Von unregelmäßigen Verben lernst du drei Formen. Im present perfect steht nach have und has die dritte.', draw: { words: [['go, went, *gone*', 'I have *gone*'], ['give, gave, *given*', 'she has *given*']] }, once: true },
            { say: '„Yesterday“ heißt gestern. Da steht die zweite Form.', line: `Yesterday I _ ${rest}.`, answer: past, wrong: [now, third], help: `Sprich die Reihe: ${now}, …, …. Du brauchst die mittlere.` },
            { say: 'Und jetzt mit have. Welche Form steht dahinter?', line: `I have _ ${rest}.`, answer: third, wrong: [now, past], help: `Sprich die Reihe: ${now}, …, …. Du brauchst die letzte.` },
        ],
        alone: { line: `She has _ ${rest}.`, answer: third, wrong: [now, past], help: 'Nach has steht dieselbe Form wie nach have.' },
    };
}

/** go, went, gone; and did, which takes the first form. */
export function threeInARow(random) {
    const [now, past, third, rest] = pick(random, THIRD_FORMS);
    return {
        key: now,
        steps: [
            { say: 'Unregelmäßige Verben haben kein -ed. Lern immer alle drei Formen als Reihe, wie einen Reim.', draw: { words: [['go', '*went*', 'gone'], ['sing', '*sang*', 'sung']] }, once: true },
            { say: '„Yesterday“ verlangt die zweite Form.', line: `Yesterday she _ ${rest}.`, answer: past, wrong: [now, third], help: `Sprich die Reihe: ${now}, …, …. Du brauchst die mittlere.` },
            { say: 'In der Frage trägt schon „did“ die Vergangenheit. Welche Form steht dahinter?', line: `Did she _ ${rest}?`, answer: now, wrong: [past], help: 'Einmal Vergangenheit im Satz genügt.' },
        ],
        alone: { line: `Last week I _ ${rest}.`, answer: past, wrong: [now, third], help: 'Last week heißt letzte Woche. Welche der drei Formen passt?' },
    };
}

/** every day or just now */
export function justNow(random) {
    const [verb, ing, rest] = pick(random, JUST_NOW), always = random() < 0.5;
    return {
        key: verb,
        steps: [
            { say: 'Was immer so ist, steht im simple present. Was gerade geschieht, braucht am, are oder is und -ing.', draw: { words: [['every day', 'I *walk*'], ['now', 'I *am* walk*ing*']] }, once: true },
            { say: '„Every day“ heißt jeden Tag. Welche Form passt?', line: `Every day I _ ${rest}.`, answer: verb, wrong: [ing], help: 'Hier hilft kein zweites Verb mit.' },
            { say: '„Look!“ heißt „Schau!“. Es passiert also gerade.', line: `Look! They are _ ${rest}.`, answer: ing, wrong: [verb], help: 'Vorn steht schon „are“. Was gehört dazu?' },
            { say: 'Und welches kleine Wort fehlt hier?', line: `He _ ${ing} ${rest} now.`, answer: 'is', wrong: ['are', 'does'], help: 'Welche Form von „be“ gehört zu „he“?' },
        ],
        alone: always ? { line: `On Sundays we _ ${rest}.`, answer: verb, wrong: [ing, `are ${ing}`], help: 'On Sundays heißt: jeden Sonntag.' } : { line: `Right now she is _ ${rest}.`, answer: ing, wrong: [verb, withAnS(verb)], help: 'Es geschieht gerade jetzt.' },
    };
}

/** If it rains, we will; if it rained, we would. */
export function ifItRained(random) {
    const [who, now, then, whose, what] = pick(random, CONDITIONS), real = random() < 0.5;
    return {
        key: `${who} ${now}`,
        steps: [
            { say: 'Im Bedingungssatz steht hinter „if“ kein „will“ oder „would“. Was gehört zusammen?', draw: { words: [['If I *win*,', 'I *will* be happy.'], ['If I *won*,', 'I *would* be happy.']] }, once: true },
            { say: 'Das kann gut passieren: Im anderen Teil steht „will“. Welche Form passt vorn?', line: `If ${who} _, ${whose} will ${what}.`, answer: now, wrong: [then], help: 'Nimm die Form für jetzt.' },
            { say: 'Das ist nur gedacht: Im anderen Teil steht „would“.', line: `If ${who} _, ${whose} would ${what}.`, answer: then, wrong: [now], help: 'Nimm die Form, die sonst für gestern steht.' },
            { say: 'Und andersherum: Vorn steht die Vergangenheit. Was fehlt hinten?', line: `If ${who} ${then}, ${whose} _ ${what}.`, answer: 'would', wrong: ['will', 'did'], help: 'Es ist nur gedacht.' },
        ],
        alone: real ? { line: `If ${who} ${now}, ${whose} _ ${what}.`, answer: 'will', wrong: ['would', 'did'], help: `„${now}“ ist die Form für jetzt.` } : { line: `If ${who} _, ${whose} would ${what}.`, answer: then, wrong: [now, `will ${what.split(' ')[0]}`], help: 'Hinten steht „would“.' },
    };
}

/** Tom said he was tired: one step back in time. */
export function oneStepBack(random) {
    const [said, back, wrong, rest] = pick(random, SAID), ask = { line: `Tom said he _ ${rest}.`, answer: back, wrong };
    return {
        key: said,
        given: `Tom: „${said}“`,
        steps: [
            { say: 'Erzählst du weiter, was jemand gesagt hat, geht das Verb meistens einen Schritt zurück.', draw: { words: [['am, is', '*was*'], ['can', '*could*'], ['will', '*would*']] }, once: true },
            { say: `Du sprichst über Tom. Was wird aus „I“?`, line: 'Tom said _ …', answer: 'he', wrong: ['I', 'you'], help: 'Du meinst ja nicht dich selbst.' },
            { say: 'Und jetzt das Verb, einen Schritt zurück.', ...ask, help: 'Schau in die Tabelle, oder nimm die Form, die du auch mit „yesterday“ nimmst.' },
        ],
        alone: { say: 'Und jetzt ganz allein, mit dem Verb einen Schritt zurück!', ...ask, help: 'Vorn steht „said“, also geht hier auch das Verb zurück.' },
    };
}

/** Never have I seen: the order of a question. */
export function neverHaveI(random) {
    const [third, rest] = pick(random, NEVER), few = pick(random, ['Rarely', 'Seldom']), ask = { line: `Never _ ${third} ${rest}.`, answer: 'have I', wrong: ['I have', 'I did'] };
    return {
        key: `${few} ${third}`,
        steps: [
            { say: 'Steht „never“, „rarely“ oder „seldom“ ganz vorn, stellst du die Wörter um wie in einer Frage.', draw: { words: [['*She can* rarely relax.'], ['Rarely *can she* relax.']] }, once: true },
            { say: `Bilde zuerst die Frage zu „I have ${third} it“.`, line: `_ ${third} it?`, answer: 'Have I', wrong: ['I have', 'Did I'], help: 'Zwei Wörter tauschen ihren Platz.' },
            { say: 'Genauso geht es hinter „never“.', ...ask, help: 'Nimm die Reihenfolge aus der Frage.' },
            { say: 'Ohne Hilfsverb wie „have“ oder „can“ hilft „do“ aus, auch das wie in der Frage.', line: `${few} _ go out.`, answer: 'does he', wrong: ['he does', 'he goes'], help: 'Wie fragst du, ob er ausgeht?' },
        ],
        alone: { line: `Never _ ${third} ${rest}.`, answer: 'has she', wrong: ['she has', 'did she'], help: 'Vorn steht „never“. Also wie in einer Frage.' },
    };
}
