// Lessons for classes 5 to 10 about what tasks/maths-schools.js asks: two digits only, decimals that never end, mixtures, gross and net, lines at right angles, how many solutions. A script draws its own numbers and gives the steps in which a dragon shows it (plan.js: round). Pure.
import { MINUS } from '../../tasks/notation.js';
import { integer, pick } from '../../tasks/chance.js';

const PLACES = [16, 8, 4, 2, 1], bits = (value) => value.toString(2), partsOf = (value) => PLACES.filter((one) => value & one);

/** 1011 = 8 + 2 + 1, and 13 the other way round. */
export function onesAndZeros(random) {
    const values = Array.from({ length: 24 }, (_, n) => n + 5).filter((one) => partsOf(one).length > 1 && partsOf(one).length < 5), value = pick(random, values), back = pick(random, values.filter((one) => one !== value && one < 16 && partsOf(one).length === 2)), [most, rest] = partsOf(back);
    return {
        key: bits(value),
        steps: [
            { say: 'Hier gibt es nur 0 und 1. Jede Stelle zählt doppelt so viel wie die rechts neben ihr.', line: '_, 8, 4, 2, 1', answer: 16, help: 'Das Doppelte von 8.', once: true },
            { say: `Lies ${bits(value)}. Wie viel zählt die 1 ganz links?`, line: 'Ganz links: _', answer: partsOf(value)[0], help: `Es sind ${bits(value).length} Stellen. Geh von rechts: 1, 2, 4 und so weiter.` },
            { say: 'Zähl zusammen, was die Stellen mit einer 1 wert sind. Eine 0 zählt nichts.', line: `${partsOf(value).join(' + ')} = _`, answer: value, help: 'Fang mit der größten Stelle an.' },
            { say: `Jetzt rückwärts: ${back}. Welche Stelle ist die größte, die hineinpasst: 16, 8, 4, 2 oder 1?`, line: `In ${back} passt die _`, answer: most, help: `Sie darf nicht größer als ${back} sein.`, once: true },
            { say: 'Dorthin kommt eine 1. Was bleibt noch übrig?', line: `${back} ${MINUS} ${most} = _`, answer: rest, help: `Nimm ${most} von ${back} weg.`, once: true },
            { say: `Auch die Stelle ${rest} bekommt eine 1, die anderen eine 0. Ganz vorn schreibst du keine 0.`, line: `${back} im Zweiersystem: _`, answer: bits(back), wrong: [bits(back ^ rest ^ (rest === 1 ? 2 : 1)), `${bits(back)}0`], help: `Die Stellen sind ${PLACES.filter((one) => one <= most).join(', ')}.`, once: true },
        ],
        alone: { given: `Zweiersystem: ${bits(value)}`, line: 'Zehnersystem: _', answer: value, help: 'Von rechts sind die Stellen 1, 2, 4, 8, 16 wert. Zähl die Werte mit einer 1 zusammen.' },
    };
}

/** 5 : 11: the first rest comes again, and with it the digits. */
export function restComesAgain(random) {
    const top = integer(random, 2, 10), first = Math.floor((10 * top) / 11), rest = (10 * top) % 11, second = Math.floor((10 * rest) / 11), at = integer(random, 6, 11), pair = `${first}${second}`;
    return {
        key: `${top}`,
        steps: [
            { say: `Teil ${top} durch 11. Die 11 passt nicht hinein, also nimmst du ${10 * top} Zehntel.`, line: `${10 * top} : 11 = _ Rest ${rest}`, answer: first, help: `Wie oft passt die 11 in ${10 * top}?` },
            { say: 'Der Rest bekommt wieder eine 0 dazu. Teil weiter.', line: `${10 * rest} : 11 = _ Rest ${top}`, answer: second, help: `Wie oft passt die 11 in ${10 * rest}?` },
            { say: `Schau: Es bleibt ${top}, und mit der ${top} hast du angefangen! Welche Ziffer kommt also jetzt?`, line: `0,${pair}_…`, answer: first, help: 'Alles geht wieder von vorn los.' },
            { say: 'So geht es ohne Ende weiter. Das zeigen die drei Punkte.', line: `${top}/11 = _`, answer: `0,${pair}${pair}…`, wrong: [`0,${pair}`, `0,${top}11`], help: 'Ohne Punkte wäre die Zahl zu Ende.' },
            { say: '1/8 = 0,125 hört auf, denn 8 = 2 · 2 · 2. Unten dürfen nur 2 und 5 stecken. Was hört nie auf?', line: 'Ohne Ende: _', answer: '1/6', wrong: ['1/4', '1/5'], help: 'Zerleg die Zahl unten. In einer steckt eine 3.', once: true },
        ],
        alone: { given: `${top}/11 = 0,${pair}${pair}…`, say: 'Und jetzt ganz allein! Zähl nicht alle Ziffern ab, rechne.', line: `Die ${at}. Ziffer nach dem Komma: _`, answer: at % 2 ? first : second, help: `Zwei Ziffern wechseln sich ab. Ist ${at} gerade oder ungerade?` },
    };
}

const POURED = [['Sirup', 'Wasser'], ['Saft', 'Wasser'], ['Essig', 'Öl'], ['Saft', 'Tee']];
/** 1 : 5 are six parts; and what a kilogram of two sorts costs. */
export function oneShare(random) {
    const [one, other] = pick(random, POURED), [a, b] = pick(random, [[1, 3], [1, 4], [1, 5], [2, 3], [2, 5], [3, 5], [3, 7]]), part = pick(random, [20, 30, 40, 50, 100]), all = (a + b) * part, [many, more, price, off] = pick(random, [[2, 3, 6, 1], [1, 2, 7, 1], [1, 3, 8, 1], [3, 2, 9, 1], [2, 1, 5, 2]]), [dear, cheap] = [price + more * off, price - many * off], cost = many * dear + more * cheap;
    const given = `${one} und ${other} ${a} : ${b}, zusammen ${all} ml`;
    return {
        key: `${a}:${b} ${part}`,
        given,
        steps: [
            { say: `${a} : ${b} heißt: ${a} ${a === 1 ? 'Teil' : 'Teile'} ${one} und ${b} Teile ${other}. Wie viele Teile sind das?`, line: `${a} + ${b} = _`, answer: a + b, help: 'Zähl die Teile von beiden zusammen.' },
            { say: 'Alle Teile sind gleich groß. Wie viel ist ein Teil?', line: `${all} ml : ${a + b} = _ ml`, answer: part, help: 'Alles zusammen, geteilt durch die Zahl der Teile.' },
            { say: `Vom ${other} sind es ${b} Teile.`, line: `${b} · ${part} ml = _ ml`, answer: b * part, help: `Nimm einen Teil ${b}-mal.` },
            { say: `Und beim Preis? ${many} kg Nüsse zu ${many > 1 ? 'je ' : ''}${dear} € und ${more} kg zu ${more > 1 ? 'je ' : ''}${cheap} €. Was kostet alles?`, line: `${many} · ${dear} € + ${more} · ${cheap} € = _ €`, answer: cost, help: `${many} · ${dear} und ${more} · ${cheap}, dann beides zusammen.`, once: true },
            { say: `Zusammen sind es ${many + more} kg. Was kostet also ein Kilogramm von der Mischung?`, line: `${cost} € : ${many + more} = _ €`, answer: price, help: 'Der ganze Preis, geteilt durch alle Kilogramm.', once: true },
        ],
        alone: { given, line: `${one}: _ ml`, answer: a * part, help: `Zuerst ein Teil: ${all} geteilt durch ${a + b}.` },
    };
}

/** What is in the box, the box itself, and both. */
export function withTheBox(random) {
    const tare = integer(random, 2, 6), net = integer(random, 12, 40), share = pick(random, [5, 10, 20]), gross = (100 / share) * integer(random, 2, 6), box = (gross * share) / 100;
    return {
        key: `${gross} ${share}`,
        steps: [
            { say: 'Brutto ist alles zusammen, netto ist nur die Ware. Wie heißt das Gewicht der Verpackung?', line: 'Verpackung: _', answer: 'Tara', wrong: ['Netto', 'Brutto'], help: 'Es ist das Wort, das noch übrig ist.', once: true },
            { say: `Eine Kiste Äpfel: brutto ${net + tare} kg, Tara ${tare} kg. Wie schwer sind die Äpfel?`, line: `${net + tare} kg ${MINUS} ${tare} kg = _ kg`, answer: net, help: 'Nimm die Kiste weg.', once: true },
            { say: `Hier steht die Tara in Prozent: brutto ${gross} kg, Tara ${share} %. Das Ganze ist brutto.`, line: `${share} % von ${gross} kg = _ kg`, answer: box, help: `${share} % sind ein ${{ 5: 'Zwanzigstel', 10: 'Zehntel', 20: 'Fünftel' }[share]}.` },
            { say: 'So viel wiegt die Verpackung. Der Rest ist die Ware.', line: `${gross} kg ${MINUS} ${box} kg = _ kg`, answer: gross - box, help: 'Brutto weniger Tara.' },
        ],
        alone: { given: `Brutto ${gross} kg, Tara ${share} %`, line: 'Netto: _ kg', answer: gross - box, help: `Rechne zuerst ${share} % von ${gross} kg aus. Das ist die Verpackung.` },
    };
}

/** 2/3 becomes −3/2. */
export function turnedAround(random) {
    const [top, bottom] = pick(random, [[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [5, 2], [4, 3], [5, 3]]), down = random() < 0.5, [sign, other] = down ? [MINUS, ''] : ['', MINUS], here = `${sign}${top}/${bottom}`, turned = `${sign}${bottom}/${top}`, right = `${other}${bottom}/${top}`, full = integer(random, 2, 6);
    const given = `Eine Gerade hat die Steigung ${here}`;
    return {
        key: here,
        given,
        steps: [
            { say: 'Eine zweite Gerade ist parallel dazu. Welche Steigung hat sie?', line: 'Parallel: _', answer: here, wrong: [right, turned], help: 'Sie laufen nebeneinander her und treffen sich nie.', once: true },
            { say: 'Die nächste soll senkrecht (orthogonal) dazu stehen. Zuerst drehst du den Bruch um.', line: `Aus ${here} wird _`, answer: turned, wrong: [`${other}${top}/${bottom}`, `${sign}${bottom}/${bottom}`], help: 'Was oben steht, kommt nach unten. Das Vorzeichen bleibt noch.' },
            { say: `Dann wechselst du das Vorzeichen: Geht die eine ${down ? 'bergab, geht die andere bergauf' : 'bergauf, geht die andere bergab'}.`, line: 'Senkrecht: _', answer: right, wrong: [turned, `${other}${top}/${bottom}`], help: 'Nimm den umgedrehten Bruch, nur mit dem anderen Vorzeichen.' },
            { say: `Eine ganze Zahl ist auch ein Bruch: ${full} = ${full}/1. Dreh auch den um.`, line: `Senkrecht zur Steigung ${full}: _`, answer: `${MINUS}1/${full}`, wrong: [`1/${full}`, `${MINUS}${full}`], help: `Aus ${full}/1 wird ein Bruch mit der ${full} unten. Dann noch das Vorzeichen.`, once: true },
        ],
        alone: { given, line: 'Senkrecht dazu: _', answer: right, wrong: [turned, `${other}${top}/${bottom}`], help: 'Umdrehen und das Vorzeichen wechseln, beides.' },
    };
}

/** What stands under the root says how many solutions there are. */
export function underTheRoot(random) {
    const many = integer(random, 0, 2), half = integer(random, 2, 6), b = 2 * half, c = many === 1 ? half * half : many === 2 ? half * half - integer(random, 1, half) : half * half + integer(random, 1, 4), all = b * b - 4 * c, words = ['keine', 'eine', 'zwei'];
    return {
        key: `${b} ${c}`,
        given: `x² + ${b}x + ${c} = 0`,
        steps: [
            { say: 'In ax² + bx + c = 0 steht b vor dem x. Vor x² steht hier nichts, also ist a = 1. Und b?', line: 'b = _', answer: b, help: 'Schau, welche Zahl vor dem x steht.' },
            { say: 'Rechne zuerst b².', line: `${b} · ${b} = _`, answer: b * b, help: 'Nimm b mit sich selbst mal.' },
            { say: 'Dann kommt 4 · a · c.', line: `4 · 1 · ${c} = _`, answer: 4 * c, help: `Viermal die ${c}.` },
            { say: `b² ${MINUS} 4ac steht in der Lösungsformel unter der Wurzel. Das ist die Diskriminante.`, line: `${b * b} ${MINUS} ${4 * c} = _`, answer: all < 0 ? `${MINUS}${-all}` : all, signs: [MINUS], help: all < 0 ? 'Die zweite Zahl ist größer. Es geht also unter die Null.' : 'Zieh die zweite Zahl von der ersten ab.' },
            { say: ['Aus einer Zahl unter 0 gibt es keine Wurzel.', 'Die Wurzel aus 0 ist 0. Ob du sie dazuzählst oder abziehst, ist gleich.', 'Die Wurzel wird einmal dazugezählt und einmal abgezogen.'][many], line: 'Lösungen: _', answer: words[many], wrong: words.filter((_, n) => n !== many), help: 'Überleg, wie viele verschiedene x dabei herauskommen.', once: true },
        ],
        alone: { say: 'Und jetzt ganz allein! Wie viele Lösungen gibt es?', line: 'Lösungen: _', answer: words[many], wrong: words.filter((_, n) => n !== many), help: `Zieh 4 · ${c} von ${b} · ${b} ab. Liegt das über der Null, genau darauf oder darunter?` },
    };
}
