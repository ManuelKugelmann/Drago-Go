// Lessons of classes 2 to 5 about what every place of a number is worth: pairs that make a hundred, empty places, tens within a number, noughts on both sides, cents behind the comma.
// A script draws its own numbers and gives the steps in which a dragon shows it (plan.js: round). Pure.
import { MINUS, whole } from '../../tasks/notation.js';
import { integer, pick } from '../../tasks/chance.js';

const jumps = (from, steps, asked) => ({ figure: { kind: 'line', from, jumps: steps, asked } });

/** 33 + ? = 100: first to the next ten, then on in tens; in class 3 also 350 + ? = 1000, from class 4 on 330 + ? = 1000. */
export function pairOfHundred(random, grade) {
    const far = grade > 2 && random() < (grade > 3 ? 0.5 : 0.3) ? 10 : 1, ones = far > 1 && grade < 4 ? 5 : integer(random, 1, 9), tens = integer(random, 1, 7), small = (10 - ones) * far, large = (9 - tens) * 10 * far, from = (10 * tens + ones) * far, next = from + small, all = whole(100 * far);
    return {
        key: `${from}/${far}`,
        given: `${from} + ? = ${all}`,
        steps: [
            { say: `Welche Zahl fehlt bis ${all}? Geh erst bis zum nächsten ${far > 1 ? 'Hunderter' : 'Zehner'}.`, draw: jumps(from, [small], 'way'), line: `${from} + _ = ${next}`, answer: small, help: far > 1 ? `Wie viele Zehner fehlen von ${ones} bis 10?` : `Wie viele fehlen von ${ones} bis 10?` },
            { say: `Und jetzt in ${far > 1 ? 'Hundertern' : 'Zehnern'} weiter bis ${all}.`, draw: jumps(next, [large], 'way'), line: `${next} + _ = ${all}`, answer: large, help: `Denk an ${tens + 1} + ? = 10.` },
            { say: 'Beide Schritte zusammen sind die Zahl, die fehlt.', draw: jumps(from, [small, large]), line: `${small} + ${large} = _`, answer: small + large, help: `Von ${large} aus ist es leicht.` },
        ],
        alone: { line: `${from} + _ = ${all}`, answer: small + large, help: `Erst bis ${next}, dann bis ${all}.` },
    };
}

const PLACES = [['Tausender', 1000], ['Hunderter', 100], ['Zehner', 10], ['Einer', 1]];
const list = (parts) => (parts.length > 1 ? `${parts.slice(0, -1).join(', ')} und ${parts.at(-1)}` : parts[0]);
/** 7 hundreds and 5 ones: a place of which nothing is said gets a nought. */
export function emptyPlace(random, grade) {
    const places = grade > 3 ? PLACES : PLACES.slice(1);
    const draw = () => {
        const empty = integer(random, 1, places.length - 1), digits = places.map((_, n) => (n === empty ? 0 : integer(random, 1, 9))), number = digits.reduce((all, digit) => 10 * all + digit, 0);
        return { empty, digits, number, said: list(places.map(([name], n) => digits[n] && `${digits[n] === 1 ? 'ein' : digits[n]} ${name}`).filter(Boolean)) };
    };
    const one = draw(), last = draw(), [name] = places[one.empty], close = Number(one.digits.filter(Boolean).join('')), first = places[0][0];
    return {
        key: `${one.number}`,
        given: one.said,
        steps: [
            { say: `Ganz vorn stehen die ${first}. Wie viele Stellen hat die Zahl dann?`, line: 'Stellen: _', answer: places.length, help: `Zähl von hinten: ${places.map(([place]) => place).reverse().join(', ')}.` },
            { say: `${name} kommen oben nicht vor. Wie viele sind es also?`, line: `${name}: _`, answer: 0, help: 'Such das Wort oben. Fehlt es, dann gibt es davon keine.' },
            { say: 'Auf den leeren Platz kommt eine Null. Ohne sie rutschen die anderen Ziffern. Wie heißt die Zahl?', line: 'Zahl: _', answer: whole(one.number), wrong: [whole(close), whole(close * 100)], help: `Sie muss ${places.length} Stellen haben. Die Null steht bei den ${name}n.` },
        ],
        alone: { given: last.said, say: 'Und jetzt ganz allein! Wie heißt die Zahl?', line: 'Zahl: _', answer: whole(last.number), help: `Schreib für jede Stelle eine Ziffer, von den ${first}n bis zu den Einern.` },
    };
}

/** 780 are 78 tens. */
export function tensInside(random) {
    const draw = () => [integer(random, 2, 9), integer(random, 1, 9)], [h, t] = draw(), [h2, t2] = draw();
    return {
        key: `${h}${t}`,
        given: `${h}${t}0 = ? Zehner`,
        steps: [
            { say: `Aus einem Hunderter kannst du 10 Zehner machen. Wie viele werden es aus ${h} Hundertern?`, draw: { seen: { kind: 'blocks', hundreds: h, tens: t, ones: 0, turned: false }, solved: false }, line: `${h} Hunderter = _ Zehner`, answer: 10 * h, help: 'Zähl für jeden Hunderter 10 weiter.' },
            { say: 'Dazu kommen die Zehner, die schon da sind.', line: `${10 * h} + ${t} = _`, answer: 10 * h + t, help: 'Schau auf die Ziffer in der Mitte.' },
            { say: 'So siehst du es auf einen Blick: Deck die Null ganz hinten zu.', line: `${h}${t}0 = _ Zehner`, answer: 10 * h + t, help: 'Was bleibt stehen, wenn die letzte Ziffer zugedeckt ist?', once: true },
        ],
        alone: { line: `${h2}${t2}0 = _ Zehner`, answer: 10 * h2 + t2, help: 'Auch die Hunderter bestehen aus Zehnern.', helped: { seen: { kind: 'blocks', hundreds: h2, tens: t2, ones: 0, turned: false }, solved: false } },
    };
}

/** 60 · 70: both noughts are covered up, and both come back. */
export function bothNoughts(random) {
    const a = integer(random, 2, 9), b = pick(random, [3, 4, 6, 7, 8, 9].filter((one) => one !== a)), right = whole(a * b * 100);
    return {
        key: `${a}0·${b}0`,
        given: `${a}0 · ${b}0`,
        steps: [
            { say: 'Zwei Zehnerzahlen! Deck beide Nullen zu und rechne mit dem, was übrig ist.', line: `${a} · ${b} = _`, answer: a * b, help: `Zähl ${a}-mal die ${b} zusammen.` },
            { say: 'Wie viele Nullen hast du zugedeckt?', line: 'Nullen: _', answer: 2, help: 'Schau bei beiden Zahlen nach.' },
            { say: 'Sie kommen alle wieder dazu, denn 10 · 10 ist 100.', line: `${a}0 · ${b}0 = _`, answer: right, help: `Es sind ${a * b} Hunderter.` },
        ],
        alone: { line: `${a}0 · ${b}0 = _`, answer: right, help: `Rechne erst ${a} · ${b}. Dann kommen beide Nullen zurück.` },
    };
}

const two = (cents) => String(cents).padStart(2, '0'), price = (cents) => `${Math.floor(cents / 100)},${two(cents % 100)}`;
/** Classes 3 and 4: euros before the comma, cents behind it with two digits; and change, first up to the next whole euro. */
export function centsBehind(random) {
    const draw = () => { const note = pick(random, [5, 10, 20]), euros = integer(random, 1, note - 2), cents = 10 * integer(random, 1, 9); return { note, euros, cents, costs: price(100 * euros + cents), back: 100 * note - 100 * euros - cents }; };
    const one = draw(), last = draw(), whole1 = one.euros + 1, few = integer(random, 1, 9), some = integer(random, 2, 9), missing = 100 - one.cents, euros = one.note - whole1;
    return {
        key: `${one.costs},${one.note}`,
        steps: [
            { say: 'Vor dem Komma stehen die Euro, dahinter die Cent, immer mit zwei Ziffern.', line: `${some} € ${few} ct = _`, answer: `${some},0${few} €`, wrong: [`${some},${few} €`, `${some}${few},00 €`], help: 'Sind es weniger als 10 Cent, steht gleich hinter dem Komma eine Null.' },
            { say: `Etwas kostet ${one.costs} €, du zahlst mit ${one.note} €. Wie viel fehlt bis zum nächsten ganzen Euro?`, line: `${one.costs} € + _ ct = ${whole1} €`, answer: missing, help: 'Ein Euro hat 100 Cent.' },
            { say: 'Und von dort bis zu deinem Schein?', line: `${whole1} € + _ € = ${one.note} €`, answer: euros, help: 'Jetzt sind es nur noch ganze Euro.' },
            { say: 'Beides zusammen ist dein Rückgeld.', line: `${one.note} € ${MINUS} ${one.costs} € = _ €`, answer: price(one.back), signs: [','], help: `Es sind ${euros} € und ${missing} ct. Schreib sie mit Komma.` },
        ],
        alone: { line: `${last.note} € ${MINUS} ${last.costs} € = _ €`, answer: price(last.back), signs: [','], help: 'Geh erst bis zum nächsten ganzen Euro, dann bis zum Schein.' },
    };
}
