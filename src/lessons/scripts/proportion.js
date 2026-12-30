// Lessons about what belongs together: directly proportional, inversely, or neither. A script draws its own numbers and gives the steps in which a dragon shows it (plan.js: round). Pure
import { integer, pick, shuffled } from '../../tasks/chance.js';

/** [as many of them, what goes with it, one line for the last step] */
const BOUGHT = [['Karten', 'Euro', 'Jede Karte kostet gleich viel.'], ['Stunden', 'Kilometer', 'In jeder Stunde geht es gleich weit.'], ['Kisten', 'Kilo', 'Jede Kiste wiegt gleich viel.'], ['Kannen', 'Liter', 'In jede Kanne passt gleich viel.']];
const WORK = [24, 36, 48, 60], sorted = (numbers) => [...numbers].sort((a, b) => a - b);

/** Three pairs in order, and a fourth number that is asked for. */
function table(random, numbers) {
    const [to, ...rest] = shuffled(random, numbers).slice(0, 4);
    return [sorted(rest), to];
}

/** 2, 3, 5 and 8, 12, 20: dividing gives the same every time. */
export function sameFactor(random) {
    const [many, much, so] = pick(random, BOUGHT), one = integer(random, 3, 9), [xs, to] = table(random, [2, 3, 4, 5, 6, 7, 8]), [first, second] = xs;
    const given = `${many}: ${xs.join(', ')}\n${much}: ${xs.map((x) => x * one).join(', ')}`;
    return {
        key: `${many}${one}`,
        given,
        steps: [
            { say: 'Wachsen beide im gleichen Maß? Teile beim ersten Paar unten durch oben.', line: `${first * one} : ${first} = _`, answer: one, help: `${first} mal wie viel ist ${first * one}?` },
            { say: 'Und beim zweiten Paar?', line: `${second * one} : ${second} = _`, answer: one, help: `${second} mal wie viel ist ${second * one}?` },
            { say: 'Es kommt immer dasselbe heraus: Doppelt so viel oben ist doppelt so viel unten. Wie heißt das?', line: '_ proportional', answer: 'direkt', wrong: ['indirekt', 'nicht'], help: 'Beide gehen in dieselbe Richtung.', once: true },
            { say: `${so} Was gehört dann zu ${to}?`, line: `${to} · ${one} = _`, answer: to * one, help: `Zähl in ${one}er-Schritten.` },
        ],
        alone: { given, line: `${to} ${many}: _ ${much}`, answer: to * one, help: 'Rechne erst aus, was zu einem davon gehört.' },
    };
}

/** 2, 3, 6 and 12, 8, 4: multiplying gives the same every time. */
export function sameProduct(random) {
    const all = pick(random, WORK), [xs, to] = table(random, [2, 3, 4, 6, 12]), [first, second] = xs;
    const given = `Helfer: ${xs.join(', ')}\nStunden: ${xs.map((x) => all / x).join(', ')}`;
    return {
        key: `${all}/${to}`,
        given,
        steps: [
            { say: 'Mehr Helfer, weniger Stunden. Nimm beim ersten Paar beide Zahlen mal.', line: `${first} · ${all / first} = _`, answer: all, help: `So viele Stunden arbeiten ${first} Helfer zusammen.` },
            { say: 'Und beim zweiten Paar?', line: `${second} · ${all / second} = _`, answer: all, help: `So viele Stunden arbeiten ${second} Helfer zusammen.` },
            { say: 'Es kommt immer dasselbe heraus: Doppelt so viele Helfer brauchen halb so lange. Wie heißt das?', line: '_ proportional', answer: 'indirekt', wrong: ['direkt', 'nicht'], help: 'Das eine wächst, das andere wird kleiner.', once: true },
            { say: `Zusammen sind es immer ${all} Stunden Arbeit. Wie lange hat jeder von ${to} Helfern zu tun?`, line: `${all} : ${to} = _`, answer: all / to, help: `${to} mal wie viel ist ${all}?` },
        ],
        alone: { given, line: `${to} Helfer: _ Stunden`, answer: all / to, help: 'Wie viele Stunden Arbeit sind es für alle zusammen?' },
    };
}

/** Eggs in one pot, and a fare with a fee: twice as much is not always twice as much. */
export function neitherNor(random) {
    const eggs = integer(random, 2, 5), time = integer(random, 5, 9), fee = integer(random, 3, 6), each = integer(random, 2, 4), far = integer(random, 3, 6), price = fee + each * far, twice = fee + 2 * far * each;
    return {
        key: `${eggs},${time},${fee},${far}`,
        steps: [
            { say: `${eggs} Eier kochen ${time} Minuten. Du legst ${2 * eggs} Eier in den Topf. Kochen sie doppelt so lange?`, line: 'doppelt so lange: _', answer: 'nein', wrong: ['ja'], help: 'Sie liegen alle zur selben Zeit im heißen Wasser.' },
            { say: 'Wie lange kochen sie dann?', line: `${2 * eggs} Eier: _ Minuten`, answer: time, help: 'Mehr Eier brauchen nicht mehr Zeit.' },
            { say: `Eine Fahrt kostet ${fee} € und dazu ${each} € für jeden Kilometer. Was kosten ${far} km?`, line: `${fee} + ${far} · ${each} = _`, answer: price, help: 'Punkt vor Strich!' },
            { say: `Und was kosten ${2 * far} km?`, line: `${fee} + ${2 * far} · ${each} = _`, answer: twice, help: `Die ${fee} € kommen wieder nur einmal dazu.` },
            { say: 'Doppelt so weit. Kostet es auch doppelt so viel?', line: 'doppelt so teuer: _', answer: 'nein', wrong: ['ja'], help: `Verdopple ${price} und vergleiche.`, once: true },
        ],
        alone: { given: `Eine Fahrt: ${fee} €, dazu ${each} € für jeden Kilometer`, line: `${far + 1} km: _ €`, answer: price + each, help: `Die ${fee} € zahlst du nur einmal.` },
    };
}
