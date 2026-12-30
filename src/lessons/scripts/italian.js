// Lessons about Italian. A script picks its own words and gives the steps in which a dragon shows it (plan.js: round); *o* is written in red. Pure.
import { ITALIAN_ARTICLES, ITALIAN_PAST, ITALIAN_PLURALS, ITALIAN_VERBS } from '../../data/lessonGrammar.js';
import { pick, shuffled } from '../../tasks/chance.js';

/** il, la, lo, l’: the end of the word, then its beginning. */
export function endAndBeginning(random) {
    const word = Object.fromEntries(Object.entries(ITALIAN_ARTICLES).map(([article, words]) => [article, pick(random, words)])), elided = 'l’';
    const ask = (article, wrong) => ({ line: article === elided ? `_${word[article]}` : `_ ${word[article]}`, answer: article, wrong }), last = pick(random, Object.keys(word));
    return {
        key: Object.values(word).join(),
        steps: [
            { say: 'Bei vielen Wörtern verrät das Ende den Artikel: -o hat meistens il, -a hat meistens la.', draw: { words: [['*il* nas*o*', '*lo* *s*port'], ['*la* ros*a*', '*l’*ora']] }, once: true },
            { say: 'Welcher Artikel passt nach dieser Regel?', ...ask('la', ['il']), help: 'Mit welchem Buchstaben hört es auf?', once: true },
            { say: 'Bei männlichen Wörtern zählt auch der Anfang: Vor z und vor s mit Konsonant steht lo.', ...ask('lo', ['il', 'la']), help: 'Schau auf die ersten beiden Buchstaben.' },
            { say: 'Vor einem Vokal wird der Artikel kurz und bekommt einen Apostroph.', ...ask(elided, ['il', 'lo']), help: 'Der Artikel und das Wort verschmelzen.' },
        ],
        alone: { ...ask(last, shuffled(random, ['il', 'la', 'lo'].filter((one) => one !== last)).slice(0, 2)), line: `${word[last]}: _`, help: 'Erst der Anfang: z, s mit Konsonant oder ein Vokal? Dann das Ende.' },
    };
}

/** libro, libri: only the last letter changes. */
export function lastLetter(random) {
    const [o, a, e] = ['o', 'a', 'e'].map((end) => pick(random, ITALIAN_PLURALS[end])), stem = (word) => word.slice(0, -1), last = pick(random, [['il', 'i', o, 'e'], ['la', 'le', a, 'i']]), [one, many, [single, plural], wrong] = last;
    return {
        key: `${o[0]},${a[0]},${e[0]}`,
        steps: [
            { say: 'Im Italienischen kommt für die Mehrzahl kein s dazu. Der letzte Buchstabe ändert sich.', draw: { words: [['un tavol*o*', 'due tavol*i*'], ['una ros*a*', 'due ros*e*'], ['un fior*e*', 'due fior*i*']] }, once: true },
            { say: 'Aus -o wird -i.', line: `un ${o[0]}, due _`, answer: o[1], wrong: [`${stem(o[0])}e`, o[0]], help: 'Tausch nur den letzten Buchstaben.' },
            { say: 'Aus -a wird -e.', line: `una ${a[0]}, due _`, answer: a[1], wrong: [`${stem(a[0])}i`, a[0]], help: 'Tausch nur den letzten Buchstaben.' },
            { say: 'Endet es schon auf -e, wird auch daraus -i.', line: `un ${e[0]}, due _`, answer: e[1], wrong: [`${stem(e[0])}a`, e[0]], help: 'Tausch nur den letzten Buchstaben.' },
        ],
        alone: { say: 'Und jetzt ganz allein! Aus „il“ wird „i“, aus „la“ wird „le“.', line: `${one} ${single}, _`, answer: `${many} ${plural}`, wrong: [`${many} ${stem(single)}${wrong}`, `${one} ${plural}`], help: 'Artikel und Ende ändern sich beide.' },
    };
}

/** canto, canti, canta: the end says who does it. */
export function endSaysWho(random) {
    const [stem, rest] = pick(random, ITALIAN_VERBS), ends = { Io: 'o', Tu: 'i', Lui: 'a', Noi: 'iamo', Voi: 'ate', Loro: 'ano' }, several = ['Noi', 'Voi', 'Loro'], form = (who) => (stem.endsWith('i') && ends[who][0] === 'i' ? stem.slice(0, -1) : stem) + ends[who], last = pick(random, Object.keys(ends));
    const ask = (who) => ({ line: `${who} _ ${rest}.`, answer: form(who), wrong: Object.keys(ends).filter((other) => other !== who && several.includes(other) === several.includes(who)).map(form) });
    return {
        key: stem,
        steps: [
            { say: 'Bei Verben auf -are sagt das Ende, wer es tut. Darum darf „io“ oder „tu“ sogar fehlen.', draw: { words: [['io am*o*', 'noi am*iamo*'], ['tu am*i*', 'voi am*ate*'], ['lui am*a*', 'loro am*ano*']] }, once: true },
            { say: `Nimm „${stem}are“. „Io“ heißt ich.`, ...ask('Io'), help: 'Ich: Es endet auf -o.' },
            { say: '„Tu“ heißt du.', ...ask('Tu'), help: 'Du: Es endet auf -i.' },
            { say: '„Lui“ heißt er. Bei „lei“, sie, ist es gleich.', ...ask('Lui'), help: 'Er und sie: Es endet auf -a.' },
        ],
        alone: { ...ask(last), help: 'Das Ende sagt, wer es tut.' },
    };
}

/** ho mangiato, sono andato: which helper, and which end. */
export function haveOrBe(random) {
    const [done, what, means] = pick(random, ITALIAN_PAST.avere), [went, where] = pick(random, ITALIAN_PAST.essere), kind = random() < 0.5;
    return {
        key: `${done},${went}`,
        steps: [
            { say: 'Geht es von einem Ort zum anderen, hilft „essere“, sonst meistens „avere“.', draw: { words: [['*ho* cantato', '*sono* venut*o*'], ['*ha* cantato', '*è* venut*a*']] }, once: true },
            { say: `„${done[0].toUpperCase()}${done.slice(1)}“ (${means}) hat nichts mit Gehen zu tun. Was hilft?`, line: `Ieri _ ${done} ${what}.`, answer: 'ho', wrong: ['sono'], help: 'Nimm „avere“: Wie heißt „ich habe“?' },
            { say: 'Hier bewegt sich jemand von einem Ort zum andern.', line: `Ieri io _ ${went}o ${where}.`, answer: 'sono', wrong: ['ho'], help: 'Nimm „essere“: Wie heißt „ich bin“?' },
            { say: 'Bei „essere“ richtet sich das Ende nach der Person. Maria ist eine Frau.', line: `Maria è _ ${where}.`, answer: `${went}a`, wrong: [`${went}o`, `${went}e`], help: 'Es endet wie bei vielen Wörtern mit „la“.' },
        ],
        alone: kind ? { line: `Anna e Sara sono _ ${where}.`, answer: `${went}e`, wrong: [`${went}i`, `${went}a`], help: 'Es sind mehrere Frauen: wie bei „le case“.' } : { line: `Ieri Anna _ ${done} ${what}.`, answer: 'ha', wrong: ['è', 'ho'], help: 'Kommt Anna hier von einem Ort zum anderen? Und wie heißt es bei „er“ und „sie“?' },
    };
}
