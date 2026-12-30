// Lessons about how often something happens: so many of a hundred, who does better, and what chance does. A script draws its own numbers and gives the steps in which a dragon shows it (plan.js: round). Pure
import { GAP } from '../../tasks/amount.js';
import { integer, pick } from '../../tasks/chance.js';
import { whole } from '../../tasks/notation.js';

const PARTS = [10, 20, 25, 50];

/** 9 of 25 = 36 of 100 = 36 % */
export function ofHundred(random) {
    const all = pick(random, PARTS), times = 100 / all, hits = integer(random, Math.ceil(all * 0.2), Math.floor(all * 0.9)), given = `${hits} von ${all} Würfen treffen`;
    return {
        key: `${hits}/${all}`,
        given,
        steps: [
            { say: 'Welcher Anteil ist das? Stell dir vor, es wären 100 Würfe. Wievielmal so viele sind das?', line: `100 : ${all} = _`, answer: times, help: `${all} mal wie viel ist 100?` },
            { say: 'Dann wären es auch so viel mehr Treffer.', line: `${times} · ${hits} = _`, answer: times * hits, help: `Rechne ${times} mal ${hits}.` },
            { say: 'So viele von 100 sind so viele Prozent. Das ist die relative Häufigkeit.', line: `${hits} von ${all} = _${GAP}%`, answer: times * hits, help: 'Prozent heißt: von hundert.' },
        ],
        alone: { given, line: `relative Häufigkeit: _${GAP}%`, answer: times * hits, help: `Wievielmal passt die ${all} in die 100?` },
    };
}

/** Red 6 of 10, blue 9 of 20: more hits, but out of more throws. */
export function whoIsBetter(random) {
    const all = pick(random, PARTS), times = integer(random, 2, 4), hits = integer(random, Math.ceil(all * 0.4), Math.floor(all * 0.7)), would = hits * times, better = integer(random, 0, 1) === 1;
    const other = would + (better ? 1 : -1) * integer(random, 1, Math.max(1, Math.floor(all * 0.2))), many = all * times, given = `Rot: ${hits} von ${all} Würfen\nBlau: ${other} von ${many} Würfen`;
    const choice = { answer: better ? 'Blau' : 'Rot', wrong: [better ? 'Rot' : 'Blau'] };
    return {
        key: `${hits}/${all}:${other}/${many}`,
        given,
        steps: [
            { say: 'Blau hat öfter getroffen, aber auch öfter geworfen. Wievielmal so oft?', line: `${many} : ${all} = _`, answer: times, help: `${all} mal wie viel ist ${many}?` },
            { say: `Wie viele Treffer hätte Rot dann ungefähr bei ${many} Würfen?`, line: `${times} · ${hits} = _`, answer: would, help: `Rechne ${times} mal ${hits}.` },
            { say: `Jetzt sind es bei beiden ${many} Würfe. Wer trifft besser?`, line: `${would} oder ${other}: _`, ...choice, help: `Welche Zahl ist größer? ${would} gehört zu Rot.` },
        ],
        alone: { given, line: 'Besser trifft _', ...choice, help: 'Vergleiche bei gleich vielen Würfen.' },
    };
}

/** 60 throws: about 10 sixes, and no throw knows of the one before. */
export function chanceForgets(random) {
    const one = integer(random, 2, 9) * 10, many = one * 6, more = one + (integer(random, 0, 1) ? 1 : -1) * integer(random, 2, 4), without = integer(random, 6, 12);
    return {
        key: `${many},${more},${without}`,
        steps: [
            { say: `Du würfelst ${many}-mal. Alle 6 Seiten sind gleich wahrscheinlich. Wie viele Sechser erwartest du?`, line: `${many} : 6 = _`, answer: one, help: `6 mal wie viel ist ${many}?` },
            { say: `Es sind ${more} Sechser. Stimmt mit dem Würfel etwas nicht?`, line: `${more} statt ${one}: _`, answer: 'alles gut', wrong: ['Würfel kaputt'], help: 'Beim Zufall kommt es nur ungefähr so.', once: true },
            { say: `Jetzt kam ${without}-mal hintereinander keine Sechs. Kommt sie beim nächsten Wurf eher?`, line: 'Sechs beim nächsten Wurf: _', answer: 'wie immer', wrong: ['eher', 'seltener'], help: 'Weiß der Würfel, was vorher war?' },
        ],
        alone: { say: `Ein Glücksrad mit 5 gleichen Feldern dreht sich ${whole(one * 5)}-mal. Wie oft kommt Rot ungefähr?`, line: `${whole(one * 5)} : 5 = _`, answer: one, help: 'Auf jedes Feld kommt ungefähr gleich viel.' },
    };
}
