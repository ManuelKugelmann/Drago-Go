// Lessons about German from class 3 on: verbs that change, stems, spelling, tenses, parts of a sentence, kinds of words, clauses, the subjunctive, nouns made of other words. A script picks its own sentences and gives the steps in which a dragon shows it (plan.js: round); *n* is written in red. Pure.
import { AGAIN_AGAINST, ASKED_PARTS, CHANGED, DOUBLED, LITTLE_WORDS, LONGER, MADE_NOUNS, NOUN_CLAUSES, ONLY_THOUGHT, SHARP_S, STEMS, TELLING_CLAUSES, TOLD_ON, UMLAUTS } from '../../data/lessonGrammar.js';
import { pick, shuffled } from '../../tasks/chance.js';

const open = (gap) => gap.replace('_', '…') + (gap.endsWith('_') ? '' : '.'); // "Lö…el.", "Hun…"
const twoOf = (random, list, right) => shuffled(random, [...new Set(list)].filter((one) => one !== right)).slice(0, 2);
/** Only the rows of a table that name what there is to choose from: few lines, large letters. */
const rowsWith = (table, words) => ({ words: table.filter((row) => words.includes(row[1])) });

/** ich gehe, ich ging, ich bin gegangen */
export function otherVowel(random) {
    const [verb, now, then, third, helper, rest, never, neverThird] = pick(random, CHANGED), past = { line: `Gestern _ ich ${rest}.`, answer: then, wrong: [never], help: 'Der Vokal ändert sich. Dafür fehlt hinten das -te.' }, perfect = { line: `Ich ${helper} ${rest} _.`, answer: third, wrong: [neverThird, then], help: 'Vorn steht ge-, hinten -en.' };
    return {
        key: verb,
        steps: [
            { say: 'In der Vergangenheit bekommen viele Verben hinten -te. Andere ändern ihren Vokal, meist ohne -te.', draw: { words: [['ich lache', 'ich lach*te*'], ['ich nehme', 'ich n*a*hm']] }, once: true },
            { say: `Heute: Ich ${now} ${rest}. Und gestern?`, ...past },
            { say: 'Beim Sprechen sagst du es meistens mit „habe“ oder „bin“. Welche Form steht dann hinten?', ...perfect },
        ],
        alone: random() < 0.5 ? { ...past, help: `Sprich die drei Formen: ich ${now}, …, …` } : { ...perfect, help: `Sprich die drei Formen: ich ${now}, …, …` },
    };
}

/** The piece that stays the same in all of a family. */
export function sameStem(random) {
    const [stem, verb, member, others] = pick(random, STEMS), [umlaut, from, wrong] = pick(random, UMLAUTS);
    return {
        key: stem,
        steps: [
            { say: `Verwandte Wörter haben denselben Stamm, manchmal mit anderem Vokal. Wie heißt er bei „${verb}“?`, line: `${verb}: _`, answer: stem, wrong: [verb.slice(-2), stem.slice(0, 2)], help: `Lass bei „${verb}“ das Ende weg.` },
            { say: 'Welches Wort hat denselben Stamm?', line: `${verb} – _`, answer: member, wrong: others, help: 'Es muss auch vom Sinn her passen.' },
            { say: 'Manchmal wird im Stamm aus a ein ä und aus au ein äu. Die Familie hilft dir beim Schreiben.', line: `von „${from}“ kommt _`, answer: umlaut, wrong: [wrong], help: `Schau, welcher Buchstabe in „${from}“ steht.` },
        ],
        alone: { say: 'Ganz allein: Was gehört zur selben Familie?', line: `${verb} – _`, answer: member, wrong: others, help: 'Such das Stück, das gleich bleibt.' },
    };
}

/** Short or long; and the word made longer. */
export function hearTheVowel(random) {
    const [what, gap, vowel, right, wrong] = pick(random, DOUBLED), short = right.length > 1, [clue, end, longer, never, letter, heard] = pick(random, LONGER), twice = random() < 0.5;
    const first = { line: gap, answer: right, wrong: [wrong], help: 'War der Vokal eben kurz oder lang? Nur nach einem kurzen wird verdoppelt.' }, last = { line: end, answer: letter, wrong: [heard], help: `Denk an „viele ${longer}“.` };
    return {
        key: `${gap}${end}`,
        steps: [
            { say: `${what}: ${open(gap)} Sprich es laut. Ist das ${vowel} kurz oder lang?`, line: `${gap.replace('_', '…')}: Das ${vowel} ist _`, answer: short ? 'kurz' : 'lang', wrong: [short ? 'lang' : 'kurz'], help: `Kannst du das ${vowel} lange ziehen, ohne dass es komisch klingt?` },
            { say: 'Hörst du nach einem kurzen Vokal nur einen Konsonanten, schreibst du ihn meistens doppelt.', ...first },
            { say: `${clue}: ${open(end)} Am Ende klingen ${letter} und ${heard} gleich. Mach das Wort länger!`, line: 'viele _', answer: longer, wrong: [never], help: 'Sag es laut, wenn es mehrere sind.' },
            { say: 'Jetzt hörst du, welcher Buchstabe es ist.', ...last },
        ],
        alone: twice ? { given: `${what}:`, say: 'Und jetzt ganz allein!', ...first, help: `Ist das ${vowel} kurz oder lang?` } : { given: `${clue}:`, say: 'Und jetzt ganz allein!', ...last, help: 'Mach das Wort länger.' },
    };
}

/** ß behind a long vowel, ss behind a short one; wieder and wider. */
export function sharpAndAgain(random) {
    const [what, gap, vowel, long] = pick(random, SHARP_S), sharp = { line: gap, answer: long ? 'ß' : 'ss', wrong: [long ? 'ss' : 'ß'] }, [means, rest, again] = pick(random, AGAIN_AGAINST), which = { line: `${means}: ${rest}`, answer: again ? 'wieder' : 'wider', wrong: [again ? 'wider' : 'wieder'] };
    return {
        key: `${gap}${rest}`,
        steps: [
            { say: `${what}: ${open(gap)} Sprich es laut. Ist das ${vowel} kurz oder lang?`, line: `${gap.replace('_', '…')}: Das ${vowel} ist _`, answer: long ? 'lang' : 'kurz', wrong: [long ? 'kurz' : 'lang'], help: `Kannst du das ${vowel} lange ziehen?` },
            { say: 'Klingt das s scharf, steht nach langem Vokal und nach au, ei, eu oft ß, nach kurzem meistens ss.', ...sharp, help: 'Eben hast du gehört, ob er kurz oder lang ist.' },
            { say: '„Wieder“ heißt noch einmal oder zurück. „Wider“ heißt gegen. Was passt hier?', ...which, help: 'Setz „noch einmal“ oder „gegen“ davor.' },
        ],
        alone: { given: `${what}:`, say: 'Und jetzt ganz allein!', ...sharp, help: `Zieh das ${vowel} in die Länge. Geht das?` },
    };
}

const TIMES = [['Perfekt', 'ich *bin* geflogen'], ['Plusquamperfekt', 'ich *war* geflogen'], ['Futur I', 'ich *werde* fliegen']];
/** One word or two, and which one helps. */
export function whichHelper(random) {
    const [verb, now, then, third, helper, rest] = pick(random, CHANGED), before = { bin: 'war', habe: 'hatte' }[helper], names = ['Präsens', 'Präteritum', ...TIMES.map(([name]) => name)];
    const said = { Präsens: `Ich ${now} ${rest}.`, Präteritum: `Ich ${then} ${rest}.`, Perfekt: `Ich ${helper} ${rest} ${third}.`, Plusquamperfekt: `Ich ${before} ${rest} ${third}.`, 'Futur I': `Ich werde ${rest} ${verb}.` }, last = pick(random, names);
    return {
        key: verb,
        steps: [
            { say: '„Ich fliege“ ist Präsens, „ich flog“ ist Präteritum. In diesen drei Zeiten hilft ein zweites Verb.', draw: { words: TIMES }, once: true },
            { say: `„${said.Perfekt}“ Welche zwei Wörter bilden zusammen das Verb?`, line: 'Verb: _', answer: `${helper} … ${third}`, wrong: [`ich … ${third}`, `${helper} … ${rest.split(' ')[0]}`], help: 'Beide gehören zum Verb: Eins steht an zweiter Stelle, eins ganz am Ende.' },
            { say: `Hinten steht das Partizip, und vorn hilft „${helper}“. Welche Zeit ist das?`, line: 'Zeit: _', answer: 'Perfekt', wrong: ['Präteritum', 'Plusquamperfekt'], help: `„${helper}“ ist die Form für jetzt.` },
            { say: `Liegt etwas noch weiter zurück, steht auch „${helper}“ in der Vergangenheit.`, line: `Ich _ ${rest} ${third}.`, answer: before, wrong: [helper, 'werde'], help: `Wie heißt „ich ${helper}“ gestern?` },
            { say: 'Und was erst noch kommt?', line: `Morgen _ ich ${rest} ${verb}.`, answer: 'werde', wrong: [helper, before], help: 'Hinten steht diesmal der Infinitiv.' },
        ],
        alone: { given: `„${said[last]}“`, say: 'Und jetzt ganz allein! Welche Zeit ist das?', draw: null, line: 'Zeit: _', answer: last, wrong: twoOf(random, names, last), help: 'Besteht das Verb aus einem Wort oder aus zwei? Welches hilft dann mit?' },
    };
}

const PART_ROWS = [['Wem?', 'Dativobjekt'], ['Wen oder was?', 'Akkusativobjekt'], ['Wo?', 'Lokaladverbiale'], ['Wann?', 'Temporaladverbiale'], ['Wie?', 'Modaladverbiale'], ['Warum?', 'Kausaladverbiale']];
/** The question first, then the name. */
export function askForThePart(random) {
    const [before, part, question, name] = pick(random, ASKED_PARTS), [other, asked, , last] = pick(random, ASKED_PARTS.filter((one) => one[3] !== name)), names = PART_ROWS.map(([, one]) => one), others = twoOf(random, names, name), beside = twoOf(random, names, last);
    return {
        key: part,
        steps: [
            { say: `Frag nach „${part}“. Welche Frage passt?`, line: `${before} ${part}.\n_`, answer: question, wrong: twoOf(random, PART_ROWS.map(([one]) => one), question), help: 'Stell die Frage und antworte nur mit diesen Wörtern.' },
            { say: 'Jede Frage gehört zu einem Satzglied. Such sie in der Tabelle!', draw: rowsWith(PART_ROWS, [name, ...others]), line: 'Satzglied: _', answer: name, wrong: others, help: 'Bleib in der Zeile mit deiner Frage.' },
        ],
        alone: { given: `${other} ${asked}.`, say: `Und jetzt ganz allein! Was ist „${asked}“?`, draw: null, line: `${asked}: _`, answer: last, wrong: beside, helped: rowsWith(PART_ROWS, [last, ...beside]), help: 'Frag zuerst: wem, wen, wo, wann, wie oder warum?' },
    };
}

/** One sentence, and in it one of each of the little words. */
export function littleWords(random) {
    const [pronoun, verb, adverb, preposition, noun, conjunction, rest] = pick(random, LITTLE_WORDS), whole = `${pronoun} ${verb} ${adverb} ${preposition} ${noun}, ${conjunction} ${rest}.`, small = pronoun.toLowerCase();
    const kinds = { Pronomen: small, Adverb: adverb, Präposition: preposition, Konjunktion: conjunction }, names = Object.keys(kinds), last = pick(random, names);
    const piece = { Pronomen: `${pronoun} ${verb} …`, Adverb: `… ${verb} ${adverb} …`, Präposition: `… ${preposition} ${noun} …`, Konjunktion: `…, ${conjunction} ${rest}.` };
    return {
        key: whole,
        steps: [
            { say: 'Ein Pronomen steht für ein Nomen oder einen Namen. Welches Wort ist hier eins?', line: `${whole}\n_`, answer: small, wrong: [adverb, preposition], help: 'Wer ist es? Dafür steht nur ein kurzes Wort.' },
            { say: `Eine Präposition steht vor einem Nomen, zum Beispiel „ohne“ oder „mit“. Such sie vor „${noun}“!`, line: 'Präposition: _', answer: preposition, wrong: [conjunction, small], help: 'Zeig mit der Hand, wo es ist. Welches Wort hast du gezeigt?' },
            { say: 'Eine Konjunktion verbindet Wörter oder Sätze. Vor einem Nebensatz heißt sie auch Subjunktion.', line: 'Konjunktion: _', answer: conjunction, wrong: [preposition, adverb], help: 'Schau hinter das Komma.' },
            { say: 'Ein Adverb sagt, wann, wo, wie oder warum etwas geschieht.', line: 'Adverb: _', answer: adverb, wrong: [small, conjunction], help: 'Es gehört zum Verb und braucht kein Nomen.' },
        ],
        alone: { given: piece[last], say: `Und jetzt ganz allein! Welche Wortart ist „${kinds[last]}“?`, line: `${kinds[last]}: _`, answer: last, wrong: twoOf(random, names, last), help: 'Steht es für ein Nomen oder vor einem Nomen? Verbindet es Sätze? Oder sagt es, wann, wo oder wie?' },
    };
}

const CLAUSE_ROWS = [['den Grund', 'Kausalsatz'], ['das Ziel', 'Finalsatz'], ['die Bedingung', 'Konditionalsatz'], ['den Gegengrund', 'Konzessivsatz'], ['die Folge', 'Konsekutivsatz'], ['die Zeit', 'Temporalsatz']];
/** What the clause tells, then its name; and the one that belongs to a noun. Condition, counter-reason and outcome come in class 7, as in the tasks. */
export function whatItTells(random, grade) {
    const known = ([, , , name, from = 1]) => from <= grade, rows = TELLING_CLAUSES.filter(known), names = CLAUSE_ROWS.map(([, one]) => one).filter((name) => rows.some((row) => row[3] === name)), [main, clause, tells, name] = pick(random, rows), [other, second, , last] = pick(random, rows.filter((one) => one[3] !== name)), others = twoOf(random, names, name), beside = twoOf(random, names, last), [begins, noun, wrong] = pick(random, NOUN_CLAUSES);
    return {
        key: clause,
        steps: [
            { say: 'Der Nebensatz sagt dir etwas zum Hauptsatz. Was nennt er hier?', line: `${main} ${clause}.\n_`, answer: tells, wrong: twoOf(random, rows.map(([, , one]) => one), tells), help: `Welche Frage beantwortet der Nebensatz: Warum? Wozu? Wann?${grade > 6 ? ' In welchem Fall? Trotz welcher Umstände? Oder mit welcher Folge?' : ''}` },
            { say: 'Such das in der Tabelle. Wie heißt so ein Nebensatz?', draw: rowsWith(CLAUSE_ROWS, [name, ...others]), line: '_', answer: name, wrong: others, help: 'Bleib in deiner Zeile.' },
            { say: 'Ein Relativsatz ist anders: Er beschreibt ein Nomen. Welches ist es hier?', draw: null, line: `${begins}\n_`, answer: noun, wrong: [wrong], help: 'Es steht direkt vor dem ersten Komma.', once: true },
        ],
        alone: { draw: null, line: `${other} ${second}.\n_`, answer: last, wrong: beside, helped: rowsWith(CLAUSE_ROWS, [last, ...beside]), help: grade > 6 ? 'Was nennt er: Grund, Ziel, Bedingung, Gegengrund, Folge oder Zeit?' : 'Was nennt er: Grund, Ziel oder Zeit?' },
    };
}

/** hatte, hätte: what is only thought. */
export function onlyThought(random) {
    const [who, now, then, thought, sentence] = pick(random, ONLY_THOUGHT), ask = { line: sentence, answer: thought, wrong: [then, now] };
    return {
        key: sentence,
        steps: [
            { say: 'Der Konjunktiv II sagt, was nur gedacht ist. Er kommt vom Präteritum.', draw: { words: [['ich fand', 'ich f*ä*nd*e*'], ['ich trug', 'ich tr*ü*g*e*']] }, once: true },
            { say: `Fang mit dem Präteritum an. Heute: ${who} ${now}. Und früher?`, line: `früher: ${who} _`, answer: then, wrong: [thought], help: 'Setz „gestern“ davor.' },
            { say: 'Aus a, o, u wird meistens ä, ö, ü. Es ist ja nur gedacht.', ...ask, help: 'a wird ä, o wird ö, u wird ü. Fehlt hinten ein -e, kommt es dazu.' },
        ],
        alone: { ...ask, help: 'Bilde erst das Präteritum, dann setz die Punkte.' },
    };
}

/** What somebody said, told on. */
export function toldOn(random) {
    const [verb, now, told, then, sentence] = pick(random, TOLD_ON), ask = { line: sentence, answer: told, wrong: [now, then] };
    return {
        key: sentence,
        steps: [
            { say: 'Erzählst du weiter, was jemand gesagt hat, nimmst du den Konjunktiv I. Er kommt vom Infinitiv.', draw: { words: [['lesen', 'er les*e*'], ['gehen', 'sie geh*e*']] }, once: true },
            { say: `Nimm „${verb}“. Hinten bleibt nur ein -e stehen.`, line: `${verb}: er _`, answer: told, wrong: [now], help: `Lass bei „${verb}“ das n am Ende weg.` },
            { say: 'Setz das in den Satz ein.', ...ask, help: 'Du sagst nur weiter, was du gehört hast.' },
            { say: 'Nur „sein“ macht es anders. Wie heißt sein Konjunktiv I? Du kennst ihn aus den Nachrichten.', line: 'Er sagt, er _ krank.', answer: 'sei', wrong: ['ist', 'war'], help: 'Es ist ein ganz kurzes Wort mit s am Anfang.', once: true },
        ],
        alone: { say: 'Und jetzt ganz allein, im Konjunktiv I!', ...ask, help: 'Denk an den Infinitiv und lass das n weg.' },
    };
}

/** -ung, -heit, -keit, -nis, -tum */
export function madeIntoNouns(random) {
    const [word, noun, article, wrong] = pick(random, MADE_NOUNS), ask = { line: `${word} – _`, answer: noun, wrong }, after = pick(random, [['Beim _ hilft Ruhe.', 'Lernen', 'lernen'], ['Zum _ braucht man Wasser.', 'Schwimmen', 'schwimmen'], ['Das _ macht Spaß.', 'Tanzen', 'tanzen']]);
    return {
        key: word,
        steps: [
            { say: 'Eine Endung macht aus Verben und Adjektiven Nomen. An ihr erkennst du meistens auch den Artikel.', draw: { words: [['die', 'Lös*ung*, Klug*heit*, Sauber*keit*'], ['das', 'Geheim*nis*, Eigen*tum*']] }, once: true },
            { say: `Welches Nomen gehört zu „${word}“?`, ...ask, help: 'Sag alle drei laut. Welches hast du schon gehört?' },
            { say: 'Und welcher Artikel gehört dazu?', line: `_ ${noun}`, answer: article, wrong: [article === 'die' ? 'das' : 'die'], help: 'Such seine Endung oben in einer der Zeilen.' },
            { say: 'Nach „beim“, „zum“ oder „das“ wird der Infinitiv zum Nomen. Wie schreibst du ihn dann?', line: after[0], answer: after[1], wrong: [after[2]], help: 'Nomen schreibt man groß.' },
        ],
        alone: { ...ask, help: 'Welche Endung klingt richtig?' },
    };
}
